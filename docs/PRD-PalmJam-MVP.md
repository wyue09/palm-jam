# Product Requirements Document: Palm Jam MVP

Created: 2026-07-01  
Status: Draft, ready for technical design  
Owner: Emma Wang

## Product Overview

**Product name:** Palm Jam

**One-line description:** Palm Jam gives users a playful audiovisual browser toy
where hand gestures unlock colorful Memphis-style shape clusters, influence
physics motion, and create music.

**Launch goal:** Build a complete playable challenge submission that feels
visually memorable, demonstrates AI-native development, and is easy for any
casual user to try.

**Primary success metric:** A new user can start playing within 10 seconds.

## Who It Is For

### Primary User

Palm Jam is for casual browser users who want a quick, playful, artistic
interaction with no setup and no learning curve.

**Their current pain:**

- Many web mini games feel visually generic.
- Gesture demos can feel technical instead of playful.
- Music toys can be hard to understand if the user has no musical skill.

**What they need:**

- A clear start action.
- Immediate visual feedback.
- A forgiving interaction model.
- Sound and motion that feel good even without expertise.

## The Problem We Are Solving

Palm Jam aims to make a short browser game feel expressive rather than ordinary.
The product combines three memorable ingredients:

- Bold Memphis-style visuals.
- Hand-driven physical motion.
- Gesture-driven music.

The experience should feel more like playing a living interactive poster than
using a conventional menu-based game.

## User Journey

### Discovery To First Use

1. User opens Palm Jam in a browser.
2. They land on an inviting start screen with a large **Start** button.
3. The start screen offers camera access for hand tracking and keeps
   pointer/touch fallback available.
4. After starting, the user enters the full-viewport play space.
5. Abstract hand keyframes or landmarks appear immediately. The real camera
   feed, face, skin, and hand video are never shown.
6. The user sees locked Memphis-style shape buckets at the top.
7. The user moves one or both hands to unlock buckets.
8. Shapes spill into the viewport, bounce, mix, and react to hand movement.
9. Gesture changes affect music, motion, or both.

### Success Moment

The user understands within seconds that they are not just watching the page;
they are playing the visuals and the sound with their hands.

## MVP Features

### Must Have For Launch

#### 1. Landing And Start Flow

- **What:** A first screen with a clear, inviting start action and optional
  camera permission flow.
- **User story:** As a user, I want to start the experience quickly so that I can
  begin playing without instructions.
- **Success criteria:**
  - [ ] User can start within 10 seconds.
  - [ ] Camera permission is requested only after explicit user action.
  - [ ] Pointer/touch fallback remains available.
- **Priority:** P0

#### 2. Abstract Hand Keyframe Visualization

- **What:** Derived hand landmarks, keyframes, trails, or stylized skeletons
  appear after start.
- **User story:** As a user, I want to see how my hand is being interpreted so
  that I understand how to influence the experience.
- **Success criteria:**
  - [ ] Abstract hand visualization appears immediately after start.
  - [ ] Real camera image, face, skin, and live hand video are not shown.
  - [ ] Pointer/touch fallback uses a related visual aura.
- **Priority:** P0

#### 3. Locked Shape Buckets

- **What:** Memphis-style shape clusters sit at the top in locked states.
- **User story:** As a user, I want the buckets to invite gesture interaction so
  that unlocking them feels physical and musical.
- **Success criteria:**
  - [ ] At least three buckets are visible in the main play space.
  - [ ] Locks communicate that hand interaction can open them.
  - [ ] Unlocking a bucket releases a distinct family of shapes.
- **Priority:** P0

#### 4. Full-Viewport Physics Playground

- **What:** Released geometric elements move through the full browser viewport
  with believable bouncing, mixing, and hand-reactive forces.
- **User story:** As a user, I want shapes to respond to my movement so that the
  page feels alive and playable.
- **Success criteria:**
  - [ ] Shapes collide with viewport boundaries.
  - [ ] Shapes respond to hand or pointer influence.
  - [ ] When the session ends, released elements drop and settle at the bottom.
  - [ ] Motion remains readable and performant.
- **Priority:** P0

#### 5. Gesture-Driven Music

- **What:** Gestures affect sound through pitch, rhythm, volume, filter,
  instrument layers, or other musical parameters.
- **User story:** As a user, I want my movement to create music so that the game
  feels like a playful instrument.
- **Success criteria:**
  - [ ] User interaction triggers audible musical response.
  - [ ] Music is constrained enough to sound intentional.
  - [ ] A mute control is available from the beginning.
- **Priority:** P0

#### 6. Two-Hand Gesture Mode

- **What:** Phase 1 supports two-hand interaction for richer control.
- **User story:** As a user, I want to use both hands so that I can create more
  expressive visual and musical changes.
- **Success criteria:**
  - [ ] Two hands can be tracked or represented when camera access supports it.
  - [ ] Two-hand input affects at least one meaningful game behavior.
  - [ ] Single-hand and pointer/touch fallback still work.
- **Priority:** P0

#### 7. Inactivity-Based Ending

- **What:** The experience ends naturally when no hands are detected for 10
  seconds.
- **User story:** As a user, I want the jam to quiet down when I stop playing so
  that the experience resolves without a visible countdown timer.
- **Success criteria:**
  - [ ] No visible timer is shown.
  - [ ] If no hands are detected for 10 seconds, the music stops.
  - [ ] Released elements drop to the bottom and settle.
  - [ ] User can restart after the settled end state.
- **Priority:** P0

### Nice To Have If Time Allows

- Beat-drop peak state using the optional navy/neon visual mode.
- End-state composition or final visual flourish.
- Lightweight onboarding animation showing how to unlock a bucket.
- Simple generated sound families per bucket.

### Not In MVP

- True SPH/fluid simulation.
- Shareable replay or screenshot export.
- Multiple visual themes.
- Scoring or leaderboard.
- Custom sound packs.
- Complex lock animations beyond a clear MVP unlock behavior.

Reason: the MVP should focus on the core promise: hand, motion, color, and sound
working together immediately.

## Look And Feel

**Design vibe:** Playful, artistic, colorful, musical, kinetic.

**Chosen style:** Bold Memphis DJ stage.

**Visual principles:**

1. Use a white or warm off-white base with saturated Memphis geometry.
2. Use black stripes, dots, and outlines as graphic anchors.
3. Keep the whole viewport as the play surface.
4. Avoid real camera imagery, heavy UI panels, and visible countdown timers.

**Key screens:**

1. **Landing/start screen:** introduces Palm Jam and starts camera or fallback
   mode.
2. **Main play space:** full-viewport physics and music interaction.
3. **End/settled state:** triggered after 10 seconds without detected hands;
   music stops and released elements settle at the bottom.

## Technical Considerations

**Platform:** Browser-based web app.

**Likely technical direction:**

- Static web app suitable for GitLab Pages.
- 2D rendering using Canvas, SVG, or a rendering library after technical design.
- Rigid-body or physics-inspired simulation for MVP.
- Hand tracking through browser camera permission.
- Web Audio API or a lightweight audio library for sound.

**Performance:**

- Initial page should load quickly enough for play to begin within 10 seconds.
- Motion should remain smooth on a normal laptop browser.
- Limit active physics bodies and render dense patterns decoratively.

**Privacy:**

- Do not display real camera feed.
- Do not show face, skin, or live hand video.
- Render only derived abstract hand landmarks/keyframes.
- Camera access must be optional and user-initiated.

**Accessibility and fallback:**

- Pointer/touch fallback must support the core play loop.
- Mute must be available from the beginning.
- Avoid nonstop flashing or overwhelming motion.

## Success Metrics

| Metric | Target | Measure |
| --- | ---: | --- |
| Time to play | Under 10 seconds | Manual test from first load to first interaction |
| First reaction | User unlocks a bucket and sees/hears response | Manual playtest |
| Privacy expectation | No real camera feed shown | Manual visual check |
| Fallback coverage | Pointer/touch can complete core loop | Manual test |
| Natural ending | No hands for 10 seconds stops music and settles elements | Manual test |

## Quality Standards

Palm Jam will not accept:

- Placeholder content in final submission.
- A game that only works with camera access.
- Real camera feed shown in the play surface.
- A visible timer as the main game structure.
- Half-working audio or gesture features included as if complete.
- Visual clutter that makes interaction unreadable.

## Constraints And Assumptions

**Budget:** Keep tools and runtime services minimal; prefer free browser-native
or static-hosting-compatible options.

**Timeline:** Challenge timeline not fixed in this PRD.

**Team:** Solo build with AI assistance.

**Assumptions:**

- Users will try the experience casually and briefly.
- A memorable interaction matters more than a complex scoring system.
- Camera access may be denied, so fallback interaction is required.
- Two-hand tracking may vary by device and lighting, so the MVP must degrade
  gracefully.

## Open Questions

No open MVP questions at this stage. Technical details will be refined in the
technical design document.

Resolved:

- MVP bucket lock interaction: ring latch.
- Ring latch behavior: attract attention on entry with a small pulse/wiggle,
  then let the user pinch the ring and slide to open the latch. Once opened, the
  bucket releases its elements and they fall into the viewport.
- Sound direction: a combination of playful synth and percussion toy. Movement
  should create melodic synth tones, while bucket releases, collisions, and
  sharper gestures should trigger percussive sounds.
- Ending rule: no visible timer. If no hands are detected for 10 seconds, the
  music stops and released elements drop to the bottom into a settled end state.
- MVP physics/rendering direction: use reliable bouncing geometry first.
  Matter.js is the preferred physics direction for falling, collisions, and
  settling. Use Canvas or PixiJS-style rendering for the visual layer. Keep true
  SPH/fluid simulation as a post-MVP enhancement.

## Launch Strategy

**Soft launch:** share the hosted GitLab Pages link for quick playtests.

**Feedback plan:** ask 5-10 users to try without explanation and answer:

- Could you start quickly?
- Did you understand what your hand controlled?
- Did the visuals feel playful and artistic?
- Did the sound feel connected to your movement?
- Was anything confusing or uncomfortable?

## MVP Definition Of Done

The MVP is ready when:

- [ ] All P0 features are functional.
- [ ] Start-to-play time is under 10 seconds in a normal browser.
- [ ] Camera permission flow works and fallback interaction works.
- [ ] Abstract hand visualization appears without showing live camera imagery.
- [ ] At least three shape buckets can be unlocked.
- [ ] Released shapes respond to physics and hand/pointer influence.
- [ ] Gesture interaction changes music.
- [ ] Mute is available from the beginning.
- [ ] With no hands detected for 10 seconds, music stops and elements settle at
  the bottom.
- [ ] README, SPEC, ARCHITECTURE, and RETROSPECTIVE match the implementation.
- [ ] Hosted version is deployed and playable.

## Next Steps

1. Review and approve this PRD.
2. Create the technical design document.
3. Update `SPEC.md` and `ARCHITECTURE.md`.
4. Implement the MVP with AI assistance.
5. Test locally and with a small user group.
6. Deploy and verify the hosted playable link.
