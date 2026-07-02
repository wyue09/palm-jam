# Code Patterns

## Purpose

This file defines implementation patterns the agent should follow for Palm Jam.
Prefer these patterns over inventing new ones.

## Architecture Pattern

- **Primary pattern:** Layered browser game modules.
- **Rule:** Keep rendering, physics, input, gestures, audio, content, and app
  state separated.
- **Rule:** Matter.js owns simulation; PixiJS owns drawing.
- **Rule:** MediaPipe and pointer/touch should both feed one normalized input
  model.
- **Rule:** Build a polished vertical slice before expanding feature count.

## State Model

Use a small explicit state machine:

- `landing`
- `permission`
- `playing`
- `settling`
- `ended`

Do not represent the main flow as scattered booleans if a single state value is
clearer.

```ts
export type GameState =
  | "landing"
  | "permission"
  | "playing"
  | "settling"
  | "ended";
```

## Input Model

Normalize camera and pointer input into shared controls.

```ts
export type NormalizedHand = {
  id: string;
  palm: { x: number; y: number };
  velocity: { x: number; y: number };
  isPinching: boolean;
  confidence: number;
};

export type InputFrame = {
  hands: NormalizedHand[];
  source: "camera" | "pointer";
  timestampMs: number;
};
```

Why: every system should respond to `InputFrame`, not to raw MediaPipe results
or DOM pointer events.

## Gesture Pattern

Keep gesture detection simple and explainable:

- Pinch: thumb tip and index tip are close.
- Slide: pinched latch moves past a threshold.
- Palm center: average of stable palm landmarks.
- Velocity: smoothed palm movement over time.
- Two-hand spread: distance between palm centers.

Do not depend on a complex gesture classifier for MVP if landmark math is
enough.

## Physics Pattern

- Initialize one Matter.js engine and world.
- Add static boundaries for the viewport.
- Add bodies only for larger interactive shapes.
- Apply hand forces based on normalized palm/finger positions.
- During `settling`, stop upward forces and let bodies fall.

```ts
export function applyHandRepelForce(
  bodyPosition: { x: number; y: number },
  handPosition: { x: number; y: number },
): { x: number; y: number } {
  const dx = bodyPosition.x - handPosition.x;
  const dy = bodyPosition.y - handPosition.y;
  const distanceSq = Math.max(dx * dx + dy * dy, 1);
  const strength = Math.min(0.08, 900 / distanceSq);

  return {
    x: dx * strength,
    y: dy * strength,
  };
}
```

Why: force fields create expressive control without requiring precise grabbing.

## Rendering Pattern

- Draw full viewport, not a framed canvas card.
- Use PixiJS objects for persistent visual elements.
- Sync Matter bodies to Pixi graphics in the render loop.
- Keep the hand overlay visually separate from the physics bodies.
- Use decorative patterns as graphics, not physics objects.

## Audio Pattern

- Start the audio context only after user action.
- Use constrained scales.
- Rate-limit notes so hand jitter does not create audio clutter.
- Map one gesture to one clear musical behavior at first.
- Always route through a muteable master output.

Example mapping:

- Hand x: note choice or pan.
- Hand y: filter cutoff or brightness.
- Hand speed: percussion intensity.
- Pinch: pluck/percussion hit.
- Bucket unlock: new sound layer.
- Two-hand distance: global energy or spread.

## Error Handling

- Treat camera denial as a normal path.
- Treat audio initialization failure as recoverable with muted visual play.
- Return user-safe messages and keep developer details in logs.
- Never let camera failure block pointer/touch gameplay.

## Validation

Validate at system boundaries:

- Browser feature availability.
- Camera permission results.
- MediaPipe landmark result shape.
- Audio context support.
- Viewport dimensions.

## File And Naming Conventions

- **Files:** Use concept/class names such as `HandTracker.ts`.
- **Classes/components:** PascalCase.
- **Functions/variables:** camelCase.
- **Types:** PascalCase.
- **Constants:** UPPER_SNAKE_CASE only for true global constants.

## Testing Pattern

- Unit test gesture math, state transitions, and pure force calculations.
- Use browser tests for pointer fallback.
- Use manual checks for camera tracking, two-hand mode, audio feel, and visual
  polish.
- Run checks after each feature and fix failures before moving on.

## Change Discipline

- Keep edits focused.
- Do not introduce dependencies without checking `agent_docs/tech_stack.md`.
- Do not change scope without updating PRD/SPEC/ARCHITECTURE as needed.
- Do not mark features complete until `REVIEW-CHECKLIST.md` is satisfied.
