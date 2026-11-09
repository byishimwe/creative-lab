# ONE MATCH — An Interactive Study of Light

> *A single flame briefly exposes a world that darkness has been keeping hidden.*

Creative Lab · Experiment 001  
**Target Route:** `/experiments/001-one-match/`  
**Stack:** React 19, React Three Fiber 9, Three.js 0.180, Tailwind CSS v4, Web Audio API, Custom GLSL Shaders.

---

## 1. Artistic Concept

The screen opens into near-total darkness (`#080706`). Resting on a dark aged oak study surface is a vintage Swedish matchbox and a forgotten nineteenth-century botanical specimen plate.

The visitor has exactly three matches.

Taking a match and striking it across the textured phosphorus strip ignites a sudden, visceral burst of warm firelight. As the visitor carries the flame across the dark study, the light reveals fine botanical copperplate engravings:

1. **ROOT (`Radix Profunda`)** — Intertwined taproots, lateral fibrous rootlets, seed nodules, and microscopic anatomical cross-hatching.
2. **LEAF (`Folium Nervosum`)** — Serrated foliage clusters, primary and secondary vein architecture, and delicate vascular capillaries.
3. **BLOOM (`Flos Nocturnus`)** — An exquisite nocturnal blossom unfolding with radiating stamens, pollen anthers, and fragile petals.

### The Memory of Light
Each discovered botanical fragment permanently etches itself into the plate with an antique copper-gold luminescence that remains glowing even when the flame moves away or expires. When all three fragments are uncovered—or after the third match is struck—the entire plate unites in a warm, museum-grade illumination accompanied by the thesis:

> **THE NIGHT KEPT A GARDEN.**  
> *STUDY NO. 001*

---

## 2. Visitor Interaction

1. **Arrival & Discovery:** The matchbox rests quietly in the lower-left. Approaching it lifts the box with a subtle glint.
2. **Pickup:** Clicking or touching the box pulls a slender wooden match into the hand.
3. **The Strike:** Dragging the match head firmly across the rough striker strip generates friction feedback, sparks, and an ignition catch. (An accessible `[Space / Click]` strike button and keyboard navigation are also provided).
4. **Exploration:** The burning match follows the cursor/touch smoothly on the study plane with realistic physical tilt and drag resistance.
5. **Burn Progression:** Over 24 seconds, the flame breathes and dances, while charring gradually creeps down the wooden shaft into black charcoal and an ember ring.
6. **Replay:** Clicking **Begin again** cleanly restores all 3 matches, resets the discovery masks, and restarts the journey without reloading the page.

---

## 3. Technical Architecture

- **Custom GLSL Reveal Shader (`BotanicalPlate.tsx`):**
  Combines multi-channel discovery masks, distance-based dynamic flame proximity, warm candlelight tint, and accumulating persistence into a single high-performance shader pass.
- **Alive Procedural Flame (`Flame.tsx`):**
  A procedural volumetric GLSL flame utilizing multi-frequency simplex noise, velocity-dependent drag tilt, tapered teardrop geometry, and incandescent core-to-amber color gradients.
- **Physical Lighting Model (`SceneLighting.tsx`):**
  Point light bound directly to the flame world position with quadratic attenuation ($d=4.2$), casting dynamic shadows onto the oak table.
- **100% Pure Web Audio Engine (`audioManager.ts`):**
  Zero external audio dependencies. Generates dry friction scratch sounds, ignition transients, gentle flame crackle pops, discovery harmonic resonances (D-F#-A-E chord), extinction hiss, and an ethereal finale ambient pad swell.
- **Deterministic Asset Generation (`assets/`):**
  Generates crisp 2048x2048 copperplate engraving maps, aged paper textures, dark tobacco oak wood grains, and vintage Swedish matchbox label sleeves completely in-memory on HTML5 canvas with zero runtime network latency.

---

## 4. Local Execution

```bash
# Start development server
npm run dev

# Run full validation check (metadata, tests, TypeScript)
npm run check

# Build production bundle
npm run build

# Preview production build
npm run preview
```

Direct route: `http://localhost:5173/experiments/001-one-match/`

---

## 5. Design & Engineering Lesson

The most critical insight in this study was **coordinate synchronicity**: ensuring that the 3D physical match head, the dynamic point light, and the 2D botanical shader's UV illumination coordinates map to the exact same world-space position. Decoupling the visual reveal from expensive post-processing bloom allowed the scene to maintain a crisp 60 FPS while preserving authentic copperplate detail and deep, tactile darkness.
