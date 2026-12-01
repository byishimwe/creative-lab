# The Ordinary, Reimagined

**Experiment 003 — AUREN Table Lamp**  
**Status:** Draft (unpublished)

## Concept

A single-viewport 2D/2.5D interactive website experiment in a consistent dark atmosphere exploring the contrast between conventional product presentation and imaginative creative direction.

**Central proposition:** *What if we presented a product the way everybody expects, only to transform that presentation into something much more imaginative?*

The product is **Auren Table Lamp** by **AUREN** — an ordinary, mains-powered everyday indoor table lamp. Its identity, materials, and practical purpose never change. Only how the website communicates its value transforms: from presenting **the lamp as an object** to presenting **Light as Space**.

## Visitor Journey (10 Moments, 1 Viewport)

1. **Prologue (`Prologue.tsx`)** — Six choreographed editorial beats in a dark umber atmosphere using familiar website elements (brand wordmark, eyebrow + promise headline, supporting statement, masked 2.5D close-up of the Auren Table Lamp, product attributes + `Discover Auren` CTA, and closing line `"You know how this goes."`).
2. **Reset (`Reset.tsx`)** — Complete, intentional blank dark-umber (`#14100D`) viewport with no residual UI or indicators.
3. **The Question (`Question.tsx`)** — Isolated display typography: `"What if there was another way?"` followed by a subtle warm amber halo emergence.
4. **Conventional Website (`ConventionalWebsite.tsx`)** — Controlled construction of a credible dark-atmosphere AUREN navbar (`Shop`, `Our Story`, `Journal`, `Contact`, `Bag`) and asymmetric editorial hero over a warm dark domestic interior (`AtmosphereStage.tsx`) featuring the 2.5D Auren Table Lamp (`AurenLamp.tsx`).
5. **Stillness** — A 3.2-second undisturbed observation period where pointer movement is ignored so the visitor accepts the conventional presentation as complete.
6. **Progressive Distortion (`DistortionLayer.tsx` + `distortionEngine.ts`)** — Natural pointer movement (or single-finger touch drag) deposits persistent spatial instability without any visible instructions or cursor trails.
7. **Accumulation** — Disturbances persist and propagate across a `16 × 10` spatial memory grid, separating the lamp's 2.5D depth layers (shade, stem, base, contact shadow, temporal echo), placing DOM typography on conflicting 2.5D perspective planes, and introducing organic architectural refraction strata.
8. **Breaking Point (`Breaking.tsx`)** — Earned strictly when accumulated global instability reaches threshold. The conventional DOM fractures and recedes while architectural dark planes sweep and part.
9. **Revelation (`ExtraordinaryWebsite.tsx`)** — Continuous emergence of the **Light as Space** architectural presentation.
10. **Final State** — A resolved, independent extraordinary AUREN navbar and hero where the exact same 2.5D lamp anchors the lower-left foreground and its warm amber illumination defines a sweeping curved architectural light plane across the dark space. Distortion stops permanently until a fresh page load.

## Two Interpretations (Consistent Dark Atmosphere)

| Aspect | Conventional (The Object) | Extraordinary (Light as Space) |
|---|---|---|
| Atmosphere | Dark domestic interior (`#14100D` / `#2D2119`), subtle window-light shadows, dark timber tabletop | Deep umber architectural space (`#14100D` / `#30231B`), sweeping curved warm-amber light arc (`#E7B775` / `#F2E5D2`) |
| Composition | Horizontal commercial navbar + asymmetric left-copy / right-lamp hero | Integrated dark architectural navbar + full-viewport spatial composition (lamp lower-left, illuminated space center-right) |
| Headline | *"A little more light for everyday living."* | *"Give the moment its own light."* |
| CTA | `Shop the lamp` | `Shop the lamp` |

## Technical Architecture (Pure 2D / 2.5D — No 3D)

- **Entry (`experiments/003-the-ordinary-reimagined/`):** Independent Vite HTML entry point (`"type": "dom"`).
- **2.5D Lamp (`AurenLamp.tsx`):** Multi-layered SVG + CSS depth planes (ambient glow, temporal echo, contact shadow, fabric cord, matte warm-ivory ceramic base, brushed bronze stem/collar/toggle, woven linen shade with warm subsurface diffusion).
- **2D/2.5D Environment (`AtmosphereStage.tsx`):** Persistent dark backdrop transitioning seamlessly from Prologue/Reset/Question to the domestic room and finally to the Light as Space architectural curve.
- **State Machine (`experienceStore.ts`):** Explicit Zustand state machine enforcing strict narrative ordering.
- **Spatial Memory (`distortionEngine.ts`):** 60fps mutable `16 × 10` grid (`Float32Array`) outside React state.
- **Motion (`gsap`):** Timeline choreography with `gsap.context()` cleanup.

## Accessibility & Performance

- **Keyboard reveal:** Visually hidden focusable button (`"Reveal the alternative AUREN presentation."`) provides direct keyboard access to the final state.
- **Screen readers:** Semantic landmarks, polite `aria-live` state announcements, and `aria-hidden` decorative/echo layers.
- **Reduced motion:** Subscribes to `prefers-reduced-motion: reduce`, simplifying choreography to calm opacity crossfades.
- **Performance:** Zero 3D/WebGL overhead, zero React state updates inside `requestAnimationFrame` loops, and strict `100dvh` / `overflow-hidden` single-viewport layout.

## Local Development

```bash
# Start local dev server
npm run dev
# Open: http://localhost:5173/experiments/003-the-ordinary-reimagined/

# Validate & build
npm run check
npm run build
```
