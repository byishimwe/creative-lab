# Creative Lab release gates

## What is automated

The existing `Validate Creative Lab` GitHub Actions workflow runs on pull requests (open, update, reopen, ready for review) and pushes to `main`. It uses Node 22 and `npm ci` with npm dependency caching, then `npm run check` (metadata validation, Node tests, TypeScript) and `npm run build` (Vite production build and `scripts/check-dist.mjs` route and referenced asset validation). A green check proves only these technical checks passed; it is **not** a creative approval or proof of live deployment.

The build checks the gallery and every registered experiment HTML entry. Browser-based interaction and WebGL rendering are not covered by this workflow; experiment-specific browser suites may be run manually as documented in each experiment's QA record.

## Release procedure

1. Build the independent artwork on a feature branch. Update its existing `experiments/<slug>/metadata.json` and README without introducing generic visitor-facing labels.
2. Run `npm ci`, `npm run check`, `npm run build`; manually inspect interaction, motion, mobile, console, and assets. Run experiment-specific browser QA where available.
3. Open a PR. Wait for the `Validate Creative Lab` check, review the Vercel preview **as a preview**, and obtain the creator's explicit creative approval. Do not auto-merge.
4. After approved merge, wait for Vercel's **production** deployment of the merged `main` commit. Confirm deployment status is READY, the commit SHA matches, the public gallery and direct experiment URL load, and the primary interaction and existing released routes work in a real browser. CI success alone is not deployment verification.
5. Only after the public demo is verified, capture the experience and publish manually. Save actual public LinkedIn/X/Instagram URLs; do not count planned posts. Use `npm run lab:record -- --slug <slug> --demo <verified-url> --post <verified-post-url>` for the existing metadata convention; review and commit the resulting metadata change. The command validates URL format, not public reachability.
6. Update the **existing** Notion creative record with the actual GitHub PR/commit, production demo, publication URLs and evidence. No unattended Notion synchronization is configured; avoid duplicate records. Preserve creative assessments and history.

## Evidence and failure handling

Record separately: PR check URL/result, merge SHA, Vercel production deployment ID/READY state, actual browser/asset checks, post URLs and date. For failures, identify whether the failure occurred in metadata/tests/types, Vite build/dist assets, Vercel deployment, or browser runtime. Fix on a reviewable branch, rerun the relevant check, and never mark an unverified deployment as published.

No GitHub-to-Notion credential, cross-service webhook or automatic social publishing is required by this workflow. Future automation of Notion updates needs an authorized integration, a stable matching key (experiment slug), and a tested idempotent update path before enabling writes.
