# Mackenzie Reid

A statically-exported Next.js site for Mackenzie Reid's handmade jewelry: a landing page, a gallery, an about page, and a commissions page, with a page generated for every piece from Markdown content. The site is built as a static export and deployed to GitHub Pages.

## Prerequisites

- Node 22

## Getting started

```bash
npm ci
npm run dev
```

The dev server runs at `http://localhost:3000/mackenzie-reid/` (the site is served under the `/mackenzie-reid` base path everywhere, including locally, so it behaves the same as it will on GitHub Pages).

## npm scripts

| Script | What it does |
| --- | --- |
| `npm run dev` | Starts the Next.js dev server at `http://localhost:3000/mackenzie-reid/`. |
| `npm test` | Runs the unit tests, builds the static export, then runs the build/output tests against `out/`. This is the full check used in CI. |
| `npm run build` | Produces the static export in `out/` (and touches `out/.nojekyll` so GitHub Pages serves the `_next/` assets). |
| `npm run preview` | Copies `out/` into `.preview/mackenzie-reid` and serves it, so you can click around the production build locally at `http://localhost:3000/mackenzie-reid/` exactly as it will appear when deployed. Run `npm run build` first. |
| `npm run lint` | Runs ESLint. |

## Where content lives

Pieces, the gallery order, and the front-page order are all edited as plain text/Markdown files in the repo, without touching any code. See [`CONTENT.md`](./CONTENT.md) for the full guide to adding, reordering, editing, and removing pieces.

Everything else (page layout, copy on the landing/about/commissions pages, styling) lives in `app/` and `components/`.

## Deployment

Pushing to `main` triggers the `.github/workflows/` GitHub Actions workflow, which installs dependencies, runs the unit tests, builds the static export, and deploys it to GitHub Pages. Watch progress under the repository's **Actions** tab; a green check means the new version is live, usually within a couple of minutes.

This repo's **Settings → Pages → Source** is already set to **GitHub Actions** (a one-time setup step a repo admin must do before the first deploy can succeed — already done here, so no further action is needed).

## Photos are placeholders

Every photo in the site right now is a placeholder stock photo, not a real photo of Mackenzie or her work:

- **`public/images/about-portrait.jpg`** is a stock photo of someone who is **not** Mackenzie. This must be replaced with a real photo of Mackenzie (or removed) before the site is shared publicly — showing a stranger's photo under her name is the most important fix needed before launch.
- `public/images/hero.jpg` and every photo in `public/images/pieces/` are also stock/placeholder photos standing in for Mackenzie's actual work, and should be swapped for real photos of her pieces over time, though this is less urgent than the portrait.

See spec §11.2 for more detail on this risk.
