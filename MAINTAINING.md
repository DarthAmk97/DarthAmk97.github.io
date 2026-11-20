# Maintaining the portfolio

Static editorial site built into `dist/` with Node 24 (`scripts/build.mjs`) and zero runtime npm dependencies.

## Commands

```powershell
npm run build   # Generates dist/ from content/, site/, and scripts/
npm run dev     # Builds dist/ and serves locally at http://127.0.0.1:4173/
npm run check   # Runs scripts/check-publish.py dist
```

Nothing deploys from `npm run dev` or `npm run build`.

## Content & Assets

- `content/copy/` — editorial copy JSON files (`index-copy.json`, `final-copy.json`, `details-copy.json`, `models-extra-copy.json`).
- `content/amkwen-evidence.json` — figure datasets for the AMKwen 3.8 27B write-up.
- `content/contributions.json` — published contribution pieces and in-progress items rendered to `contributions.html` and `contribution-*.html`.
- `content/blogPosts.js` — archived Navigating Noise posts rendered to `post-*.html`.
- `site/` — static CSS (`common.css`, `edition.css`, `amkwen.css`, `amkwen-method.css`), `site/assets/` (fonts, portrait, logos, blog images, contribution figures), and `site/resume/` PDFs.
- `scripts/build.mjs` — static page generator, legacy route redirect stubs, `.nojekyll`, and `404.html`.

## Updating CV or Contributions

1. Replace the PDFs in `site/resume/` and `site/assets/resume.pdf` (keeping `resume/Abdullah-Khawaja-Resume.pdf` as canonical).
2. Update CV, work, or model data in `scripts/build.mjs` or `content/contributions.json`.
3. Run `npm run build` and `npm run check`, then inspect locally via `npm run dev`.

## Publish

GitHub Pages deploys from `main` via `.github/workflows/deploy.yml`, which runs `npm run build`, verifies `dist/` with `python3 scripts/check-publish.py dist`, and uploads `dist/` as a Pages artifact.
