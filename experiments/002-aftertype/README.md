# Aftertype

Creative Lab · Experiment 002 · Published November 10, 2026

## Live Experience and Posts

- **Public experience:** [Play Aftertype](https://creative-lab-byishimwe.vercel.app/experiments/002-aftertype/)
- **LinkedIn publication:** [Watch the showcase](https://lnkd.in/p/dYeePcJi)
- **X publication:** [Watch the showcase](https://x.com/byishimwe/status/2120243681923846362)
- **Instagram:** No published link recorded yet.
- **Source:** [Merged PR #2](https://github.com/byishimwe/creative-lab/pull/2) · [Creative Lab](https://github.com/byishimwe/creative-lab)
- **Direct route:** `/experiments/002-aftertype/`
- **Local URL:** [http://localhost:5173/experiments/002-aftertype/](http://localhost:5173/experiments/002-aftertype/)

## Concept

*Words are made to move.* Aftertype turns anything you type into thousands of living, tactile particles. Words behave as an elastic, responsive material: they yield to a passing cursor, stretch into long ribbons along a drag path, gather into swirling clusters when held, whorl under circular gestures, and burst outward under a fast flick — and then, with exquisite spring-damper recovery, reform into crisp, legible typography.

## Creative Direction

The screen is stripped down to pure tactile interaction: no input boxes, no help/about modals, and no hint cards. The stage uses an ultra-deep charcoal background (`#090A0A`) with warm off-white typography particles (`#F3F1EA`) and a prominent primary **Save image** button. 

The typography features self-hosted Google Fonts:
- **Instrument Serif** sets the opening poetic sequence: *Words* → *Are Made* → *To Move*.
- **Instrument Sans (Bold)** sets the interactive user text, beginning with *Type Anything*.

## Choreographed Opening & Discovery

The experience opens with an unhurried, choreographed poetic sequence lasting under 10 seconds:
1. **Words** (1800ms)
2. **Are Made** (1800ms)
3. **To Move** (2600ms lingering pause)
4. **Type Anything** settles into place.

Visitors discover the tactile typography playground naturally:
- When the visitor starts typing any letter or character, the default prompt *Type Anything* immediately vanishes and is replaced by the visitor's typed text.
- Alternatively, pressing **Backspace** clears the prompt to a clean canvas.
- Visitors can type in any casing they wish (Title Case, uppercase, lowercase, mixed, or emojis).
- There is **no limit** to the number of words or characters. As phrases grow longer, Aftertype's layout engine automatically wraps lines and scales the typography down smoothly so everything remains centered and visible without requiring any scrolling.

## Interaction Design & Physics

Behaviors emerge naturally from cursor and finger dynamics without mode buttons:

| Gesture / Input | Interaction & Physical Response |
| --- | --- |
| **Direct Typing** | Type anywhere on the page. On mobile, tap anywhere on the canvas stage to summon the virtual keyboard. Existing particles retarget and morph continuously without tearing or resetting WebGL state. |
| **Hover Wake** | Moving across the letters without pressing parts the particles into a soft, elastic wake that heals as the cursor passes. |
| **Drag Ribbon** | Press and drag through the letters to entrain nearby points along your stroke path, stretching the glyphs into long, fluid ribbons. |
| **Hold to Gather** | Hold in place (~280ms) to gravitationally draw nearby points into a dense, breathing cluster around the pointer. |
| **Vortex / Swirl** | Trace continuous curves or circles to create a localized clockwise or counterclockwise vortex that whorls points along the gesture heading. |
| **Flick / Burst** | A rapid swipe across the letters triggers a localized radial shockwave with velocity-responsive warm glints (`#D8C9AD`). |
| **Spring Reassembly** | Release the pointer and damped springs ($F = -k\Delta x - c v$) draw every particle home into sharp letterforms with zero residual jitter. |
| **Primary Save Image** | Click or tap the primary **Save image** button in the header to download a high-resolution PNG of your artwork. |

## Technical Architecture

- **Three.js & Custom GLSL Points:** High-performance point rendering with `Points`, `BufferGeometry`, and a bespoke `ShaderMaterial` with antialiased circular micro-points via `gl_PointCoord` and `smoothstep`.
- **Frustum Culling & Bounding Volume Safety:** `frustumCulled = false` and an infinite bounding sphere guarantee that particles are never culled when moving across screen space.
- **Measured Pixel-Accurate Glyph Sampling:** `ctx.measureText()` using `actualBoundingBoxLeft`, `actualBoundingBoxRight`, `actualBoundingBoxAscent`, and `actualBoundingBoxDescent` ensures complete typography silhouettes with no clipped serifs, crossbars (such as capital `T`), or descenders (such as lowercase `g`).
- **Dynamic Multi-Line Wrapping & Binary-Search Fitting:** Word wrapping and multi-iteration binary search guarantee any phrase fits both horizontally ($\le 84\%$) and vertically ($\le 65\%$) across all viewport sizes.
- **Continuous Buffer Model:** Positions, velocities, targets, and alpha buffers are preserved across phrases. Keystrokes never destroy or recreate the `WebGLRenderer`.
- **Mobile Touch Emulation:** Responsive `100dvh` layout with touch drag support across mobile portrait (390×844, 360×740), phone landscape (844×390), and tablet (1024×768).

## Local Development & Verification

From the repository root:

```bash
# Verify experiment structure and metadata
npm run lab:check

# Run unit tests
npm test

# Verify TypeScript without emitting
npm run typecheck

# Full CI validation
npm run check

# Production build
npm run build

# Start preview server
npm run preview

# Comprehensive browser test suite (with real pixel sampling & touch emulation)
node tests/002-aftertype.browser.mjs
```

## Experiment Metadata

- **ID:** `2`
- **Slug:** `002-aftertype`
- **Title:** `Aftertype`
- **Type:** `hybrid`
- **Status:** `published` (merged into `main`, with verified public demo and X/LinkedIn publication URLs)
- **Cover:** `/covers/002-aftertype.webp` (high-density WebP capture)

## Release record

- **Release date:** November 10, 2026 (Africa/Kigali).
- **Metadata post URL:** [X](https://x.com/byishimwe/status/2120243681923846362) is the canonical `postUrl` used for gallery publication.
- **Additional social evidence:** [LinkedIn](https://lnkd.in/p/dYeePcJi). Instagram remains unrecorded until a live post URL is available.
- **Release metadata timestamp:** 2026-11-10T19:58:50.846Z (time entered in GitHub, not an assertion of the social post's exact publication time).
