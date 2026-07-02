# Palm Jam

Palm Jam is a playful browser mini game for the AI-Native Development
Challenge. It turns the whole page into a Memphis-inspired audiovisual toy:
players point at category buckets, spill colorful geometric pieces, and influence
the moving shapes and music with hand motion or pointer fallback.

## Playable build

Play Palm Jam on GitLab Pages:

http://emma-wang-palm-jam-06b315.pages.git.ringcentral.com/

Camera-capable HTTPS build on GitHub Pages:

https://wyue09.github.io/palm-jam/

## Project overview

The repository contains the game source code plus the required challenge
deliverables:

- `README.md` - project overview, screenshots, setup, and run instructions
- `SPEC.md` - game rules, scope, functional requirements, and acceptance criteria
- `ARCHITECTURE.md` - stack, system overview, design decisions, and AI workflow
- `RETROSPECTIVE.md` - AI-native workflow reflection and reusable lessons

Planning documents live in `docs/`, including the PRD, technical design, UI
style guide, concept research, and screenshots.

## Game description

The player starts from an inviting landing screen, grants camera access if
available, then enters a full-viewport play surface immediately while camera
tracking finishes in the background. Four Memphis-style buckets sit at the top
of the screen: squiggles, rings, triangles, and dots. Pointing or hovering over
a bucket releases that category of shapes into a Matter.js physics world.

The real camera feed is never displayed. When camera tracking is active, the
game draws only abstract hand landmarks, trails, and keyframes. One-hand motion
pushes nearby shapes and changes the synth voice. The visible abstract hand
skeleton also acts like a soft physics field, so elements react around palms,
fingertips, and joints. Two-hand motion controls the jam energy and percussion
density. Decorative geometric bumpers, including a dotted triangle and bottom
forms, act as real collision surfaces, so released elements bounce around like
toy balls during active play. If no active hand or pointer input is detected for
10 seconds, the music stops and the shapes settle.

## Screenshots

![Palm Jam landing desktop](docs/screenshots/phase1-landing-desktop.png)

![Palm Jam gameplay desktop](docs/screenshots/phase1-gameplay-desktop.png)

![Palm Jam landing mobile](docs/screenshots/phase1-landing-mobile.png)

## Setup instructions

Requirements:

- Node.js 20 or newer is recommended.
- A modern browser with WebGL and Web Audio support.
- A camera is optional. Pointer/touch fallback works without camera access.

Install dependencies:

```bash
npm install
```

No environment variables are required for local development.

## Run instructions

Start the local development server:

```bash
npm run dev
```

Then open:

```text
http://localhost:5173/
```

Useful validation commands:

```bash
npm run typecheck
npm run lint
npm test
npm run test:e2e
npm run build
```

The production build is emitted to `dist/`:

```bash
npm run build
```

GitLab Pages serves the production build from the `pages` CI job.
