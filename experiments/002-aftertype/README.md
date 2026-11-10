# AFTERTYPE
> **Words are made to move.**  
> Creative Lab 002 — Interactive Typography Playground

AFTERTYPE turns anything you type into thousands of living, tactile particles. It is not an animation reel, a generic particle benchmark, or an effect switcher with sliders and presets. It is an interactive material artwork where words behave as elastic, responsive substance: they yield to a passing cursor, stretch into long ribbons along a drag path, gather into swirling clusters when held, whorl under circular gestures, and burst outward under a fast flick — and then, with exquisite spring-damper recovery, reform into crisp, legible typography.

---

## 1. Interaction Guide

AFTERTYPE requires no mode buttons. Behaviors emerge naturally from gesture dynamics, velocity, and timing:

- **Type / Retype:** Type directly into the visible, accessible field beneath the word, or begin typing printable characters directly from the opening introduction. Existing particles smoothly retarget and morph into the new glyph geometry without tearing or resetting.
- **Move to Disturb (Hover):** Moving across the letters without pressing creates a soft, elastic wake that separates points and heals as the cursor passes.
- **Drag to Reshape:** Press and drag to entrain nearby points along your stroke path. Directional momentum and subtle shear forces stretch the word into flowing ribbons.
- **Hold to Gather:** Rest your pointer or finger in place (~280ms). Nearby points are drawn inward, forming a swirling, breathing cluster around the contact point. Moving slightly while holding carries the cluster.
- **Circle to Swirl (Vortex):** Move in continuous curves or circles. The gesture engine detects trajectory curvature and rotational direction, driving a localized clockwise or counterclockwise vortex.
- **Flick to Scatter (Burst):** A rapid swipe across the letters triggers a localized radial shockwave with bounded radius and immediate elastic recovery.
- **Release to Reform:** Release or stop pointer movement. Damped springs draw every point home into sharp letterforms with zero residual jitter.

### Keyboard & Accessibility Agency
- **Tab Sequence:** Natural keyboard navigation between Home, Input, Stage, Help, Clear, and PNG Save actions.
- **Stage Navigation:** Focus the interactive canvas region to control a virtual pointer using arrow keys, emit a radial pulse with `Space`, or attract points with `Shift + Arrow`.
- **Text Editing:** Native text editing semantics in the input (Arrow keys, Home/End, Backspace, Selection, Copy/Paste, IME composition). `Enter` commits and blurs focus to the stage without clearing text.
- **Clear Action:** The `Clear` button empties text, sets an active prompt ("Type something."), and refocuses the field.
- **About Action:** The `About` button explicitly returns to the introductory headline.

---

## 2. Technical Architecture

- **WebGL Point Pipeline:** High-performance point rendering powered by Three.js `Points`, `BufferGeometry`, and a bespoke GLSL `ShaderMaterial`. Smooth antialiased circular micro-points rendered with `gl_PointCoord`, `smoothstep`, and velocity-responsive warm glints.
- **Persistent Buffer Model:** Zero per-frame heap allocations in the physics loop. Position, velocity, target, alpha, and size buffers persist across phrases and resizes.
- **Typography Sampling Kernel:** Offscreen 2D Canvas rasterization with high DPR support. Balanced 1-line or 2-line layout engine. Stratified jitter / blue-noise sampling inside filled glyph shapes (`alpha > 50`) preserves open counters (`O`, `P`, `B`, `e`) and baseline sharpness.
- **Force Integrator:** Second-order spring-damper equations ($F = -k \Delta x - c v$) coupled with localized radial repulsion, path-aligned entrainment, vortex cross-products, and impulse bursts. Fixed-step / clamped delta time ($\le 1/30\text{s}$) guarantees stability upon tab resume or frame drops.
- **Adaptive Density:** ~14,000 active points on desktop viewports; automatically calibrated to 4,000–8,000 points on mobile viewports for fluid 60 FPS performance.

---

## 3. Visual Identity & Art Direction

- **Palette:**
  - Stage Canvas: `#090A0A` (deep near-black)
  - Primary Points & Copy: `#F3F1EA` (warm off-white)
  - Secondary Copy: `#A4A5A0` (refined neutral)
  - Rules & Hairlines: `#676A68` (quiet structure)
  - Interaction Glint: `#D8C9AD` (subtle warm accent on energetic particles)
- **Typography:**
  - Introductory Display: *Instrument Serif* (OFL 1.1), conveying editorial elegance.
  - Active User Words: *Instrument Sans* (OFL 1.1), bold grotesque letterforms engineered for legible point distribution.
  - All font assets are bundled locally offline (`.woff2`) with zero external Google Fonts CDN runtime dependencies.

---

## 4. Local Commands & Route

```bash
# Verify structure and metadata
npm run lab:check

# Run unit tests
npm test

# Verify TypeScript
npm run typecheck

# Full CI check (lab:check + test + typecheck)
npm run check

# Production build
npm run build

# Start preview server
npm run preview
```

- Direct Route: `http://localhost:5173/experiments/002-aftertype/`
- Production Dist Entry: `dist/experiments/002-aftertype/index.html`

---

## 5. Licensing & Attribution

- **Instrument Serif & Instrument Sans:** Released under the SIL Open Font License 1.1. Locally bundled in `assets/fonts/`.
- **Artwork & Engine Implementation:** Original creative coding work engineered for Creative Lab.
