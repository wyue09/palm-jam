# Technical Design Document: Palm Jam MVP

Created: 2026-07-01  
Status: Draft, ready for implementation planning  
Owner: Emma Wang

## Executive Summary

Palm Jam will be built as a browser-only static web app. The MVP does not need
a backend, database, user accounts, payments, or server-side AI. The core system
is a real-time audiovisual scene: full-screen rendering, 2D physics, camera
hand tracking, pointer/touch fallback, and a small generative audio engine.

The recommended stack is:

- Vite + TypeScript for the app shell and build pipeline.
- PixiJS for polished full-screen 2D rendering.
- Matter.js for reliable rigid-body physics.
- MediaPipe Hand Landmarker for two-hand tracking.
- Tone.js on top of Web Audio for playful synth and percussion.
- GitLab Pages for static hosting when the playable build is ready.

This approach keeps the project small enough to build quickly while still giving
the game enough visual and audio quality to feel intentional.

## How We Will Build It

### Recommended Approach: Static Browser Game

Palm Jam should be a static client-side app because the MVP is an interactive
local experience, not a data product.

Why this is the best fit:

- It can run directly in the browser with no accounts or backend setup.
- Camera processing can stay local in the browser.
- It can be hosted later on GitLab Pages.
- It keeps deployment and maintenance simple.
- It lets the team focus on the hard parts: hand tracking, physics feel, visual
  polish, and sound design.

Known limitations:

- Camera permission and tracking quality depend on the user's browser, device,
  lighting, and posture.
- Real camera input is hard to fully automate in tests.
- True fluid/SPH simulation is out of scope for MVP and remains a later visual
  experiment.

## Alternative Options Compared

### App Platform

| Option | Pros | Cons | Recommendation |
| --- | --- | --- | --- |
| Static browser app | Fast to build, easy to share, fits GitLab Pages, no backend cost | Browser/device differences need testing | Choose this |
| Mobile app | Better camera integration on phones | App store friction, slower challenge delivery | Not MVP |
| Desktop app | Predictable runtime | Harder to share, unnecessary install step | Not MVP |

### Rendering

| Option | Pros | Cons | Recommendation |
| --- | --- | --- | --- |
| PixiJS | Strong for polished 2D animation, retained scene graph, WebGL/WebGPU abstraction, good for many shapes | Adds one library and learning curve | Choose this |
| Plain Canvas | Smallest dependency footprint, easy to understand | More custom rendering work, harder to polish quickly | Backup option |
| Phaser | Full game framework with many features | More framework than this art toy needs | Not MVP |

Decision: use PixiJS for the visual layer. Dense Memphis marks such as dots,
stripes, and tiny confetti should usually be render-only, not physics bodies.

### Physics

| Option | Pros | Cons | Recommendation |
| --- | --- | --- | --- |
| Matter.js | Mature 2D physics, strong fit for falling and bouncing shapes, fast MVP | Rigid bodies only, not fluid simulation | Choose this |
| Custom physics | Full control over feel | Easy to create bugs and inconsistent collisions | Not MVP |
| SPH/fluid particles | Could look unique and liquid | Risky for performance and scope | Stretch goal |

Decision: use Matter.js for falling, collision, bucket release, hand force
fields, and settled end state.

### Hand Tracking

| Option | Pros | Cons | Recommendation |
| --- | --- | --- | --- |
| MediaPipe Hand Landmarker | Gives 21 landmarks per hand and supports two hands | Needs camera permission and tuning | Choose this |
| MediaPipe Gesture Recognizer | Built-in gesture labels | Less direct control for expressive movement | Optional later |
| Pointer/touch only | Reliable and accessible | Loses the main gesture concept | Required fallback |

Decision: use Hand Landmarker as the main camera input. Build our own gesture
heuristics from landmarks so pinch, palm center, velocity, and two-hand distance
can drive both physics and sound.

### Audio

| Option | Pros | Cons | Recommendation |
| --- | --- | --- | --- |
| Tone.js | Easier synths, timing, scales, percussion-like voices | Adds dependency | Choose this |
| Raw Web Audio | Very flexible and browser-native | More custom sound design work | Backup option |
| Audio samples only | Can sound polished quickly | Asset management and less responsive mapping | Use sparingly |

Decision: use Tone.js for the MVP sound engine, backed by browser Web Audio.
Use constrained scales and short percussion voices so random movement sounds
musical.

## High-Level Architecture

```mermaid
flowchart LR
    User["User hand / pointer input"] --> Input["Input layer"]
    Input --> Gesture["Gesture mapper"]
    Gesture --> Physics["Matter.js physics world"]
    Gesture --> Audio["Tone.js audio engine"]
    Physics --> Render["PixiJS renderer"]
    Audio --> Render
    Render --> Screen["Full viewport play surface"]

    Camera["Hidden camera video"] --> HandTracking["MediaPipe Hand Landmarker"]
    HandTracking --> Input
```

## Core Runtime Model

Palm Jam should use a small state machine:

| State | Purpose | Entry Condition | Exit Condition |
| --- | --- | --- | --- |
| `landing` | Show Palm Jam title and Start button | Page load | User presses Start |
| `permission` | Ask for camera after user action | Start with camera path | Camera accepted, denied, or ignored |
| `playing` | Main full-viewport interaction | Tracking or fallback starts | No hands for 10 seconds, or user restarts |
| `settling` | Music stops, released shapes drop and settle | Inactivity trigger | Bodies are mostly still |
| `ended` | Show restart affordance | Settling complete | User restarts |

Important behavior:

- Camera permission is requested only after Start.
- Real camera feed is hidden or offscreen.
- Abstract hand keyframes appear as soon as the game enters `playing`.
- No visible countdown timer is shown.
- If no hands are detected for 10 seconds, music stops and released elements
  settle at the bottom.
- Pointer/touch fallback can complete the core loop.

## Proposed File Structure

```text
src/
  main.ts
  app/
    PalmJamApp.ts
    GameState.ts
    config.ts
  rendering/
    PixiStage.ts
    ShapeRenderer.ts
    HandOverlay.ts
    LatchRenderer.ts
  physics/
    PhysicsWorld.ts
    ShapeBodies.ts
    HandForces.ts
  input/
    InputController.ts
    HandTracker.ts
    PointerFallback.ts
  gestures/
    GestureMapper.ts
    PinchDetector.ts
    TwoHandControls.ts
  audio/
    AudioEngine.ts
    Instruments.ts
    GestureSoundMap.ts
  content/
    buckets.ts
    palette.ts
    shapes.ts
styles/
  base.css
public/
  models/
    hand_landmarker.task
```

## Feature Implementation Plan

### 1. Landing And Start Flow

Complexity: Medium

Build:

- Full-viewport landing screen using the chosen Memphis palette.
- Large Start button.
- Small mute toggle available from the beginning.
- After Start, request camera permission if the user chooses hand mode.
- If camera is denied or unavailable, start pointer/touch fallback.

Acceptance:

- User can begin within 10 seconds.
- Audio starts only after user interaction.
- Camera feed is never shown.

### 2. Abstract Hand Keyframe Visualization

Complexity: Medium/Hard

Build:

- Use MediaPipe landmarks to render dots, joint lines, palm center, and motion
  trails in the Memphis style.
- Smooth landmark positions with a small moving average or lerp to reduce jitter.
- Hide the camera video element.
- For fallback, render a hand aura around pointer/touch position.

Acceptance:

- Abstract hand visualization appears immediately after entering the play space.
- One-hand, two-hand, and pointer/touch modes all show a clear control visual.

### 3. Ring Latch Bucket Unlock

Complexity: Medium/Hard

Build:

- Each bucket is a compact Memphis shape cluster at the top of the viewport.
- Each bucket has a ring latch affordance.
- On first entry, the primary latch pulses or wiggles to draw attention.
- Pinch near the ring, then slide in the correct direction to open it.
- On open, remove the latch constraint and release that bucket's shapes.

Implementation detail:

- Pinch means thumb tip and index tip are close enough in normalized landmark
  space.
- Slide means the pinched ring moves beyond a threshold.
- Pointer fallback uses press/drag on the ring.

Acceptance:

- At least three buckets exist.
- Unlocking any bucket releases a distinct shape family.
- Unlocking produces both a motion response and sound response.

### 4. Full-Viewport Physics Playground

Complexity: Medium

Build:

- Matter.js world with static viewport boundaries.
- Released shapes become Matter bodies.
- Use PixiJS to draw the bodies with Memphis fills, outlines, rings, and marks.
- Hand/pointer creates force fields around palm centers or fingertips.
- Limit active bodies for performance.

Acceptance:

- Shapes collide with the viewport and each other.
- Hand movement influences shapes.
- Decorative detail does not overload the physics engine.

### 5. Gesture-Driven Music

Complexity: Medium/Hard

Build:

- Tone.js audio engine starts after the Start action.
- Use a constrained scale so movement sounds musical.
- Hand x controls pitch or pan.
- Hand y controls filter cutoff or brightness.
- Hand speed controls note density or percussion intensity.
- Pinch triggers pluck/percussion.
- Bucket release adds a layer or sound family.
- Mute control immediately silences all output.

Recommended audio model: Memphis Toy Band.

Palm Jam should treat the four buckets as band members rather than isolated
sound effects. Unlocking a bucket adds that instrument role to the jam, released
shapes provide occasional accents, and hands conduct the mix. Physics collisions
should create texture and emphasis, not drive every sound event.

| Source | Band role | Sound behavior |
| --- | --- | --- |
| Dots bucket | Rhythm | Restrained pops, soft shaker-like noise, and tiny percussion hits. Strong dot impacts can trigger short pops, but dots should stay secondary to the hand-led groove. |
| Rings bucket | Bass and pulse | Rubbery bass notes, low toms, and soft booms. Larger impacts create deeper hits, and the left hand controls groove energy. |
| Squiggles bucket | Melody | Bendy synth notes and plucks. Right-hand x/y motion chooses pitch and brightness from a constrained scale. |
| Triangles bucket | Harmony and sparkle | Chimes, chord tones, and light arpeggio fragments. Two-hand spread can widen the harmony and add higher notes. |
| Left hand | Groove conductor | Controls rhythm density, rubber-bass emphasis, accents, and overall rhythmic energy. |
| Right hand | Lead conductor | Controls melodic contour, pitch selection, filter brightness, and soft kalimba/marimba-like timbre color. |
| Two-hand spread | Band energy | Close hands keep the jam sparse and intimate; wide hands make it fuller, brighter, and more active. |

Each bucket should produce sound from these event types:

1. **Unlock flourish:** a short identity cue when the bucket opens.
2. **Active layer:** a quiet repeating or responsive part after the bucket is
   unlocked.
3. **Physics accents:** rate-limited collision or bounce sounds when impacts are
   strong enough.
4. **Hand interaction:** hover, push, pinch, or fast motion changes notes,
   rhythm, brightness, or intensity.

Musical guardrails:

- Snap generated notes to a friendly pentatonic scale.
- Rate-limit each bucket and shape so collisions do not create audio clutter.
- Prioritize hand-driven sound events over random physics accents.
- Lightly quantize repeated rhythm/bass events where it improves groove.
- Keep pointer/touch fallback mapped to the combined left/right-hand behavior so
  the same core jam works without camera input.

Acceptance:

- User movement creates audible musical response.
- Sounds are playful synth plus percussion toy.
- Audio stops cleanly on end state.

### 6. Two-Hand Advanced Gesture Mode

Complexity: Hard

Build:

- Configure hand tracking for up to two hands.
- Use both palm centers and both pinch states.
- P0 mapping:
  - One hand controls local force and melody.
  - Second hand controls filter/volume or beat intensity.
  - Distance between hands controls global energy or spread.

Acceptance:

- Two-hand input changes at least one meaningful visual and audio behavior.
- Single-hand play still works.

### 7. Inactivity-Based Ending

Complexity: Easy/Medium

Build:

- Track last detected hand timestamp.
- If no hands are detected for 10 seconds, enter `settling`.
- Stop music.
- Increase gravity or reduce upward forces so shapes drop to bottom.
- Once bodies are mostly still, show restart.

Acceptance:

- No visible countdown timer.
- End state feels natural, not like an error.
- Restart returns to a clean playable state.

## Reliability And Polish Plan

The two biggest risks are connected: if tracking is unreliable, the visuals and
sound will feel rough; if the visuals and sound are not polished, tracking will
feel like a technical demo. The MVP should build and polish one vertical slice
early before adding all buckets.

Recommended vertical slice:

1. One bucket.
2. One ring latch.
3. One hand overlay.
4. One released shape family.
5. One synth voice and one percussion voice.
6. Pointer fallback working from the same input abstraction.

Only after that feels good should we add the second/third buckets and advanced
two-hand mappings.

## Performance Budget

Targets:

- Smooth motion on a normal laptop browser.
- First playable interaction under 10 seconds.
- 60 fps target where possible, acceptable fallback above 30 fps.

Rules:

- Cap active physics bodies. Start around 40-80 bodies, then test.
- Keep dense dot grids and stripe fields render-only.
- Avoid per-body heavy filters.
- Run hand tracking at a practical frame rate, not necessarily every render
  frame.
- If hand tracking blocks the UI, move detection to a Web Worker or reduce
  detection cadence.
- Do not require WebGPU.

## Privacy And Security

Privacy requirements:

- Camera access is optional and starts only after user action.
- No real camera feed is displayed on the play surface.
- No images, video, or landmark data are uploaded for MVP.
- No face or skin imagery is shown.
- Pointer/touch fallback is always available.

Security posture:

- No backend means no stored user data.
- No secrets are needed in the browser app.
- Avoid third-party analytics in MVP unless the challenge requires it.

## Testing And Verification

### Automated Checks

- TypeScript compile.
- Production build.
- Basic browser smoke test for loading the landing page.
- Optional Playwright smoke test for pointer fallback and restart path.

### Manual Playtest Matrix

| Scenario | Expected Result |
| --- | --- |
| Chrome desktop with camera allowed | Abstract hand appears, bucket unlock works |
| Camera denied | Pointer fallback starts and core loop works |
| One hand visible | One-hand controls work |
| Two hands visible | Advanced two-hand behavior works |
| No hands for 10 seconds | Music stops, shapes settle, restart appears |
| Mute on | No sound output |
| Small browser window | UI remains readable and playable |
| Mobile/tablet browser | Pointer/touch fallback remains usable |

## Deployment Plan

Recommended target: GitLab Pages.

Build output:

- Vite creates a static `dist/` build.
- GitLab Pages can publish static files from a Pages job.

Implementation notes:

- Keep the app static.
- Use relative asset paths so the game works under a GitLab Pages project path.
- Verify the exact Pages setup on the company-hosted GitLab instance before
  final deployment, because self-managed GitLab settings can vary.
- If CI runners are not available, resolve runner access before challenge
  submission.

## Cost Breakdown

| Service | Cost For MVP | Notes |
| --- | ---: | --- |
| GitLab repository | $0 | Already set up in company GitLab |
| GitLab Pages | $0 expected | Depends on company-hosted GitLab settings |
| Browser runtime | $0 | Client-side app |
| MediaPipe package/model | $0 | Open web package/model asset |
| PixiJS, Matter.js, Tone.js | $0 | Open source packages |
| Backend/database | $0 | Not needed for MVP |

## AI Assistance Strategy

AI should be used as the implementation partner, while the user guides, tests,
and makes product decisions.

| Task | AI Role | Human Review |
| --- | --- | --- |
| Architecture | Propose options and document decisions | Confirm scope and tradeoffs |
| Code | Generate and edit implementation | Playtest and approve behavior |
| Visual polish | Generate variants and tune style constants | Pick direction and quality bar |
| Audio polish | Propose mappings and synth settings | Listen and choose feel |
| Debugging | Diagnose errors and patch code | Re-test locally |
| Retrospective | Capture workflow and reusable patterns | Correct details and estimates |

## Implementation Milestones

### Milestone 1: Playable Skeleton

- Vite app runs locally.
- Landing screen and Start flow exist.
- PixiJS full-viewport stage renders.
- Matter.js world runs with placeholder shapes.
- Mute/restart controls exist.

### Milestone 2: Gesture Vertical Slice

- MediaPipe hand tracking works with hidden camera feed.
- Abstract hand keyframes render.
- Pointer fallback uses the same game controls.
- One bucket with ring latch unlocks.
- One shape family falls, bounces, and reacts.
- One synth/percussion response works.

### Milestone 3: MVP Content Complete

- At least three buckets.
- Two-hand mode.
- Distinct shape/sound families.
- Inactivity ending.
- Settled end state and restart.

### Milestone 4: Challenge Ready

- README setup/run instructions updated.
- SPEC acceptance criteria checked.
- ARCHITECTURE reflects actual implementation.
- RETROSPECTIVE captures AI workflow and lessons.
- Build verified.
- GitLab Pages deployment verified.

## Important Limitations

1. Camera tracking will not be equally reliable for every user.
   - Mitigation: pointer/touch fallback, smoothing, confidence thresholds, and
     clear abstract feedback.

2. True fluid simulation is not part of the MVP.
   - Mitigation: use rigid-body physics, trails, force fields, damping, and
     visual effects to create a lively "fluid-like" feel.

3. Audio can become chaotic if every motion or collision maps directly to notes.
   - Mitigation: use the Memphis Toy Band model, constrained scales, rate
     limiting, envelopes, bucket-level sound budgets, and hand-priority rules.

4. The game can become visually noisy.
   - Mitigation: limit active bodies, reserve black marks for contrast, and keep
     dense patterns decorative.

## Definition Of Technical Success

Palm Jam is technically successful when:

- It runs locally and as a static build.
- Users can start playing within 10 seconds.
- Camera hand tracking works when permission is granted.
- Pointer/touch fallback preserves the core game loop.
- Real camera feed is never shown.
- Three buckets can be unlocked with the ring latch interaction.
- Shapes bounce, mix, respond to input, and settle on inactivity.
- Gesture input produces playful synth and percussion sound.
- The app is ready to deploy to GitLab Pages.

## References

- Vite: https://vite.dev/guide/
- PixiJS: https://pixijs.com/8.x/guides/getting-started/quick-start
- Matter.js: https://github.com/liabru/matter-js/wiki/Getting-started
- MediaPipe Hand Landmarker: https://developers.google.com/edge/mediapipe/solutions/vision/hand_landmarker/web_js
- Web Audio API: https://developer.mozilla.org/en-US/docs/Web/API/Web_Audio_API
- GitLab Pages: https://docs.gitlab.com/user/project/pages/
