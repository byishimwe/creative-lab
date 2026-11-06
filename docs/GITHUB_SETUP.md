# First GitHub push (one-time)

The Creative Lab source was assembled locally, but the connected GitHub connector in this chat does not offer a **create repository** operation. To avoid falsely claiming publication, a separate GitHub repository must first be created in the owner's account.

## Step 1 — Create empty repository

Go to <https://github.com/new> while signed in as `byishimwe`.

- Repository name: **creative-lab**
- Description: `Independent daily experiments in motion, WebGL, interaction and creative frontend engineering.`
- Visibility: **Public** if you'd like people to browse the source, otherwise Private is fine; the deployed experiments can still be public.
- **Do not** add a README, `.gitignore`, or license during repository creation, because the provided source package already contains them.

## Step 2 — Push this folder

Unzip `creative-lab.zip`, enter the `creative-lab` folder, and run:

```bash
npm install
npm run check
npm run build

git init -b main
git add .
git commit -m "feat: initialize Creative Lab foundation"
git remote add origin https://github.com/byishimwe/creative-lab.git
git push -u origin main
```

If Git asks for credentials, sign in with your normal Git Credential Manager flow or use SSH after configuring it. **Never paste an access token in this chat or commit it.**

`npm install` generates the missing `package-lock.json`; commit it with the first push. Once the lockfile is committed, update `.github/workflows/ci.yml` from `npm install` to `npm ci`, and use `npm ci` in clean environments.

## Step 3 — Connect hosting

Import the new GitHub repository in Vercel. Keep the Vite framework preset, build command `npm run build`, output directory `dist`, and production branch `main`. Those settings are documented in `vercel.json`. The first gallery will be empty until real experiments are published. New experiment HTML entries are automatically discovered by the Vite build.

## Step 4 — Verify

Run `npm run lab:new -- --name "First Study" --type hybrid --date 2026-11-09` to create `001-first-study`. Inspect the generated `App.tsx` and `Scene.tsx` then replace all starter visuals with your own concept. Don't publish the template preview as one of the 20 projects.

## Cloning after GitHub is set up

```bash
git clone https://github.com/byishimwe/creative-lab.git
cd creative-lab
npm ci
npm run dev
```

If a lockfile has not yet been committed, use `npm install` instead of `npm ci`.
