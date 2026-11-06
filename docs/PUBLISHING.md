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
- `npm run lab:check`, `npm run typecheck`, `npm run build` pass on the installed environment.

## Creative gate

- Distinct visual/conceptual idea from previous days.
- Composition is intentional, not a generic AI starter.
- Timing, easing, interaction and transitions have been art-directed.
- The best moment is visually compelling even when seen briefly in a feed.
- A polished small effect counts; unfinished large pages do not.

## Publishing sequence

1. Finish the artwork and replace starter copy/visuals.
2. Edit `metadata.json` description and the experiment `index.html` title/social description if needed; optionally provide an actual cover file in `public/covers`.
3. Push the code; wait for your hosting provider to report a healthy deployment and check the direct URL.
4. Record an actual interaction or video, if the post benefits from it.
5. Publish the project publicly on your chosen platform.
6. Save the two verified URLs using `npm run lab:record` and push the metadata commit.
7. Write one short creative/technical lesson in your existing Notion record. Do not make a separate tracker for no reason.

### What is counted?

One **distinct completed working project** and one **corresponding same-day public post**. Merely recording progress on an old study or marking `status: published` without publishing doesn't qualify. Validate the original project date against the actual post date in Africa/Kigali; report late posts honestly.

## Troubleshooting

- **404 after adding a new experiment:** restart `npm run dev` so Vite rediscovers HTML entries; ensure the folder has `index.html`.
- **Gallery doesn't update:** ensure `metadata.status` is `published` for production, refresh after Vite starts; drafts only appear locally.
- **CSS missing:** ensure the generated `main.tsx` imports `./styles.css` and `styles.css` imports `../../src/styles/global.css`.
- **WebGL is black:** check browser console/WebGL support and inspect `<Canvas>` dimensions, camera and lighting; don't add more postprocessing until it renders correctly.
- **Overlay blocks 3D interaction:** keep the overlay wrapper `pointer-events-none` and only button/link regions `pointer-events-auto`.
- **Build fails after new project:** run `npm run lab:check`, `npm run typecheck`, then `npm run build` to isolate metadata errors from TypeScript and Vite issues.
