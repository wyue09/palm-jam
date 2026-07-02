# Project Brief

## Product Vision

Palm Jam is a playful audiovisual browser toy where hand gestures unlock
colorful Memphis-style shape clusters, influence physics motion, and create
music.

The experience should feel like a living interactive poster: quick to start,
immediately visual, musical, and expressive without requiring musical skill.

## Target Audience

Casual browser users who want a short playful interaction with no setup and no
learning curve.

## Core Experience

1. User opens Palm Jam.
2. User sees a landing page with a large Start button.
3. Camera permission is requested only after Start, with pointer/touch fallback
   always available.
4. User enters the full-viewport play space.
5. Abstract hand keyframes appear immediately.
6. User pinches and slides ring latches to open Memphis-style buckets.
7. Shapes fall, bounce, mix, and react to hand movement.
8. Hand gestures create playful synth and percussion.
9. If no hands are detected for 10 seconds, music stops and shapes settle.
10. User can restart.

## Visual Direction

Chosen style: Bold Memphis DJ stage.

Use:

- Warm white background: `#FFF9EA`.
- Ink black graphic anchors: `#111111`.
- Hot pink, cyan, yellow, orange, green, blue, and lavender.
- Flat 2D shapes, crisp edges, thick arcs, dots, stripes, rings, zigzags,
  diamonds, squiggles, and confetti marks.

Avoid:

- Photorealism.
- Glass effects.
- Heavy gradients.
- Dashboard panels.
- Real camera imagery.
- Visible countdown timer.

## Coding Conventions

- Use TypeScript for all source files.
- Avoid `any`; use `unknown` and type guards.
- Keep input, gesture, physics, rendering, audio, and content modules separate.
- Keep the game loop centralized.
- Keep dense decorative patterns render-only.
- Use pointer/touch fallback through the same control model as hand tracking.
- Do not add backend, database, auth, or server-side AI for MVP.

## Quality Gates

Before marking a feature complete:

- Build or type check must pass if available.
- Lint must pass if available.
- Related tests must pass if available.
- Manual browser checks must verify desktop and mobile-sized layouts.
- Camera-denied fallback must be checked for interaction features.
- `MEMORY.md` must be updated when major decisions or bugs are resolved.

## Key Commands

Commands expected after source scaffold:

```bash
npm install
npm run dev
npm run build
npm run preview
npm run lint
npm run typecheck
npm test
```

## Update Cadence

Update this brief when:

- The stack changes.
- A new phase begins.
- A new implementation pattern becomes canonical.
- A significant browser, camera, audio, or deployment constraint is discovered.
- GitLab Pages setup is verified.
