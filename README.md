# Creative Lab

Creative Lab is an evolving exhibition of independent digital studies in motion, material, perception and interaction. Each artwork has its own URL, source, assets and art direction. The gallery provides a curated journey through the collection; the experiments remain autonomous works with shared build and validation tooling.

The gallery's identity, visitor narrative, horizontal exhibition format, visual language, motion principles and implementation boundaries are defined in [Gallery Exhibition Direction](docs/GALLERY_DIRECTION.md).

## Experiment 001 · By Firelight

[By Firelight](experiments/001-by-firelight/README.md) is Creative Lab's first published artwork: a WebGL shadow theatre explored by the light of three matches. [Experience it live](https://creative-lab-byishimwe.vercel.app/experiments/001-by-firelight/). Published on [LinkedIn](https://lnkd.in/p/dsknHD8b) and [X](https://x.com/byishimwe/status/2119888913162547598) on November 9, 2026.

## Experiment 002 · Aftertype

[Aftertype](experiments/002-aftertype/README.md) is Creative Lab's second published artwork: an interactive typography playground where words turn into thousands of living particles that respond to push, drag, gather, swirl, flick, and reassembly. [Experience it live](https://creative-lab-byishimwe.vercel.app/experiments/002-aftertype/). Published on [LinkedIn](https://lnkd.in/p/dYeePcJi) and [X](https://x.com/byishimwe/status/2120243681923846362) on November 10, 2026.

## Experiment 003 · The Ordinary, Reimagined

[The Ordinary, Reimagined](experiments/003-the-ordinary-reimagined/README.md) is Creative Lab's third published artwork: an interactive study of how a product's own character can shape the way it is presented. [Experience it live](https://creative-lab-byishimwe.vercel.app/experiments/003-the-ordinary-reimagined/). Published on [LinkedIn](https://lnkd.in/p/diTUCNBm) and [X](https://x.com/byishimwe/status/2128888868111818852) on December 4, 2026.

## Run locally

Use Node.js 22.12 or later and npm. Experiments using WebGL require a WebGL-capable browser (with fallbacks where supported).

```sh
npm ci
npm run dev
```

Open the gallery at [localhost:5173](http://localhost:5173/) or go directly to [By Firelight](http://localhost:5173/experiments/001-by-firelight/). The development gallery includes drafts. The production gallery lists published experiments, while the build still includes direct routes for drafts.

## Commands

| Command | Purpose |
| --- | --- |
| `npm run lab:new` | Scaffold a standalone DOM, WebGL, or hybrid experiment |
| `npm run lab:check` | Validate experiment structure and metadata |
| `npm run typecheck` | Check TypeScript |
| `npm test` | Run experiment and tooling tests |
| `npm run check` | Run metadata validation, tests, and typechecking |
| `npm run build` | Build the gallery and experiment pages into `dist` and validate the output |
| `npm run preview` | Serve the production build locally |
| `npm run lab:record` | Record an experiment's verified public demo and post URLs |

For example, `npm run lab:new -- --name "Magnetic Type" --type dom` creates a new study with a starter README. Restart Vite after adding an experiment so it discovers the new HTML entry. Replace the starter composition with an original artwork before publishing.

Each experiment must include its own `README.md`. Use the [starter outline](templates/README.md) to document the concept, creative direction, interaction, architecture, decisions, accessibility and performance, and local development. Add a retrospective when there are concrete observations to share. `npm run lab:check` requires a non-empty README for every experiment.

## Repository layout

- `src/gallery/` contains the gallery, which reads experiment metadata.
- `experiments/` contains independent Vite HTML entries. By Firelight lives in `experiments/001-by-firelight/`.
- `templates/` contains DOM, WebGL, and hybrid starters.
- `public/` contains static assets, including gallery covers.
- `scripts/` and `tests/` contain project tooling and checks.

See [Gallery Exhibition Direction](docs/GALLERY_DIRECTION.md) for the gallery's creative direction, [Architecture](docs/ARCHITECTURE.md) for project conventions, [GitHub Setup](docs/GITHUB_SETUP.md) for contributor onboarding, [Daily Brief](docs/DAILY_BRIEF.md) for planning, and [Publishing](docs/PUBLISHING.md) for deployment and publication steps.

The repository is licensed under [MIT](LICENSE). Check the licenses of third-party assets separately.
