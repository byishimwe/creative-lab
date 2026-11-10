# Quality Assurance & Verification Record
## Creative Lab 002 — AFTERTYPE (Final Rendering, Evidence & Deployment Remediation)

**Branch:** `feat/002-aftertype`  
**Base:** `origin/main` (`bb91a56`)  
**Status:** Verification complete; metadata `draft` (unmerged, ready for creative review)  
**Date:** 2026-11-10  
**Environment:** Windows 11, Node.js v24.19.0, Google Chrome (Playwright 1.50.0), Vite 7.3.7, React 19.2.0, Three.js 0.180.0  

---

## 1. Release Blocker Root Cause Analysis & Proven Corrections

### 1.1 Root Cause of Blank Gallery Cover (Frustum Culling Hypothesis Confirmed)
- **Observed Defect:** `public/covers/002-aftertype.webp` in commit `fd1053c` was uniform near-black (`8,896 bytes`) and contained 0 visible typography particles.
- **Root Cause:** In Three.js, `Points` objects have `frustumCulled = true` by default. To eliminate startup origin flash, `ParticleSystem` initializes buffer positions sleeping at `z = -9999`. On the first requestAnimationFrame tick, Three.js evaluated `geometry.computeBoundingSphere()` on the unpopulated vertex attribute, permanently caching a bounding sphere centered at `(0, 0, -9999)` with radius `0`. Because the orthographic camera's near/far clipping volume spans $z \in [-90, 9.9]$, Three.js's frustum intersection test (`_frustum.intersectsSphere(geometry.boundingSphere)`) evaluated to `false` on every single frame. Three.js silently skipped the draw call (`renderer.info.render.points === 0`).
- **Correction:** In [renderer.ts](file:///D:/Tech/Projects/creative-lab/experiments/002-aftertype/engine/renderer.ts), explicitly disabled frustum culling (`this.points.frustumCulled = false`) and assigned an infinite bounding volume (`this.geometry.boundingSphere = new Sphere(new Vector3(0, 0, 0), Infinity)`). In this full-viewport 2D simulation, particles move dynamically across screen space within a single GPU draw call; disabling frustum culling eliminates per-frame CPU bounding recalculations and guarantees points are always rendered.
- **Verification:** Live `WebGLRenderer.info` confirmed `pointsRendered === 14000` and `frustumCulled === false`. Canvas pixel sampling confirmed **143,105 bright typography pixels** on intro and **244,560 bright pixels** on `HELLO`. Cover WebP regenerated at **234,558 bytes** (with 216,461 bright pixels).

### 1.2 Root Cause of Vercel Deployment Failure
- **Observed Defect:** GitHub commit status for `fd1053c` reported `Vercel: failure`.
- **Root Cause:** In commit `fd1053c`, `"playwright": "^1.50.0"` was added to `package.json` devDependencies, but `package-lock.json` was not staged or committed. During automated build execution, Vercel executes `npm ci`. Running `npm ci` without an synchronized lockfile caused npm to exit with `npm error code EUSAGE: Missing: playwright from lock file`.
- **Correction:** Synchronized dependencies and committed the updated [package-lock.json](file:///D:/Tech/Projects/creative-lab/package-lock.json). Verified `npm run build` generates all 3 production HTML entries and bundled assets without error.

---

## 2. Audit Findings & Resolution Register (Full History)

| Defect / Audit Item | Priority | Root Cause | Resolution & Code Changes | Automated Verification |
|---|---|---|---|---|
| **Permanently Culled Points** | **P0 (Release)** | Initial $z = -9999$ sleeping positions caused Three.js to cache bounding sphere outside frustum, culling all draw calls. | `this.points.frustumCulled = false` and infinite bounding sphere in `renderer.ts`. | **PASS:** Canvas pixel analysis verified 143,105 bright pixels on intro; 244,560 on HELLO; cover WebP: 234,558 bytes. |
| **Vercel Build Failure** | **P0 (Release)** | `package-lock.json` was missing `playwright`, causing `npm ci` to fail with code EUSAGE. | Synchronized and committed `package-lock.json`. | **PASS:** Production build `npm run build` exits 0 cleanly. |
| **Blank Cover Prevention** | **P0 (Release)** | Test script saved raw data URL without verifying non-black pixel content or buffer size. | Added `validateCoverWebpBuffer()` rejecting $<30\text{KB}$ files and blank payloads, plus automated regression test. | **PASS:** Cover validator rejects dummy black payloads; validates live 234,558-byte cover. |
| **User PNG Export** | **P0 (Release)** | Artwork export was not end-to-end verified with real file downloads. | Added automated PNG export test triggering `Save image`, validating file download, byte size (695,625 bytes), and PNG header `89504e47`. | **PASS:** Downloaded PNG verified with valid signature and 695 KB size. |
| **Real Touch Dragging** | **P1 (Release)** | Mobile test used single `touchscreen.tap` instead of continuous touch drag. | Implemented multi-point continuous touch drag sequence on 360×740 viewport measuring particle displacement. | **PASS:** Particles displaced by **37.0px** during touch drag sequence. |
| **Particle Engine Recreation** | **P0 (2.1)** | `Scene.tsx` dependency array destroyed WebGL renderer on every keystroke. | `useEffect([], ...)` creates Scene/Renderer **once** per mount; mutable props passed via `engineRef`. | **PASS:** Browser assertion proved `rendererCount === 1` across 20 rapid retypes. |
| **Clear State Stale Particles** | **P0 (2.2)** | Target points cleared but particle alphas left at 1.0; particles remained visible. | `particles.clear()` sets `activeCount = 0`, `forces.ts` fades retired particles to `alpha = 0` in ~0.22s. | **PASS:** Browser assertion proved `activeCount = 0` and `maxAlpha = 0` after Clear. |
| **Weak Gesture Forces** | **P0 (2.3)** | Physics forces were undertuned (`hoverForce: 1200`, `dragForce: 1600`). | Calibrated `hoverForce: 3200`, `dragForce: 3800`, `vortexStrength: 4800`, `flickBurstImpulse: 620`. | **PASS:** Hover displaced 22.5px (>15px min); drag ribbon displaced 50.4px (>35px min); settling distance 0.00px. |
| **Keyboard Button Hijacking** | **P1 (3.1)** | Global `keydown` captured Space on focused buttons, typing a space instead of activating button. | Checked `isInteractive(target)`; ignores `BUTTON`, `INPUT`, `A`, `SELECT`, contenteditable, and standalone spaces. | **PASS:** Browser Tab to "Start playing" + Space key triggered CTA into `HELLO` cleanly. |
| **Grapheme vs maxLength** | **P1 (3.2)** | Native `maxLength={24}` sliced UTF-16 code units, breaking multi-codepoint emojis and accents. | Enforced strict 24 extended grapheme cluster normalization in React state without native maxLength slicing. | **PASS:** Unit test #1 verifies emojis (`👨‍👩‍👧‍👦`) and accented characters remain intact up to 24 graphemes. |
| **Help Dialog Focus Trap** | **P1 (3.6)** | Modal lacked focus trap, Escape dismiss, and focus return to invoking button. | Implemented Tab key focus loop, Escape key dismiss, and focus restoration to invoking button ref. | **PASS:** Browser Run 7 verified focus trap, Escape dismiss, and closed state. |
| **Mobile dvh & Keyboard Lift** | **P1 (3.7)** | Layout used fixed height without accounting for mobile virtual keyboard occlusion. | Added `100dvh` in CSS and `visualViewport` resize listener dynamically offsetting input container. | **PASS:** Touch emulation verified on 390×844, 360×740, and 844×390 viewports. |

---

## 3. Automated Verification Commands & Exact Outputs

| Command | Result | Details |
|---|---|---|
| `npm run lab:check` | **PASS** | 2 experiments found (`001-by-firelight`, `002-aftertype`), 1 published (`001`), 1 draft (`002`). Required files and metadata verified. |
| `npm test` | **PASS** | 39 unit tests passing across `001-by-firelight.test.mjs`, `002-aftertype.test.mjs`, `cli.test.mjs` (0 failures, duration 1.1s). |
| `npm run typecheck` | **PASS** | `tsc --noEmit` exited with code 0; zero type errors across entire workspace. |
| `npm run check` | **PASS** | Full combined CI check (`lab:check` + `test` + `typecheck`) passed cleanly. |
| `npm run build` | **PASS** | Production multi-entry build generated `dist/experiments/002-aftertype/index.html` and bundled offline WOFF2 fonts with zero errors in 4.66s. |
| `node tests/002-aftertype.browser.mjs` | **PASS** | 9-run comprehensive browser test suite with real pixel sampling, canvas readback, file download validation, and gesture metrics executed with 0 console errors and 0 crashes. |

---

## 4. Test Coverage Matrix

| Area | Verification Method | Result | Measured Evidence |
|---|---|---|---|
| Rendered Pixels (Intro) | `tests/002-aftertype.browser.mjs` Run 1 | PASS | **143,105 bright pixels** ($>35$ intensity); max brightness **221**; horizontal span $>30\%$ canvas width. |
| Rendered Pixels (HELLO) | `tests/002-aftertype.browser.mjs` Run 2 | PASS | **244,560 bright pixels** ($>35$ intensity); max brightness **221**; centered bounding box. |
| WebGL Draw Calls | `tests/002-aftertype.browser.mjs` Run 1 | PASS | `pointsRendered: 14000`, `frustumCulled: false`, draw calls active. |
| Cover File Integrity | `tests/002-aftertype.browser.mjs` Run 4 | PASS | File size: **234,558 bytes** (valid WebP RIFF/WEBP header); **216,461 bright pixels** sampled at capture. |
| Cover Blank Rejection | `tests/002-aftertype.browser.mjs` Init | PASS | Dummy black payload ($8,896$ bytes) strictly rejected by validator. |
| Artwork PNG Download | `tests/002-aftertype.browser.mjs` Run 5 | PASS | Downloaded `exported-artwork.png` (**695,625 bytes**); valid PNG magic bytes `89504e470d0a1a0a`. |
| Real Touch Dragging | `tests/002-aftertype.browser.mjs` Run 9 | PASS | Multi-step touch drag on 360×740 displaced particles by **37.0px** ($>25\text{px}$ threshold). |
| Hover Dynamics | `tests/002-aftertype.browser.mjs` Run 1 | PASS | Hover wake displacement: **22.5px** ($>15\text{px}$ threshold). |
| Drag Ribbon Stretch | `tests/002-aftertype.browser.mjs` Run 3 | PASS | Drag ribbon displacement: **50.4px** ($>35\text{px}$ threshold). |
| Swirl / Vortex | `tests/002-aftertype.browser.mjs` Run 3 | PASS | Circular gesture triggered active clockwise vortex (`swirlDirection: 1`). |
| Spring Reassembly | `tests/002-aftertype.browser.mjs` Run 3 | PASS | Settled average distance to target positions: **0.00px**. |
| Continuous WebGL | `tests/002-aftertype.browser.mjs` Run 8 | PASS | WebGL Renderer instance count across 20 rapid retypes: **exactly 1** (zero recreations). |
| Clear / Rebirth | `tests/002-aftertype.browser.mjs` Run 6 | PASS | `activeCount = 0`, `maxAlpha = 0` on Clear; reborn with 14,000 active particles upon typing. |
| Help Focus Trap | `tests/002-aftertype.browser.mjs` Run 7 | PASS | Focus bound inside modal, Escape key dismisses, focus returns to invoking button. |

---

## 5. Visual QA Screenshot Catalog

All 16 visual states were captured from the built production bundle via Google Chrome:

| # | Artifact Filename | State / Viewport | Observations |
|---|---|---|---|
| 01 | `01-intro-1440x810.png` | 1440×810 Opening | Editorial serif headline *Words are made to move.* beautifully resolved (143,105 bright pixels). |
| 02 | `02-intro-hover-wake.png` | 1440×810 Hover Wake | Measured 22.5px soft wake through particle headline, showing immediate tactile reactivity. |
| 03 | `03-hello-settled.png` | 1440×810 Settled `HELLO` | Bold Instrument Sans 700 type, crisp letter counters (244,560 bright pixels). |
| 04 | `04-hello-drag-ribbon.png` | 1440×810 Drag Ribbon | Measured 50.4px directional entrainment and shear pulling smooth, coherent ribbons. |
| 05 | `05-swirl-vortex.png` | 1440×810 Active Vortex | Rotational whorl generated from circular mouse motion on `AFTERTYPE`. |
| 06 | `06-fast-burst.png` | 1440×810 Flick Shockwave | Localized radial impulse near stroke trajectory with warm energy glint. |
| 07 | `07-reforming-word.png` | 1440×810 Re-forming Phase | Particles tracing curved spring trajectories back to target glyphs (settled avg dist: 0.00px). |
| 08 | `08-long-phrase-1280x720.png` | 1280×720 Long Phrase | Balanced multi-word composition (`THIS IS AN ARTWORK`) within stage margins. |
| 09 | `09-portrait-intro-390x844.png` | 390×844 Mobile Intro | Compact responsive layout, accessible CTA, readable serif headline. |
| 10 | `10-portrait-active-390x844.png` | 390×844 Mobile Active | Input and particle typography comfortable on portrait screen. |
| 11 | `11-portrait-drag-360x740.png` | 360×740 Mobile Drag | Fluid touch dragging on smaller Android viewport (37.0px displacement). |
| 12 | `12-landscape-844x390.png` | 844×390 Phone Landscape | Proper vertical scaling avoiding occlusion of controls. |
| 13 | `13-tablet-1024x768.png` | 1024×768 iPad Viewport | Balanced canvas proportions with generous negative space. |
| 14 | `14-reduced-motion.png` | Reduced Motion View | Attenuated forces and stable layout for sensitive visitors. |
| 15 | `15-empty-clear-state.png` | Empty Play State | Quiet "Type something." prompt, 0 active particles, max alpha = 0 after Clear. |
| 16 | `16-help-overlay.png` | Accessible Help Modal | Clean modal with active focus trap and plain-language gesture guidance. |

**Official Gallery Cover:**  
Generated at `public/covers/002-aftertype.webp` (**234,558 bytes**, 2880×1620 render @ 2x DPR) from a live render of AFTERTYPE using high-density bold typography.

**Exported Artwork PNG:**  
Saved at `experiments/002-aftertype/qa-artifacts/exported-artwork.png` (**695,625 bytes**).

---

## 6. Honest Technical Limitations & Device Notes

- **Verified Environments:** Tested in Google Chrome on Windows with hardware WebGL acceleration. Headless Playwright tests executed against production Vite preview.
- **Unverified Native Hardware:** Not physically tested on physical iOS Safari (WebKit engine differences in virtual keyboard resize behavior may differ from emulated touch) or native Android OLED panels.
- **Screen Readers:** Semantic hierarchy (`<main>`, hidden `<h1>`, `aria-live="polite"`, accessible labels) verified by DOM inspection; native NVDA / VoiceOver acoustic review not performed.
- **Audio:** Consistent with Section 12 of the creative specification ("The piece must work beautifully in silence. No music tracks."), no audio synthesis was added to avoid intrusive synthetic drones.
- **Deployment Status:** `package-lock.json` has been updated and synchronized to prevent the `npm ci` lockfile mismatch. Remote Vercel preview deployment verification depends on remote GitHub webhook processing upon git push.
