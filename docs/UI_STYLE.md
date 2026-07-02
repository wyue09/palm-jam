# Palm Jam UI Style

## Direction

Palm Jam uses a bold Memphis DJ stage style: playful, artistic, saturated, and
immediately visual. The screen should feel like an interactive music poster that
comes alive when the player releases shape clusters and moves their hand.

The whole browser viewport is the play surface. UI controls should stay minimal
so the geometric motion and gesture interaction remain the focus.

## Visual Principles

- Use a bright white or warm off-white base.
- Use saturated geometric elements inspired by Memphis collage.
- Treat black as a graphic anchor through stripes, dots, outlines, shadows, and
  contrast marks.
- Favor flat 2D shapes, crisp vector edges, thick arcs, and expressive patterns.
- Keep the composition energetic but readable.
- Avoid photorealism, glass effects, heavy gradients, 3D plastic, and dashboard
  panels.

## Palette

Core colors:

- Warm white: `#FFF9EA`
- Ink black: `#111111`
- Hot pink: `#FF4F8B`
- Cyan: `#20C7E5`
- Yellow: `#FFD21E`
- Orange: `#FF8A1C`
- Green: `#10C76F`
- Blue: `#2F80ED`
- Lavender accent: `#B890FF`

Optional peak-state accent:

- Night navy: `#071A3A`

Use navy only for a special beat-drop or peak visual state, not as the default
background.

## Shape Language

Primary elements:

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

Implementation note: large pieces can become physics bodies. Dense dot grids,
stripe fields, and tiny marks should usually be decorative render layers rather
than individual physics bodies.

## Bucket And Lock Direction

Buckets should not feel like realistic containers. They should feel like
Memphis-style shape clusters waiting to be released.

The lock state needs a dedicated design pass before implementation. Current
direction:

- Each locked bucket should have a visible hand-reactive affordance.
- The lock should imply "hover, pinch, open palm, or hold your hand here."
- Unlocking should feel physical and musical: the lock responds, pulses, opens,
  then the shapes spill into the viewport.
- Avoid tiny padlock icons as the only signal; they may feel too generic and not
  gesture-driven enough.

Chosen MVP lock concept:

- Ring latch. The latch should pulse or wiggle when the user first enters the
  game to draw attention.
- The user should be able to pinch the ring and slide it open.
- When the latch opens, the bucket releases its elements and the shapes fall
  into the viewport.
- The latch should look playful and physical, not like a generic security icon.

## Motion

Motion should feel bouncy, musical, and responsive:

- Bucket release: snappy, surprising, and satisfying.
- Shapes: collide, bounce, drift, and respond to hand force fields.
- Gesture aura: visible enough to explain hand influence without showing a
  literal camera feed.
- Hand visualization: show abstract hand keyframes, landmarks, trails, or a
  stylized skeleton so the player understands tracking. Do not show the real
  camera image, face, skin, or live hand video on the play surface.
- Beat response: rings, trails, pulses, or scale changes tied to sound events.

Avoid making every element move constantly at the same intensity. Use stillness
and clustering so the screen remains readable.

MVP technical motion direction:

- Use reliable rigid-body or physics-inspired bouncing geometry first.
- Matter.js is the preferred physics direction for falling, collisions, and
  settling.
- Use Canvas or PixiJS-style rendering for visual polish.
- Keep true SPH/fluid simulation as a later enhancement, not an MVP dependency.

## Game UI

Keep UI text and controls minimal:

- Title: `Palm Jam`
- Primary action: start/restart
- Mute control
- Camera/gesture enable control if hand tracking is optional

No visible countdown timer. The experience ends when no hands are detected for
10 seconds. At that point, the music stops and released elements drop to the
bottom into a settled visual end state.

## Audio Feel

The game should sound playful even when the player has no musical skill:

- Use constrained scales for generated notes.
- Map gestures to clear musical changes: pitch, pan, filter, volume, rhythm, or
  instrument layers.
- Bucket unlocks can add new instruments or sound families.
- Provide mute from the beginning.

Chosen sound direction:

- A combination of playful synth and percussion toy.
- Hand movement should produce melodic, bright, toy-like responses: soft
  kalimba/marimba tones for lead motion and restrained rubber-bass pulses for
  groove motion.
- Bucket releases, collisions, taps, pinches, and sharper gestures should create
  percussive accents.
- The result should feel musical and forgiving, not like a professional DJ mixer.

## End State

- Do not show a countdown timer.
- If no hands are detected for 10 seconds, stop the music.
- Let all released elements drop to the bottom and settle.
- Show a restart affordance after the settled state.
- The end should feel like the jam naturally quieted down, not like a failure.

## Accessibility And Fallbacks

- Pointer/touch should provide the same core interaction as hand tracking.
- Hand tracking should enhance the experience, not be the only way to play.
- Camera permission should be optional and clearly framed.
- If camera tracking is enabled, keep the camera feed hidden or offscreen. Render
  only derived abstract hand landmarks/keyframes in the Memphis visual style.
- Motion should remain comfortable; avoid nonstop full-screen flashing.
