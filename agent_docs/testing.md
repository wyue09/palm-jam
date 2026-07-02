# Testing Strategy

## Frameworks

The source scaffold does not exist yet. When implementation begins, set up these
checks:

- **Unit tests:** Vitest for pure logic, gesture math, utility functions, and
  state transitions.
- **Browser/E2E tests:** Playwright for smoke tests around landing, pointer
  fallback, bucket unlock, restart, and responsive layout.
- **Manual checks:** Required for camera hand tracking, audio feel, and visual
  polish because real camera/audio interaction cannot be fully trusted to
  automation.

## Rules & Requirements

- Add unit tests for pure functions in `gestures/`, `physics/`, `audio/`, and
  `app/` state transitions.
- Add browser smoke tests for the flows that can be driven without a real
  camera.
- Do not block the MVP on perfect automated camera simulation.
- Do not skip tests to make a task look complete.
- If a test fails, fix the code or update the test only when the requirement has
  intentionally changed.
- Before marking UI work complete, verify the actual browser view.

## Planned Commands

These commands should exist after scaffold setup:

```bash
npm test
npm run lint
npm run typecheck
npm run build
```

Suggested single-file test pattern after Vitest exists:

```bash
npm test -- GestureMapper.test.ts
```

Suggested Playwright command after Playwright exists:

```bash
npm run test:e2e
```

## Manual Playtest Matrix

| Scenario | Expected Result |
| --- | --- |
| First load | Landing page appears with clear Start action |
| Start with camera allowed | Hidden camera runs, abstract hand keyframes appear |
| Start with camera denied | Pointer/touch fallback starts and core loop works |
| One hand visible | Hand overlay and basic controls work |
| Two hands visible | Two-hand mode affects visual and audio behavior |
| Pinch and slide ring latch | Bucket opens and releases shapes |
| Pointer press/drag latch | Fallback opens bucket |
| Shapes released | Shapes bounce, collide, and respond to input |
| Mute enabled | All sound output stops or stays silent |
| No hands for 10 seconds | Music stops, shapes drop and settle |
| Restart | Game resets cleanly |
| Small viewport | Text and controls remain readable |
| Mobile/tablet browser | Pointer/touch fallback remains usable |

## Verification Loop

1. Implement one feature or vertical slice.
2. Run relevant automated checks.
3. Run browser/manual checks.
4. Fix issues before moving on.
5. Update `MEMORY.md` with decisions, bugs, or completed milestones.

## Pre-Commit Expectations

Before any future commit, run the checks that exist at that time:

- Lint.
- Type check.
- Unit tests.
- Production build.
- Browser smoke test for changed user-facing behavior.

Do not commit or push without explicit user confirmation.
