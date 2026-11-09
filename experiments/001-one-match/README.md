# ONE MATCH

Creative Lab · Experiment 001

One Match is a tabletop study of temporary light. Draw one of three matches from its sleeve and strike along the rough strip. Carry the flame across the plate and linger over the root, leaf and bloom. Each study leaves a copper trace. When the last trace is found, the connecting stems and the rest of the print emerge. If the third match runs out first, the print resolves with the discoveries the visitor actually made.

## Controls

- **Mouse** — press the matchbox, then drag along its textured strip with the pointer held down. Once lit, move the mouse over the plate.
- **Touch** — tap the drawer, then press and swipe along the strip. Touch and drag on the plate to carry the burning match.
- **Keyboard** — activate **Take a match**, then **Strike a light**. Focus moves to the specimen table. Use arrow keys or WASD to carry the light, or use 1, 2 and 3 to move directly to the three studies.
- **Sound** and **Begin again** are available as native buttons. Replay preserves the sound preference and clears the artwork, gesture, match inventory and particles.

A successful strike uses a match. A short or interrupted scrape leaves the same unlit match in hand. Each flame lasts approximately 24 seconds of active time, and partial engravings persist across matches. The clock pauses when the browser hides or freezes the page or when WebGL is interrupted. The browser’s reduced-motion setting suppresses smoke, reduces ignition motion and shortens the final reveal.

## Rendering

The tabletop, matchbox and match use Three.js geometry and local materials. The match head drives the light, flame, smoke source and plate reveal. Sparks and smoke continue in world space after emission. The directional light casts stationary tabletop shadows, and the moving flame adds local illumination.

The botanical artwork is drawn in Canvas from seeded paths. Four coverage channels contain the root, leaf, bloom and connecting stems. The light and persistent reveal read the same ink coverage. Both the artwork generator and discovery logic use the plate coordinates in `interaction/stageLayout.ts`. The two 1280 × 1280 botanical textures total about 17 MiB in uncompressed GPU storage with mipmaps. The scene draws on demand when idle. The sound is synthesized locally after a user gesture.

## Run locally

```sh
npm ci
npm run dev
npm run check
npm run build
npm run preview
```

Open `/experiments/001-one-match/` from the development or preview server. The gallery cover is cropped from a browser capture of the final composition. The experiment is recorded as a draft and appears in the development gallery.
