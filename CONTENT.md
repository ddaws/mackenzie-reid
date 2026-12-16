# Editing the site

This file is your guide to updating the jewelry site without needing to know how to code. Everything you can change lives in plain text files in this repository. When you save a change (a "commit"), the site rebuilds itself automatically in about two minutes.

You don't need to install anything. You can do all of this from the GitHub website, using its built-in editor.

## What's in here

- **`content/pieces/`** — one file per piece of jewelry. Each file holds that piece's name, photo, details, and story.
- **`content/gallery.yaml`** — the list of pieces shown on the Gallery page, in order.
- **`content/landing.yaml`** — the list of pieces teased on the front page, in order.
- **`public/images/pieces/`** — the photo for each piece.
- **`public/images/hero.jpg`** and **`public/images/about-portrait.jpg`** — the large photo on the front page and your portrait on the About page.

A piece only shows up on the Gallery or the front page if its slug (see below) is listed in `gallery.yaml` or `landing.yaml`. But every piece file always gets its own page on the site, even if it isn't listed anywhere.

## Add a new piece

1. **Upload the photo.** Go to `public/images/pieces/` in the GitHub website and upload your photo there. Use a `.jpg` file. A photo that's taller than it is wide works best — it gets cropped to a portrait shape on the Gallery and front page. Name the file after the piece, using lowercase letters and hyphens instead of spaces, for example `silver-leaf.jpg`. This name (without `.jpg`) is called the piece's **slug**, and it has to match exactly everywhere below.
2. **Create the piece file.** In `content/pieces/`, create a new file named `silver-leaf.md` (same slug, `.md` instead of `.jpg`). Copy the template below into it, and fill in every field. Write the story underneath the second `---` line.
3. **Add it to a list.** Open `content/gallery.yaml` and add a new line `- silver-leaf` wherever you want it to appear. If you also want it on the front page, add the same line to `content/landing.yaml`.
4. **Commit.** Save your changes ("commit to `main`" — the GitHub web editor does this for you when you click "Commit changes"). The site rebuilds automatically in about two minutes. Click the **Actions** tab in the repository to watch it: a green checkmark (✓) means the new piece is live; a red X (✗) means something needs fixing — see "If the site does not update" below.

## Reorder the gallery or front page

Open `content/gallery.yaml` (for the Gallery page) or `content/landing.yaml` (for the front page) and move the lines up or down into the order you want. Each line is just a piece's slug, so cutting and pasting a line to a new spot is all it takes. Commit when you're done.

## Remove a piece from the gallery

Delete that piece's line (the `- slug-name` line) from `content/gallery.yaml` or `content/landing.yaml`, then commit. You don't need to delete the piece's `.md` file or its photo — the piece still gets its own page on the site, it just won't be listed on the Gallery or front page anymore.

## Edit a piece

Open the piece's file in `content/pieces/` (for example `content/pieces/hollow-band.md`), change whatever text you want — the name, the material, the story, anything — and commit. The site picks up the change the next time it rebuilds.

## Piece file template

Copy everything between the lines below into a new file in `content/pieces/`, named `your-slug.md`.

```markdown
---
slug: your-slug              # must match the filename (without .md) exactly
name: Your Piece's Name      # shown as the title
number: 7                    # shown as "piece no. 07"; just pick the next unused number
material: What it's made of  # shown as the "Material" line
made: How it's made           # shown as the "Made" line
image: /images/pieces/your-slug.jpg   # must start with /images/ and match the photo you uploaded
image_alt: A short description of the photo, for people using screen readers
summary: A sentence or two shown on the Gallery and front page.
cta_heading: Want one like this?   # optional — leave this line out to use the default
---

The first paragraph of the story goes here.

The second paragraph goes here, separated from the first by a blank line.
```

## YAML pitfalls

`gallery.yaml` and `landing.yaml` are written in a format called YAML, which is picky about spacing. A few things to watch for:

- Keep the two-space indent and the `- ` (dash, then a space) before each slug, exactly as in the existing lines.
- If a value anywhere contains a colon followed by a space (like `Title: Subtitle`), wrap the whole value in double quotes, e.g. `"Title: Subtitle"`.
- The slug must exactly match the piece's filename in `content/pieces/` (without `.md`).
- A piece's photo path in its `.md` file must start with `/images/` (not `images/`, and not the full web address).

## If the site does not update

After you commit, click the **Actions** tab in the repository. A run will appear for your commit:

- **Green ✓** — the new build is live. Give it a minute or two, then check the site.
- **Red ✗** — something in your change wasn't quite right. Click into the failed run and look for the error message; it names the exact file and field that caused the problem (for example, a missing summary, or a photo path that doesn't exist). Fix that one thing, commit again, and the Actions tab will re-run automatically.

Either way, the live site is never broken while you fix things — it keeps showing the last working version until a build succeeds.
