# Palm Jam Specification

## Game rules

- The player presses **Start** to enter the play surface and begin audio.
- Camera permission is requested only after Start. If camera tracking is not
  available, pointer/touch fallback is used.
- The real camera feed is hidden. The game renders only abstract hand landmarks,
  pointer aura, and motion trails.
- Four category buckets appear across the top of the viewport: squiggles,
  rings, triangles, and dots.
- A player releases a bucket by pointing or hovering over it with a tracked hand
  or pointer.
- Opening a bucket releases that one category of Memphis-style geometric
  elements into the physics scene.
- Released shapes fall, bounce, collide, and settle using rigid-body physics.
- During active play, released shapes keep bouncing like toy balls.
- One hand or pointer motion pushes nearby shapes and changes synth expression.
- Camera hand skeleton landmarks create soft physics influence around palms,
  fingertips, and joints.
- Two hands create an advanced gesture mode that changes energy and percussion
  behavior.
- Mute toggles audio without stopping visual play.
- There is no visible countdown timer.
- If no active hand or pointer input is detected for 10 seconds, the game stops
  music and lets all released shapes settle.
- The end state shows a Restart action.

## Scope definition

### In scope

- Static browser game built with Vite and TypeScript.
- Full-viewport Memphis-inspired visual style.
- Landing screen with clear Start action.
- Hidden-camera MediaPipe hand tracking for up to two hands.
- Abstract hand keyframe/landmark rendering only.
- Pointer/touch fallback that can play the same core loop.
- Hover/point bucket release interaction.
- Four bucket groups, each mapped to one graphic category.
- Decorative Memphis geometry that also acts as collision surfaces, including
  bottom bumpers and a dotted triangle bumper.
- Matter.js physics for falling, bouncing, collisions, and settling.
- Tone.js synth and percussion audio mapping.
- Mute, restart, and no-input settling behavior.
- Local run instructions and verification scripts.
- Static production build suitable for GitLab Pages.

### Out of scope

- Real camera video displayed in the UI.
- True SPH/fluid simulation in Phase 1.
- Scoring, leaderboards, accounts, persistence, analytics, or payments.
- Multiplayer networking.
- Server-side runtime or database.
- AI-powered gameplay beyond hand tracking.
- Production deployment until company-hosted GitLab Pages settings are verified.

## Functional requirements

- The app starts on a landing screen with a prominent Start button.
- Camera/audio initialization happens only after a user gesture.
- The game remains playable when camera access is blocked, denied, or slow.
- The visible play surface must not show the user's real face, hand, or camera
  feed.
- The player can release at least one bucket through pointer fallback.
- The player can release shapes from four separate category buckets.
- Released shapes use physics bodies and interact with the viewport bounds.
- Released shapes interact with decorative Memphis bumpers during active play.
- Gesture or pointer movement affects nearby shapes.
- Visible abstract hand skeletons influence nearby shapes.
- Gesture or pointer movement affects audio after Start.
- Two-hand camera input is represented in the shared gesture system.
- Mute can turn game sound off and back on.
- After 10 seconds without active input, the game enters settling behavior.
- Restart clears released shapes and returns the game to playable state.
- The app can be built into static assets with `npm run build`.

## Acceptance criteria

- `README.md`, `SPEC.md`, `ARCHITECTURE.md`, and `RETROSPECTIVE.md` contain
  project-specific content.
- A reviewer can run `npm install` and `npm run dev` to open the game locally.
- `npm run typecheck`, `npm run lint`, `npm test`, `npm run test:e2e`, and
  `npm run build` pass locally.
- Browser smoke tests verify landing render and pointer fallback hover release.
- Screenshots in `docs/screenshots/` show the landing and active gameplay state.
- The README contains local setup and run instructions.
- The game can be operated without showing real camera imagery.
- GitLab Pages URL is added to the README after deployment is verified.
