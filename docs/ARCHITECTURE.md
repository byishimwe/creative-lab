# Architecture decisions

## Purpose

Creative Lab removes setup friction from 20 original, independent one-day art/engineering experiments. It should never become the thing you're spending your creative mornings building. The gallery is a plain index, not a product with accounts, a CMS, analytics, a dashboard or a design-system framework.

## Multi-page application

Each `experiments/NNN-slug/index.html` is a full Vite HTML entry point. The Vite config discovers folders at startup. The output is `dist/experiments/NNN-slug/index.html` alongside the root gallery. The assets are hashed and bundled by Vite; `npm run build` also verifies the output HTML pages and their referenced compiled assets. Direct `/experiments/NNN-slug/` links are first-class.

- Each `main.tsx` mounts a React app independently and imports that experiment's `styles.css`.
- Each `styles.css` imports shared Tailwind `src/styles/global.css` and may define small experiment-specific effects.
- Only the experiment itself owns its canvas, layout, pointer behavior, viewport composition and motion language.
- The gallery eagerly imports only the small metadata JSON objects, not the experiment components.
- Vite's bundler may share modules across entries; that is fine. Visual state is not shared by default.

## Template responsibilities

**DOM:** React markup, Tailwind, GSAP starter animation with `gsap.context()` and cleanup. Good for motion design, kinetic type, hover and scroll interactions. You may delete GSAP if unnecessary.

**WebGL:** Fullscreen `Canvas`, camera, lights, controlled DPR and a self-contained `Scene.tsx`. Works without custom assets, textures or remote fonts. Add shaders, loading, interaction and postprocessing only when needed.

**Hybrid:** Canvas behind a DOM overlay. The overlay uses `pointer-events-none` while actual controls use `pointer-events-auto`; this allows orbit/pointer interaction with the scene. Shared React state drives visual response in both domains. It is a foundation, not a strict layering prescription.

You may start in DOM and manually add R3F later. The initial template choice does not define what an experiment is allowed to become.

## Art direction boundaries

Tailwind offers rapid compositional tools, not a universal house style. Never add a global palette, typography family, navigation chrome or motion curve that all experiments must inherit. Distinct aesthetics are an explicit quality goal. Experiment-local CSS or shaders are justified when visual control demands them.

## Performance & accessibility

- Keep WebGL out of DOM-only experiments; defer optional postprocessing and heavy assets.
- Cap R3F DPR, dispose materials/resources when creating custom ones, and avoid unbounded mesh allocations in `useFrame`.
- Coordinate browser animation loops carefully, clean up listeners and GSAP contexts, and avoid React state updates in 60fps loops.
- Respect reduced-motion preferences where the creative concept allows, and ensure keyboard/focus behavior for real HTML controls.
- Add a mobile/low-power fallback when a scene is unusable on the target device.
- Test with DevTools and a real viewport; the baseline 3D starter is not a performance guarantee.

## Gallery and published status

`metadata.json` has `draft` or `published` status. The gallery displays drafts in development to ease local navigation but only published records in production. `lab:record` requires demo and public-post links, and records the time at which those links were entered. It is not an external publishing service, and link validation only checks URL shape (not remote existence).

Draft HTML pages are still included in a production build; do not place secrets or confidential work inside the repository.

## Deliberate exclusions for v0.1

No CMS, database, analytics service, custom video encoding pipeline, automatic social post publishing, backend/API, 20 separate repos, generated screenshots, sprawling shared UI library, or login system. These don't help the first weekday project ship. If a need becomes recurring, add the smallest tool that solves the measured friction.
