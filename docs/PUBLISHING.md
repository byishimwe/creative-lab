# Publishing checklist

## The 100-minute morning

| Kigali time | Work |
| --- | --- |
| 06:00–06:08 | Open prepared brief; decide the one essential moment |
| 06:08–06:33 | Build a working core implementation (AI-assisted when useful) |
| 06:33–06:55 | Direct composition, motion and interaction |
| 06:55–07:15 | Protected break |
| 07:15–07:30 | Finish visual polish |
| 07:30–07:40 | Browser QA, resizing, pointer/keyboard checks, console |
| 07:40–07:52 | Verify deployment and capture the strongest moment |
| 07:52–08:00 | Publish and record evidence |

This is an initial time budget, not permission to publish unfinished work. Scope the idea down when quality cannot be achieved in the available time. Don't use Saturday Personal Projects as automatic overflow.

## Technical gate

- Direct local experiment URL loads; no fatal console error.
- Signature interaction works and can be understood without an instruction-heavy UI.
- On small screens the central idea remains usable or has an intentional fallback.
- Focusable controls are keyboard accessible; reduced motion is considered.
- Images, fonts, GLB assets and other media have legitimate licenses and avoid unnecessary heavy downloads.
- `npm run check` and `npm run build` pass after `npm ci`. Use `npm run preview` to check the built experiment route.

## Creative gate

- Distinct visual/conceptual idea from previous days.
- Composition is intentional, not a generic AI starter.
- Timing, easing, interaction and transitions have been art-directed.
- The best moment is visually compelling even when seen briefly in a feed.
- A polished small effect counts; unfinished large pages do not.

## Publishing sequence

1. Finish the artwork and replace starter copy and visuals. Check the title and description in `metadata.json` and the experiment HTML. If the gallery uses a cover, confirm that its file exists in `public/covers/`.
2. Merge through the normal review process and deploy to the intended public host. Verify that the direct experiment URL loads and that the signature interaction works there.
3. Capture the artwork in use if the post benefits from it. Publish the post on your chosen platform and verify its public URL.
4. From the repository root, run `npm run lab:record -- --slug <slug> --demo <public-demo-url> --post <public-post-url>` with the verified links. Commit and push the metadata update, then verify the entry in the production gallery after redeployment.
5. Record a short creative or technical lesson in your existing project notes.

`lab:record` checks the URL format and writes the links, `publishedAt` as the time of recording, and `status: published`. Verify that the URLs are publicly reachable before running it. Deployment and posting happen separately.

Keep `status: draft` until both public URLs are verified. A verified demo can be recorded in `demoUrl` while `postUrl` and `publishedAt` remain `null`. Draft routes are still built even when their cards are absent from the production gallery. See [By Firelight's release links](../experiments/001-by-firelight/README.md#live-experience-and-posts) for a published example.

### What is counted?

One **distinct completed working project** and one **corresponding same-day public post**. Compare the planned project date with the actual post date in Africa/Kigali. Use the post itself as evidence, since `publishedAt` records when the links were entered.

## Troubleshooting

- **404 after adding a new experiment.** Check that the folder has `index.html`, then restart `npm run dev` so Vite discovers it.
- **A published entry is missing from the gallery.** Verify the metadata and confirm the production deployment includes the metadata commit. Draft entries appear in the development gallery.
- **CSS missing:** ensure the generated `main.tsx` imports `./styles.css` and `styles.css` imports `../../src/styles/global.css`.
- **WebGL is black:** check browser console/WebGL support and inspect `<Canvas>` dimensions, camera and lighting; don't add more postprocessing until it renders correctly.
- **Overlay blocks 3D interaction:** keep the overlay wrapper `pointer-events-none` and only button/link regions `pointer-events-auto`.
- **Build fails after new project:** run `npm run lab:check`, `npm run typecheck`, then `npm run build` to isolate metadata errors from TypeScript and Vite issues.
