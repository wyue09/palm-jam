# AGENTS.md - Master Plan for Palm Jam

## Project Overview & Stack

**App:** Palm Jam

**Overview:** Palm Jam is a playful browser-based audiovisual mini game where
users start from a landing page, enable camera-based hand tracking or use a
pointer/touch fallback, unlock Memphis-style shape buckets with ring-latch
gestures, and create motion plus music as shapes fall, bounce, mix, and react
to their hands. The experience should feel like a living interactive music
poster, not a technical demo.

**Primary user:** Casual browser users who want a quick, playful, artistic
interaction with no setup and no learning curve.

**Stack:** Vite, TypeScript, PixiJS, Matter.js, MediaPipe Hand Landmarker,
Tone.js/Web Audio, static deployment through GitLab Pages.

**Critical constraints:**

- No game code should be added until the user explicitly asks to begin
  implementation.
- Camera permission must be requested only after a user action.
- Do not show the real camera feed, face, skin, or live hand video.
- Render only abstract hand keyframes, landmarks, trails, or pointer aura.
- Pointer/touch fallback must support the core game loop.
- Phase 1 includes two-hand advanced gesture mode.
- No visible countdown timer.
- If no hands are detected for 10 seconds, stop music and let released shapes
  drop and settle at the bottom.
- Keep the MVP static: no backend, database, auth, payments, or server-side AI.
- True SPH/fluid simulation is not MVP scope.
- Do not commit or push unless the user explicitly asks and confirms.

## Current Phase

**Phase:** Workspace setup and agent instruction system.

**Next implementation phase:** Phase 1 playable skeleton and gesture vertical
slice.

Phase 1 should start with one polished vertical slice before expanding:

1. Vite app skeleton.
2. Full-viewport PixiJS stage.
3. Matter.js world with placeholder shapes.
4. Landing screen with Start and mute.
5. Hidden camera setup with MediaPipe Hand Landmarker.
6. Abstract hand keyframe visualization.
7. Pointer/touch fallback using the same input abstraction.
8. One ring-latch bucket that can be opened.
9. One shape family released into physics.
10. One synth voice and one percussion voice.

## Setup & Commands

These commands apply after the Vite project scaffold exists. Do not invent
package manager commands; check `package.json` first.

- **Setup:** `npm install`
- **Development:** `npm run dev`
- **Testing:** `npm test`
- **Linting:** `npm run lint`
- **Type check:** `npm run typecheck`
- **Build:** `npm run build`
- **Preview:** `npm run preview`

If a command does not exist yet, add it during scaffold setup or explain why it
is not available.

## Source Documents

Read these before implementation work:

- `docs/PRD-PalmJam-MVP.md` - product scope and acceptance criteria.
- `docs/TechDesign-PalmJam-MVP.md` - technical stack, architecture, milestones, and
  implementation plan.
- `docs/UI_STYLE.md` - visual language, color palette, lock direction, motion, and
  audio feel.
- `docs/GAME_CONCEPT_RESEARCH.md` - research findings and resolved decisions.
- `SPEC.md` - game rules and acceptance criteria.
- `ARCHITECTURE.md` - high-level implementation architecture.
- `RETROSPECTIVE.md` - keep updated as the AI-native workflow evolves.
- `MEMORY.md` - current phase, decisions, known issues, and completed phases.
- `REVIEW-CHECKLIST.md` - checks required before marking work complete.

Detailed agent docs live in `agent_docs/`.

## Protected Areas

Do not modify these areas without explicit human approval:

- Git history, remotes, branches, commits, and pushes.
- Deployment and CI configuration once created, including `.gitlab-ci.yml`.
- Challenge deliverable structure: `README.md`, `SPEC.md`, `ARCHITECTURE.md`,
  and `RETROSPECTIVE.md`.
- Generated mockup images unless the user asks to replace them.
- Any future dependency lockfile changes outside an implementation task.
- Any future camera/privacy copy without preserving the promise that camera
  frames are not displayed or uploaded.

## Coding Conventions

- **Language:** TypeScript with strict types.
- **Avoid:** `any`; use `unknown` with type guards when the shape is uncertain.
- **Files:** Use PascalCase for classes/components and camelCase for utilities
  unless a library convention says otherwise.
- **Architecture:** Keep feature systems separated: rendering, physics, input,
  gestures, audio, content, and app state.
- **Game loop:** Keep state updates deterministic and centralized. Do not
  scatter animation timers across unrelated modules.
- **Dependencies:** Check `package.json` before adding a dependency. Prefer the
  selected stack unless there is a clear reason to revisit it.
- **Accessibility:** Mute must be available from the beginning. Avoid nonstop
  flashing or unreadable motion.
- **Privacy:** Never display the camera video element in the play surface.

## How I Should Think

1. **Understand Intent First:** Identify what the user actually needs before
   changing files.
2. **Ask If Unsure:** If a missing decision would affect UX, privacy, or scope,
   ask one specific question before proceeding.
3. **Plan Before Coding:** Propose a brief plan before implementation work and
   wait for approval when the task changes more than one file or starts a new
   feature.
4. **Verify After Changes:** Run tests, build, lint, or manual browser checks
   after each meaningful change.
5. **Explain Trade-offs:** When recommending a technical or product choice,
   mention viable alternatives and why the selected option fits Palm Jam.

## Agent Behaviors

These rules apply across AI coding assistants:

1. **Plan -> Execute -> Verify:** Plan briefly, implement one focused change,
   then verify before moving on.
2. **One feature at a time:** Finish a vertical slice before adding another
   bucket, gesture, or sound layer.
3. **Refactor over rewrite:** Prefer small refactors over replacing large blocks
   unless the current structure blocks the feature.
4. **Keep docs alive:** Update `MEMORY.md`, `ARCHITECTURE.md`, `SPEC.md`, or
   `RETROSPECTIVE.md` when implementation decisions change.
5. **Use browser verification for UI:** For frontend work, run the app and
   inspect desktop and mobile-sized viewports before calling the feature done.
6. **Respect user changes:** Do not revert unrelated files or edits.
7. **No silent failures:** If tracking, audio, or physics has a fallback path,
   document it and make the UI state clear.

## What NOT To Do

- Do NOT delete files without explicit confirmation.
- Do NOT add features outside the current phase.
- Do NOT show real camera video, face, skin, or live hand imagery.
- Do NOT make camera access mandatory.
- Do NOT skip pointer/touch fallback.
- Do NOT add backend, database, auth, analytics, or AI product features for MVP.
- Do NOT use a visible timer as the main game structure.
- Do NOT bypass failing tests or build errors.
- Do NOT introduce new dependencies without checking the existing stack.
- Do NOT commit or push without explicit user confirmation.

## Engineering Constraints

### Type Safety

- Avoid `any`.
- Type function parameters and returns.
- Validate external inputs such as hand landmark results, browser feature
  availability, and audio/camera permission outcomes.

### Architecture

- `input/` normalizes camera and pointer/touch data.
- `gestures/` interprets normalized input into game controls.
- `physics/` owns Matter.js bodies and forces.
- `rendering/` owns PixiJS drawing and visual effects.
- `audio/` owns Tone.js/Web Audio state and sound mappings.
- `content/` stores palette, bucket, and shape definitions.

### Workflow Discipline

- Run the relevant checks before marking a task complete.
- If verification fails, fix the issue before continuing.
- If no automated test exists yet, perform and describe a manual check.
- Keep implementation aligned with `docs/TechDesign-PalmJam-MVP.md`.
