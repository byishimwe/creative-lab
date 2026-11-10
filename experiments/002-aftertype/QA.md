# Quality Assurance & Verification Record
## Creative Lab 002 — AFTERTYPE

**Branch:** `feat/002-aftertype`  
**Base:** `origin/main` (`bb91a56`)  
**Status:** Verification complete; metadata `draft`  
**Date:** 2026-11-10  
**Environment:** Windows 11, Node.js v24.19.0, Google Chrome (Playwright 1.65.0), Vite 7.3.8, React 19.2.0, Three.js 0.180.0  

---

## 1. Automated Verification Commands

| Command | Result | Details |
|---|---|---|
| `npm run lab:check` | **PASS** | 2 experiments found (`001-by-firelight`, `002-aftertype`), 1 published. All required entries (`index.html`, `main.tsx`, `App.tsx`, `styles.css`, `Scene.tsx`, `README.md`, `metadata.json`) verified. |
| `npm test` | **PASS** | 39 unit tests passing across `001-by-firelight.test.mjs`, `002-aftertype.test.mjs`, `cli.test.mjs`. |
| `npm run typecheck` | **PASS** | `tsc --noEmit` exited with code 0; zero type errors across entire codebase. |
| `npm run check` | **PASS** | Full combined CI check (`lab:check` + `test` + `typecheck`) passed. |
| `npm run build` | **PASS** | Production multi-entry build generated `dist/experiments/002-aftertype/index.html` and bundled offline WOFF2 fonts with zero errors. |
| `node tests/002-aftertype.browser.mjs` | **PASS** | 5-run end-to-end browser itinerary executed with 0 console errors, 0 page crashes, and 16 captured screenshot states. |

---

## 2. Test Coverage Matrix

| Area | Verification Method | Result | Notes |
|---|---|---|---|
| Grapheme Clamping | `tests/002-aftertype.test.mjs` #1 | PASS | Strict 24-grapheme cluster ceiling with surrogate pair & combining accent preservation. |
| Direct Intro Typing | `tests/002-aftertype.test.mjs` #2 & browser Run 2 | PASS | First printable keypress (`N`) transitions immediately to active play without loss; Cmd/Ctrl combos ignored. |
| Start Playing CTA | `tests/002-aftertype.test.mjs` #3 & browser Run 3 | PASS | Transitions to `HELLO` sample with input selected for seamless replacement. |
| Clear / About Semantics | `tests/002-aftertype.test.mjs` #4 | PASS | Clear retains active play with prompt; About explicitly returns to intro. |
| Gesture Recognition | `tests/002-aftertype.test.mjs` #5, #6 | PASS | Hover, pending, drag, and gather state priorities. Pointer cancellation & blur safety verified. |
| Swirl / Vortex | `tests/002-aftertype.test.mjs` #7 & browser screenshot 05 | PASS | Curvature integration correctly detects clockwise (-1) and counterclockwise (+1) motion. |
| Flick / Burst | `tests/002-aftertype.test.mjs` #8 & browser screenshot 06 | PASS | Speed threshold > 0.85 vw/s triggers localized burst; 320ms cooldown prevents runaway shocks. |
| Integrator Stability | `tests/002-aftertype.test.mjs` #9 | PASS | 10.0-second tab background delta clamped to 1/30s without numerical blowup. |
| Return Convergence | `tests/002-aftertype.test.mjs` #10 & browser screenshot 07 | PASS | Points return within 0.1px of targets after disturbance subsides. |
| Responsive Layout | `tests/002-aftertype.test.mjs` #11 | PASS | Bounded 1-line and 2-line layouts across 8 test phrases and multiple viewport sizes. |
| Buffer Stability | `tests/002-aftertype.test.mjs` #12 & browser Run 5 | PASS | 20 rapid retypes executed without buffer reallocation or memory leak. |
| Reduced Motion | `tests/002-aftertype.test.mjs` #13 & browser screenshot 14 | PASS | Disturbance forces scaled down while preserving direct responsiveness. |

---

## 3. Visual QA Screenshot Catalog

All 16 visual states were captured from the built production bundle via Google Chrome:

| # | Artifact Filename | State / Viewport | Observations |
|---|---|---|---|
| 01 | `01-intro-1440x810.png` | 1440×810 Opening | Editorial serif headline *Words are made to move.* beautifully resolved. |
| 02 | `02-intro-hover-wake.png` | 1440×810 Hover Wake | Localized soft wake through the particle headline, showing tactile reactivity. |
| 03 | `03-hello-settled.png` | 1440×810 Settled `HELLO` | Bold grotesk type, crisp letter counters, optical center balance. |
| 04 | `04-hello-drag-ribbon.png` | 1440×810 Drag Ribbon | Directional entrainment and shear pulling smooth, coherent ribbons. |
| 05 | `05-swirl-vortex.png` | 1440×810 Clockwise Vortex | Rotational whorl generated from circular mouse motion on `AFTERTYPE`. |
| 06 | `06-fast-burst.png` | 1440×810 Flick Shockwave | Localized radial impulse near stroke trajectory with warm energy glint. |
| 07 | `07-reforming-word.png` | 1440×810 Re-forming Phase | Particles tracing curved spring trajectories back to target glyphs. |
| 08 | `08-long-phrase-1280x720.png` | 1280×720 Long Phrase | Balanced multi-word composition (`THIS IS AN ARTWORK`) within stage margins. |
| 09 | `09-portrait-intro-390x844.png` | 390×844 Mobile Intro | Compact responsive layout, accessible CTA, readable serif headline. |
| 10 | `10-portrait-active-390x844.png` | 390×844 Mobile Active | Input and particle typography comfortable on portrait screen. |
| 11 | `11-portrait-drag-360x740.png` | 360×740 Mobile Drag | Fluid touch dragging on smaller Android viewport. |
| 12 | `12-landscape-844x390.png` | 844×390 Phone Landscape | Proper vertical scaling avoiding occlusion of controls. |
| 13 | `13-tablet-1024x768.png` | 1024×768 iPad Viewport | Balanced canvas proportions with generous negative space. |
| 14 | `14-reduced-motion.png` | Reduced Motion View | Attenuated forces and stable layout for sensitive visitors. |
| 15 | `15-empty-clear-state.png` | Empty Play State | Quiet "Type something." prompt and focused input field after Clear. |
| 16 | `16-help-overlay.png` | Accessible Help Modal | Clean, high-contrast modal with plain-language gesture guidance. |

**Official Gallery Cover:**  
Generated at `public/covers/002-aftertype.webp` (143,664 bytes) from a live 16:9 render of AFTERTYPE.

---

## 4. Honest Technical Limitations & Device Notes

- **Verified Environments:** Tested in Google Chrome on Windows with hardware WebGL acceleration. Headless Playwright tests executed against production Vite preview.
- **Unverified Native Hardware:** Not physically tested on physical iOS Safari (WebKit engine differences in virtual keyboard resize behavior may differ from emulated touch) or native Android OLED panels.
- **Screen Readers:** Semantic hierarchy (`<main>`, hidden `<h1>`, `aria-live="polite"`, accessible labels) verified by DOM inspection; native NVDA / VoiceOver acoustic review not performed.
- **Audio:** Consistent with Section 12 of the creative specification ("The piece must work beautifully in silence. No music tracks."), no audio synthesis was added to avoid intrusive synthetic drones.
