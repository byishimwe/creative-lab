# By Firelight

Creative Lab · Experiment 001 · Draft

A wooden shadow theatre stands on a dark table. Strike a match and use its light to find the flowers, the traveler on the bridge, and the pavilion in the paper scenery.

## The Three Matches

Only successful ignition consumes a match. Each flame burns for up to 24 seconds of active play, and the clock pauses when the page is hidden or frozen or the WebGL context is lost. Linger near a landmark to discover it. Partial progress and completed discoveries carry across matches within the same run.

The camera starts wide. After ignition, it moves in as the matchbox slides out of view. If a flame goes out with matches remaining, the camera returns wide and the box slides back into place. **Take Another Match** becomes available when the view settles.

- **The Night Kept a Garden.** Discover all three landmarks before the last flame runs out to illuminate the whole theatre.
- **Some Things Stayed in the Dark.** If the third flame goes out first, the finale retains the landmarks you discovered.

Both finales play in close view before the camera returns wide and the ending title appears. **Begin Again** restores all three matches and clears discoveries while retaining the sound preference.

## Controls and Accessibility

| Input | Controls |
| --- | --- |
| Mouse | Click the matchbox, then press and drag along the striker. Move the lit match over the theatre and linger near a landmark. |
| Touch | Tap the drawer, then press and swipe along the striker. Touch and drag across the theatre to move the lit match. |
| Keyboard | Tab to **Take a Match** and activate it, then activate **Strike a Light**. Focus moves to the stage. Use the arrow keys or WASD to move the flame, or press **1**, **2**, or **3** to aim at the flowers, bridge, or pavilion. |

The controls are native buttons with visible keyboard focus. The stage has a screen-reader description with keyboard instructions. A live status region announces remaining matches, discovered landmarks, and the ending. **Sound** is a toggle with an announced state. Reduced-motion mode uses immediate camera changes and less animated effects.

## Rendering and Assets

React Three Fiber renders an orthographic WebGL scene on demand. A shader composites the [reference image](assets/shadow-theatre-reference.png) for the tabletop, matchbox, and theatre. It handles the changing light, discovery traces, and finales. The held match, flame, sparks, and smoke are rendered in real time. The headlines and controls are HTML, and sound is synthesized locally after interaction.

[Newsreader and IBM Plex Mono](assets/fonts/) are self-hosted for display and interface text, respectively. The directory includes the font licenses. The [lit-match favicon](match.svg) is an SVG, and the [gallery cover](../../public/covers/001-one-match.webp) is a capture of the rendered finale.

## Run Locally

From the repository root:

```sh
npm ci
npm run dev
```

Open [localhost:5173/experiments/001-one-match/](http://localhost:5173/experiments/001-one-match/). For a production check, run `npm run check`, `npm run build`, then `npm run preview` and open the same path on the preview server.

The [experiment metadata](metadata.json) retains numeric ID `1` (experiment 001) and slug `001-one-match`. Publication status stays `draft` until the public demo and post are verified.
