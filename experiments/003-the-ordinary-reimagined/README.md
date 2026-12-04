# The Ordinary, Reimagined

Creative Lab · Experiment 003 · Published December 4, 2026

## Live Experience and Posts

- **Public experience:** [Experience The Ordinary, Reimagined](https://creative-lab-byishimwe.vercel.app/experiments/003-the-ordinary-reimagined/)
- **LinkedIn publication:** [Watch the showcase](https://lnkd.in/p/diTUCNBm)
- **X publication:** [Watch the showcase](https://x.com/byishimwe/status/2128888868111818852)
- **Source:** [Merged PR #6](https://github.com/byishimwe/creative-lab/pull/6) · [Creative Lab](https://github.com/byishimwe/creative-lab)
- **Direct route:** `/experiments/003-the-ordinary-reimagined/`
- **Local URL:** [http://localhost:5173/experiments/003-the-ordinary-reimagined/](http://localhost:5173/experiments/003-the-ordinary-reimagined/)

## Concept

*An interactive study of how a product's own character can shape the way it is presented.*

**The Ordinary, Reimagined** contrasts two ways of presenting the same everyday object—the **Auren Table Lamp**. It opens in a daylight gallery monologue, assembles a familiar, formulaic e-commerce storefront, dissolves that formula beneath a viscous WebGL dark-umber pour, and rebuilds the presentation around **Light as Space**.

## Narrative Arc

1. **Intro** — Daylight gallery title screen (`#F4F3EF`) with masked `Instrument Serif` typography and a magnetic `EXPLORE` pill.
2. **Monologue One** — Editorial triptychs (headphones, mechanical watch, ceramic vessel) examining how products are shaped by their character, purpose, and place.
3. **Conventional Website** — A polished, interchangeable e-commerce layout for the Auren Table Lamp. Clicking `Shop the Lamp` or `Learn More` smoothly scrolls into the pour.
4. **Liquid Flood Transition** — A full-viewport Three.js / GLSL shader pours viscous dark umber (`#14100D`) with an amber-gold specular rim (`#E7B775`) over the conventional page.
5. **Monologue Two** — Physical light awakens in darkness, gradually illuminating the Auren Table Lamp in its architectural arch.
6. **Extraordinary Website** — The same product presented on its own terms, with Light as Space.
7. **Outro** — End-of-runway dwell dissolves into a warm lamplight closing screen (`The product was always the same.`) with `EXPLORE AGAIN`.

## Technical Architecture

- **Stack**: React, TypeScript, Tailwind CSS, GSAP, Three.js (GLSL fragment shader), Zustand, Vite.
- **Scroll Runway**: Bidirectional `2500vh` continuous scroll timeline with native scrollbars hidden and `requestAnimationFrame` / GSAP synchronization.
- **Resilience & Accessibility**:
  - Automatic `#14100D` opacity-veil fallback if WebGL initialization fails or `webglcontextlost` fires.
  - Full `prefers-reduced-motion` support (pure opacity fades, instant scroll jumps).
  - `inert` and `aria-hidden` isolation for covered layers, `visibilitychange` pausing on background tabs, and `100dvh` + `safe-area-inset-bottom` mobile support.

## Local Development

```sh
npm run dev
```

Open [http://localhost:5173/experiments/003-the-ordinary-reimagined/](http://localhost:5173/experiments/003-the-ordinary-reimagined/) to view the experiment directly.

## Release Record

- **Published**: December 4, 2026
- **Live Demo**: [creative-lab-byishimwe.vercel.app/experiments/003-the-ordinary-reimagined/](https://creative-lab-byishimwe.vercel.app/experiments/003-the-ordinary-reimagined/)
- **X**: [x.com/byishimwe/status/2128888868111818852](https://x.com/byishimwe/status/2128888868111818852)
- **LinkedIn**: [lnkd.in/p/diTUCNBm](https://lnkd.in/p/diTUCNBm)
- **PR**: [#6](https://github.com/byishimwe/creative-lab/pull/6)
