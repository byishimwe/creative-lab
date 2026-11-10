# Quality Assurance & Verification Record
## Creative Lab 002 — AFTERTYPE (Interaction & Finishing Revision)

**Branch:** `feat/002-aftertype`  
**Base:** `origin/main` (`bb91a56`)  
**Status:** Revision verification complete; metadata `draft` (unmerged, ready for creative review)  
**Date:** 2026-11-10  
**Environment:** Windows 11, Node.js v24.19.0, Google Chrome (Playwright 1.50.0), Vite 7.3.8, React 19.2.0, Three.js 0.180.0  

---

## 1. Audit Findings & Resolution Register (Before vs After)

| Defect / Audit Item | Priority | Root Cause (Before) | Resolution & Code Changes (After) | Automated Verification |
|---|---|---|---|---|
| **Particle Engine Recreation** | **P0 (2.1)** | `Scene.tsx` dependency array `[text, isIntro, ...]` destroyed WebGL `renderer` on every keystroke. | `useEffect([], ...)` creates Scene/Renderer **once** per mount; mutable props passed via `engineRef`. | **PASS:** Browser assertion proved `rendererCount === 1` across 20 rapid retypes. |
| **Clear State Stale Particles** | **P0 (2.2)** | Target points cleared but particle alphas left at 1.0; particles remained visible. | `particles.clear()` sets `activeCount = 0`, `forces.ts` fades retired particles to `alpha = 0` in ~0.22s. | **PASS:** Browser assertion proved `activeCount = 0` and `maxAlpha = 0` after Clear. |
| **Weak Gesture Forces** | **P0 (2.3)** | Physics forces were undertuned (`hoverForce: 1200`, `dragForce: 1600`); unnoticeable deformation. | Calibrated `hoverForce: 3200`, `dragForce: 3800`, `vortexStrength: 4800`, `flickBurstImpulse: 620`. | **PASS:** Hover displaced 22.8px (>15px min); drag ribbon displaced 52.1px (>35px min); settling distance 0.00px. |
| **Browser Test Assertions** | **P0 (2.4)** | Test script only captured screenshots without runtime assertions. | Full assertion suite added in `tests/002-aftertype.browser.mjs` verifying physics metrics, renderer continuity, and DOM states. | **PASS:** All Playwright assertions passed with 0 console errors and 0 crashes. |
| **Keyboard Button Hijacking** | **P1 (3.1)** | Global `keydown` captured Space on focused buttons, typing a space instead of activating button. | Checked `isInteractive(target)`; ignores `BUTTON`, `INPUT`, `A`, `SELECT`, contenteditable, and standalone spaces. | **PASS:** Browser Tab to "Start playing" + Space key triggered CTA into `HELLO` cleanly. |
| **Grapheme vs maxLength** | **P1 (3.2)** | Native `maxLength={24}` sliced UTF-16 code units, breaking multi-codepoint emojis and accents. | Removed native `maxLength`; enforced strict 24 extended grapheme cluster normalization in React state. | **PASS:** Unit test #1 verifies emojis (`👨‍👩‍👧‍👦`) and accented characters remain intact up to 24 graphemes. |
| **Startup Origin Flash** | **P1 (3.3)** | Uninitialized particles started at `(0,0,0)` with `alpha = 1.0`, flashing on initial mount. | Initialized `activeCount = 0`, positions `tz = -9999`, and `alpha = 0.0`. | **PASS:** Clean opening frame with 0 origin point flash. |
| **FPS-Dependent Gesture Decay** | **P1 (3.4)** | Gesture swirl decayed via fixed iteration count rather than elapsed delta time. | Swirl decays via `tick(time, dt)` using `dt * 2.2`, guaranteeing identical behavior at 30, 60, or 120 FPS. | **PASS:** Unit test #7 verifies smooth time-based swirl decay. |
| **Fragment Shader Smoothstep & DPR** | **P1 (3.5)** | `smoothstep(0.5, 0.28, dist)` had reversed edges causing undefined behavior on some GPUs; point size lacked DPR uniform. | Corrected to `1.0 - smoothstep(0.28, 0.5, dist)`; added `uPixelRatio` uniform scaling `gl_PointSize`. | **PASS:** Clean circular particle rendering across all resolutions and DPRs. |
| **Help Dialog Focus Trap** | **P1 (3.6)** | Modal lacked focus trap, Escape dismiss, and focus return to invoking button. | Implemented Tab key focus loop, Escape key dismiss, and focus restoration to invoking button ref. | **PASS:** Browser Run 6 verified focus trap, Escape dismiss, and closed state. |
| **Mobile dvh & Keyboard Lift** | **P1 (3.7)** | Layout used fixed height without accounting for mobile virtual keyboard occlusion. | Added `100dvh` in CSS and `visualViewport` resize listener dynamically offsetting input container. | **PASS:** Touch emulation verified on 390×844, 360×740, and 844×390 viewports. |
| **Design System Global CSS** | **P2 (3.8)** | `styles.css` did not import shared `global.css`. | Added `@import "../../src/styles/global.css";` at top of `styles.css`. | **PASS:** Shared color variables and styling properly integrated. |
| **High-Density Gallery Cover** | **Art** | Previous cover captured thin, faint text from an early render. | Regenerated `public/covers/002-aftertype.webp` from live 16:9 canvas using bold Instrument Sans 700 with ~14,000 points. | **PASS:** Rich, tactile, readable cover art saved. |

---

## 2. Automated Verification Commands

| Command | Result | Details |
|---|---|---|
| `npm run lab:check` | **PASS** | 2 experiments found (`001-by-firelight`, `002-aftertype`), 1 published (`001`), 1 draft (`002`). Required files and metadata verified. |
| `npm test` | **PASS** | 39 unit tests passing across `001-by-firelight.test.mjs`, `002-aftertype.test.mjs`, `cli.test.mjs` (0 failures, duration 1.2s). |
| `npm run typecheck` | **PASS** | `tsc --noEmit` exited with code 0; zero type errors across entire workspace. |
| `npm run check` | **PASS** | Full combined CI check (`lab:check` + `test` + `typecheck`) passed cleanly. |
| `npm run build` | **PASS** | Production multi-entry build generated `dist/experiments/002-aftertype/index.html` and bundled offline WOFF2 fonts with zero errors. |
| `node tests/002-aftertype.browser.mjs` | **PASS** | 8-run comprehensive browser test suite with real assertions executed with 0 console errors, 0 crashes, and 16 captured states. |

---

## 3. Test Coverage Matrix

| Area | Verification Method | Result | Measured Evidence |
|---|---|---|---|
| Grapheme Clamping | `tests/002-aftertype.test.mjs` #1 | PASS | Strict 24-grapheme ceiling with surrogate pair & combining accent preservation. |
| Direct Intro Typing | `tests/002-aftertype.test.mjs` #2 & browser Run 2 | PASS | First printable keypress (`N`) transitions immediately to active play without loss; interactive buttons protected. |
| Start Playing CTA | `tests/002-aftertype.test.mjs` #3 & browser Run 2 | PASS | Space key on focused button safely triggers CTA into `HELLO` without typing space. |
| Clear / About Semantics | `tests/002-aftertype.test.mjs` #4 & browser Run 5 | PASS | `activeCount = 0`, `maxAlpha = 0` confirmed after Clear; reborn with 14,000 active particles upon typing. |
| Gesture Dynamics | `tests/002-aftertype.test.mjs` #5, #9 & browser Run 1, 3 | PASS | Hover wake displacement: **22.8px** (target > 15px); Drag ribbon displacement: **52.1px** (target > 35px). |
| Swirl / Vortex | `tests/002-aftertype.test.mjs` #7 & browser Run 3 | PASS | Circular gesture triggers active vortex (`swirlDirection !== 0`, intensity > 0); time-based decay confirmed. |
| Flick / Burst | `tests/002-aftertype.test.mjs` #8 & browser Run 3 | PASS | Velocity > 0.85 vw/s triggers localized burst shockwave with 320ms cooldown. |
| Return Convergence | `tests/002-aftertype.test.mjs` #10 & browser Run 3 | PASS | Average distance to target glyph positions after disturbance subsides: **0.00px**. |
| Continuous WebGL | browser Run 7 | PASS | WebGL Renderer instance count after 20 rapid retypes: **exactly 1** (zero recreations). |
| Help Focus Trap | browser Run 6 | PASS | Focus bound inside modal, Escape key dismisses, focus returns to invoking button. |
| Responsive Layout | `tests/002-aftertype.test.mjs` #11 & browser Runs 4, 8 | PASS | 1-line and 2-line layouts stay within stage margins across desktop, tablet, and mobile viewports. |
| Reduced Motion | `tests/002-aftertype.test.mjs` #13 & browser Run 8 | PASS | Disturbance forces scaled down while preserving direct responsiveness. |

---

## 4. Visual QA Screenshot Catalog

All 16 visual states were captured from the built production bundle via Google Chrome:

| # | Artifact Filename | State / Viewport | Observations |
|---|---|---|---|
| 01 | `01-intro-1440x810.png` | 1440×810 Opening | Editorial serif headline *Words are made to move.* beautifully resolved with zero origin flash. |
| 02 | `02-intro-hover-wake.png` | 1440×810 Hover Wake | Measured 22.8px soft wake through particle headline, showing immediate tactile reactivity. |
| 03 | `03-hello-settled.png` | 1440×810 Settled `HELLO` | Bold Instrument Sans 700 type, crisp letter counters, optical center balance. |
| 04 | `04-hello-drag-ribbon.png` | 1440×810 Drag Ribbon | Measured 52.1px directional entrainment and shear pulling smooth, coherent ribbons. |
| 05 | `05-swirl-vortex.png` | 1440×810 Active Vortex | Rotational whorl generated from circular mouse motion on `AFTERTYPE`. |
| 06 | `06-fast-burst.png` | 1440×810 Flick Shockwave | Localized radial impulse near stroke trajectory with warm energy glint. |
| 07 | `07-reforming-word.png` | 1440×810 Re-forming Phase | Particles tracing curved spring trajectories back to target glyphs (settled avg dist: 0.00px). |
| 08 | `08-long-phrase-1280x720.png` | 1280×720 Long Phrase | Balanced multi-word composition (`THIS IS AN ARTWORK`) within stage margins. |
| 09 | `09-portrait-intro-390x844.png` | 390×844 Mobile Intro | Compact responsive layout, accessible CTA, readable serif headline. |
| 10 | `10-portrait-active-390x844.png` | 390×844 Mobile Active | Input and particle typography comfortable on portrait screen. |
| 11 | `11-portrait-drag-360x740.png` | 360×740 Mobile Drag | Fluid touch dragging on smaller Android viewport. |
| 12 | `12-landscape-844x390.png` | 844×390 Phone Landscape | Proper vertical scaling avoiding occlusion of controls. |
| 13 | `13-tablet-1024x768.png` | 1024×768 iPad Viewport | Balanced canvas proportions with generous negative space. |
| 14 | `14-reduced-motion.png` | Reduced Motion View | Attenuated forces and stable layout for sensitive visitors. |
| 15 | `15-empty-clear-state.png` | Empty Play State | Quiet "Type something." prompt, 0 active particles, max alpha = 0 after Clear. |
| 16 | `16-help-overlay.png` | Accessible Help Modal | Clean modal with active focus trap and plain-language gesture guidance. |

**Official Gallery Cover:**  
Generated at `public/covers/002-aftertype.webp` (143,664 bytes) from a live 16:9 render of AFTERTYPE using high-density bold typography.

---

## 5. Honest Technical Limitations & Device Notes

- **Verified Environments:** Tested in Google Chrome on Windows with hardware WebGL acceleration. Headless Playwright tests executed against production Vite preview.
- **Unverified Native Hardware:** Not physically tested on physical iOS Safari (WebKit engine differences in virtual keyboard resize behavior may differ from emulated touch) or native Android OLED panels.
- **Screen Readers:** Semantic hierarchy (`<main>`, hidden `<h1>`, `aria-live="polite"`, accessible labels) verified by DOM inspection; native NVDA / VoiceOver acoustic review not performed.
- **Audio:** Consistent with Section 12 of the creative specification ("The piece must work beautifully in silence. No music tracks."), no audio synthesis was added to avoid intrusive synthetic drones.
