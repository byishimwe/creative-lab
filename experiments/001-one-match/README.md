# ONE MATCH · Shadow Theatre

Creative Lab · Experiment 001

A wooden theatre stands on a dark table. Draw a match, strike it, and carry the light into the paper scenery. Find the flowers, the traveler on the bridge, and the pavilion. Discover all three and the stage lights from within. If the third match runs out first, the theatre retains only the landmarks you discovered.

## Controls

- **Mouse** — press the matchbox, then drag along its textured strip. Once lit, move the flame over the theatre and linger near a landmark.
- **Touch** — tap the drawer, then press and swipe along the strip. Touch and drag on the theatre to carry the light.
- **Keyboard** — activate **Take a match**, then **Strike a light**. The table receives focus. Use arrows or WASD to carry the light, or press 1, 2 or 3 for the flowers, bridge and pavilion.
- **Sound**, **Revisit** and **Begin again** are native buttons. Replay preserves the sound preference.

Only a successful strike uses a match. Each match lasts about 24 seconds of active time. Discovery progress persists across matches. The active clock pauses while the browser hides or freezes the page or WebGL is interrupted.

## Rendering

The supplied reference PNG is the visual source for the tabletop, matchbox and theatre. A screen-space shader samples the original composition and controls the darkness, moving firelight, discovery traces and finale. It replaces the lettering in the image with nearby wood so the visible title, hints and controls remain live and accessible. The shader relocates the matchbox for portrait screens and masks spent matches from the drawer.

The held match, flame, sparks and smoke are still rendered in real time. Screen rays intersect the match carry plane, and landmark hit areas are calibrated to the flowers, bridge and pavilion in the image. The renderer draws on demand when idle. Audio is synthesized locally after a user gesture.

## Run locally

```sh
npm ci
npm run check
npm run build
npm run preview
```

Open `/experiments/001-one-match/`. The experiment is a draft, and the cover is captured from the rendered finale.
