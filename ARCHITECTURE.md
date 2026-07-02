# Palm Jam Architecture

## Technology stack

Palm Jam is implemented as a static browser game.

Current Phase 1 stack:

- **Runtime:** Browser-only client app.
- **Language:** TypeScript.
- **Build tool:** Vite.
- **Rendering:** PixiJS for polished full-viewport 2D graphics.
- **Physics:** Matter.js for falling, bouncing, collisions, and settling.
- **Hand tracking:** MediaPipe Hand Landmarker for up to two hands.
- **MediaPipe assets:** wasm runtime files and the hand model are served from
  `public/mediapipe/`.
- **Fallback input:** Pointer/touch controls using the same input abstraction.
- **Audio:** Tone.js on top of the Web Audio API for playful synth and
  percussion.
- **Hosting target:** GitLab Pages after the playable build is ready.
- **Testing:** Vitest for unit tests and Playwright for browser smoke tests.
- **Backend:** None for MVP.
- **Database:** None for MVP.

## Architecture overview

The MVP is a client-side real-time game loop. It has no server-side runtime.

```mermaid
flowchart LR
    User["User hand or pointer"] --> Input["Input controller"]
    Camera["Hidden camera video"] --> Tracking["MediaPipe Hand Landmarker"]
    Tracking --> Input
    Input --> Gesture["Gesture mapper"]
    Gesture --> Physics["Matter.js physics world"]
    Gesture --> Audio["Tone.js audio engine"]
    Physics --> Renderer["PixiJS renderer"]
    Audio --> Renderer
    Renderer --> Screen["Full viewport play surface"]
```

Primary layers:

- **App shell:** initializes the Vite app, state machine, renderer, physics,
  input, and audio systems.
- **State machine:** handles `landing`, `permission`, `playing`, `settling`, and
  `ended`.
- **Input layer:** normalizes MediaPipe landmarks and pointer/touch fallback
  into shared hand-control data. Hand tracking is lazy-loaded after Start, uses
  local MediaPipe assets, mirrors front-camera landmarks for natural movement,
  and keeps recent camera frames stable between detection intervals.
- **Gesture layer:** maps pointing/hover targets, hand velocity, palm center,
  and two-hand distance.
- **Physics layer:** owns Matter.js bodies, viewport boundaries, bucket release,
  decorative collision bumpers, hand force fields, bouncy active-play behavior,
  and settled end state.
- **Hand interaction:** applies soft forces from palm, fingertips, and hand
  landmarks so the visible abstract skeleton participates in gameplay.
- **Rendering layer:** draws Memphis category shapes, saturated bucket previews,
  decorative collision geometry, hand keyframes, trails, and beat responses with
  PixiJS.
- **Audio layer:** maps gestures and collisions to synth/percussion events and
  handles mute/stop behavior.
- **Deployment layer:** builds static assets and publishes them to GitLab Pages.

Current source layout:

- `src/app/` - app shell, state machine, and orchestration.
- `src/audio/` - Tone.js instruments and gesture-to-sound mapping.
- `src/content/` - palette, bucket definitions, and shape definitions.
- `src/gestures/` - pinch detection, two-hand controls, and gesture mapping.
- `src/input/` - MediaPipe hand tracking and pointer/touch fallback.
- `src/physics/` - Matter.js world, shape bodies, and hand force fields.
- `src/rendering/` - PixiJS stage, buckets, shapes, decorative surfaces, and
  abstract hand overlay.
- `tests/` - Playwright browser smoke tests.

## Major design decisions

Key decisions so far:

| Decision | Status | Rationale |
| --- | --- | --- |
| Game concept | Selected | Palm Jam is a hand-driven Memphis-style audiovisual browser toy. |
| Visual direction | Selected | Bold Memphis DJ stage with white/off-white base, saturated shapes, and black graphic anchors. |
| Bucket interaction | Selected | Hover/point at a bucket to release one graphic category. This replaced pinch/slide latches for lower friction. |
| Bucket categories | Selected | Four buckets map to squiggles, rings, triangles, and dots. |
| Decorative surfaces | Selected | Memphis geometry, including bottom forms and a dotted triangle bumper, is both visual decoration and Matter.js collision geometry. |
| Hand physics | Selected | Shapes respond to palms, fingertips, and skeleton joints through soft force fields rather than hard collision bodies. |
| Camera privacy | Selected | Hide real camera feed and render only abstract hand keyframes/landmarks. |
| Physics approach | Selected | Matter.js rigid-body physics for reliable MVP falling, continuous active-play bouncing, and no-hand settling. |
| Fluid simulation | Deferred | True SPH/fluid simulation is too risky for MVP and remains a stretch goal. |
| Rendering approach | Selected | PixiJS for polished real-time 2D rendering. |
| Hand tracking | Selected | MediaPipe Hand Landmarker for two-hand landmarks and custom gesture mapping. |
| MediaPipe loading | Selected | Runtime and model assets are local static files to avoid runtime CDN/model-host failures. |
| Bundle strategy | Selected | Hand tracking is lazy-loaded and vendor chunks are split so the production build stays below Vite's chunk warning threshold. |
| Audio approach | Selected | Tone.js/Web Audio for playful synth and percussion toy behavior. |
| Backend/database | Selected | None for MVP because no accounts, persistence, or server data are required. |
| Hosting approach | Planned | GitLab Pages is the target, but company-hosted GitLab Pages and runner settings must be verified. |
| AI-assisted workflow | In progress | Codex is used for planning, documentation, implementation, browser checks, debugging, and retrospective capture. |

## AI tooling used

Current tooling:

- ChatGPT Codex for repository setup and documentation scaffolding
- ChatGPT Codex for Phase 1 implementation, refactoring, test setup, and docs updates
- ChatGPT/Codex research for implementation references and product planning
- Image generation for early visual and lock-style mockups
- Playwright-driven browser screenshots and smoke testing

Add later:

- Any model used for coding, design, art, sound, testing, or debugging
- Prompts or workflows that were especially reusable
- Human review steps used to validate AI-generated output

## Agent workflow

Current workflow:

1. Create the repository and required challenge deliverable files.
2. Discuss and select the game concept.
3. Define rules, scope, and acceptance criteria before implementation.
4. Implement the smallest playable version.
5. Test locally with typecheck, lint, unit tests, browser smoke tests, and build.
6. Deploy to GitLab Pages or another approved host.
7. Update the retrospective with actual workflow observations.

Agent responsibilities during implementation:

- Propose implementation options with tradeoffs.
- Make scoped code changes.
- Keep documentation aligned with the implemented game.
- Verify local behavior before recommending a push or deployment.

## Planned verification approach

- Run TypeScript, lint, unit, browser smoke, and build checks before marking
  implementation complete.
- Use browser smoke testing for the landing page, pointer fallback hover release,
  responsive layout, fake-camera MediaPipe startup, and hidden video.
- Manually test camera permission allowed, camera permission denied, one-hand
  input, two-hand input, mute, and 10-second no-hand ending.
- Verify the production static build before deploying to GitLab Pages.

## Related design document

See `docs/TechDesign-PalmJam-MVP.md` for the detailed MVP technical plan,
alternatives, implementation milestones, and risk mitigations.
