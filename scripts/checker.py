#!/usr/bin/env python3
"""AI-Native Challenge Checker — diagnose (and safely fix) a game repo so the
challenge monitor sees it as `complete` + `playable`.

Zero dependencies (Python 3 stdlib only) so it runs anywhere a participant can
push code. The rule functions below MIRROR the monitor's logic 1:1
(igor-cherny-ai-challenge-monitor/server.js) so this verdict matches the monitor.

Usage:
    python3 checker.py [--repo PATH] [--json] [--fix]

Read-only checks need no token. --fix applies SAFE LOCAL fixes (missing docs from
templates, a Pages CI job, a README playable link) by writing files; committing is
left to you. Settings that need GitLab permissions (Pages access, runners) are
reported with exact steps (and auto-applied only when a usable token is present).
"""
from __future__ import annotations

import argparse
import json
import os
import re
import subprocess
import sys
import urllib.request
import urllib.error
from pathlib import Path

# ---- monitor rules (keep in sync with server.js) --------------------------
REQUIRED_DOCS = ["README.md", "SPEC.md", "ARCHITECTURE.md", "RETROSPECTIVE.md"]
SOURCE_EXT = re.compile(r"\.(ts|tsx|js|jsx|html|css|py|java|kt|go|rs|cs|cpp|c|vue|svelte|rb|php)$", re.I)
PLAYABLE_TIMEOUT = 8


def docs_status(paths: list[str]) -> tuple[list[str], list[str]]:
    """(present, missing) required docs, matched by basename anywhere in the tree."""
    basenames = {p.split("/")[-1] for p in paths}
    present = [d for d in REQUIRED_DOCS if d in basenames]
    missing = [d for d in REQUIRED_DOCS if d not in basenames]
    return present, missing


def has_code(paths: list[str]) -> bool:
    """A source file that isn't one of the required docs."""
    return any(SOURCE_EXT.search(p) and p.split("/")[-1] not in REQUIRED_DOCS for p in paths)


def clean_url_candidate(raw: str) -> str:
    return raw.rstrip(").,;:]}>\"'`*")   # also strip stray markdown '*' (e.g. **bold** links)


def playable_fix_hint(status: str) -> str:
    """Tailor the fix to the actual failure — the #1 mistake is one generic hint."""
    s = status.lower()
    if "auth" in s or "sign" in s:
        return ("Pages access is private — Settings -> Pages -> set access to 'Everyone', then re-run. "
                "(Most common cause of 'not playable'.)")
    if "404" in s or "not found" in s or "did not load" in s or "fetch failed" in s:
        return ("Page not found — your game isn't deployed at that URL. Check: (1) the README link is the "
                "EXACT Pages URL for THIS project; (2) the Pages pipeline actually ran and succeeded — "
                "if no runner picked it up, nothing was deployed (register your OWN runner — see the skill's "
                "runner steps; don't use the shared pool).")
    if "timed out" in s:
        return "The page timed out — open it in a browser to confirm it loads, then re-run."
    if "html app page" in s:
        return "That URL isn't an HTML page — point the README link at your game's index.html."
    return "Open the URL in a browser to see what loads, then fix and re-run."


def is_gitlab_pages_host(host: str) -> bool:
    host = host.lower()
    return host == "pages.git.ringcentral.com" or host.endswith(".pages.git.ringcentral.com")


def is_local_or_private_host(host: str) -> bool:
    host = host.lower()
    if host in ("localhost", "0.0.0.0") or host.endswith(".local"):
        return True
    if re.match(r"^127\.", host) or re.match(r"^10\.", host) or re.match(r"^192\.168\.", host):
        return True
    m = re.match(r"^172\.(\d{1,2})\.", host)
    return bool(m and 16 <= int(m.group(1)) <= 31)


def is_likely_playable_url(url: str) -> bool:
    from urllib.parse import urlparse
    try:
        p = urlparse(url)
    except ValueError:
        return False
    if p.scheme not in ("http", "https"):
        return False
    host = (p.hostname or "").lower()   # hostname (not netloc) — strips port/userinfo
    path = (p.path or "").lower()
    if is_local_or_private_host(host):
        return False
    if not is_gitlab_pages_host(host):
        return False
    if re.search(r"\.(png|jpe?g|gif|svg|webp|pdf|docx?|pptx?|xlsx?|zip|tar|gz|md)(\?|$)", path):
        return False
    if host == "git.ringcentral.com" and "/-/" in path:
        return False
    return True


def extract_playable_candidates(markdown: str) -> list[str]:
    candidates: list[str] = []
    seen: set[str] = set()
    for line in markdown.splitlines():
        for raw in re.findall(r"https?://[^\s<>\"'`()\[\]]+", line, re.I):
            url = clean_url_candidate(raw)
            if not url or url in seen:
                continue
            if not is_likely_playable_url(url):
                continue
            candidates.append(url)
            seen.add(url)
    return candidates


def looks_like_playable_html(content_type: str, body: str) -> bool:
    lt = (content_type or "").lower()
    s = body[:12000].lower()
    return ("text/html" in lt or "<!doctype html" in s or "<html" in s
            or "<canvas" in s or "<script" in s)


def looks_like_blocked_or_error_page(body: str) -> bool:
    s = body[:20000].lower()
    needles = [
        "gitlab pages is requesting access", "authorize gitlab pages",
        "you need to sign in", "<title>sign in", "<title>404",
        "404 page not found", "page not found", "error 1000",
        "dns points to prohibited ip",
    ]
    return any(n in s for n in needles)


def alternate_urls(url: str) -> list[str]:
    out = [url]
    from urllib.parse import urlparse, urlunparse
    try:
        p = urlparse(url)
    except ValueError:
        return out
    if p.scheme == "https" and is_gitlab_pages_host((p.hostname or "").lower()):
        out.append(urlunparse(("http",) + tuple(p[1:])))
    seen, uniq = set(), []
    for u in out:
        if u not in seen:
            seen.add(u); uniq.append(u)
    return uniq


def check_playable_url(url: str) -> dict:
    """Mirror the monitor: 200 + HTML-app + not a blocked/error page."""
    last = ""
    for cand in alternate_urls(url):
        try:
            req = urllib.request.Request(cand, headers={
                "Accept": "text/html,application/xhtml+xml,text/plain;q=0.8,*/*;q=0.5",
                "User-Agent": "ai-native-challenge-checker",
            })
            with urllib.request.urlopen(req, timeout=PLAYABLE_TIMEOUT) as resp:
                ct = resp.headers.get("content-type", "")
                body = resp.read(40000).decode("utf-8", "replace")
                final = resp.geturl()
            if not looks_like_playable_html(ct, body):
                last = "URL did not return an HTML app page"
                continue
            if looks_like_blocked_or_error_page(body):
                last = "URL opened to an auth, 404, or error page"
                continue
            return {"ok": True, "url": final, "status": "Playable link opens"}
        except urllib.error.HTTPError as e:
            last = f"HTTP {e.code}"
        except Exception as e:  # noqa: BLE001
            msg = str(e)
            last = "Timed out loading playable link" if "timed out" in msg.lower() else msg
    return {"ok": False, "url": url, "status": last or "Playable link did not load"}


# ---- local repo I/O -------------------------------------------------------
def git(repo: Path, *args: str) -> str:
    return subprocess.run(["git", "-C", str(repo), *args],
                          capture_output=True, text=True).stdout.strip()


def list_tree(repo: Path) -> list[str]:
    """Working-tree files: tracked PLUS new untracked (non-ignored), so a just-run
    --fix that wrote new docs is reflected immediately. The 'pushed/committed' gap
    is reported separately by the sync check (the monitor only sees pushed files)."""
    tracked = git(repo, "ls-files").splitlines()
    untracked = git(repo, "ls-files", "--others", "--exclude-standard").splitlines()
    seen, out = set(), []
    for p in tracked + untracked:
        if p and p not in seen:
            seen.add(p); out.append(p)
    return out


def read_readmes(repo: Path, paths: list[str]) -> str:
    texts = []
    for p in paths:
        if p.split("/")[-1].lower() == "readme.md":
            try:
                texts.append((repo / p).read_text(encoding="utf-8", errors="replace"))
            except OSError:
                pass
    return "\n".join(texts)


# ---- result model ---------------------------------------------------------
def result(cid, title, status, detail="", fix=""):
    return {"id": cid, "title": title, "status": status, "detail": detail, "fix": fix}


def run_checks(repo: Path) -> list[dict]:
    checks: list[dict] = []
    branch = git(repo, "rev-parse", "--abbrev-ref", "HEAD")
    paths = list_tree(repo)

    # 1. repo basics + code
    if not paths:
        checks.append(result("repo", "Repo has committed files on a branch", "fail",
                             "No tracked files found (empty repo or not a git repo).",
                             "Commit your game and push to the default branch."))
        return checks
    checks.append(result("repo", "Repo has committed files on a branch", "pass",
                         f"branch={branch}, {len(paths)} files"))

    # the monitor reads the branch as it exists on GitLab — local-only commits are
    # invisible to it ("works locally but monitor shows No").
    dirty = bool(git(repo, "status", "--porcelain"))
    upstream = git(repo, "rev-parse", "--abbrev-ref", "--symbolic-full-name", "@{u}")
    ahead = git(repo, "rev-list", "--count", f"{upstream}..HEAD") if upstream else ""
    if dirty:
        checks.append(result("sync", "Changes committed & pushed to GitLab", "fail",
                             "uncommitted changes in the working tree",
                             "git add -A && git commit && git push — the monitor only sees pushed files."))
    elif ahead and ahead != "0":
        checks.append(result("sync", "Changes committed & pushed to GitLab", "fail",
                             f"{ahead} local commit(s) not on {upstream}",
                             "git push — the monitor only sees what's pushed to GitLab."))
    else:
        checks.append(result("sync", "Changes committed & pushed to GitLab", "pass"))
    if has_code(paths):
        checks.append(result("code", "Has source code", "pass"))
    else:
        checks.append(result("code", "Has source code", "fail",
                             "No source file found (.js/.ts/.html/.py/…).",
                             "Add your game's source files and commit."))

    # 2. required docs
    present, missing = docs_status(paths)
    if not missing:
        checks.append(result("docs", "Required docs present (README/SPEC/ARCHITECTURE/RETROSPECTIVE)", "pass"))
    else:
        checks.append(result("docs", "Required docs present", "fail",
                             f"missing: {', '.join(missing)}",
                             "Run with --fix to generate them from templates, then fill in real content and commit."))

    # 3. Pages CI job
    ci = repo / ".gitlab-ci.yml"
    if ci.exists() and "pages" in ci.read_text(encoding="utf-8", errors="replace"):
        checks.append(result("ci", ".gitlab-ci.yml has a Pages job", "pass"))
    else:
        checks.append(result("ci", ".gitlab-ci.yml has a Pages job", "fail",
                             "no .gitlab-ci.yml with a `pages` job",
                             "Run with --fix to add a standard Pages CI template."))

    # 7. README playable link present (link existence; reachability is check 8)
    readme = read_readmes(repo, paths)
    candidates = extract_playable_candidates(readme) if readme else []
    if candidates:
        checks.append(result("link", "README has a GitLab Pages playable link", "pass",
                             candidates[0]))
    else:
        checks.append(result("link", "README has a GitLab Pages playable link", "fail",
                             "no *.pages.git.ringcentral.com link found in README",
                             "Add your hosted game URL to README.md (must be a *.pages.git.ringcentral.com link)."))

    # 8. monitor-style playable verification
    if candidates:
        chk = check_playable_url(candidates[0])
        if chk["ok"]:
            checks.append(result("playable", "Playable link opens publicly (monitor check)", "pass", chk["url"]))
        else:
            checks.append(result("playable", "Playable link opens publicly (monitor check)", "fail",
                                 f'{candidates[0]} -> {chk["status"]}',
                                 playable_fix_hint(chk["status"])))
    else:
        checks.append(result("playable", "Playable link opens publicly (monitor check)", "skip",
                             "no link to verify yet"))
    return checks


# ---- safe local fixes -----------------------------------------------------
TEMPLATES = Path(__file__).resolve().parent.parent / "templates"


def apply_fix(repo: Path) -> list[str]:
    changed: list[str] = []
    paths = list_tree(repo)
    _, missing = docs_status(paths)
    for doc in missing:
        tpl = TEMPLATES / doc
        dest = repo / doc
        if tpl.exists() and not dest.exists():
            dest.write_text(tpl.read_text(encoding="utf-8"), encoding="utf-8")
            changed.append(doc)
    ci = repo / ".gitlab-ci.yml"
    if not (ci.exists() and "pages" in ci.read_text(encoding="utf-8", errors="replace")):
        tpl = TEMPLATES / ".gitlab-ci.yml"
        if tpl.exists() and not ci.exists():
            ci.write_text(tpl.read_text(encoding="utf-8"), encoding="utf-8")
            changed.append(".gitlab-ci.yml")
    return changed


# ---- output ---------------------------------------------------------------
GLYPH = {"pass": "✓", "fail": "✗", "skip": "·", "manual": "⚑"}


def render(repo: Path, checks: list[dict], changed: list[str] | None) -> str:
    branch = git(repo, "rev-parse", "--abbrev-ref", "HEAD") or "?"
    bar = "─" * 64
    out = [bar, "  AI-Native Challenge Checker",
           f"  repo: {repo.name}   ·   branch: {branch}", bar]

    if changed is not None:
        out.append("")
        if changed:
            out.append("  Applied fixes (review & commit):")
            for f in changed:
                note = "  — fill in real content" if f.endswith(".md") else ""
                out.append(f"    + {f}{note}")
        else:
            out.append("  Applied fixes: nothing needed locally")

    out.append("")
    n = len(checks)
    for i, c in enumerate(checks, 1):
        out.append(f"  [{i}/{n}] {GLYPH.get(c['status'], '?')}  {c['title']}")
        if c["status"] == "fail":
            if c["detail"]:
                out.append(f"          ↳ {c['detail']}")
            if c["fix"]:
                out.append(f"          fix: {c['fix']}")
        elif c["status"] == "skip" and c["detail"]:
            out.append(f"          ↳ {c['detail']}")

    passed = sum(1 for c in checks if c["status"] == "pass")
    fails = sum(1 for c in checks if c["status"] == "fail")
    skips = sum(1 for c in checks if c["status"] == "skip")
    out += ["", bar, f"  {passed} passed · {fails} to fix · {skips} skipped"]
    out.append("  Not ready yet — fix the item(s) above, then re-run." if fails
               else "  ✓ Ready — the monitor will show Hosted Playable on its next refresh.")
    out.append(bar)
    return "\n".join(out)


def main() -> int:
    ap = argparse.ArgumentParser(description="AI-Native Challenge readiness checker")
    ap.add_argument("--repo", default=".")
    ap.add_argument("--json", action="store_true")
    ap.add_argument("--fix", action="store_true")
    args = ap.parse_args()
    repo = Path(args.repo).resolve()

    changed = apply_fix(repo) if args.fix else None
    checks = run_checks(repo)
    if args.json:
        print(json.dumps(checks, ensure_ascii=False, indent=2))
    else:
        print(render(repo, checks, changed))
    return 1 if any(c["status"] == "fail" for c in checks) else 0


if __name__ == "__main__":
    raise SystemExit(main())
