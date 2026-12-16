# Mackenzie Reid — Static Jewelry Site: Design Spec

**Date:** 2026-12-16
**Status:** Approved design source → ready for implementation plan
**Source of truth for look and copy:** Claude Artifacts "Design" canvas, slug `c27bc4e8-ca2f-4b0b-a3a6-b605cbb9e6a5` (title "Warm Editorial — jewelry gallery site"), files `project/canvas.json` and `project/Editorial*.dc.html`. Everything an implementer needs from that canvas is copied into this document, so engineers without access to the canvas can build from this spec alone.

---

## 1. Goal

A fully static website for Mackenzie Reid, an independent jewelry maker, that:

1. Reproduces the canvas pages faithfully (layout, copy, palette, fonts, the two Gallery effects).
2. Lets Mackenzie, a non-developer, change the jewelry content by editing plain Markdown and YAML files — never page code.
3. Builds with Next.js (App Router) as a static export and deploys to GitHub Pages at `https://ddaws.github.io/mackenzie-reid/` on every push to `main`.

Out of scope: any server, API route, database, CMS, form backend, captcha, e-commerce, analytics, dark mode.

---

## 2. Architecture

| Concern | Decision |
|---|---|
| Framework | Next.js (whatever `create-next-app@latest` installs; ≥ 15), App Router, TypeScript, React 19 |
| Export | `output: 'export'` → `out/` directory |
| Hosting path | `basePath: '/mackenzie-reid'` (no separate `assetPrefix` needed — `basePath` already prefixes `/_next/*`) |
| URLs | `trailingSlash: true` → every route exports as `<route>/index.html`, which GitHub Pages serves for `/<route>/` |
| Images | `images: { unoptimized: true }` (no image server). Photos are plain files in `public/images/`; every `src` built from content goes through `withBasePath()` because Next does **not** prefix `basePath` onto string `src` values |
| `.nojekyll` | Written into `out/` by the `build` npm script (`next build && touch out/.nojekyll`) |
| Styling | Tailwind CSS v4 (CSS-first `@theme` tokens in `app/globals.css`) |
| Fonts | `next/font/google` (self-hosted at build time, no runtime Google request): Playfair Display 400/500/600 (+ italic 400 for the About quote), Inter 400/500, Caveat 500/600 |
| Content | `content/pieces/*.md` (gray-matter frontmatter + remark → HTML body), `content/gallery.yaml`, `content/landing.yaml`, read at build time by `lib/content.ts` (Node `fs`, server-only) |
| Interactivity | One client component (`TiltRow`) for the cursor tilt; one client component (`InertForm`) that only prevents form navigation; scroll-reveal is pure CSS |
| Tests | Vitest. Unit tests (`tests/unit/`) for the content library and client components; build-output tests (`tests/build/`) that parse the exported HTML in `out/` |
| CI/CD | GitHub Actions: `actions/configure-pages` → `actions/upload-pages-artifact` (path `out`) → `actions/deploy-pages`, on push to `main` |

Local dev URL is `http://localhost:3000/mackenzie-reid/` (basePath applies in dev too).

---

## 3. Visual style

Overall tone: warm editorial, handmade, personal. Generous whitespace, centered narrow text columns, serif headings, handwritten script "kickers" above headings, rounded-pill buttons, no shadows, no cards.

### 3.1 Palette (Tailwind token → value → use)

| Token | Value | Use |
|---|---|---|
| `cream` | `#FBF3E8` | Page background; button text; landing form input background |
| `ink` | `#4A3B2E` | Primary text, links |
| `ink-soft` | `#6B5A48` | Secondary text, body paragraphs, form labels, footer, link hover |
| `accent` | `#7A4A2E` | Script kickers, "Read the story →", meta labels, buttons |
| `band` | `#F3E6D2` | Full-width highlight bands (forms, quote, CTA) |
| `line` | `#D9C7A6` | Form field borders |
| `rule` | `#E6D4B5` | Divider above piece Material/Made meta |
| `muted` | `#9A8B73` | Form help text |
| `gold` | `#F0DAB8` | Script kicker on top of the hero photo |
| (white) | `#FFFFFF` | Commissions form field background |

Hero overlay gradient: `linear-gradient(180deg, rgba(74,59,46,0) 35%, rgba(43,33,22,0.78) 100%)`.

The canvas offered two alternate accents (`#B5451B`, `#5B6B4E`) as a design tweak; the default `#7A4A2E` is the chosen one. Only the one accent ships.

### 3.2 Typography (Tailwind font tokens)

| Token | Family | Used for |
|---|---|---|
| `font-serif` | Playfair Display | Logo (26px/500), all h1/h2/h3 (weight 500), About quote (italic 24px) |
| `font-sans` | Inter | Default body text |
| `font-script` | Caveat | Kickers like "piece no. 01", "say hello", "the gallery" |

Body defaults: Inter, `ink` on `cream`. Links: `ink`, no underline, hover `ink-soft`.

### 3.3 Shared chrome (every page)

- **Nav:** max-width 1100px, centered, padding 36px 48px, flex space-between. Left: "Mackenzie Reid" (serif 26px/500) → `/`. Right: links "Gallery" → `/gallery/`, "About" → `/about/`, "Commissions" → `/commissions/`, 14px, gap 32px.
- **Footer:** centered "© Mackenzie Reid", 12px, `ink-soft`, padding 32px 48px.
- **Pill button:** `accent` background, `cream` text, radius 999px, padding 14px 36px, 14px text.

### 3.4 Responsive behavior (not in canvas — decided here)

The canvas is desktop-only (900–1320px artboards). At widths below Tailwind `md` (768px):
- Piece rows stack: image full-width on top, text below, no row-reverse; row gap shrinks to 72px.
- Side padding 48px → 24px; hero h1 48px → 32px; page h1s scale to ~30px.
- Nav keeps logo and links on one row if they fit, otherwise wraps the links below the logo.
- The About process steps already wrap (flex `1 1 220px`).
Desktop (≥ `md`) must match the canvas values in this spec.

---

## 4. Content model

### 4.1 Files

```
content/
  gallery.yaml          # ordered list of slugs shown on /gallery/
  landing.yaml          # ordered list of slugs teased on /
  pieces/
    hollow-band.md      # one file per piece; filename (minus .md) == slug
    drift-pendant.md
    ...
public/
  images/
    hero.jpg
    about-portrait.jpg
    pieces/
      hollow-band.jpg   # one photo per piece
      ...
CONTENT.md              # plain-language editing guide for Mackenzie
```

### 4.2 Piece file schema (`content/pieces/<slug>.md`)

```markdown
---
slug: hollow-band
name: The Hollow Band
number: 1
material: Recycled sterling silver
made: Hand-formed, one at a time
image: /images/pieces/hollow-band.jpg
image_alt: The Hollow Band ring
summary: Started as a scrap of silver that wouldn't lie flat, so I let it curve instead. Now it's the ring people ask about most.
cta_heading: Want one like this?
---

This one came out of a mistake. ...

The result is a band that's slightly hollow on the inside. ...
```

| Field | Required | Type | Meaning / rule |
|---|---|---|---|
| `slug` | yes | string | URL name. Lowercase letters, digits, single hyphens (`^[a-z0-9]+(-[a-z0-9]+)*$`). **Must equal the filename without `.md`.** Page URL becomes `/pieces/<slug>/` |
| `name` | yes | string | Display name ("The Hollow Band") |
| `number` | yes | positive integer | Shown as "piece no. 01" (zero-padded to 2 digits). Display label only — page order comes from the YAML lists |
| `material` | yes | string | "Material" line on the piece page |
| `made` | yes | string | "Made" line on the piece page |
| `image` | yes | string | Path starting with `/images/`, file must exist under `public/` (e.g. `/images/pieces/hollow-band.jpg`). Written **without** `/mackenzie-reid` |
| `image_alt` | yes | string | Photo description for screen readers; used everywhere the photo appears |
| `summary` | yes | string | One- or two-sentence blurb shown in the Landing and Gallery rows |
| `cta_heading` | no | string | Heading in the "get in touch" band at the bottom of the piece page. Default `Want one like this?` |

Body (below the closing `---`): the piece's story, standard Markdown (paragraphs separated by a blank line; `*italic*`, `**bold**`, links allowed). Rendered as HTML on the piece page only.

Unknown extra frontmatter keys are ignored (lets Mackenzie keep private notes).

### 4.3 List file schema (`content/gallery.yaml`, `content/landing.yaml`)

```yaml
# Pieces shown on the Gallery page, top to bottom.
# Each line is a piece's slug (its filename in content/pieces/ without .md).
pieces:
  - hollow-band
  - drift-pendant
```

- Top-level key `pieces`, value: list of slug strings, in display order.
- A slug may appear in both lists; the two lists are independent.
- Empty list (`pieces: []`) is valid and renders a page with no rows.
- A piece file that is in neither list still gets its own `/pieces/<slug>/` page (every file in `content/pieces/` is exported).

### 4.4 Validation (build fails with a human-readable message)

The content loader throws a `ContentError` whose message names the offending file and field, e.g. `content/pieces/arc-hoops.md: "image" file not found: public/images/pieces/arc-hoop.jpg`. Errors:

- Missing/empty required field, or `number` not a positive integer.
- `slug` doesn't match the filename, or doesn't match the slug pattern.
- `image` doesn't start with `/images/`, or the file doesn't exist.
- List file missing `pieces`, `pieces` not a list of strings, a slug not found in `content/pieces/`, or a slug listed twice.

Because the GitHub Actions build runs this loader, a mistake shows as a failed (red ✗) workflow run and the live site keeps its previous version.

### 4.5 How a new piece is added (summary of what `CONTENT.md` must say)

1. Upload the photo to `public/images/pieces/` (jpg, a portrait-ish photo works best — it's cropped to 5:6 in lists, 4:5 on its own page). Name it after the slug, e.g. `silver-leaf.jpg`.
2. Create `content/pieces/silver-leaf.md` by copying the template in `CONTENT.md`; fill in every field; write the story below the second `---`.
3. Add `- silver-leaf` to `content/gallery.yaml` (and to `content/landing.yaml` if it should be on the front page), in the position it should appear.
4. Commit to `main` (GitHub web editor is fine). The site rebuilds automatically in ~2 minutes; check the repo's **Actions** tab — green ✓ means live, red ✗ means a typo, and the error message says which file.

Also covered in `CONTENT.md`: reordering (move lines in the YAML), removing from the gallery (delete the line; the file can stay), editing a story, and common YAML pitfalls (keep the two-space indent and `- `, wrap a value in double quotes if it contains a colon `:`).

---

## 5. Pages

All copy below is verbatim from the canvas (straight apostrophes as written). "Kicker" = Caveat script line, `accent` color unless noted.

### 5.1 Landing — `/` (canvas `Editorial.dc.html`, 1320px artboard)

1. Nav.
2. **Hero:** full-width image, aspect 16/9, `object-cover`, `public/images/hero.jpg`, alt "Two silver rings, freshly made". Gradient overlay (§3.1). Bottom-anchored centered text block, padding 64px 48px, color `cream`:
   - Kicker (Caveat 30px, color `gold`, mb 10px): "a little shop, a lot of heart"
   - h1 (serif 500, 48px, line-height 1.2, max-width 720px): "Every piece has a story. Here are a few of them."
3. **Teaser rows:** `id="gallery"`, max-width 1100px, padding 120px 48px 60px, vertical gap 120px. Pieces from `content/landing.yaml` (seed: hollow-band, drift-pendant, arc-hoops), rendered as **Piece rows** (§5.6) with **no** tilt or reveal effects.
4. **"Say hello" band:** `band` background, padding 100px 48px. Centered max-width 480px: kicker (26px, mb 10px) "say hello"; h2 (serif 500, 28px, mb 16px) "Have a piece in mind?"; paragraph (15px, lh 1.7, `ink-soft`, mb 36px) "Custom orders, questions about a piece you saw, or just to talk metal. Send a note below."
   Form (max-width 480px, gap 18px), fields with label (13px, `ink-soft`, mb 6px) and input (padding 13px 14px, border 1px `line`, radius 8px, background `cream`, 14px):
   - Name — `type="text"`, name `name`, placeholder "Your name"
   - Email — `type="email"`, name `email`, placeholder "you@example.com"
   - Message — textarea rows 4, name `message`, placeholder "Tell me what you have in mind...", resize vertical
   - Button "Send a note" (pill, padding 14px 36px, left-aligned)
   Behavior: inert (§7).
5. Footer.

### 5.2 Gallery — `/gallery/` (canvas `Editorial-Gallery.dc.html`)

1. Nav.
2. Header, centered, max-width 780px, padding 40px 48px 80px: kicker (28px, mb 8px) "the gallery"; h1 (serif 500, 40px, lh 1.25) "Every piece, in one place."
3. Rows from `content/gallery.yaml` (seed: all six in order 01–06), max-width 1100px, padding 0 48px 60px, vertical gap 130px, rendered as **Piece rows** (§5.6) **with** both effects (§6).
4. Footer. (No form on this page.)

### 5.3 About — `/about/` (canvas `Editorial-About.dc.html`)

Copy is hard-coded in the page component (not Markdown; see Open Questions).

1. Nav.
2. Header, centered, max-width 640px, padding 60px 48px 0: round portrait 220×220 (`rounded-full`, `object-cover`, centered, mb 32px) `public/images/about-portrait.jpg`, alt "Mackenzie, portrait"; kicker (26px, mb 10px) "the person behind it"; h1 (serif 500, 38px, mb 28px) "About Mackenzie".
3. Two paragraphs, max-width 640px, padding 0 48px 100px, 16px, lh 1.8, `ink-soft`, 24px between:
   - "I started making jewelry on the kitchen table, bending wire while something else was in the oven. Ten years later the table's become a proper bench, but the instinct hasn't changed. I still sketch before I solder, and I still like it best when a piece looks like a person made it."
   - "I work mostly in sterling silver and gold vermeil, and everything is cut, shaped, and finished by hand in my small studio. No casting, no outsourcing, just one piece at a time. If something takes a little longer than it should, it's usually because I kept fussing with it until it felt right."
4. Quote band (`band`, padding 100px 48px, centered, max-width 620px): serif italic 24px lh 1.6 — `"I make jewelry the way I'd want to receive it, with real care and someone specific in mind."` (with the straight double quotes); attribution below (mt 20px, 14px, `ink-soft`) "Mackenzie Reid".
5. Process steps: max-width 900px, padding 100px 48px, flex-wrap, gap 48px, each step `flex: 1 1 220px`: number kicker (24px, mb 8px), h3 (serif 500, 19px, mb 10px), p (14px, lh 1.7, `ink-soft`):
   - 01 / Sketch / "Pencil and paper first, always, even for the pieces I've made a dozen times before."
   - 02 / Shape / "Saw, hammer, solder, repeat. Slowly, and usually with a little trial and error."
   - 03 / Finish / "Polish, inspect, and pack by hand before it leaves the studio."
6. Centered pill link "Say hello" → `/commissions/` (padding 0 48px 100px around it).
7. Footer.

### 5.4 Commissions — `/commissions/` (canvas `Editorial-Contact.dc.html`)

1. Nav.
2. Header, centered, max-width 560px, padding 100px 48px 24px: kicker (30px, mb 12px) "say hello"; h1 (serif 500, 32px, mb 20px) "Have a piece in mind?"; p (15px, lh 1.7, `ink-soft`) "Custom orders, questions about a piece you saw in the gallery, or just to talk metal. I read every message myself."
3. Form, max-width 560px, padding 40px 48px 140px, gap 22px. Labels 13px `ink-soft` mb 6px; fields padding 13px 14px, border 1px `line`, radius 8px, **white** background, 14px:
   - "Email" — `type="email"`, id `c-email`, name `email`, placeholder "you@example.com"
   - "What are you picturing?" — textarea rows 4, id `c-description`, name `description`, placeholder "Describe the piece you have in mind: type of jewelry, materials, style..."
   - "What does it mean to you?" — textarea rows 3, id `c-meaning`, name `meaning`, placeholder "Who or what it's for, or the story behind it..."
   - "Price range" — select, id `c-budget`, name `budget`, `appearance-none` with a chevron icon (stroke `ink-soft`, 16px, right 14px). Options in order: "Under $100", "$100–250", "$250–500", "$500 and up", "Not sure yet" (en dashes).
   - "Example photos (optional)" — `type="file"`, id `c-photos`, name `photos`, `accept="image/*"`, `multiple`, padding 11px 14px, 13px; help text below (mt 6px, 12px, `muted`): "Anything close to what you're picturing helps, even if it's not jewelry."
   - Button "Send a note" (pill, padding 16px 40px, 15px, left-aligned).
   - **No captcha** — the canvas's "I'm not a robot" checkbox is removed entirely.
   Behavior: inert (§7).
4. Footer.

### 5.5 Piece page — `/pieces/[slug]/` (canvas `Editorial-Piece-*.dc.html`, 900px artboards)

Generated for every file in `content/pieces/` via `generateStaticParams`, `dynamicParams = false`. Page `<title>`: `<name> — Mackenzie Reid`.

1. Nav.
2. Back link (max-width 780px, padding 16px 48px 0): "← Back to the gallery" → `/gallery/`, 13px, `ink-soft`.
3. Header, centered, max-width 780px, padding 28px 48px 0: kicker (24px) "piece no. NN"; h1 (serif 500, 38px, mt 10px) `name`.
4. Photo: max-width 620px, margin 40px auto, padding 0 48px; aspect 4/5, `object-cover`, radius 4px, alt `image_alt`.
5. Story: max-width 620px, padding 0 48px 60px; rendered Markdown body; paragraphs 16px, lh 1.8, `ink-soft`, 22px between, no margin after the last.
6. Meta: max-width 620px, padding-top 32px, padding-bottom 100px, border-top 1px `rule`, flex gap 48px; two items, label (12px, uppercase, tracking 0.06em, `accent`, mb 6px) + value (15px, `ink`): "Material" / `material`, "Made" / `made`.
7. CTA band (`band`, padding 80px 48px, centered): h2 (serif 500, 24px, mb 20px) `cta_heading`; pill link "Get in touch" → `/commissions/`.
8. Footer.

### 5.6 Piece row (shared by Landing and Gallery)

A single link (whole row clickable) → `/pieces/<slug>/`. Flex, `align-items: center`, gap 56px; even-indexed rows (0, 2, …) image-left, odd-indexed rows image-right (`row-reverse`).
- Image: width 46%, flex-shrink 0, aspect 5/6, `object-cover`, alt `image_alt`.
- Text: kicker (24px) "piece no. NN"; h3 (serif 500, 26px, margin 8px 0 14px) `name`; p (15px, lh 1.7, `ink-soft`) `summary`; "Read the story →" (mt 18px, 13px, uppercase, tracking 0.06em, `accent`).

---

## 6. Gallery effects

Both effects apply only on `/gallery/`, and both are disabled under `prefers-reduced-motion: reduce`.

### 6.1 Cursor tilt (client component `TiltRow`)

Canvas behavior: moving the cursor anywhere over a piece's row tilts **only that row's image**; leaving the row resets it. Formula (preserved exactly):

```
relX = (clientX - rect.left) / rect.width  - 0.5     // -0.5 … 0.5, rect = the row's bounding box
relY = (clientY - rect.top)  / rect.height - 0.5
rotateX = relY * -5 deg
rotateY = relX *  5 deg
image transform: perspective(800px) rotateX(rotateX) rotateY(rotateY)
image transition: transform 0.4s ease-out
```
(Max tilt is therefore ±2.5° per axis — subtle by design; the canvas's `maxTilt = 5` is the multiplier.)

Implementation: `TiltRow` is a `'use client'` component that renders the row's `<Link>` and, on `mousemove`, writes CSS custom properties `--tilt-x` / `--tilt-y` (e.g. `"1.25deg"`) onto the row element via a ref; on `mouseleave` it sets both to `0deg`. The image's transform reads those variables (`perspective(800px) rotateX(var(--tilt-x, 0deg)) rotateY(var(--tilt-y, 0deg))`). No React state, so mouse movement causes no re-renders. Touch devices simply never tilt.

### 6.2 Scroll reveal (pure CSS)

Canvas behavior: each row's text block fades in and slides up 14px as it enters the viewport.

```css
@keyframes reveal-up { from { opacity: 0; transform: translateY(14px); } to { opacity: 1; transform: none; } }
@supports (animation-timeline: view()) {
  @media (prefers-reduced-motion: no-preference) {
    .reveal { animation: reveal-up 1ms linear both; animation-timeline: view(); animation-range: entry 0% entry 40%; }
  }
}
```

**Decision: CSS-only, guarded by `@supports`.** Scroll-driven animations ship in Chromium and Safari; in any browser without `animation-timeline` support the rule never applies and the text is simply visible (no JS, no flash of hidden content, works with static export). An IntersectionObserver fallback is deliberately not built — the effect is decorative and the fallback is "content shows normally".

---

## 7. Forms (Landing "say hello", Commissions)

Visual only. They must not send data anywhere:
- `<form>` has no `action` and no `method`.
- The "Send a note" button is `type="button"` and has no `onClick`.
- The form element is rendered by a tiny client component `InertForm` whose only behavior is `onSubmit={e => e.preventDefault()}`, so pressing Enter in a field (implicit submission — the Commissions form has a single text-type input, which triggers it) does not reload the page or append `?email=…` to the URL.
- No captcha, no validation messages, no success state.

---

## 8. Image inventory

All photos are **placeholder stock photos** sourced by the design session, not Mackenzie's work. They are assets of the canvas artifact; the `/_blob/<id>` URLs only resolve inside that canvas. Download each with the claude-artifacts MCP tool `read_asset` (slug `c27bc4e8-ca2f-4b0b-a3a6-b605cbb9e6a5`, `id` = the blob id; all are < 1 MiB so one call each), decode the base64 payload, save to the repo path, and verify the SHA-256.

| Blob URL | Used on | Repo path | Bytes | SHA-256 |
|---|---|---|---|---|
| `/_blob/7f1253efd1aee6b5a183a111c4bc6ac2` | Landing hero | `public/images/hero.jpg` | 33670 | `424a4f058db5b894c0c94386d5a9a3ead6b281486ea6902e4fd1927c44e22820` |
| `/_blob/63ec45e3611eed623721ab31a7403025` | About portrait | `public/images/about-portrait.jpg` | 137568 | `eb266bda9658567b4dd49de78747bb8c84e1310c77ea97a17a5a8e19ce5ca33e` |
| `/_blob/c18659d880844ea254179666c7abf75e` | The Hollow Band (01) — Landing, Gallery, piece page | `public/images/pieces/hollow-band.jpg` | 92999 | `d8e3270f929d7426d424d24bbed878e00b00b47c7e3cd978b9246a06c7ea4601` |
| `/_blob/8cfbeedbcc58a786c1209dca8fd86548` | Drift Pendant (02) — Landing, Gallery, piece page | `public/images/pieces/drift-pendant.jpg` | 33200 | `2b6bcfdf25854063806c74c4a4c01272a68cfd13f249e556e8110ad9ef6dc07d` |
| `/_blob/c4504f3acde40836d330b5ed328333c5` | Arc Hoops (03) — Landing, Gallery, piece page | `public/images/pieces/arc-hoops.jpg` | 36041 | `0ef32fe83e92258aaccf3d68625204ae2509d61afc7fbd41bdb0a31cbf38ce40` |
| `/_blob/055f10accd732a06174c55d25bba9fe5` | Raw Edge Cuff (04) — Gallery, piece page | `public/images/pieces/raw-edge-cuff.jpg` | 31408 | `e998e438c4ecb8a0fc8d307038efd7ffdcd71701ad0c22ec275381e3fe9db254` |
| `/_blob/e3c92256e290b822af5e0a56419b347e` | Scatter Chain (05) — Gallery, piece page | `public/images/pieces/scatter-chain.jpg` | 220734 | `006fdc7415c15ecabc30d7d196fa35a1973979ea3730f20d5e885e15c93d77f3` |
| `/_blob/b6c308c17100acb8bdb3dc11f37d9bd3` | Knot Pin (06) — Gallery, piece page | `public/images/pieces/knot-pin.jpg` | 340738 | `5db4ea23d349477ef6d8a65a88d3e4e1b732ff64369701fcd0f4a7b73a1da78d` |

All are `image/jpeg`. The canvas holds four more assets (`52c62cc5…`, `c44daec0…`, `b05a2a0a…`, `045d2b87…`) that no page references; do not download them.

---

## 9. Seed piece content (verbatim from canvas)

The Markdown body is the two story paragraphs, separated by a blank line. `cta_heading` is omitted (default) except where shown.

### 01 — `hollow-band`
- name: The Hollow Band · material: Recycled sterling silver · made: Hand-formed, one at a time · image_alt: The Hollow Band ring
- summary: Started as a scrap of silver that wouldn't lie flat, so I let it curve instead. Now it's the ring people ask about most.
- Story:
  > This one came out of a mistake. I was trying to flatten a strip of silver for something else entirely, and it kept springing back into a curve no matter what I did. Instead of fighting it, I annealed it soft, let it find its own shape, and soldered the ends where they wanted to meet.
  >
  > The result is a band that's slightly hollow on the inside. It's lighter than it looks, and a little different every time I make one, because the metal never curves exactly the same way twice. It's become the piece I make most often, and the one I'm least able to make identical twice, which is probably why people keep asking for it.

### 02 — `drift-pendant`
- name: Drift Pendant · material: Gold vermeil, freshwater pearl · made: Hand-set, finished individually · image_alt: Drift Pendant necklace
- summary: A single freshwater pearl, set loose so it moves when you do. Made after a walk on the beach near my parents' place.
- Story:
  > This one started on a walk, not at the bench. I'd gone to visit my parents and ended up on the beach near their place, half-looking for sea glass and half just trying to think. I came home with a pocket full of nothing in particular and an idea for a pendant that could move the way the tide does.
  >
  > The pearl took a few tries to get right. Set it too tight and it stopped moving; too loose and it felt like it might fall out. Set loose enough on its chain, it never quite sits still, which is exactly the point. It's a pendant I still check on my own neck more than I probably should.

### 03 — `arc-hoops`
- name: Arc Hoops · material: Sterling silver · made: Hand-forged, no two alike · image_alt: Arc Hoops earrings · **cta_heading: Want a pair like this?**
- summary: Hand-forged, so no two are quite symmetrical. I've stopped trying to make them match perfectly, and I like them more this way.
- Story:
  > I used to try to make every pair perfectly symmetrical, and I was bad at it. There was always a half-degree of difference between the left and the right that only I could see, and it drove me a little crazy. At some point I stopped fighting it and started forging each hoop by eye instead of by template.
  >
  > They still come out close, but never identical, and I've come around to thinking that's the better version of the idea. These are the earrings I reach for myself on an ordinary day.

### 04 — `raw-edge-cuff`
- name: Raw Edge Cuff · material: Sterling silver · made: Cold-forged, finished by hand · image_alt: Raw Edge Cuff bracelet
- summary: I leave the hammer marks in on purpose. A cuff is the one piece that's supposed to look like it's been somewhere.
- Story:
  > I leave the hammer marks in on purpose. Most of what I make gets polished until the tool marks disappear, but a cuff is the one piece that's supposed to look like it's been somewhere. Every dent tells you the metal was actually shaped by hand, not cast in a mold.
  >
  > I work the edge cold, so it stays a little rough. It softens with wear, but it never goes fully smooth, which is the point.

### 05 — `scatter-chain`
- name: Scatter Chain · material: Gold vermeil, mixed stones · made: Hand-set, one at a time · image_alt: Scatter Chain necklace
- summary: A plain chain with a few stones scattered along it instead of centered. Less symmetrical than it looks at first glance, on purpose.
- Story:
  > Most chain necklaces put the stones in the middle and let the chain just hang there doing nothing. I wanted the chain to feel like part of the piece, so I scattered a few small stones along the length instead of centering them.
  >
  > It looks almost plain from a distance, then catches the light in a few unexpected spots up close. Less symmetrical than it looks at first glance, on purpose.

### 06 — `knot-pin`
- name: Knot Pin · material: Cast bronze · made: Hand-carved, cast in small batches · image_alt: Knot Pin brooch
- summary: Based on a knot pattern I kept redrawing until it finally worked in metal. Nobody asks for a brooch anymore, which is exactly why I made one.
- Story:
  > Nobody asks for a brooch anymore, which is exactly why I made one. I kept redrawing the same interlocking knot pattern for weeks before it finally worked in metal the way it looked on paper.
  >
  > It looks complicated, but it's really one continuous line, traced over and over until the pattern closes on itself. Pin it to a coat lapel or a scarf and it holds its own.

Seed lists: `landing.yaml` = hollow-band, drift-pendant, arc-hoops. `gallery.yaml` = hollow-band, drift-pendant, arc-hoops, raw-edge-cuff, scatter-chain, knot-pin.

(Copy note: the Knot Pin "Made" line says "cast in small batches" while the About page says "No casting" — this inconsistency is in the canvas copy and is preserved; see Open Questions.)

---

## 10. Deployment

- Repo `ddaws/mackenzie-reid`, branch `main`. Site URL `https://ddaws.github.io/mackenzie-reid/`.
- Workflow `.github/workflows/deploy.yml`: triggers `push` to `main` and `workflow_dispatch`; `permissions: contents: read, pages: write, id-token: write`; `concurrency: { group: pages, cancel-in-progress: false }`. Job `build` (ubuntu-latest): checkout → setup-node (Node 22, npm cache) → `npm ci` → `npm run test:unit` → `npm run build` → `actions/configure-pages` → `actions/upload-pages-artifact` with `path: out`. Job `deploy` (needs build, environment `github-pages` with `url: ${{ steps.deployment.outputs.page_url }}`): `actions/deploy-pages`.
- `configure-pages` is used **without** `static_site_generator: next` (that option rewrites `next.config` and would fight the committed config).
- One-time manual step (human, not code): repo **Settings → Pages → Build and deployment → Source: GitHub Actions**.

---

## 11. Open questions / risks

1. **Landing form vs. brief:** the brief describes the landing page as including "the commissions form"; the canvas landing page actually has a simpler Name / Email / Message "say hello" form. This spec follows the canvas. Swap in the Commissions fields if the client wants them on the landing page.
2. **Placeholder portrait:** `about-portrait.jpg` is a stock photo of a real stranger presented as "Mackenzie". It must be replaced with a real photo (or removed) before the site is shared publicly. Same, less urgently, for all piece photos.
3. **Copy inconsistency:** About says "No casting"; Knot Pin says "Cast bronze… cast in small batches". Preserved verbatim; Mackenzie should resolve.
4. **About page copy is in code**, not Markdown. Only pieces and lists are content-managed per the brief. Moving About copy to `content/about.md` is a small follow-up if wanted.
5. **Inert forms:** a visitor who fills in a form and clicks "Send a note" gets no feedback and their message goes nowhere. Acceptable for a preview; must be resolved (e.g. Formspree, mailto) before real launch.
6. **GitHub Pages source** must be set to "GitHub Actions" by a repo admin before the first deploy succeeds.
