# Creative Lab

**Twenty days · twenty original, independent creative projects · twenty posts.**

Creative Lab is a deliberately small technical foundation for building original, standalone motion, DOM, WebGL, and hybrid experiences. Each experiment gets its own HTML entry, URL, art direction, assets, and source directory. The lab provides infrastructure—not a shared visual design system.

> **Status:** Foundation source package. No experiment is counted as completed yet. Only projects built and posted during the agreed phase count toward the 20-project goal.

## Prerequisites

- Node.js **22.12+** (22 LTS recommended)
- npm (bundled with Node)
- A modern browser with WebGL 2 support for the 3D templates

## Quick start

```bash
npm install
npm run dev
```

Open `http://localhost:5173/` for the minimal gallery. The gallery intentionally begins empty.

Create your first independent experiment:

```bash
npm run lab:new -- --name "Magnetic Type" --type dom --date 2026-11-09
```

Choose `dom`, `webgl`, or `hybrid`. Or run `npm run lab:new` interactively in a terminal.

```text
experiments/
└── 001-magnetic-type/
    ├── index.html        # Page title / OpenGraph description / Vite entry
    ├── main.tsx          # React mount and Tailwind import
    ├── App.tsx           # Independent experience: replace the starter
    ├── styles.css        # Tailwind + optional experiment-only custom CSS
    └── metadata.json     # Date, type, public links, publication state
```

**Restart the Vite dev server after adding a new experiment.** Vite discovers independent HTML entries when its config loads. Open:

`http://localhost:5173/experiments/001-magnetic-type/`

The starter composition is infrastructure validation and **does not count** as a creative deliverable. Replace it with a distinct artistic idea before publishing.

## Daily commands

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start local gallery and experiment routes |
| `npm run lab:new` | Interactive experiment creation |
| `npm run lab:new -- --name "..." --type hybrid` | Non-interactive creation |
| `npm run lab:check` | Validate all experiment folders and metadata |
| `npm run typecheck` | TypeScript checking (requires installed dependencies) |
| `npm test` | Generator, records and validator tests (Node built-ins only) |
| `npm run check` | Structure, tests and TypeScript |
| `npm run build` | Typecheck and build gallery + all experiment HTML entries into `dist` |
| `npm run preview` | Verify the production build locally |
| `npm run lab:record -- --slug ... --demo ... --post ...` | Record a project only **after** both public links exist |

To mark an actual public project/post pair after publishing:

```bash
npm run lab:record -- --slug 001-magnetic-type --demo https://YOUR-SITE/experiments/001-magnetic-type/ --post https://YOUR-POST-URL
```

This command **records evidence** in `metadata.json`. It does **not** deploy code or post to social media. After recording, commit and push the updated metadata so the published project appears in the production gallery. To be honest about same-day delivery, compare `date` and `publishedAt` in Kigali time.

You can add `--cover /covers/magnetic-type.webp` after placing a real image in `public/covers/`. No placeholder images are shipped as portfolio work.

## Architecture

```text
creative-lab/
├── index.html                   # Gallery only
├── public/favicon.svg
├── src/
│   ├── gallery/{main,App}.tsx   # Reads experiment metadata
│   └── styles/global.css       # Tailwind v4 + tiny neutral resets
├── experiments/                 # Empty until experiment 001
├── templates/
│   ├── dom/                     # React + Tailwind + optional GSAP example
│   ├── webgl/                   # React Three Fiber + Drei + Tailwind
│   └── hybrid/                  # R3F Canvas + DOM overlay + shared state
├── scripts/
│   ├── new-experiment.mjs       # CLI scaffold
│   ├── check-experiments.mjs    # Metadata/structure validation
│   └── record-post.mjs         # Verify and store the project's public links
├── docs/
├── tests/
├── vite.config.ts              # Discovers every experiment HTML entry
└── vercel.json                 # Static hosting configuration
```

### Why a multi-page Vite setup?

Vite builds each `experiments/<slug>/index.html` as a separate HTML entry. Each experiment has a real URL and an independent React entry point. There is no React Router overhead, no injected gallery navbar in the artwork, and no requirement to give all 20 experiences the same aesthetics. The shared build optimizes repeated runtime dependencies without loading a WebGL scene on a DOM-only page.

### Why Tailwind-first?

Use Tailwind classes for layout, typography, spacing, responsive design and common states. Put experience-specific CSS in `styles.css` only when utilities would obscure unusual animation, masks, pseudo-elements or specialized effects. GLSL stays in shader source, not CSS. Never share art direction through a global theme.

## Publish and deploy

1. Create the repository on GitHub (`byishimwe/creative-lab`). See [`docs/GITHUB_SETUP.md`](docs/GITHUB_SETUP.md) for the exact first-push steps.
2. Install packages locally with `npm install`; **commit the generated `package-lock.json`** to ensure deterministic future installs. (It isn't included in the source bundle because the build environment could not reach npm's registry.)
3. Create your experiment and finish its visual/interaction QA.
4. Run `npm run check` and `npm run build`; verify the direct experiment URL using `npm run preview`.
5. Import the repository into Vercel and configure Vite with build command `npm run build` and output folder `dist` (also declared in `vercel.json`). Production pushes trigger redeployment once connected.
6. Capture the best interaction moment and publish your real post. Record the actual demo/post links with `npm run lab:record` and push.

**Important:** Draft experiments are omitted from the production gallery but their build pages are still included in `dist` for preview/sharing. Don't put secrets or confidential assets anywhere under `experiments` or `public`.

## Guardrails

- One new self-contained concept per weekday; not five updates on one multi-day artwork.
- Small scope, high visual impact; one signature interaction is enough.
- Capture and posting time are included in the 100-minute daily budget.
- Share infrastructure and patterns, not repeated visual templates.
- Use AI for implementation velocity, but personally direct timing, quality and concept.
- If a day's project misses the quality bar, document the miss; don't mislabel it as complete.
- Saturday daytime remains Personal Projects, not routine Creative Lab overflow.

Read [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md), [`docs/DAILY_BRIEF.md`](docs/DAILY_BRIEF.md) and [`docs/PUBLISHING.md`](docs/PUBLISHING.md) before your first study.

## Verification status

Node-based generator, metadata validator and record-keeping tests have been run locally. Full npm dependency installation, TypeScript typecheck, browser smoke tests and Vite production bundling **must be run in an internet-connected environment**; this source environment could not reach `registry.npmjs.org`. The GitHub Actions workflow will run them after the source has been pushed.

**License:** MIT. You own the original artwork you add; check any third-party asset licenses separately.
