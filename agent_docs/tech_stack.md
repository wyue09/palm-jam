# Tech Stack & Tools

## Runtime Summary

- **App type:** Static browser game.
- **Frontend/build:** Vite + TypeScript.
- **Rendering:** PixiJS for full-viewport 2D graphics and animation.
- **Physics:** Matter.js for falling shapes, collisions, hand force fields, and
  settled end state.
- **Hand tracking:** MediaPipe Hand Landmarker with `numHands: 2`.
- **Fallback input:** Pointer/touch input using the same normalized control
  model as hand tracking.
- **Audio:** Tone.js on top of the Web Audio API for synth and percussion.
- **Backend:** None for MVP.
- **Database:** None for MVP.
- **Authentication:** None for MVP.
- **Deployment:** GitLab Pages once the static build is ready.
- **Product AI:** No LLM or generative AI gameplay features. AI is used for
  development workflow only.

## Expected Setup Commands

These commands apply once the source scaffold exists. Check `package.json`
before running or changing them.

```bash
npm install
npm run dev
npm run build
npm run preview
npm run lint
npm run typecheck
npm test
```

If the scaffold does not yet contain one of these scripts, add the missing
script as part of the scaffold task and document it in `README.md`.

## Planned Project Structure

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

## Library Roles

### Vite + TypeScript

Use Vite for development server, production build, and static assets. Use
TypeScript for all application code. Do not loosen type strictness to get around
unknown browser or library shapes.

### PixiJS

Use PixiJS for:

- Full-screen stage.
- Memphis shapes and decorative layers.
- Ring latch visuals.
- Abstract hand keyframe overlay.
- Beat pulses, trails, and collision flashes.

Do not use PixiJS physics. Keep physical simulation in Matter.js and render the
current Matter body positions in PixiJS.

### Matter.js

Use Matter.js for:

- Static viewport boundaries.
- Released shape bodies.
- Collisions and bouncing.
- Bucket release behavior.
- Hand/pointer force fields.
- End-state settling.

Keep dense dots, stripes, and tiny texture details as render-only decoration.
Do not turn every small mark into a physics body.

### MediaPipe Hand Landmarker

Use MediaPipe Hand Landmarker for:

- Up to two hands.
- 21 landmarks per hand.
- Pinch detection from thumb/index distance.
- Palm center, velocity, and hand confidence.
- Two-hand distance or spread controls.

The camera video element must remain hidden or offscreen. Render only derived
landmarks, trails, and abstract keyframes.

### Tone.js / Web Audio

Use Tone.js for:

- Synth voices.
- Percussion-like sounds.
- Constrained musical scales.
- Audio envelopes.
- Master mute and stop behavior.

Start audio only after the Start button or equivalent user interaction.

## Canonical Error Handling Pattern

```ts
export type Result<T> =
  | { ok: true; value: T }
  | { ok: false; error: PalmJamError };

export type PalmJamError = {
  code: "camera-denied" | "camera-unavailable" | "audio-unavailable" | "unknown";
  message: string;
  cause?: unknown;
};

export async function requestCamera(): Promise<Result<MediaStream>> {
  try {
    const stream = await navigator.mediaDevices.getUserMedia({
      video: true,
      audio: false,
    });

    return { ok: true, value: stream };
  } catch (cause: unknown) {
    return {
      ok: false,
      error: {
        code: "camera-denied",
        message: "Camera unavailable. Pointer mode is still ready.",
        cause,
      },
    };
  }
}
```

Why: browser permission failures are expected, not exceptional product failures.
Return a typed result so the app can fall back to pointer mode cleanly.

## Rendering Example Pattern

```ts
import { Graphics } from "pixi.js";
import type { Body } from "matter-js";

export function syncShapeGraphic(graphic: Graphics, body: Body): void {
  graphic.position.set(body.position.x, body.position.y);
  graphic.rotation = body.angle;
}
```

Why: Matter.js owns simulation state, PixiJS owns drawing. Keep the bridge thin.

## Naming Conventions

- **Classes/components:** PascalCase, for example `PalmJamApp`.
- **Functions/variables:** camelCase, for example `detectPinch`.
- **Constants:** UPPER_SNAKE_CASE only for true constants, otherwise camelCase.
- **Files:** Match exported class or concept name, for example
  `GestureMapper.ts`.
- **CSS custom properties:** kebab-case, for example `--color-hot-pink`.

## Dependency Rules

- Check `package.json` before adding any package.
- Prefer the selected stack unless a clear implementation blocker exists.
- Do not add React, Vue, Phaser, Three.js, backend frameworks, database clients,
  auth providers, or analytics unless the user explicitly approves a scope
  change.
