# Mackenzie Reid Static Site Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build Mackenzie Reid's jewelry site as a fully static Next.js export, matching the design canvas, with piece content in Markdown/YAML that Mackenzie edits herself, deployed to GitHub Pages at `https://ddaws.github.io/mackenzie-reid/`.

**Architecture:** Next.js App Router with `output: 'export'`, `basePath: '/mackenzie-reid'`, `trailingSlash: true`. A server-only content library (`lib/content.ts`) reads `content/pieces/*.md` (gray-matter + remark) and two ordered YAML slug lists at build time; pages are server components that call it, and `/pieces/[slug]/` is generated via `generateStaticParams`. Styling is Tailwind v4 `@theme` tokens; the only client JS is a cursor-tilt row (`TiltRow`) and a form wrapper that prevents navigation (`InertForm`); scroll-reveal is CSS-only.

**Tech Stack:** Next.js (create-next-app@latest, ≥15) + React 19 + TypeScript, Tailwind CSS v4, `next/font/google`, gray-matter, yaml, remark + remark-html, Vitest + Testing Library + jsdom + node-html-parser, GitHub Actions (configure-pages / upload-pages-artifact / deploy-pages).

**Spec:** `docs/superpowers/specs/2026-12-16-mackenzie-reid-site-design.md` (all copy, sizes, colors, and the image table live there; tasks cite spec sections as `§N`).

## Global Constraints

- Static only: no API routes, no server actions, no middleware, no `fetch` at runtime, no form backend.
- `next.config.ts`: `output: 'export'`, `basePath: '/mackenzie-reid'`, `trailingSlash: true`, `images: { unoptimized: true }`, `env: { NEXT_PUBLIC_BASE_PATH: '/mackenzie-reid' }`.
- Every internal link uses `next/link` with a trailing-slash href from `ROUTES` / `pieceHref()`; every `<img src>` for a file in `public/` goes through `withBasePath()`. Never hard-code `/mackenzie-reid` in components.
- Use plain `<img>` (not `next/image`) for photos; add `// eslint-disable-next-line @next/next/no-img-element` where lint complains.
- `npm run build` = `next build && touch out/.nojekyll`.
- **Only Task 1 edits `package.json` / `package-lock.json`.** All dependencies are installed there. If a later task truly needs a new dependency, stop and raise it rather than editing the lockfile in parallel.
- **Only Task 1 and Task 5 edit `app/globals.css`; only Task 1 edits `app/layout.tsx`.** Pages never render `SiteNav`/`SiteFooter` themselves — the root layout does.
- Palette, font tokens, and spacing: spec §3. Desktop (≥ `md`) matches canvas pixel values; below `md` follow spec §3.4.
- Copy is verbatim from spec §5 and §9 (straight apostrophes as written; en dashes in price options).
- Forms: no `action`, no `method`, button `type="button"` with no `onClick`, wrapped in `InertForm`; **no captcha anywhere** (spec §7).
- Frontmatter field names are exactly: `slug`, `name`, `number`, `material`, `made`, `image`, `image_alt`, `summary`, `cta_heading` (spec §4.2). List files: top-level `pieces:` list of slugs (spec §4.3).
- Effects (tilt, reveal) only on `/gallery/`; both off under `prefers-reduced-motion: reduce` (spec §6).

## Review Focus

- **Slug typo in `gallery.yaml` / `landing.yaml`** — build must fail with a message naming the YAML file and the bad slug, not a React crash or a silently missing row. Test: Task 2 `rejects unknown slug in list`.
- **Wrong or missing image path in frontmatter** (no leading slash, typo in filename) — build fails naming the `.md` file, field, and the path checked. Test: Task 2 `rejects image outside /images/` and `rejects missing image file`.
- **Any URL emitted without the `/mackenzie-reid` prefix** — works on `localhost` root but 404s on GitHub Pages. Tests: Task 1 `withBasePath` unit tests; Task 11 `every internal href/src resolves inside out/`.
- **Browser without scroll-driven animation support, or reduced-motion users** — gallery text must be visible, never stuck at opacity 0; images must not tilt under reduced motion. Test: Task 5 `reveal animation is gated by @supports and reduced-motion`.
- **Pressing Enter in the Commissions email field** — implicit submission must not reload the page or add `?email=` to the URL. Test: Task 5 `InertForm prevents default submit`; Task 9 asserts the form has no `action` and the button is `type="button"`.

---

## Execution Order & Parallelism (read this first)

Each task is implemented by a different engineer in their own worktree/branch (`task-NN-<name>`) and merged to `main` when its tests pass. Tasks are grouped into waves; **a wave may start only after every task in the waves it depends on is merged.**

| Wave | Tasks | Kind | Depends on |
|---|---|---|---|
| 0 | **Task 1** Scaffold, config, theme, fonts, layout shell, shared helpers, test harness | **FOUNDATIONAL — must land first, alone** | — |
| 1 | **Task 2** Content library · **Task 3** Seed content + images + CONTENT.md · **Task 5** Shared piece row, tilt, reveal CSS, InertForm | **FOUNDATIONAL for wave 2** (run in parallel with each other) | Task 1 |
| 1 | **Task 4** GitHub Pages workflow · **Task 8** About page | Independent, parallel-safe | Task 1 |
| 2 | **Task 6** Landing · **Task 7** Gallery · **Task 9** Commissions · **Task 10** Piece page | Independent, parallel-safe | Tasks 1, 2, 3, 5 |
| 3 | **Task 11** Integration link check, README, manual QA | Final, sequential | All |

File ownership is disjoint within each wave (see each task's **Files**). Shared contracts every engineer codes against are defined in Task 1 (`lib/types.ts`, `lib/site.ts`, `components/Kicker.tsx`, `components/PillLink.tsx`, `tests/build/helpers.ts`), Task 2 (`lib/content.ts`), and Task 5 (`components/PieceRow.tsx`, `components/InertForm.tsx`). Do not rename anything in those Interfaces blocks.

Build-output tests (`tests/build/*.test.ts`) need a fresh `npm run build` first; each task runs only its own build test file.

---

### Task 1: Scaffold, config, theme, layout shell, shared helpers (FOUNDATIONAL)

**Files:**
- Create: `package.json`, `package-lock.json`, `tsconfig.json`, `next.config.ts`, `postcss.config.mjs`, `eslint.config.mjs`, `.gitignore`, `next-env.d.ts` (from create-next-app)
- Create: `app/layout.tsx`, `app/globals.css`, `app/page.tsx` (temporary stub; Task 6 replaces it)
- Create: `lib/types.ts`, `lib/site.ts`
- Create: `components/SiteNav.tsx`, `components/SiteFooter.tsx`, `components/Kicker.tsx`, `components/PillLink.tsx`
- Create: `vitest.config.mts`, `tests/build/helpers.ts`
- Test: `tests/unit/site.test.ts`, `tests/build/shell.test.ts`

**Interfaces:**
- Consumes: nothing.
- Produces:
  - `lib/types.ts`:
    ```ts
    export interface Piece {
      slug: string; name: string; number: number; material: string; made: string;
      image: string;      // as written in frontmatter, e.g. '/images/pieces/hollow-band.jpg' (no basePath)
      imageAlt: string; summary: string;
      ctaHeading: string; // frontmatter cta_heading or 'Want one like this?'
      bodyHtml: string;   // rendered Markdown story
    }
    export type PieceListName = 'gallery' | 'landing';
    ```
  - `lib/site.ts`: `SITE_NAME = 'Mackenzie Reid'`; `ROUTES = { home: '/', gallery: '/gallery/', about: '/about/', commissions: '/commissions/' } as const`; `withBasePath(path: string): string` (prepends `process.env.NEXT_PUBLIC_BASE_PATH ?? ''`, read at call time; throws `Error` if `path` doesn't start with `/`); `formatPieceNumber(n: number): string` (zero-pad to 2); `pieceHref(slug: string): string` → `/pieces/<slug>/`.
  - `components/Kicker.tsx`: `Kicker({ children, className?: string })` → `<div>` in `font-script text-accent`; size/margin come from `className` (default none).
  - `components/PillLink.tsx`: `PillLink({ href: string, children, className?: string })` → `next/link` styled as spec §3.3 pill.
  - Tailwind tokens (in `app/globals.css` `@theme`): colors `cream ink ink-soft accent band line rule muted gold` (spec §3.1); fonts `font-serif` / `font-sans` / `font-script` bound to next/font CSS variables `--font-playfair`, `--font-inter`, `--font-caveat`.
  - `tests/build/helpers.ts`: `BASE = '/mackenzie-reid'`; `OUT_DIR` (absolute path to `out/`); `loadPage(route: string): HTMLElement` (node-html-parser root; `'/'` → `out/index.html`, `'/gallery/'` → `out/gallery/index.html`; throws `No exported page for <route>` if missing).
  - npm scripts: `dev`, `build` (`next build && touch out/.nojekyll`), `lint`, `test:unit` (`vitest run tests/unit`), `test:build` (`vitest run tests/build`), `test` (`npm run test:unit && npm run build && npm run test:build`), `preview` (`rm -rf .preview && mkdir -p .preview && cp -r out .preview/mackenzie-reid && npx serve .preview` — serves the export under the real subpath at `http://localhost:3000/mackenzie-reid/`).

- [ ] **Step 1: Scaffold.** In the repo root run `npx create-next-app@latest . --ts --tailwind --eslint --app --no-src-dir --import-alias "@/*" --use-npm` (accept defaults for any other prompt; decline Turbopack-only build options if asked). If it refuses because `docs/` exists, scaffold into a temp dir and copy everything except `.git` into the repo. Delete the template's demo assets in `public/` and its demo page content. Expected: `npm run dev` starts.

- [ ] **Step 2: Install all project dependencies** (nobody else may touch the lockfile):
  `npm i gray-matter yaml remark remark-html` and
  `npm i -D vitest @vitejs/plugin-react vite-tsconfig-paths jsdom @testing-library/react @testing-library/dom node-html-parser serve`.
  Add `.preview/` and `out/` to `.gitignore`.

- [ ] **Step 3: Write `vitest.config.mts`** with the react and tsconfig-paths plugins, default `environment: 'node'` (component tests opt into jsdom with a `// @vitest-environment jsdom` docblock), `include: ['tests/**/*.test.{ts,tsx}']`.

- [ ] **Step 4: Write the failing unit test `tests/unit/site.test.ts`**

```ts
describe('withBasePath', () => {
  beforeEach(() => { process.env.NEXT_PUBLIC_BASE_PATH = '/mackenzie-reid'; });
  it('prefixes the base path', () => expect(withBasePath('/images/hero.jpg')).toBe('/mackenzie-reid/images/hero.jpg'));
  it('returns the bare path when base path is unset', () => { delete process.env.NEXT_PUBLIC_BASE_PATH; expect(withBasePath('/x.jpg')).toBe('/x.jpg'); });
  it('rejects relative paths', () => expect(() => withBasePath('images/hero.jpg')).toThrow());
});
it('formatPieceNumber pads to two digits', () => { expect(formatPieceNumber(1)).toBe('01'); expect(formatPieceNumber(12)).toBe('12'); });
it('pieceHref has a trailing slash', () => expect(pieceHref('knot-pin')).toBe('/pieces/knot-pin/'));
```

- [ ] **Step 5: Run** `npx vitest run tests/unit/site.test.ts` — Expected: FAIL (module `@/lib/site` not found).

- [ ] **Step 6: Implement `lib/types.ts` and `lib/site.ts`** per Interfaces. Run the test again — Expected: PASS.

- [ ] **Step 7: Configure `next.config.ts`** with the exact values in Global Constraints.

- [ ] **Step 8: Theme + fonts + layout.** `app/globals.css`: `@import "tailwindcss";` plus `@theme` tokens (spec §3.1/§3.2) and base rules (`body` cream/ink/sans; `a` ink, no underline, hover ink-soft). `app/layout.tsx`: load Playfair Display (weights 400/500/600, styles normal+italic), Inter (400/500), Caveat (500/600) with `next/font/google`, `display: 'swap'`, `variable` names from Interfaces; apply all three variables on `<html lang="en">`; `metadata = { title: { default: 'Mackenzie Reid — Handmade jewelry', template: '%s — Mackenzie Reid' }, description: 'Handmade jewelry by Mackenzie Reid. Every piece has a story.' }`; body renders `<SiteNav />`, `{children}`, `<SiteFooter />`. `SiteNav`/`SiteFooter` per spec §3.3 (responsive per §3.4). Replace `app/page.tsx` with a stub `<main><h1 className="sr-only">Mackenzie Reid</h1></main>`. Implement `Kicker` and `PillLink`.

- [ ] **Step 9: Write `tests/build/helpers.ts`** per Interfaces, then the failing build test `tests/build/shell.test.ts`:

```ts
it('writes .nojekyll', () => expect(fs.existsSync(path.join(OUT_DIR, '.nojekyll'))).toBe(true));
it('nav links carry the base path and trailing slash', () => {
  const hrefs = loadPage('/').querySelectorAll('nav a').map(a => a.getAttribute('href'));
  expect(hrefs).toEqual([`${BASE}/`, `${BASE}/gallery/`, `${BASE}/about/`, `${BASE}/commissions/`]);
});
it('nav labels', () => expect(loadPage('/').querySelectorAll('nav a').map(a => a.text.trim()))
  .toEqual(['Mackenzie Reid', 'Gallery', 'About', 'Commissions']));
it('footer', () => expect(loadPage('/').querySelector('footer')!.text).toContain('© Mackenzie Reid'));
it('Next assets are served under the base path', () => {
  const srcs = loadPage('/').querySelectorAll('script[src]').map(s => s.getAttribute('src')!);
  expect(srcs.length).toBeGreaterThan(0);
  srcs.forEach(s => expect(s.startsWith(`${BASE}/_next/`)).toBe(true));
});
```
(`SiteNav` must render a `<nav>` wrapping logo + links; `SiteFooter` a `<footer>`.)

- [ ] **Step 10: Run** `npm run build && npx vitest run tests/build/shell.test.ts` — Expected: PASS. Also `npm run lint` — Expected: no errors.

- [ ] **Step 11: Commit**

```bash
git add -A
git commit -m "chore: scaffold Next.js static export with theme, layout shell, and test harness"
```

---

### Task 2: Content library (FOUNDATIONAL)

**Files:**
- Create: `lib/content.ts`
- Test: `tests/unit/content.test.ts`

**Interfaces:**
- Consumes: `Piece`, `PieceListName` from `@/lib/types` (Task 1).
- Produces (`lib/content.ts`, server-only — uses `node:fs`; import only from server components / `generateStaticParams`):
  ```ts
  export const DEFAULT_CTA_HEADING = 'Want one like this?';
  export class ContentError extends Error {}
  export interface ContentOptions { rootDir?: string } // default process.cwd(); reads <rootDir>/content and <rootDir>/public
  export function getAllPieces(opts?: ContentOptions): Piece[];               // every content/pieces/*.md, sorted by number then slug
  export function getPiece(slug: string, opts?: ContentOptions): Piece;       // throws ContentError if no such file
  export function getPieceList(list: PieceListName, opts?: ContentOptions): Piece[]; // reads content/<list>.yaml, YAML order
  ```
  Frontmatter → `Piece` mapping: `image_alt` → `imageAlt`, `cta_heading` → `ctaHeading` (default `DEFAULT_CTA_HEADING`), body → `bodyHtml` via `remark().use(remarkHtml).processSync(body)`. `number` accepts an integer or a digit-only string (coerced); must be ≥ 1. Extra keys ignored. Validation rules and message shape: spec §4.4 — every message starts with the repo-relative file path (`content/pieces/<file>.md: ...` or `content/<list>.yaml: ...`).

- [ ] **Step 1: Write the failing tests.** In `tests/unit/content.test.ts`, add a local helper `makeSite({ pieces: Record<filename, markdownText>, lists?: Record<'gallery'|'landing', yamlText>, images?: string[] }): string` that writes a temp dir (`fs.mkdtempSync(os.tmpdir()…)`) with `content/pieces/`, list files, and empty image files under `public/`, returning the root. Plus a `pieceMd(overrides)` builder producing a valid `hollow-band` piece (all fields from spec §9 #01, two-paragraph body). Tests:

```ts
it('maps a valid piece', () => {
  const p = getPiece('hollow-band', { rootDir: makeSite(okSite) });
  expect(p).toMatchObject({ slug: 'hollow-band', name: 'The Hollow Band', number: 1, material: 'Recycled sterling silver',
    made: 'Hand-formed, one at a time', image: '/images/pieces/hollow-band.jpg', imageAlt: 'The Hollow Band ring',
    ctaHeading: 'Want one like this?' });
  expect(p.bodyHtml.match(/<p>/g)).toHaveLength(2);
});
it('uses cta_heading when given', /* cta_heading: Want a pair like this? → ctaHeading */);
it('coerces number "07" to 7', ...);
it('getAllPieces sorts by number and includes pieces in no list', ...);
it('getPieceList keeps YAML order, not number order', /* pieces: [drift-pendant, hollow-band] → slugs in that order */);
it('getPieceList returns [] for pieces: []', ...);
it('rejects unknown slug in list', () => expect(() => getPieceList('gallery', { rootDir }))
  .toThrow(/content\/gallery\.yaml.*no-such-piece/));
it('rejects a slug listed twice', /* message matches /listed twice/ */);
it('rejects a list file without a pieces list', /* message matches /content\/landing\.yaml.*"pieces"/ */);
it('rejects missing required field', /* drop material → /content\/pieces\/hollow-band\.md.*"material"/ */);
it('rejects number 0 and non-numeric number', ...);
it('rejects slug that does not match filename', /* slug: hollow in hollow-band.md → message names both */);
it('rejects slug with spaces or capitals', ...);
it('rejects image outside /images/', /* image: images/x.jpg → /"image"/ */);
it('rejects missing image file', /* message contains 'public/images/pieces/hollow-band.jpg' */);
it('ignores unknown frontmatter keys', ...);
it('getPiece throws ContentError for unknown slug', () => expect(() => getPiece('nope', { rootDir })).toThrow(ContentError));
```

- [ ] **Step 2: Run** `npx vitest run tests/unit/content.test.ts` — Expected: FAIL (module not found).

- [ ] **Step 3: Implement `lib/content.ts`** per Interfaces (gray-matter for frontmatter, `yaml` package `parse` for list files, all sync `fs` calls).

- [ ] **Step 4: Run** the test file again — Expected: all PASS.

- [ ] **Step 5: Commit**

```bash
git add lib/content.ts tests/unit/content.test.ts
git commit -m "feat: add Markdown/YAML content loader with validation"
```

---

### Task 3: Seed content, images, and CONTENT.md (FOUNDATIONAL data)

**Files:**
- Create: `public/images/hero.jpg`, `public/images/about-portrait.jpg`, `public/images/pieces/{hollow-band,drift-pendant,arc-hoops,raw-edge-cuff,scatter-chain,knot-pin}.jpg`
- Create: `content/pieces/{hollow-band,drift-pendant,arc-hoops,raw-edge-cuff,scatter-chain,knot-pin}.md`
- Create: `content/gallery.yaml`, `content/landing.yaml`
- Create: `CONTENT.md`
- Test: `tests/unit/seed-content.test.ts`

**Interfaces:**
- Consumes: nothing from code (deliberately does not import `lib/content.ts`, so it can run parallel to Task 2; Task 11 exercises the real loader on this data).
- Produces: the files above, matching spec §4.2/§4.3 schemas exactly; image paths and SHA-256s per spec §8.

- [ ] **Step 1: Write the failing test `tests/unit/seed-content.test.ts`** (uses `gray-matter`, `yaml`, `node:crypto`):

```ts
const SLUGS = ['hollow-band','drift-pendant','arc-hoops','raw-edge-cuff','scatter-chain','knot-pin'];
const SHA: Record<string,string> = { /* every repo path → sha256 from spec §8, all 8 images */ };
it.each(Object.entries(SHA))('%s matches its canvas original', (p, sha) =>
  expect(createHash('sha256').update(fs.readFileSync(p)).digest('hex')).toBe(sha));
it.each(SLUGS.map((s, i) => [s, i + 1]))('%s.md frontmatter is complete', (slug, n) => {
  const { data, content } = matter(fs.readFileSync(`content/pieces/${slug}.md`, 'utf8'));
  expect(data.slug).toBe(slug); expect(data.number).toBe(n);
  expect(data.image).toBe(`/images/pieces/${slug}.jpg`);
  for (const k of ['name','material','made','image_alt','summary']) expect(String(data[k] ?? '').trim()).not.toBe('');
  expect(content.trim().split(/\n\s*\n/)).toHaveLength(2);
});
it('arc-hoops overrides the CTA', () => expect(matter(read('content/pieces/arc-hoops.md')).data.cta_heading).toBe('Want a pair like this?'));
it('gallery.yaml lists all six in order', () => expect(parse(read('content/gallery.yaml')).pieces).toEqual(SLUGS));
it('landing.yaml lists the first three', () => expect(parse(read('content/landing.yaml')).pieces).toEqual(SLUGS.slice(0, 3)));
it('CONTENT.md has every section', () => {
  const md = read('CONTENT.md');
  for (const h of ['## Add a new piece','## Reorder the gallery or front page','## Remove a piece from the gallery',
                   '## Edit a piece','## Piece file template','## If the site does not update']) expect(md).toContain(h);
});
```

- [ ] **Step 2: Run** `npx vitest run tests/unit/seed-content.test.ts` — Expected: FAIL (files missing).

- [ ] **Step 3: Download the 8 images.** Requires the claude-artifacts MCP (if the implementer lacks it, a human or an agent with it does this step): for each row of spec §8, call `read_asset` with slug `c27bc4e8-ca2f-4b0b-a3a6-b605cbb9e6a5` and `id` = the blob id, base64-decode the returned resource into the listed repo path. Verify with `sha256sum public/images/*.jpg public/images/pieces/*.jpg` against spec §8.

- [ ] **Step 4: Write the six piece files and two list files** from spec §9 using the exact schema of spec §4.2 (field order: slug, name, number, material, made, image, image_alt, summary, cta_heading-if-any). Quote any value containing `: ` with double quotes. Each list file starts with a two-line `#` comment explaining what it controls (spec §4.3 example).

- [ ] **Step 5: Write `CONTENT.md`** for Mackenzie — plain language, no jargon beyond "file", "folder", "commit". Sections (exact headings from the test), content per spec §4.5: what each folder is; step-by-step add-a-piece using the GitHub web editor (upload photo → create `.md` → add slug to list → commit → watch the Actions tab); reorder = move lines; remove = delete the line (file can stay; it still has its own page); edit = change text and commit; a copy-paste template block of a full piece file with a comment per field; the YAML pitfalls (two-space indent and `- `, quotes around values containing `:`, slug = filename, photo path starts with `/images/`); how to read a red ✗ build error (it names the file and field) and that the old site stays live until it's fixed.

- [ ] **Step 6: Run** the test — Expected: PASS.

- [ ] **Step 7: Commit**

```bash
git add public/images content CONTENT.md tests/unit/seed-content.test.ts
git commit -m "content: seed six pieces, placeholder photos, gallery/landing lists, and CONTENT.md guide"
```

---

### Task 4: GitHub Pages deploy workflow (independent)

**Files:**
- Create: `.github/workflows/deploy.yml`
- Test: `tests/unit/workflow.test.ts`

**Interfaces:**
- Consumes: npm scripts `test:unit` and `build` (Task 1); build output dir `out/`.
- Produces: workflow per spec §10.

- [ ] **Step 1: Write the failing test** (parse with `yaml`):

```ts
const wf = parse(fs.readFileSync('.github/workflows/deploy.yml', 'utf8'));
it('triggers on push to main and manually', () => { expect(wf.on.push.branches).toEqual(['main']); expect(wf.on).toHaveProperty('workflow_dispatch'); });
it('has Pages permissions', () => expect(wf.permissions).toEqual({ contents: 'read', pages: 'write', 'id-token': 'write' }));
it('build job runs tests then build and uploads out/', () => {
  const steps = wf.jobs.build.steps; const runs = steps.map((s: any) => s.run).filter(Boolean);
  expect(runs).toEqual(['npm ci', 'npm run test:unit', 'npm run build']);
  const cfg = steps.find((s: any) => s.uses?.startsWith('actions/configure-pages@'));
  expect(cfg).toBeDefined(); expect(cfg.with?.static_site_generator).toBeUndefined();
  expect(steps.find((s: any) => s.uses?.startsWith('actions/upload-pages-artifact@')).with.path).toBe('out');
});
it('deploy job deploys to github-pages', () => {
  expect(wf.jobs.deploy.needs).toBe('build'); expect(wf.jobs.deploy.environment.name).toBe('github-pages');
  expect(wf.jobs.deploy.steps.some((s: any) => s.uses?.startsWith('actions/deploy-pages@'))).toBe(true);
});
```

- [ ] **Step 2: Run** `npx vitest run tests/unit/workflow.test.ts` — Expected: FAIL (file missing).

- [ ] **Step 3: Write `.github/workflows/deploy.yml`** per spec §10. Use the current major of each action at implementation time (at plan time: `actions/checkout@v4`, `actions/setup-node@v4` with `node-version: 22` and `cache: npm`, `actions/configure-pages@v5`, `actions/upload-pages-artifact@v3`, `actions/deploy-pages@v4`). Deploy step `id: deployment`.

- [ ] **Step 4: Run** the test — Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add .github/workflows/deploy.yml tests/unit/workflow.test.ts
git commit -m "ci: build static export and deploy to GitHub Pages on push to main"
```

---

### Task 5: Shared piece row, tilt, reveal CSS, InertForm (FOUNDATIONAL for Tasks 6, 7, 9)

**Files:**
- Create: `components/PieceRow.tsx`, `components/TiltRow.tsx`, `components/InertForm.tsx`
- Modify: `app/globals.css` (append effects CSS only)
- Test: `tests/unit/piece-row.test.tsx`, `tests/unit/tilt.test.tsx`, `tests/unit/inert-form.test.tsx`, `tests/unit/effects-css.test.ts`

**Interfaces:**
- Consumes: `Piece` (Task 1), `withBasePath`, `pieceHref`, `formatPieceNumber` (Task 1), `Kicker` (Task 1).
- Produces:
  - `components/PieceRow.tsx` (server component): `PieceRow({ piece: Piece, index: number, effects?: boolean })`. Renders one row per spec §5.6 as a single link to `pieceHref(piece.slug)` carrying `data-piece-row={piece.slug}`; odd `index` → image on the right at ≥ `md`; `< md` stacked (spec §3.4). When `effects` is true the link is a `TiltRow`, the `<img>` has class `tilt-image`, and the text block has class `reveal`; when false/omitted neither class appears. Image `src = withBasePath(piece.image)`, `alt = piece.imageAlt`. Callers supply the list wrapper (gap/padding).
  - `components/TiltRow.tsx` (`'use client'`): `TiltRow({ href: string, className?: string, children: ReactNode, 'data-piece-row'?: string })` renders a `next/link`; on `mousemove` sets `--tilt-x`/`--tilt-y` on the link element via ref; on `mouseleave` sets both to `0deg`. Also exports pure `computeTilt(rect: { left: number; top: number; width: number; height: number }, clientX: number, clientY: number): { x: string; y: string }` implementing spec §6.1 (x = rotateX, y = rotateY, formatted like `'-1.25deg'`; `-0` normalized to `0deg`).
  - `components/InertForm.tsx` (`'use client'`): `InertForm({ className?: string, 'aria-label'?: string, children: ReactNode })` → `<form>` with no action/method whose only behavior is `onSubmit={e => e.preventDefault()}`.
  - CSS classes in `app/globals.css`: `.tilt-image` (transform `perspective(800px) rotateX(var(--tilt-x, 0deg)) rotateY(var(--tilt-y, 0deg))`, `transition: transform 0.4s ease-out`, `will-change: transform`; under reduced motion `transform: none`), `.reveal` + `@keyframes reveal-up` exactly as spec §6.2.

- [ ] **Step 1: Write failing tests.** All component tests use `// @vitest-environment jsdom` and mock `next/link` as a plain `<a>` forwarding ref and props (`vi.mock('next/link', …)`). Set `process.env.NEXT_PUBLIC_BASE_PATH = '/mackenzie-reid'`.

```ts
// tilt.test.tsx
it('computeTilt at centre is flat', () => expect(computeTilt({left:0,top:0,width:200,height:100}, 100, 50)).toEqual({ x: '0deg', y: '0deg' }));
it('computeTilt at bottom-right corner', () => expect(computeTilt({left:0,top:0,width:200,height:100}, 200, 100)).toEqual({ x: '-2.5deg', y: '2.5deg' }));
it('TiltRow writes CSS vars on move and resets on leave', () => {
  // render <TiltRow href="/pieces/x/">…</TiltRow>; stub getBoundingClientRect → {left:0,top:0,width:200,height:100}
  // fireEvent.mouseMove(link, { clientX: 150, clientY: 25 }) → style --tilt-x '1.25deg', --tilt-y '1.25deg'
  // fireEvent.mouseLeave(link) → both '0deg'
});
// inert-form.test.tsx
it('InertForm prevents default submit', () => {
  const { container } = render(<InertForm><input name="email" type="email" /></InertForm>);
  const form = container.querySelector('form')!; const ev = createEvent.submit(form); fireEvent(form, ev);
  expect(ev.defaultPrevented).toBe(true); expect(form.hasAttribute('action')).toBe(false);
});
// piece-row.test.tsx — fixture Piece = hollow-band from spec §9
it('renders link, number, name, summary, CTA', /* href '/pieces/hollow-band/', data-piece-row, 'piece no. 01', h3 'The Hollow Band', 'Read the story →' */);
it('image uses base path and alt', /* src '/mackenzie-reid/images/pieces/hollow-band.jpg', alt 'The Hollow Band ring' */);
it('odd index reverses at md', /* index 1 → link className contains 'md:flex-row-reverse'; index 0 → does not */);
it('no effect classes by default', /* no .reveal, no .tilt-image */);
it('effects adds tilt-image and reveal', /* effects → img.tilt-image and one .reveal */);
// effects-css.test.ts
it('reveal animation is gated by @supports and reduced-motion', () => {
  const css = fs.readFileSync('app/globals.css', 'utf8');
  const sup = css.indexOf('@supports (animation-timeline: view())');
  expect(sup).toBeGreaterThan(-1);
  expect(css.indexOf('animation-timeline: view()', sup + 40)).toBeGreaterThan(sup); // used only inside the block
  expect(css).toMatch(/prefers-reduced-motion/);
  expect(css).toMatch(/\.tilt-image[^}]*perspective\(800px\)/);
});
```

- [ ] **Step 2: Run** `npx vitest run tests/unit/tilt.test.tsx tests/unit/inert-form.test.tsx tests/unit/piece-row.test.tsx tests/unit/effects-css.test.ts` — Expected: FAIL.

- [ ] **Step 3: Implement** `TiltRow`/`computeTilt`, `InertForm`, `PieceRow`, and append the effects CSS, per Interfaces and spec §5.6/§6.

- [ ] **Step 4: Run** the same command — Expected: PASS. Also `npm run build` — Expected: succeeds.

- [ ] **Step 5: Commit**

```bash
git add components/PieceRow.tsx components/TiltRow.tsx components/InertForm.tsx app/globals.css tests/unit/piece-row.test.tsx tests/unit/tilt.test.tsx tests/unit/inert-form.test.tsx tests/unit/effects-css.test.ts
git commit -m "feat: add shared piece row with cursor tilt, CSS scroll reveal, and inert form"
```

---

### Task 6: Landing page `/` (parallel, wave 2)

**Files:**
- Modify: `app/page.tsx` (replace Task 1 stub)
- Create: `components/NoteForm.tsx`
- Test: `tests/build/landing.test.ts`

**Interfaces:**
- Consumes: `getPieceList('landing')` (Task 2); `PieceRow` without `effects`, `InertForm` (Task 5); `Kicker`, `withBasePath` (Task 1).
- Produces: `NoteForm()` — the landing "say hello" form (name/email/message), used only here.

- [ ] **Step 1: Write the failing build test `tests/build/landing.test.ts`**

```ts
const page = loadPage('/');
it('hero', () => {
  const img = page.querySelector('img[alt="Two silver rings, freshly made"]')!;
  expect(img.getAttribute('src')).toBe(`${BASE}/images/hero.jpg`);
  expect(page.querySelector('h1')!.text).toBe('Every piece has a story. Here are a few of them.');
  expect(page.text).toContain('a little shop, a lot of heart');
});
it('teases landing.yaml pieces in order without effects', () => {
  const rows = page.querySelectorAll('#gallery [data-piece-row]');
  expect(rows.map(r => r.getAttribute('data-piece-row'))).toEqual(['hollow-band','drift-pendant','arc-hoops']);
  expect(rows[0].getAttribute('href')).toBe(`${BASE}/pieces/hollow-band/`);
  expect(page.querySelectorAll('.reveal, .tilt-image')).toHaveLength(0);
});
it('say-hello form is inert', () => {
  const form = page.querySelector('form')!;
  expect(form.hasAttribute('action')).toBe(false);
  expect(form.querySelectorAll('input, textarea').map(f => f.getAttribute('name'))).toEqual(['name','email','message']);
  const btn = form.querySelector('button')!; expect(btn.getAttribute('type')).toBe('button'); expect(btn.text.trim()).toBe('Send a note');
  expect(page.text).toContain('Custom orders, questions about a piece you saw, or just to talk metal. Send a note below.');
});
```

- [ ] **Step 2: Run** `npm run build && npx vitest run tests/build/landing.test.ts` — Expected: FAIL.

- [ ] **Step 3: Implement** `app/page.tsx` (hero, teaser list wrapper, say-hello band; spec §5.1; the hero kicker is a plain `font-script text-gold` div, not `Kicker`, to avoid conflicting color utilities) and `NoteForm` (labels/placeholders/ids `note-name`, `note-email`, `note-message`; cream field background; spec §5.1 item 4).

- [ ] **Step 4: Run** the Step 2 command — Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add app/page.tsx components/NoteForm.tsx tests/build/landing.test.ts
git commit -m "feat: build landing page with hero, teased pieces, and say-hello form"
```

---

### Task 7: Gallery page `/gallery/` (parallel, wave 2)

**Files:**
- Create: `app/gallery/page.tsx`
- Test: `tests/build/gallery.test.ts`

**Interfaces:**
- Consumes: `getPieceList('gallery')` (Task 2); `PieceRow` with `effects` (Task 5); `Kicker` (Task 1).
- Produces: `metadata = { title: 'Gallery' }`.

- [ ] **Step 1: Write the failing build test**

```ts
const page = loadPage('/gallery/');
it('header', () => { expect(page.querySelector('h1')!.text).toBe('Every piece, in one place.'); expect(page.text).toContain('the gallery'); });
it('all gallery.yaml pieces in order', () => expect(page.querySelectorAll('[data-piece-row]').map(r => r.getAttribute('data-piece-row')))
  .toEqual(['hollow-band','drift-pendant','arc-hoops','raw-edge-cuff','scatter-chain','knot-pin']));
it('every row has both effects', () => { expect(page.querySelectorAll('img.tilt-image')).toHaveLength(6); expect(page.querySelectorAll('.reveal')).toHaveLength(6); });
it('numbers and links', () => { expect(page.text).toContain('piece no. 06'); expect(page.querySelector('[data-piece-row="knot-pin"]')!.getAttribute('href')).toBe(`${BASE}/pieces/knot-pin/`); });
it('has no form', () => expect(page.querySelector('form')).toBeNull());
```

- [ ] **Step 2: Run** `npm run build && npx vitest run tests/build/gallery.test.ts` — Expected: FAIL.

- [ ] **Step 3: Implement `app/gallery/page.tsx`** per spec §5.2 (row list gap 130px at ≥ md, 72px below).

- [ ] **Step 4: Run** the Step 2 command — Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add app/gallery/page.tsx tests/build/gallery.test.ts
git commit -m "feat: build gallery page with tilt and scroll-reveal rows"
```

---

### Task 8: About page `/about/` (parallel, wave 1)

**Files:**
- Create: `app/about/page.tsx`
- Test: `tests/build/about.test.ts`

**Interfaces:**
- Consumes: `Kicker`, `PillLink`, `withBasePath`, `ROUTES` (Task 1); image `public/images/about-portrait.jpg` (Task 3 — the build does not fail if it's absent, only the image 404s; Task 11 checks it).
- Produces: `metadata = { title: 'About' }`.

- [ ] **Step 1: Write the failing build test**

```ts
const page = loadPage('/about/');
it('portrait and heading', () => {
  expect(page.querySelector('img[alt="Mackenzie, portrait"]')!.getAttribute('src')).toBe(`${BASE}/images/about-portrait.jpg`);
  expect(page.querySelector('h1')!.text).toBe('About Mackenzie'); expect(page.text).toContain('the person behind it');
});
it('story, quote, steps', () => {
  expect(page.text).toContain('I started making jewelry on the kitchen table');
  expect(page.text).toContain('I kept fussing with it until it felt right.');
  expect(page.text).toContain("I make jewelry the way I'd want to receive it, with real care and someone specific in mind.");
  expect(page.querySelectorAll('h3').map(h => h.text)).toEqual(['Sketch','Shape','Finish']);
});
it('say hello links to commissions', () => {
  const a = page.querySelectorAll('main a').find(a => a.text.trim() === 'Say hello')!;
  expect(a.getAttribute('href')).toBe(`${BASE}/commissions/`);
});
```

- [ ] **Step 2: Run** `npm run build && npx vitest run tests/build/about.test.ts` — Expected: FAIL.

- [ ] **Step 3: Implement `app/about/page.tsx`** per spec §5.3, wrapping content in `<main>`.

- [ ] **Step 4: Run** the Step 2 command — Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add app/about/page.tsx tests/build/about.test.ts
git commit -m "feat: build about page"
```

---

### Task 9: Commissions page `/commissions/` (parallel, wave 2)

**Files:**
- Create: `app/commissions/page.tsx`, `components/CommissionForm.tsx`
- Test: `tests/build/commissions.test.ts`

**Interfaces:**
- Consumes: `InertForm` (Task 5); `Kicker` (Task 1).
- Produces: `CommissionForm()`; `metadata = { title: 'Commissions' }`.

- [ ] **Step 1: Write the failing build test**

```ts
const page = loadPage('/commissions/'); const form = page.querySelector('form')!;
it('header copy', () => { expect(page.querySelector('h1')!.text).toBe('Have a piece in mind?'); expect(page.text).toContain('I read every message myself.'); });
it('fields in order', () => expect(form.querySelectorAll('input, textarea, select').map(f => f.getAttribute('name')))
  .toEqual(['email','description','meaning','budget','photos']));
it('price options', () => expect(form.querySelectorAll('select option').map(o => o.text))
  .toEqual(['Under $100','$100–250','$250–500','$500 and up','Not sure yet']));
it('photo upload', () => { const f = form.querySelector('input[type="file"]')!; expect(f.getAttribute('accept')).toBe('image/*'); expect(f.hasAttribute('multiple')).toBe(true);
  expect(page.text).toContain("Anything close to what you're picturing helps, even if it's not jewelry."); });
it('no captcha', () => { expect(form.querySelector('input[type="checkbox"]')).toBeNull(); expect(page.text).not.toMatch(/robot/i); });
it('inert submit', () => { expect(form.hasAttribute('action')).toBe(false);
  const btn = form.querySelector('button')!; expect(btn.getAttribute('type')).toBe('button'); expect(btn.text.trim()).toBe('Send a note'); });
```

- [ ] **Step 2: Run** `npm run build && npx vitest run tests/build/commissions.test.ts` — Expected: FAIL.

- [ ] **Step 3: Implement** the page and `CommissionForm` per spec §5.4. The select's chevron is an inline SVG absolutely positioned inside a `relative` wrapper (no new CSS file; don't edit `globals.css`).

- [ ] **Step 4: Run** the Step 2 command — Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add app/commissions/page.tsx components/CommissionForm.tsx tests/build/commissions.test.ts
git commit -m "feat: build commissions page with inert commission form (no captcha)"
```

---

### Task 10: Piece pages `/pieces/[slug]/` (parallel, wave 2)

**Files:**
- Create: `app/pieces/[slug]/page.tsx`
- Test: `tests/build/piece.test.ts`

**Interfaces:**
- Consumes: `getAllPieces`, `getPiece` (Task 2); `Kicker`, `PillLink`, `withBasePath`, `formatPieceNumber`, `ROUTES` (Task 1).
- Produces: `generateStaticParams(): { slug: string }[]` (from `getAllPieces()`), `export const dynamicParams = false`, `generateMetadata({ params })` → `{ title: piece.name }`. `params` is `Promise<{ slug: string }>` (Next ≥ 15) — `await` it.

- [ ] **Step 1: Write the failing build test**

```ts
it.each(['hollow-band','drift-pendant','arc-hoops','raw-edge-cuff','scatter-chain','knot-pin'])('%s is exported', s => expect(() => loadPage(`/pieces/${s}/`)).not.toThrow());
const ring = loadPage('/pieces/hollow-band/');
it('header, image, meta', () => {
  expect(ring.text).toContain('piece no. 01'); expect(ring.querySelector('h1')!.text).toBe('The Hollow Band');
  expect(ring.querySelector('title')!.text).toBe('The Hollow Band — Mackenzie Reid');
  const img = ring.querySelector('img[alt="The Hollow Band ring"]')!; expect(img.getAttribute('src')).toBe(`${BASE}/images/pieces/hollow-band.jpg`);
  expect(ring.text).toContain('Recycled sterling silver'); expect(ring.text).toContain('Hand-formed, one at a time');
});
it('story renders as two paragraphs', () => {
  const ps = ring.querySelectorAll('[data-story] p'); expect(ps).toHaveLength(2);
  expect(ps[0].text.startsWith('This one came out of a mistake.')).toBe(true);
});
it('links', () => {
  const back = ring.querySelectorAll('main a').find(a => a.text.includes('Back to the gallery'))!; expect(back.getAttribute('href')).toBe(`${BASE}/gallery/`);
  const cta = ring.querySelectorAll('main a').find(a => a.text.trim() === 'Get in touch')!; expect(cta.getAttribute('href')).toBe(`${BASE}/commissions/`);
});
it('default and custom CTA headings', () => {
  expect(ring.querySelector('h2')!.text).toBe('Want one like this?');
  expect(loadPage('/pieces/arc-hoops/').querySelector('h2')!.text).toBe('Want a pair like this?');
});
```

- [ ] **Step 2: Run** `npm run build && npx vitest run tests/build/piece.test.ts` — Expected: FAIL.

- [ ] **Step 3: Implement `app/pieces/[slug]/page.tsx`** per spec §5.5 and Interfaces. Story container is `<div data-story dangerouslySetInnerHTML={{ __html: piece.bodyHtml }} />` styled with descendant utilities (`[&_p]:…`, `[&_p:last-child]:mb-0`) for the spec's paragraph style; content is wrapped in `<main>`.

- [ ] **Step 4: Run** the Step 2 command — Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add "app/pieces/[slug]/page.tsx" tests/build/piece.test.ts
git commit -m "feat: statically generate a page per piece from Markdown"
```

---

### Task 11: Integration — link/asset check, README, manual QA (final)

**Files:**
- Create: `README.md`
- Test: `tests/build/links.test.ts`

**Interfaces:**
- Consumes: everything; `OUT_DIR`, `BASE` (Task 1).
- Produces: nothing new for other tasks.

- [ ] **Step 1: Write the link/asset test `tests/build/links.test.ts`**: walk every `out/**/*.html`; collect `a[href]`, `img[src]`, `link[href]`, `script[src]`.

```ts
it('every internal href/src resolves inside out/', () => {
  // for each URL starting with '/': must start with `${BASE}/` (else record as "missing base path");
  // strip BASE, strip ?query/#hash; '/x/' → out/x/index.html, '/' → out/index.html, otherwise out/<path>; must exist.
  expect(problems).toEqual([]);
});
it('exports exactly the expected routes', () => /* index, gallery, about, commissions, 404, 6 piece pages present */);
```

- [ ] **Step 2: Run** `npm test` (unit + build + all build tests) — Expected: all PASS. Fix any integration breakage in the owning file (this is the first time all tasks' code runs together).

- [ ] **Step 3: Write `README.md`**: one-paragraph overview; prerequisites (Node 22); `npm ci`, `npm run dev` (→ `http://localhost:3000/mackenzie-reid/`), `npm test`, `npm run build`, `npm run preview`; where content lives with a link to `CONTENT.md`; deployment (push to `main` → Actions; one-time **Settings → Pages → Source: GitHub Actions**); note that all photos are placeholders to be replaced (spec §11.2).

- [ ] **Step 4: Manual QA** with `npm run build && npm run preview`, open `http://localhost:3000/mackenzie-reid/` in Chrome: every nav link and piece row navigates; all 8 photos load; on `/gallery/` moving the cursor over a row tilts only that row's image and it settles flat on leave; text blocks fade/slide up while scrolling; with DevTools "Emulate prefers-reduced-motion: reduce" neither effect runs and all text is visible; pressing Enter in the Commissions email field and clicking "Send a note" do nothing (URL unchanged); at 375px width rows stack and nothing overflows horizontally. In Firefox (if scroll-timeline unsupported) gallery text is visible.

- [ ] **Step 5: Commit**

```bash
git add README.md tests/build/links.test.ts
git commit -m "test: verify all exported links and assets resolve under the base path; add README"
```
