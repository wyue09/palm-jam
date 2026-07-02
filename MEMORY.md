# System Memory & Context
<!--
AGENTS: Update this file after every major milestone, structural change, or
resolved bug. Do not delete historical context if it is still relevant.
Compress older completed items when the file grows.
-->

## Active Phase & Goal

**Current Task:** Hand physics now supports stronger scoop/carry interaction so
elements feel more directly playable with one or two hands.

**Current Goal:** Continue from a working browser prototype toward MVP polish,
manual camera QA, and eventual GitLab Pages deployment.

**Next Steps:**

1. Manually test camera permission allowed/denied, one-hand tracking, two-hand
   mode, hover release, mute, restart, and the 10-second no-input settling rule.
2. Polish hover affordance and hand guidance if pointing at buckets is not
   obvious enough.
3. Listen-test the mallet/bass hand layer on real speakers/headphones and tune
   density, brightness, and two-hand energy thresholds.
4. Verify company-hosted GitLab Pages settings and runner availability.
5. Prepare deployment config when the user approves deployment work.

## Architectural Decisions

- 2026-07-01 - Product name is Palm Jam.
- 2026-07-01 - Build a browser-only static app suitable for GitLab Pages.
- 2026-07-01 - Use Vite + TypeScript for the app shell.
- 2026-07-01 - Use PixiJS for polished full-screen 2D rendering.
- 2026-07-01 - Use Matter.js for rigid-body falling, bouncing, collisions, and
  settling.
- 2026-07-01 - Use MediaPipe Hand Landmarker for two-hand tracking.
- 2026-07-01 - Serve MediaPipe wasm files and `hand_landmarker.task` locally
  from `public/mediapipe/` so camera startup does not depend on runtime CDN
  access.
- 2026-07-01 - Lazy-load hand tracking after Start and split vendor chunks so
  the production build has no Vite chunk-size warning.
- 2026-07-01 - Use Tone.js/Web Audio for playful synth and percussion.
- 2026-07-01 - Use pointer/touch fallback for the core loop.
- 2026-07-01 - Do not show the real camera feed; show only abstract hand
  keyframes/landmarks/trails.
- 2026-07-01 - Bucket release changed from pinch-and-slide latch to
  hover/point-to-release because the real hand interaction felt buggy.
- 2026-07-01 - Buckets map one-to-one to graphic categories: squiggles, rings,
  triangles, and dots.
- 2026-07-01 - Bottom Memphis decorations double as Matter.js collision
  surfaces.
- 2026-07-01 - During active play, shapes should keep bouncing like bouncy toy
  balls; only the no-hand settling state should damp them at the bottom.
- 2026-07-01 - Hand physics now uses palm, fingertip, and joint landmarks so
  falling elements react to the visible abstract hand skeleton.
- 2026-07-01 - Falling graphics should avoid heavy black block borders; use a
  mix of solid, thin-line, thick-line, and outline variants.
- 2026-07-01 - Released dots should vary more dramatically in size, and bucket
  previews should use saturated colors with denser, varied mini collections.
- 2026-07-01 - Added a dotted triangle as a mid-canvas Memphis bumper so shapes
  can visibly bounce against a reference-style pattern, not only bottom forms.
- 2026-07-01 - No visible timer. End after 10 seconds with no detected hands,
  stop music, and let shapes settle at the bottom.
- 2026-07-01 - Audio/gesture rule changed from one-to-one beeps to a playful
  jam model: hover charges bucket previews, release creates a short flourish,
  one hand paints pentatonic melody/filter brightness, pinch/click creates
  impact hits, and two-hand spread controls energy, bass pulses, and bloom/drop
  accents.
- 2026-07-01 - Audio interaction pass made bucket sounds distinct: Squiggles
  uses bendy melody/plucks, Rings uses bass/tom pulses, Triangles uses bright
  chimes, and Dots uses poppy noise/pluck bursts. Released buckets now unlock
  active sound layers; right hand biases toward melody/chime gestures, left
  hand biases toward bass/rhythm/pop gestures, pointer mode combines both, and
  pinch accents differ by hand role while preserving safe Tone.js scheduling.
- 2026-07-01 - Bucket visual model changed from labeled solid category cards to
  transparent Memphis glass globes. Contents are visible inside each globe,
  name tags are removed, and only the bottom latch uses a thick ink outline.
  Pointer click/tap and hand hover both trigger the same release path: latch
  doors open and shapes pour downward from the bottom opening.
- 2026-07-01 - Glass bucket refinement: removed extra white ray highlights,
  removed inner light-blue reflection circles, changed latch doors to slide
  horizontally left/right, removed the extra straight black lines from the
  triangle bucket, and switched globe previews to scaled variants of the real
  released shape specs.
- 2026-07-01 - Glass bucket final staging: removed per-bucket halftone
  backdrops, kept the globe outline light and glassy, kept thick ink only on
  the bottom latch, staged real release-shape variants inside each globe, and
  fixed Pixi preview transforms so shape contents stay visually inside their
  own buckets instead of drifting toward the page origin.
- 2026-07-01 - Fixed repeated play-surface freezes by caching Pixi bucket label
  text instead of destroying and recreating text objects every frame; reduced
  hand tracking cadence from roughly 15 fps to roughly 9 fps to lower
  real-camera main-thread pressure.
- 2026-07-01 - Game entry was temporarily changed to pointer-first while
  debugging freezes. Start no longer auto-loaded MediaPipe/camera during that
  stabilization window; the HUD Hands button was the explicit camera opt-in.
- 2026-07-01 - Hand mode stabilization initially reduced camera load to
  480x270/15fps, used the MediaPipe CPU delegate to avoid competing with Pixi
  rendering, sampled hand detection every 140ms, and temporarily disabled
  camera back to pointer mode if detection repeatedly blocked the frame loop.
- 2026-07-01 - Runtime freeze follow-up: restored hand detection cadence to
  140ms for better responsiveness, forced Pixi canvas rendering to 1x with
  antialiasing off for high-DPI stability, throttled static bucket redraws, and
  throttled Tone.js continuous parameter ramps so pointer-only play does not
  accumulate audio automation work.
- 2026-07-01 - Hand-mode freeze follow-up: moved MediaPipe detection out of the
  Pixi animation tick and into an idle/backoff detection loop. Rendering now
  reads the latest hand frame instead of calling `detectForVideo` during every
  game tick; slow detections back off their sampling interval before the render
  loop locks.
- 2026-07-01 - Fixed third-bucket pointer freeze: the Triangles bucket uses the
  sparkle audio path, which could schedule rapid overlapping Tone starts on a
  monophonic accent synth and throw `Start time must be strictly greater than
  previous start time`. Accent is now polyphonic, audio triggers use monotonic
  safe start times, and the smoke suite covers Triangles release.
- 2026-07-01 - Fixed hand/pointer mode flapping: once camera is active, passive
  mouse movement no longer overrides hand mode. Camera frames are held for
  1100ms to bridge idle/backoff detection intervals, and pointer fallback only
  takes over during an intentional press/touch.
- 2026-07-01 - Removed automatic hand-to-pointer fallback during active hand
  mode. Slow hand detection now only backs off its sampling interval; the input
  source remains camera through detection gaps instead of switching back and
  forth.
- 2026-07-01 - Final audio/visual/hand polish: confirmed there are no external
  audio assets, kept Tone.js trigger scheduling behind safe wrappers, restored
  sharp 2x Pixi rendering, and restored higher-quality MediaPipe settings with
  960x540/30fps camera input, 66ms base detection cadence, and GPU-first
  initialization with CPU fallback.
- 2026-07-02 - Implemented the Memphis Toy Band audio model as typed source
  data. Buckets now have explicit band roles: Squiggles melody, Rings
  bass/pulse, Triangles harmony/sparkle, and Dots rhythm. Audio engine behavior
  uses those roles for hover previews, unlock flourishes, hand-led phrases,
  unlocked active layers, collision accents, and per-role rate budgets.
- 2026-07-02 - Added a shared hidden harmony model for the Memphis Toy Band.
  Pitched gestures, previews, release flourishes, collision accents, active
  layers, bass pulses, and sparkle tones now draw from a C6/9 -> Am7 -> F6/9
  -> Gsus progression instead of independent bucket note rows. General
  hand-conductor notes are suppressed until the first bucket opens, leaving only
  bucket hover previews before release.
- 2026-07-02 - Hand-conductor audio changed from clicky note bursts to sustained
  toy bowed strings after the first bucket release. The right/lead hand drives a
  violin-like synth voice, the left/rhythm hand drives a cello-like synth voice,
  and MediaPipe finger landmarks now shape bow pressure, brightness, vibrato,
  harmony, shimmer, spread, damping, and pizzicato accents. Pointer fallback uses
  motion and press-derived expression defaults.
- 2026-07-02 - Bowed-string balance pass: raised the toy violin/cello voices,
  split their parameter throttles so one hand does not block the other, moved
  noise through a quieter bus, reduced Dots active-layer density, and removed
  repeated held-pinch noise so two-hand play does not spike into loud dot-like
  ticking.
- 2026-07-02 - Replaced the rejected violin/cello hand-conductor approach with
  short, soft mallet and rubber-bass voices. Lead/right-hand movement now plays
  kalimba/marimba-like tones shaped by finger spread and fingertip motion, while
  rhythm/left-hand movement adds a quieter rubber bass pulse. This keeps finger
  movement musically relevant without sustaining distracting bowed tones.
- 2026-07-02 - Hand physics upgraded from mostly fan-like repulsion to a
  controllable soft scoop model. Nearby elements can be gathered into a
  palm/fingertip pocket, inherit hand velocity for lift/carry motion, and be
  collected between two hands; pointer fallback receives the same scoop behavior
  around the pointer. The first pass was too subtle, so the scoop radius,
  velocity inheritance, lift, and two-hand gather force were increased to make
  the interaction visibly easier to succeed at. Follow-up debugging found two
  causes of weak real-camera feel: held camera frames were zeroing hand velocity
  between MediaPipe detections, and palm/joint repulsion was fighting the scoop
  pocket. Held frames now preserve a short decaying velocity and scoop capture
  suppresses most local repulsion. After playtesting, the first obvious scoop
  pass was reduced slightly so shapes still gather and lift but do not travel as
  far away from the hands.
- 2026-07-01 - Game entry restored to camera-first. Clicking Start now starts
  audio and hidden MediaPipe hand tracking from the same user action, with
  pointer mode activated as the fallback if camera/model startup fails. The HUD
  Hands button becomes a retry control only after camera startup failure.
- 2026-07-01 - True SPH/fluid simulation is a post-MVP stretch goal.
- 2026-07-01 - No backend, database, auth, payment, analytics, or LLM gameplay
  features for MVP.

## Known Issues & Quirks

- Phase 1 source code exists and runs as a Vite + TypeScript static browser app.
- GitLab Pages details must be verified on the company-hosted GitLab instance
  before final deployment.
- Camera tracking reliability depends on browser, device, lighting, and user
  posture, so fallback and smoothing are required.
- Audio autoplay rules require sound to start only after user interaction.
- Automated tests use fake camera startup and pointer fallback. They verify
  MediaPipe can initialize and video stays hidden, but cannot prove real camera
  tracking quality.
- `npm install` reported dependency audit issues. Do not run force fixes without
  reviewing impact on the browser-game stack.
- The repository has uncommitted documentation files. Do not commit or push
  without explicit user confirmation.

## Completed Phases

- [x] Repository initialized and connected to company-hosted GitLab.
- [x] Required challenge deliverable files scaffolded.
- [x] Concept research created.
- [x] UI style direction selected: Bold Memphis DJ stage.
- [x] PRD created for Palm Jam MVP.
- [x] Technical design created for Palm Jam MVP.
- [x] Architecture document updated with selected stack.
- [x] Agent workspace files instantiated from Part 4 template.
- [x] Source code scaffold.
- [x] Playable skeleton.
- [x] Gesture vertical slice.
- [x] Browser smoke tests and screenshots added.
- [x] Local MediaPipe assets and production bundle split added.
- [x] Hover release, four category buckets, decorative bumpers, and bouncy
  active-play physics added.
- [ ] MVP content complete.
- [ ] GitLab Pages deployment verified.
