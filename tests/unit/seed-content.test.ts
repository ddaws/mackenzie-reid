import { it, expect } from 'vitest';
import fs from 'node:fs';
import { createHash } from 'node:crypto';
import matter from 'gray-matter';
import { parse } from 'yaml';

const read = (p: string) => fs.readFileSync(p, 'utf8');

const SLUGS = ['hollow-band', 'drift-pendant', 'arc-hoops', 'raw-edge-cuff', 'scatter-chain', 'knot-pin'];

const SHA: Record<string, string> = {
  'public/images/hero.jpg': '424a4f058db5b894c0c94386d5a9a3ead6b281486ea6902e4fd1927c44e22820',
  // about-portrait.jpg is intentionally excluded: it's no longer the canvas
  // placeholder, it's a real cropped photo of Mackenzie.
  'public/images/pieces/hollow-band.jpg': 'd8e3270f929d7426d424d24bbed878e00b00b47c7e3cd978b9246a06c7ea4601',
  'public/images/pieces/drift-pendant.jpg': '2b6bcfdf25854063806c74c4a4c01272a68cfd13f249e556e8110ad9ef6dc07d',
  'public/images/pieces/arc-hoops.jpg': '0ef32fe83e92258aaccf3d68625204ae2509d61afc7fbd41bdb0a31cbf38ce40',
  'public/images/pieces/raw-edge-cuff.jpg': 'e998e438c4ecb8a0fc8d307038efd7ffdcd71701ad0c22ec275381e3fe9db254',
  'public/images/pieces/scatter-chain.jpg': '006fdc7415c15ecabc30d7d196fa35a1973979ea3730f20d5e885e15c93d77f3',
  'public/images/pieces/knot-pin.jpg': '5db4ea23d349477ef6d8a65a88d3e4e1b732ff64369701fcd0f4a7b73a1da78d',
};

it.each(Object.entries(SHA))('%s matches its canvas original', (p, sha) =>
  expect(createHash('sha256').update(fs.readFileSync(p)).digest('hex')).toBe(sha));

it.each(SLUGS.map((s, i) => [s, i + 1] as const))('%s.md frontmatter is complete', (slug, n) => {
  const { data, content } = matter(fs.readFileSync(`content/pieces/${slug}.md`, 'utf8'));
  expect(data.slug).toBe(slug);
  expect(data.number).toBe(n);
  expect(data.image).toBe(`/images/pieces/${slug}.jpg`);
  for (const k of ['name', 'material', 'made', 'image_alt', 'summary']) expect(String(data[k] ?? '').trim()).not.toBe('');
  expect(content.trim().split(/\n\s*\n/)).toHaveLength(2);
});

it('arc-hoops overrides the CTA', () =>
  expect(matter(read('content/pieces/arc-hoops.md')).data.cta_heading).toBe('Want a pair like this?'));

it('gallery.yaml lists all six in order', () => expect(parse(read('content/gallery.yaml')).pieces).toEqual(SLUGS));

it('landing.yaml lists the first three', () =>
  expect(parse(read('content/landing.yaml')).pieces).toEqual(SLUGS.slice(0, 3)));

it('CONTENT.md has every section', () => {
  const md = read('CONTENT.md');
  for (const h of [
    '## Add a new piece',
    '## Reorder the gallery or front page',
    '## Remove a piece from the gallery',
    '## Edit a piece',
    '## Piece file template',
    '## If the site does not update',
  ])
    expect(md).toContain(h);
});
