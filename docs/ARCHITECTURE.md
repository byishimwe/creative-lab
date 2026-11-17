# Architecture decisions

## Purpose

Creative Lab supports a curated exhibition of original, independent artworks with shared build and validation tooling. The gallery is the visitor's journey through the collection; it is not a design system or a visual template imposed on the experiments.

The gallery's intended identity, horizontal exhibition format, visual language, interaction principles and quality bar are documented in [Gallery Exhibition Direction](GALLERY_DIRECTION.md).

## Multi-page application

Each `experiments/NNN-slug/index.html` is a full Vite HTML entry point. The Vite config discovers folders at startup. The output is dist/`experiments/NNN-slug/index.html` alongside the root gallery. The assets are hashed and bundled by Vite; `npm run build` also verifies the output HTML pages and their referenced compiled assets. Direct /experiments/NNN-slug/ links are first-class.

- Each `main.tsx` mounts a React app independently and imports that experiment's `styles.css`.
- Each `styles.css` imports the shared Tailwind entry in `src/styles/global.css`. Typography, layout, and effects belong to the experiment.
- Only the experiment itself owns its canvas, layout, pointer behavior, viewport composition and motion language.
- The gallery eagerly imports only the small metadata JSON objects, not the experiment components.
- Vite can share runtime dependencies across entries. Each artwork owns its state.

[By Firelight](../experiments/`001-by-firelight`/README.md) uses a WebGL canvas for the theatre and a React overlay for copy and controls. Its technical slug stays `001-by-firelight`, which keeps the experiment URL and metadata lookup stable across title changes.

## Gallery exhibition shell

The gallery is a curated, horizontal exhibition on desktop: an arrival scene, one scene per published experiment, and a departure scene. Native vertical scrolling drives the desktop horizontal progression; touch devices retain natural horizontal swipe navigation. The shell owns only the exhibition frame, scene sequence, progress, and shared access to each experiment's live experience and source.

- Published experiment metadata is the source of truth for which works appear.
- The arrival and departure scenes are gallery content, not experiments, and must not affect experiment counts.
- Each experiment scene may have an individual composition. Shared hierarchy and navigation create continuity; a shared palette, image treatment or motion style is not required.
- Source links should be explicit metadata (for example, `sourceUrl`) rather than inferred from visual slugs or scattered path conventions.
- The gallery must not mount experiment canvases, import experiment components, or inherit experiment CSS.
- The gallery must remain usable without horizontal choreography, including on touch, keyboard and reduced-motion settings.

See [Gallery Exhibition Direction](GALLERY_DIRECTION.md) for visitor narrative, proposed copy, visual language, pacing, responsive behaviour and quality criteria.

## Template responsibilities

**DOM** uses React markup, Tailwind, and a GSAP starter animation with `gsap.context()` and cleanup. It suits motion design, kinetic type, hover, and scroll interactions. Remove the GSAP code from the study when it serves no purpose.

**WebGL** provides a fullscreen `Canvas`, camera, lights, controlled DPR, and a self-contained `Scene.tsx`. The starter uses no custom assets or remote fonts. Add shaders, loading, interaction, and postprocessing as the study needs them.

**Hybrid** places a canvas behind a DOM overlay. The overlay lets pointer input reach the scene while keeping its controls interactive. Shared React state drives both layers in the starter.

You may start in DOM and manually add R3F later. The initial template choice does not define what an experiment is allowed to become.

## Art direction boundaries

Tailwind offers rapid compositional tools, not a universal house style. Never add a global palette, typography family, navigation chrome or motion curve that all experiments must inherit. Distinct aesthetics are an explicit quality goal. Experiment-local CSS or shaders are justified when visual control demands them.

The gallery may have its own carefully composed identity, but it is a frame around the artworks—not a house style for them.

## Performance & accessibility

- Keep WebGL out of DOM-only experiments; defer optional postprocessing and heavy assets.
- Cap R3F DPR, dispose materials/resources when creating custom ones, and avoid unbounded mesh allocations in `useFrame`.
- Coordinate browser animation loops carefully, clean up listeners and GSAP contexts, and avoid React state updates in `60fps` loops.
- Respect reduced-motion preferences where the creative concept allows, and ensure keyboard/focus behavior for real HTML controls.
- Add a mobile/low-power fallback when a scene is unusable on the target device.
- Test with DevTools and a real viewport; the baseline 3D starter is not a performance guarantee.

## Gallery and published status

`metadata.json` has draft or published status. The development gallery includes drafts for local navigation. The production gallery lists published records. Follow [Publishing](PUBLISHING.md) to verify both public URLs and record publication.

The production build includes draft HTML pages. Treat deployed draft routes as directly reachable and keep confidential material out of build inputs.

## Deliberate exclusions for v0.1

No CMS, database, analytics, custom video encoding pipeline, automatic social post publishing, backend/API, 20 separate repos, generated screenshots, sprawling shared UI library, login system or other infrastructure that does not help ship the independent artworks. If a need becomes recurring, add the smallest tool that solves the measured friction.
