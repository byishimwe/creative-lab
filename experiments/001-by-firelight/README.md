# By Firelight

Creative Lab · Experiment 001 · Published November 9, 2026

## Live Experience and Posts

- **Public experience:** [Explore By Firelight](https://creative-lab-byishimwe.vercel.app/experiments/001-by-firelight/)
- **LinkedIn publication:** [Watch the showcase](https://lnkd.in/p/dsknHD8b)
- **X publication:** [Watch the showcase](https://x.com/byishimwe/status/2119888913162547598)
- **Source:** [Creative Lab](https://github.com/byishimwe/creative-lab/tree/main/experiments/001-by-firelight)
- **Direct route:** `/experiments/001-by-firelight/`
- **Local URL:** [http://localhost:5173/experiments/001-by-firelight/](http://localhost:5173/experiments/001-by-firelight/)

## Concept

A wooden shadow theatre stands on a dark table. Strike a match and use its light to find the flowers, the traveler on the bridge, and the pavilion in the paper scenery.

## Creative Direction

The theatre reads like a small paper diorama on a dark wooden tabletop. Warm firelight reveals details gradually. The wide view pairs the title and matchbox with the theatre, while the close view gives the flame and scenery the frame. Self-hosted [Newsreader and IBM Plex Mono](assets/fonts/) set the display and interface text. Their licenses are included with the fonts.

## Interaction Design

Only successful ignition consumes a match. Each flame burns for up to 24 seconds of active play, and the clock pauses when the page is hidden or frozen or the WebGL context is lost. Linger near a landmark to discover it. Partial progress and completed discoveries carry across matches within the same run.

The camera starts wide. After ignition, it moves in as the matchbox slides out of view. If a flame goes out with matches remaining, the camera returns wide and the box slides back into place. **Take Another Match** becomes available when the view settles.

- **The Night Kept a Garden.** Discover all three landmarks before the last flame runs out to illuminate the whole theatre.
- **Some Things Stayed in the Dark.** If the third flame goes out first, the finale retains the landmarks you discovered.

Both finales play in close view before the camera returns wide and the ending title appears. **Begin Again** restores all three matches and clears discoveries while retaining the sound preference.

### Controls

| Input | Controls |
| --- | --- |
| Mouse | Click the matchbox, then press and drag along the striker. Move the lit match over the theatre and linger near a landmark. |
| Touch | Tap the drawer, then press and swipe along the striker. Touch and drag across the theatre to move the lit match. |
| Keyboard | Tab to **Take a Match** and activate it, then activate **Strike a Light**. Focus moves to the stage. Use the arrow keys or WASD to move the flame, or press **1**, **2**, or **3** to aim at the flowers, bridge, or pavilion. |

## Technical Architecture

React Three Fiber renders an orthographic WebGL scene. A shader composites the [reference image](assets/shadow-theatre-reference.png) for the tabletop, matchbox, and theatre, including changing light and discovery traces. The held match, flame, sparks, and smoke are rendered in real time. The headlines and controls are HTML, and sound is synthesized locally after interaction.

The [lit-match favicon](match.svg) is an SVG, and the [gallery cover](../../public/covers/001-by-firelight.webp) is a capture of the rendered finale.

## Notable Decisions

- A landmark takes sustained light to register. A passing sweep can reveal details without immediately counting them as discoveries.
- The camera, matchbox, and pointer mapping share the same framing, keeping the striker and flame aligned with the artwork as the view changes.

## Accessibility and Performance

The controls are native buttons with visible keyboard focus. The stage has a screen-reader description with keyboard instructions. A live status region announces remaining matches, discovered landmarks, and the ending. **Sound** is a toggle with an announced state. Reduced-motion mode uses immediate camera changes and less animated effects. The canvas renders on demand and caps its device pixel ratio at 1.5.

## Local Development

From the repository root:

```sh
npm ci
npm run dev
```

Open [localhost:5173/experiments/001-by-firelight/](http://localhost:5173/experiments/001-by-firelight/). For a production check, run `npm run check`, `npm run build`, then `npm run preview` and open the same path on the preview server.

The [experiment metadata](metadata.json) retains numeric ID `1` (experiment 001) and slug `001-by-firelight`. This experience was publicly released on November 9, 2026, with its live demo and social posts recorded.

## Retrospective

The matchbox remained visible at the edge of the early close framing. The final transition slides the box and its shadow completely out of view, then brings them back along the same path for the next strike.
