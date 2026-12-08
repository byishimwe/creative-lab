# Creative Lab — Gallery Exhibition Direction ("The Optical Sanctuary")

## The Idea

**Studies in living light.**

Creative Lab is an ongoing exhibition of independent interactive works built around how light, motion, material, and digital space respond to human presence. Each experiment remains an autonomous artwork at its own multi-page route (`/experiments/<slug>/`), framed by a unified gallery shell: **The Optical Sanctuary**.

The gallery balances the atmospheric immersion, fluid optical refraction, bidirectional scroll-folding planes, and tactile transitions of **Unseen Studio** and **Lusion** with the dark-mode editorial restraint of **Locomotive** and **Basement Studio**.

---

## Visual System & Surface Tokens

- **Primary Sanctuary Void:** `#0A0A0C` (deep obsidian charcoal; `#08080A` inside the full-screen Index archive)
- **Primary Ink:** `#F2EFE9` (warm alabaster white)
- **Secondary Ink:** `#8E8A84` (muted architectural stone)
- **Architectural Hairlines:** `rgba(242, 239, 233, 0.09)`
- **Frosted Dark Pill Surface:** `rgba(18, 18, 22, 0.55)` with `backdrop-filter: blur(14px)` and `1px solid rgba(242, 239, 233, 0.16)`
- **Typography Pairing:**
  - *Display Serif (Italic & Regular):* `Instrument Serif`
  - *UI & Display Sans:* `Inter`
  - *Technical Mono:* `JetBrains Mono`

---

## Pure-Code Single-Canvas Architecture (`src/gallery/webgl/`)

Everything is built in pure code—zero Blender assets or heavy 3D models—powered by **Three.js + custom GLSL shaders + Lenis + GSAP + Web Audio API** on one persistent full-viewport `<canvas>` (`SanctuaryEngine`):

1. **Sanctuary Backdrop (`SanctuaryBackdrop.ts`):** Deep obsidian space lit by diagonal upper-left volumetric shafts, slow ambient luminance drift, fine analog film grain, and a bottom dark-mirror water reflection strip that fades smoothly as the visitor scrolls down.
2. **Ping-Pong FBO Fluid Cursor (`FluidSimulation.ts`):** 2D Navier-Stokes solver (`velocity`, `dye`, `divergence`, `pressure` with 10 Jacobi iterations) rendering an ethereal refractive glass ribbon and smoky depth that responds to pointer movement and smoothly shifts palette when hovering or entering any study.
3. **Bidirectional Scroll-Folding Planes (`FoldingPlanes.ts`):** Semantic DOM study cards synced each frame to `PlaneGeometry(1, 1, 32, 32)` meshes. As cards enter the upper horizon, their upper vertices roll smoothly backward along a cylindrical arc with subtle RGB chromatic dispersion and unfold cleanly when scrolling back.
4. **The Optical Aperture Cut (`ApertureTransition.ts`):** A 0.65-second post-process transition (micro-stutter contrast spike, radial lens defocus, horizontal chromatic split, and iris shutter close) used when entering or exiting a Study Stage or launching an experiment.

---

## The Four Exhibition Views

1. **Opening Hero (`HeroSection.tsx`):** Full-viewport sanctuary frame (`Studies in living light.`) with masked baseline GSAP entrance and a single `Enter Studies ↘` pill CTA.
2. **Selected Studies (`StudiesGrid.tsx`):** Dynamic filter pills (`All`, `WebGL`, `Hybrid`) above a spacious 2-column grid of DOM-anchored folding planes with thin hairline metadata strips (`01 / By Firelight · Interactive Diorama`).
3. **Horizontal Study Stage (`StudyStage.tsx`):** Hash-routed per-study atmosphere (`#/study/<slug>`) configured in `src/gallery/data/studyThemes.ts`. Features a pinned left editorial column (`LAUNCH EXPERIMENT ↗` + `Source ↗`) and a horizontal right-hand cinema frame track driven by wheel inertia, pointer drag, arrow keys, or native touch swipe, ending in a seamless **Next Study →** transition card.
4. **Direct `INDEX` & `About` Overlays (`IndexOverlay.tsx`, `AboutOverlay.tsx`):** Full-screen `#08080A` architectural grid divided by `1px` hairlines (`ALL STUDIES (03 / 20)`), medium filters, quick `INSPECT` and `LAUNCH ↗` actions, dormant future slots (`004`–`006`), and a concise statement overlay with keyboard shortcuts.

---

## Procedural Soundscape (`src/gallery/audio/SoundEngine.ts`)

- Zero external audio dependencies; synthesized live via Web Audio API.
- **Autoplay-safe:** Starts muted until the visitor activates the bottom-left waveform toggle or clicks `Enter Studies ↘`; preference persists in `localStorage`.
- Combines a warm low-pass ambient drone whose root harmonic glides smoothly per study (`001` D2, `002` E2, `003` C2) with subtle micro-foley for card hover resonance, overlay air swells, and the Optical Aperture Cut shutter sweep.

---

## Technical Boundaries, Fallbacks & Accessibility

- **Autonomous Experiments:** Never modify or import experiment internals (`experiments/*/App.tsx`, `Scene.tsx`, `styles.css`, or `metadata.json` schema). Gallery-only theming lives strictly in `src/gallery/data/studyThemes.ts`, with automatic defaults for future experiments (`004`–`020`).
- **Safe MPA State:** Uses URL hashes (`#/`, `#/studies`, `#/study/<slug>`, `#/index`, `#/about`) so refreshing any route on Vercel never triggers a 404, while `/experiments/<slug>/` remains a first-class Vite multi-page entry point.
- **Silent WebGL Fallback:** Detects missing WebGL support or `webglcontextlost` and degrades silently to CSS atmospheric gradients and perspective hover transitions with zero stuck preloaders.
- **Motion & Keyboard:** Honors `prefers-reduced-motion: reduce` (disabling fold curvature, fluid advection, and aperture stutter), supports `Esc` (close overlay / exit stage), `I` (toggle Index), `M` (toggle audio), and `← / →` (navigate stage frames), and scales cleanly down to single-column and native touch-swipe layouts below `768px`.
