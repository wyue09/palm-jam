# Palm Jam Game Concept Research

Research date: 2026-07-01

## Purpose

This document captures the first research pass for Palm Jam's game concept,
visual direction, interaction model, technical feasibility, and implementation
risks. It is intentionally not a final specification or style guide yet. The
goal is to compare viable directions, document constraints, and list decisions
that Emma should confirm before implementation.

## Current concept

Palm Jam is a one-minute browser mini game for coworkers. The intended feel is
playful, artistic, colorful, and quick to understand.

Initial concept:

- The whole browser viewport acts as the play surface.
- Memphis-inspired geometric elements begin grouped in buckets at the top.
- The player unlocks buckets, releasing shapes into the page.
- Shapes drop, mix, bounce, and react to hand movement.
- Hand gestures influence both the motion system and the music system.
- The experience should feel like a visual music toy, not a complex score-heavy
  game.

## User-provided visual references

The references point to three related but distinct visual modes:

1. Soft pastel Memphis pattern
   - Cream background
   - Rounded squiggles, loops, rings, dots, and triangles
   - Gentle, airy, toy-like mood

2. High-contrast neon/night pattern
   - Navy or black field
   - Neon outlines, rings, zigzags, plus signs, starbursts
   - Stronger performance/DJ mood

3. Bold collage Memphis
   - White or off-white base
   - Saturated cyan, yellow, pink, red, green, blue, orange
   - Black stripes, dots, scribbles, outlines, thick arcs
   - More expressive and artistic

4. Pattern-system references
   - Dots, stripe fields, wavy lines, zigzags, triangles, circles, diamonds,
     outlines, plus signs, and repeated marks
   - Useful as a vocabulary for both static decoration and physical game pieces

## Style direction options

### Option A: Soft playful studio

Best for: friendly first impression, low visual stress, broad coworker audience.

- Background: cream or warm white
- Shapes: pastel cyan, pink, yellow, orange, lavender
- Stroke: rounded caps, medium thickness
- Motion: floaty, bouncy, low gravity
- Audio: gentle synth, marimba, soft percussion
- Risk: may feel too quiet unless the gesture/audio payoff is strong

### Option B: Memphis DJ stage

Best for: stronger game identity and more energetic one-minute play.

- Background: white/off-white in normal mode, navy in peak mode
- Shapes: bright cyan, hot pink, yellow, green, orange, blue, black
- Stroke: mix of thick black marks and colored outlines
- Motion: snappy bucket release, lively collisions, beat-synced pulses
- Audio: drum kit, bass blips, arpeggio notes, filter sweeps
- Risk: can become visually noisy if too many patterns are active at once

### Option C: Interactive art wall

Best for: artistic feeling and screenshots.

- Background: mostly white gallery canvas
- Shapes: large collage clusters plus smaller particles
- Motion: gestures rearrange composition, not only play notes
- Audio: sparse, responsive, more instrument-like than game-like
- Risk: may feel less like a game unless there is a clear one-minute goal

### Chosen direction

Use Option B as the main direction, with Option A's softness for onboarding and
Option C's composition rules for screenshots. This should create a playful and
artistic result without becoming too childish or too chaotic.

Decision: selected on 2026-07-01.

Bucket lock decision: use a ring latch for MVP. The lock affordance should make
players feel they can use their hand to pinch, slide, open, and release the
shape cluster. When the user first enters the game, the ring latch should draw
attention with a small pulse or wiggle animation.

## Visual vocabulary

Core shape set:

- Filled circles
- Outlined rings
- Triangles
- Diamonds
- Rounded rectangles
- Thick curved strokes
- Wavy lines
- Zigzags
- Plus signs
- Dot grids
- Stripe fields
- Confetti dots
- Scribble loops

Recommended shape behavior:

- Larger pieces should have simple silhouettes and physics bodies.
- Pattern fields should be decorative overlays or static layer pieces, not every
  small dot as an individual physics body.
- Use black sparingly as an anchor: stripes, dots, outlines, shadows, and
  collision flashes.
- Avoid photorealism, gradients, glassmorphism, and card-heavy UI.

## Color research

The references support a palette built from:

- Warm white: `#FFF9EA` or `#FFFDF5`
- Ink black: `#111111`
- Hot pink: `#FF4F8B`
- Cyan: `#20C7E5`
- Yellow: `#FFD21E`
- Orange: `#FF8A1C`
- Green: `#10C76F`
- Blue: `#2F80ED`
- Lavender: `#B890FF`
- Optional night navy: `#071A3A`

Open choice:

- Should Palm Jam default to the soft cream/pastel look, or the bold white/black
  Memphis collage look?
- Should there be a short "night mode" or beat-drop moment where the background
  switches to navy/neon?

## Interaction research

### Reference pattern: audiovisual toys

Chrome Music Lab describes its experiments as making music learning accessible
through fun, hands-on web experiments. It also notes that experiments are built
with freely accessible web technologies such as Web Audio API, WebMIDI, and
Tone.js. Source: https://musiclab.chromeexperiments.com/About/ accessed
2026-07-01.

Patatap is a useful interaction precedent: simple input creates paired sound and
animation, producing a low-pressure audiovisual instrument. Source:
https://en.wikipedia.org/wiki/Patatap accessed 2026-07-01.

Takeaway for Palm Jam:

- Keep the first interaction extremely obvious.
- Every action should produce both a visual and audio response.
- Avoid complex menus or instructions.
- Make it fun even if the player has no musical skill.

### Gesture candidates

These are candidates, not final decisions:

| Gesture | Visual effect | Music effect | Notes |
| --- | --- | --- | --- |
| Open palm | Repel shapes outward | Raise volume or open filter | Easy to recognize and explain |
| Closed fist | Attract or freeze shapes | Mute, bass hit, or pause beat | Built-in MediaPipe gesture |
| Pinch | Grab one shape or bucket | Pluck note or trigger sample | Requires landmark math, not canned gesture |
| Pointing finger | Push shapes along a path | Lead melody pitch follows x/y | Strong "conducting" metaphor |
| Victory sign | Unlock next bucket | Add new instrument layer | Built-in MediaPipe gesture |
| Thumbs up | Finale boost | Resolve chord / success sting | Built-in MediaPipe gesture |

Open choice:

- Should gestures be mostly "conducting" motions, "DJ controls", or "magic hand"
  manipulation?
- Should the game use only one hand for reliability, or support two hands for a
  richer but riskier experience?

## Hand tracking feasibility

MediaPipe Hand Landmarker for Web detects 21 landmarks per hand, including x, y,
z coordinates, and supports JavaScript via `@mediapipe/tasks-vision`. It is the
better fit for continuous control such as hand position, pinch distance, palm
center, and velocity. Source:
https://developers.google.com/edge/mediapipe/solutions/vision/hand_landmarker/web_js
accessed 2026-07-01.

MediaPipe Gesture Recognizer for Web recognizes hand gestures in real time and
also outputs landmarks. The built-in gesture set includes Closed_Fist,
Open_Palm, Pointing_Up, Thumb_Down, Thumb_Up, Victory, and ILoveYou. Source:
https://developers.google.com/edge/mediapipe/solutions/vision/gesture_recognizer/index
accessed 2026-07-01.

Implementation implication:

- Use Hand Landmarker for continuous expressive control.
- Optionally layer Gesture Recognizer for bucket unlocks and obvious state
  changes.
- Always provide mouse/touch fallback because camera permission, lighting, and
  browser/device support can vary.
- Keep camera video hidden. The play surface should show abstract hand
  keyframes, landmarks, trails, or a stylized skeleton, but should not show the
  user's real face, hand, skin, or live camera feed.
- Clearly state that camera processing is local in the browser if that is how we
  implement it.

## Physics feasibility

### Rigid body physics

Matter.js is a 2D physics engine for the web built in JavaScript. Its API
includes bodies, constraints, composites, collision, mouse constraints, engine,
runner, and renderer modules. Source: https://brm.io/matter-js/docs/ accessed
2026-07-01.

Good fit for:

- Buckets opening
- Shapes dropping
- Bouncing objects
- Collisions with walls and each other
- Mouse/touch style dragging or repelling
- Fast MVP

Risk:

- It is rigid-body physics, not fluid physics. It can feel lively and physical,
  but it will not look like true liquid by default.

### SPH and fluid-like simulation

Smoothed Particle Hydrodynamics is a meshfree particle method used for fluid and
continuum simulation. Research sources describe it as intuitive and adaptive,
but also note that high-quality fluid results often need many particles and
special rendering approaches. Sources:

- https://arxiv.org/abs/1109.2219 accessed 2026-07-01
- https://en.wikipedia.org/wiki/Smoothed-particle_hydrodynamics accessed
  2026-07-01

Implementation implication:

- True SPH is probably too risky for the first playable version unless the game
  is specifically about fluid simulation.
- A better MVP path is "physics-inspired motion": rigid-body collisions plus
  gesture force fields, springs, damping, turbulence, and shape trails.
- SPH can remain a stretch goal or a visual mode if performance allows.

Decision: for MVP, use reliable bouncing geometry first. Matter.js is the
preferred physics direction for falling, collisions, and settling. Use Canvas or
PixiJS-style rendering for the visual layer. Keep true SPH/fluid simulation as a
post-MVP enhancement.

### WebGPU and particle simulation

WebGPU supports high-performance rendering and general-purpose GPU computation,
but MDN marks it as limited availability rather than baseline. Source:
https://developer.mozilla.org/en-US/docs/Web/API/WebGPU_API accessed 2026-07-01.

Implementation implication:

- Do not make WebGPU required for the challenge submission.
- If we experiment with GPU particles, provide Canvas/WebGL fallback.
- For a one-minute coworker game, reliability matters more than maximum physics
  realism.

## Audio feasibility

The Web Audio API provides modular audio routing through audio nodes, including
oscillators, audio buffers, gain, filters, panning, and destination output. MDN
describes it as widely available and suitable for interactive instruments.
Source: https://developer.mozilla.org/en-US/docs/Web/API/Web_Audio_API accessed
2026-07-01.

Recommended approach:

- Use Web Audio API directly for a small custom synth, or Tone.js if we want
  easier musical scheduling and scales.
- Start audio only after user interaction to satisfy browser autoplay rules.
- Map gestures to constrained musical scales so random play sounds intentional.
- Use short samples or synthesized tones to avoid large assets.
- Sound direction selected on 2026-07-01: playful synth plus percussion toy.
  Use movement for melodic synth behavior and use bucket releases, collisions,
  pinches, or sharp gestures for percussion.

Gesture-to-audio mapping candidates:

- Hand x position: pitch or pan
- Hand y position: filter cutoff or volume
- Hand speed: note density or percussion intensity
- Pinch distance: vibrato, delay, or note length
- Open palm: brighten sound
- Fist: bass hit, mute, or freeze
- Bucket unlock: add a new instrument layer

## Recommended MVP shape

This is a research recommendation, not a final decision:

1. Static browser app with one full-viewport play surface.
2. Top buckets contain visually distinct shape families.
3. First click or gesture unlocks bucket 1.
4. Shapes fall into the viewport and bounce using rigid-body physics.
5. Pointer/touch fallback controls a visible "hand aura".
6. Camera hand tracking upgrades the aura into real hand control.
7. Gestures trigger music layers and physical force fields.
8. A hand-presence-based loop creates a challenge-friendly experience without
   showing a visible timer. If no hands are detected for 10 seconds, the music
   stops and the released elements drop to the bottom.

## Design risks

- Visual overload: too many patterned bodies can become unreadable.
- Gesture frustration: hand tracking can fail in poor lighting.
- Audio chaos: unconstrained notes can sound unpleasant.
- Performance: many individual physics bodies plus hand tracking can drop frame
  rate.
- Camera permission: some reviewers may deny access.
- Privacy and comfort: showing the real camera feed can feel too personal for a
  casual coworker game.

Mitigations:

- Limit active physics objects.
- Make decorative dots/stripes render-only instead of physics bodies.
- Use a pentatonic or modal scale so generated notes harmonize.
- Add mouse/touch fallback with the same visual effect.
- Keep instructions visual and minimal.
- Render only abstract hand keyframes/landmarks, not the camera image.

## Remaining questions for technical design

- Which exact rendering library should we use: plain Canvas or PixiJS?
- Which hand-tracking package path should we use for implementation?
- Which gesture mappings should be P0 versus nice-to-have?
- Should the post-inactivity settled state show a restart-only action or also a
  visual "jam completed" message?

Resolved decisions:

- Visual direction: Option B, bold Memphis DJ stage.
- Visible countdown timer: no. The experience can still be short, but it should
  not display a timer as a primary UI element.
- Bucket lock styling: ring latch selected. User pinches the ring and slides to
  open it; opening releases the bucket's elements into the viewport.
- Hand visualization: show abstract hand keyframes/landmarks only; do not show
  the real camera feed, face, or hand video.
- Ending rule: no visible timer. End after 10 seconds without detected hands;
  music stops and released elements settle at the bottom.
- Physics/rendering: reliable bouncing geometry first. Matter.js is preferred
  for MVP physics; Canvas or PixiJS-style rendering for visuals. True SPH/fluid
  simulation stays post-MVP.

## Proposed next artifact

After the questions above are answered, convert this document into:

- `UI_STYLE.md` for final visual rules
- updated `SPEC.md` for gameplay rules
- updated `ARCHITECTURE.md` for stack and implementation plan
