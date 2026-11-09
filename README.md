# Creative Lab

Creative Lab is a collection of standalone experiments in motion, interaction, and creative frontend engineering. Each artwork has its own URL, source, assets, and art direction. The gallery indexes the collection, and the experiments share build tooling.

## Experiment 001 · By Firelight

[By Firelight](experiments/001-one-match/README.md) is a WebGL artwork about exploring a paper shadow theatre with three matches. It is the lab's first implemented experiment and remains a publication draft. Its technical slug is `001-one-match`.

## Run locally

Use Node.js 22.12 or later and npm. By Firelight requires a WebGL-capable browser.

```sh
npm ci
npm run dev
```

Open the gallery at [localhost:5173](http://localhost:5173/) or go directly to [By Firelight](http://localhost:5173/experiments/001-one-match/). The development gallery includes drafts. The production gallery lists published experiments, while the build still includes direct routes for drafts.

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

For example, `npm run lab:new -- --name "Magnetic Type" --type dom` creates a new study. Restart Vite after adding an experiment so it discovers the new HTML entry. Replace the starter composition with an original artwork before publishing.

## Repository layout

- `src/gallery/` contains the gallery, which reads experiment metadata.
- `experiments/` contains independent Vite HTML entries. By Firelight lives in `experiments/001-one-match/`.
- `templates/` contains DOM, WebGL, and hybrid starters.
- `public/` contains static assets, including gallery covers.
- `scripts/` and `tests/` contain project tooling and checks.

See [Architecture](docs/ARCHITECTURE.md) for project conventions, [GitHub Setup](docs/GITHUB_SETUP.md) for contributor onboarding, [Daily Brief](docs/DAILY_BRIEF.md) for planning, and [Publishing](docs/PUBLISHING.md) for deployment and publication steps.

The repository is licensed under [MIT](LICENSE). Check the licenses of third-party assets separately.
