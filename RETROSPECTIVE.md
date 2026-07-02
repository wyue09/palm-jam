# Palm Jam Retrospective

This document is the primary reflection artifact for the AI-Native Development
Challenge. It should keep evolving as the project moves from Phase 1 to final
deployment.

## AI tools used

- ChatGPT Codex for concept shaping, repository setup, documentation,
  implementation, debugging, and verification.
- ChatGPT/Codex research workflow for game concept, UI direction, gesture
  design, and technical planning.
- AI image generation for early visual and lock-style mockup exploration.
- Playwright automation, directed by Codex, for browser screenshots and smoke
  tests, including fake-camera startup checks.

## Development workflow

1. Created the required challenge deliverables before coding.
2. Researched and documented the Palm Jam concept, UI style, PRD, and technical
   plan.
3. Asked open questions one at a time to lock down important product decisions:
   style, bucket interaction, audio direction, end condition, two-hand mode, and
   AI scope.
4. Implemented a Phase 1 vertical slice with Vite, TypeScript, PixiJS,
   Matter.js, MediaPipe hand tracking, Tone.js audio, and pointer fallback.
5. Added unit tests for deterministic gesture/state logic.
6. Added Playwright smoke tests for landing render, pointer fallback hover
   opening, and fake-camera MediaPipe startup with hidden video.
7. Captured desktop/mobile landing screenshots and a gameplay screenshot.
8. Updated docs after implementation so the deliverables match the running app.

## What worked well

- Deciding the product behavior before coding reduced churn during
  implementation.
- Keeping the real camera feed hidden was straightforward once the input layer
  normalized camera landmarks separately from rendering.
- Pointer fallback made the game testable and usable even when camera
  permission or hand tracking is unavailable.
- Browser smoke testing caught a real interaction bug: shell-level pointer
  capture interfered with the Start button click.
- The modular split between input, gesture mapping, physics, rendering, and
  audio made it easy to debug one system at a time.
- Lazy-loading MediaPipe after Start fixed the build warning and also better
  matches the permission flow.
- Switching bucket release from pinch/slide to hover/point made the interaction
  easier to test and should reduce camera-hand frustration.

## What did not work well

- Camera tracking quality cannot be fully verified in headless automated tests.
  It still needs manual testing with real lighting, distance, and two-hand
  movement.
- Playwright and Vitest needed explicit separation so unit tests did not try to
  collect browser specs.
- Camera frame handoff needed correction. Returning pointer frames between
  MediaPipe detections made camera and two-hand behavior feel unreliable.
- The first release mechanic asked too much precision from live hand tracking.
  Hover/point release is a better fit for a one-minute playful experience.
- The first pointer fallback implementation listened too broadly and treated UI
  button presses as game input.

## Surprises and discoveries

- The Start-button issue was not visual at all; it came from event handling.
  Automated browser testing found it quickly.
- A static browser game can still have meaningful "instrument" feel with simple
  synth/percussion mappings when visuals, physics, and input respond together.
- The privacy constraint improved the visual identity: abstract landmarks and
  trails feel more aligned with the Memphis art direction than a camera preview.
- The fallback input is not just a backup. It is useful for demos, testing, and
  accessibility.
- Serving the MediaPipe wasm runtime and hand model locally removes a fragile
  runtime dependency on CDN/model-host access.
- Decorative art can be more than background; making bottom Memphis elements
  into physics surfaces made the scene feel more playful without adding a new
  system.
- The visible hand overlay should have behavioral meaning. Mapping skeleton
  landmarks into soft physics forces made the UI feel less decorative and more
  instrument-like.

## Estimated percentage of AI-generated code

Current Phase 1 estimate:

- AI-generated initial code: 85-90%
- Human-directed product decisions: high
- Human review and correction: focused on interaction behavior, scope control,
  and verification
- AI-generated documentation: 80-90%, with human decisions supplied through the
  planning conversation

## Time spent

Current working estimate:

| Activity | Time spent |
| --- | ---: |
| Game concept and planning | 1.5-2 hours |
| Specification and architecture | 1-1.5 hours |
| Phase 1 implementation | 2-3 hours |
| Testing and debugging | 45-60 minutes |
| Documentation updates | 30-45 minutes |
| Deployment | Not started |

## What I would do differently next time

- Add browser smoke tests as soon as the first button and canvas are rendered.
- Define test folder boundaries before adding multiple test runners.
- Treat shell-level pointer/touch listeners as risky around regular UI controls
  and guard interactive elements from the beginning.
- Create a manual camera QA checklist earlier, because hand tracking cannot be
  validated by headless tests alone.
- Decide deployment constraints before the final week, especially for
  company-hosted GitLab Pages and runner availability.

## Key lessons learned

- For AI-assisted interactive work, pair generated implementation with a small
  browser smoke test immediately.
- Keep fallback input in the first vertical slice; it makes camera-based work
  reviewable even without ideal hardware conditions.
- Privacy constraints can become part of the art direction when represented
  intentionally instead of treated as a limitation.
- Update the challenge docs after each milestone, not only at the end.
- Ask product questions in small batches; the resulting constraints make AI code
  generation more accurate and easier to review.
