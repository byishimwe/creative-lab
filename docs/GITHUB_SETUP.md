# GitHub Setup

Creative Lab is hosted in [byishimwe/creative-lab](https://github.com/byishimwe/creative-lab). Clone the existing repository and install the dependencies from its committed lockfile.

```sh
git clone https://github.com/byishimwe/creative-lab.git
cd creative-lab
npm ci
```

To work on the current By Firelight branch, run `git switch feat/001-by-firelight`. For a new study, start a feature branch from an up-to-date `main`. See the [root README](../README.md) for local development and scaffolding commands.

Before opening a pull request into `main`, run:

```sh
npm run check
npm run build
```

The [GitHub Actions workflow](../.github/workflows/ci.yml) runs both commands on pull requests and pushes to `main`, using Node.js 22 and `npm ci`. Review the checks on the pull request before merging. For private repository access, authenticate through your normal Git credential manager or SSH setup. Keep credentials out of the repository.

## Hosting

If connecting Vercel, import the existing GitHub repository and select `main` as the production branch in the hosting project. The checked-in [Vercel config](../vercel.json) selects Vite, runs `npm run build`, and serves `dist`. Follow the [publishing checklist](PUBLISHING.md) to verify the public demo and post before recording publication.
