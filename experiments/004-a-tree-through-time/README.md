# A Tree Through Time

## Concept

**A Tree Through Time** is a scroll-driven three-dimensional study of a single monumental Japanese maple (*Acer palmatum*) witnessed across its life cycle within one continuous outdoor clearing:

**emergence → growth → abundance → maturity → transformation → release → stillness**

Rather than splitting the experience into conventional website sections, the visitor's scroll position acts as time itself. Scrolling forward carries the tree from a young sapling through hierarchical branching and full summer maturity, into a rich scarlet autumn, and finally through progressive leaf fall until the sculptural bare branches stand over a carpet of fallen leaves. Scrolling backward reverses the entire timeline with exact fidelity.

## Creative Direction

- **Monumental Proportions:** The mature silhouette is broad, asymmetric, and umbrella-like, with a canopy spread roughly `1.6x` its height, supported by a curved fluted trunk, seven surface buttress roots, four primary leaders, and four orders of tapering branches.
- **Natural Daylight:** The entire clearing remains in natural daylight from start to finish, shifting subtly from fresh, soft daylight during growth and maturity to warmer autumn light as the canopy turns crimson, scarlet, vermilion, and burnt orange.
- **Restraint:** No multiple trees, no nighttime sequence, no pointer-driven wind, no orbit controls, and no conventional UI chrome. A minimal opening title fades away as growth begins, accompanied only by a subtle 2px vertical progress hairline.

## Interaction Design

- **Native Browser Scrolling:** Powered by GSAP `ScrollTrigger` scrubbing an `800vh` runway while the WebGL viewport stays pinned (`sticky top-0 h-dvh`).
- **Fully Reversible:** Every visual property—trunk stature, root flare, branch extension, leaf unfurling, autumn pigment mix, detachment, curved falling drift, ground settling, and daylight warmth—is a pure function of normalized `progress` (`0..1`).
- **No Wheel Hijacking:** Standard mouse wheel, trackpad, touch swipe, and keyboard scrolling remain intact.

## Technical Architecture

- **Tree Skeleton (`tree/treeSkeleton.ts`):** Hand-authored macro-sculpture for the trunk, 7 terrain-hugging buttress roots, and 4 asymmetric primary leaders, paired with seeded deterministic subdivision (`Mulberry32` in `utils/rng.ts`) for secondary limbs, tertiary branches, and fine terminal twigs.
- **Merged Hierarchical Wood (`tree/woodGeometry.ts`):** All branches and roots are merged into a single `BufferGeometry` (1 draw call) with per-vertex attributes (`aSpinePos`, `aParentOrigin`, `aGrowTiming`, `aOrder`) and matching `onBeforeCompile` vertex shaders on both `MeshStandardMaterial` and `MeshDepthMaterial` for accurate growing shadows.
- **Instanced Palmate Foliage (`tree/leafGeometry.ts`, `tree/foliageData.ts`, `tree/JapaneseMaple.tsx`):** A custom 7-lobe palmate Japanese maple leaf geometry is rendered across `7,200` instances (`3,800` on mobile/low-power devices) in a single `InstancedMesh` draw call. Each instance stores its attachment transform, terrain-normal-aligned landing transform, growth/autumn/detachment timings, and color seed.
- **Environment & Lighting (`environment/terrain.ts`, `environment/Clearing.tsx`, `scene/SkyDome.tsx`, `scene/Lighting.tsx`):** Deterministic heightfield clearing with procedural soil/moss/grass textures, weathered stones, instanced grass tufts, atmospheric `FogExp2`, and imperative `useFrame` uniform updates with zero per-frame React state updates or allocations.

## Timeline Architecture

| Progress | Stage | Visual State |
| --- | --- | --- |
| `0.00–0.08` | Beginning | Slender sapling with early leaves emerges from the clearing. |
| `0.08–0.24` | Early Growth | Surface roots anchor into the soil as the trunk and primary leaders rise. |
| `0.24–0.43` | Expansion | Secondary and tertiary branches extend outward and the canopy fills with green leaves. |
| `0.43–0.60` | Maturity | Full monumental green Japanese maple in visual stillness. |
| `0.60–0.73` | Scarlet Autumn | Per-leaf transition through amber into crimson, scarlet, vermilion, and burnt orange. |
| `0.73–0.96` | Leaf Fall | Progressive detachment, curved lateral drift, tumble, and ground accumulation. |
| `0.96–1.00` | After the Fall | Nearly bare sculptural tree standing over a dense scarlet carpet. |

## Performance, Responsive & Accessibility

- **Draw Call Budget:** 2 draw calls for the entire tree and fallen leaf carpet (1 merged wood mesh + 1 instanced foliage mesh).
- **Responsive Framing:** `CameraRig.tsx` adapts FOV and camera distance across desktop, tablet, and portrait mobile viewports so the wide canopy and foreground leaf carpet remain uncropped.
- **Low-Power Path:** Narrow/low-core devices automatically reduce leaf instances (`7,200 → 3,800`), terrain segments (`128 → 72`), grass instances (`900 → 400`), shadow map resolution (`2048 → 1024`), and DPR cap (`1.85 → 1.4`).
- **Accessibility:** Honors `prefers-reduced-motion: reduce` (disabling scroll scrub lag and calming leaf tumble spin while keeping the full timeline accessible), provides a polite `aria-live` stage announcer, and includes a WebGL error boundary and fallback.

## Local Development

From the repository root:

```sh
npm ci
npm run dev
```

Open [A Tree Through Time](http://localhost:5173/experiments/004-a-tree-through-time/). Run `npm run check` and `npm run build` to validate metadata, unit tests, TypeScript, and the production bundle.
