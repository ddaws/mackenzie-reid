import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {
  getAllPieces,
  getPiece,
  getPieceList,
  ContentError,
} from '@/lib/content';

interface PieceOverrides {
  slug?: string;
  name?: string;
  number?: number | string;
  material?: string;
  made?: string;
  image?: string;
  image_alt?: string;
  summary?: string;
  cta_heading?: string;
  [key: string]: unknown;
}

interface PieceMdOptions {
  omit?: string[];
  body?: string;
}

const HOLLOW_BAND_BODY = [
  "This one came out of a mistake. I was trying to flatten a strip of silver for something else entirely, and it kept springing back into a curve no matter what I did. Instead of fighting it, I annealed it soft, let it find its own shape, and soldered the ends where they wanted to meet.",
  "The result is a band that's slightly hollow on the inside. It's lighter than it looks, and a little different every time I make one, because the metal never curves exactly the same way twice. It's become the piece I make most often, and the one I'm least able to make identical twice, which is probably why people keep asking for it.",
].join('\n\n');

function formatYamlValue(value: unknown): string {
  if (typeof value === 'number') return String(value);
  const str = String(value);
  // Quote anything that could be misread by a YAML parser as something
  // other than a plain string (digit-only strings, colons, quotes, or
  // leading/trailing whitespace) so the test fixtures are unambiguous.
  if (str === '' || /^\d+$/.test(str) || str.includes(': ') || str.includes('"')) {
    return JSON.stringify(str);
  }
  return str;
}

/** Builds a valid `hollow-band` piece file (spec §9 #01), with overrides. */
function pieceMd(overrides: PieceOverrides = {}, options: PieceMdOptions = {}): string {
  const defaults: PieceOverrides = {
    slug: 'hollow-band',
    name: 'The Hollow Band',
    number: 1,
    material: 'Recycled sterling silver',
    made: 'Hand-formed, one at a time',
    image: '/images/pieces/hollow-band.jpg',
    image_alt: 'The Hollow Band ring',
    summary:
      "Started as a scrap of silver that wouldn't lie flat, so I let it curve instead. Now it's the ring people ask about most.",
  };
  const data: Record<string, unknown> = { ...defaults, ...overrides };
  for (const key of options.omit ?? []) {
    delete data[key];
  }
  const body = options.body ?? HOLLOW_BAND_BODY;
  const frontmatter = Object.entries(data)
    .map(([key, value]) => `${key}: ${formatYamlValue(value)}`)
    .join('\n');
  return `---\n${frontmatter}\n---\n\n${body}\n`;
}

interface MakeSiteOptions {
  pieces?: Record<string, string>;
  lists?: Partial<Record<'gallery' | 'landing', string>>;
  images?: string[];
}

/** Writes a temp content root (content/pieces, content/*.yaml, public/images/...). */
function makeSite(opts: MakeSiteOptions): string {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'content-test-'));
  const piecesDir = path.join(root, 'content', 'pieces');
  fs.mkdirSync(piecesDir, { recursive: true });
  for (const [filename, text] of Object.entries(opts.pieces ?? {})) {
    fs.writeFileSync(path.join(piecesDir, `${filename}.md`), text);
  }
  for (const [name, text] of Object.entries(opts.lists ?? {})) {
    fs.writeFileSync(path.join(root, 'content', `${name}.yaml`), text);
  }
  for (const imagePath of opts.images ?? []) {
    const abs = path.join(root, 'public', imagePath);
    fs.mkdirSync(path.dirname(abs), { recursive: true });
    fs.writeFileSync(abs, '');
  }
  return root;
}

const okSite: MakeSiteOptions = {
  pieces: { 'hollow-band': pieceMd() },
  lists: {
    gallery: 'pieces:\n  - hollow-band\n',
    landing: 'pieces:\n  - hollow-band\n',
  },
  images: ['images/pieces/hollow-band.jpg'],
};

function driftPendantMd(overrides: PieceOverrides = {}): string {
  return pieceMd({
    slug: 'drift-pendant',
    name: 'Drift Pendant',
    number: 2,
    material: 'Gold vermeil, freshwater pearl',
    made: 'Hand-set, finished individually',
    image: '/images/pieces/drift-pendant.jpg',
    image_alt: 'Drift Pendant necklace',
    summary:
      "A single freshwater pearl, set loose so it moves when you do. Made after a walk on the beach near my parents' place.",
    ...overrides,
  });
}

it('maps a valid piece', () => {
  const rootDir = makeSite(okSite);
  const p = getPiece('hollow-band', { rootDir });
  expect(p).toMatchObject({
    slug: 'hollow-band',
    name: 'The Hollow Band',
    number: 1,
    material: 'Recycled sterling silver',
    made: 'Hand-formed, one at a time',
    image: '/images/pieces/hollow-band.jpg',
    imageAlt: 'The Hollow Band ring',
    ctaHeading: 'Want one like this?',
  });
  expect(p.bodyHtml.match(/<p>/g)).toHaveLength(2);
});

it('uses cta_heading when given', () => {
  const rootDir = makeSite({
    pieces: { 'hollow-band': pieceMd({ cta_heading: 'Want a pair like this?' }) },
    images: ['images/pieces/hollow-band.jpg'],
  });
  const p = getPiece('hollow-band', { rootDir });
  expect(p.ctaHeading).toBe('Want a pair like this?');
});

it('coerces number "07" to 7', () => {
  const rootDir = makeSite({
    pieces: { 'hollow-band': pieceMd({ number: '07' }) },
    images: ['images/pieces/hollow-band.jpg'],
  });
  expect(getPiece('hollow-band', { rootDir }).number).toBe(7);
});

it('getAllPieces sorts by number and includes pieces in no list', () => {
  const rootDir = makeSite({
    pieces: {
      'drift-pendant': driftPendantMd(),
      'hollow-band': pieceMd(),
    },
    lists: { gallery: 'pieces:\n  - hollow-band\n' }, // drift-pendant is in no list
    images: ['images/pieces/hollow-band.jpg', 'images/pieces/drift-pendant.jpg'],
  });
  const all = getAllPieces({ rootDir });
  expect(all.map((p) => p.slug)).toEqual(['hollow-band', 'drift-pendant']);
});

it('getPieceList keeps YAML order, not number order', () => {
  const rootDir = makeSite({
    pieces: {
      'drift-pendant': driftPendantMd(),
      'hollow-band': pieceMd(),
    },
    lists: { gallery: 'pieces:\n  - drift-pendant\n  - hollow-band\n' },
    images: ['images/pieces/hollow-band.jpg', 'images/pieces/drift-pendant.jpg'],
  });
  expect(getPieceList('gallery', { rootDir }).map((p) => p.slug)).toEqual([
    'drift-pendant',
    'hollow-band',
  ]);
});

it('getPieceList returns [] for pieces: []', () => {
  const rootDir = makeSite({
    pieces: { 'hollow-band': pieceMd() },
    lists: { gallery: 'pieces: []\n' },
    images: ['images/pieces/hollow-band.jpg'],
  });
  expect(getPieceList('gallery', { rootDir })).toEqual([]);
});

it('rejects unknown slug in list', () => {
  const rootDir = makeSite({
    pieces: { 'hollow-band': pieceMd() },
    lists: { gallery: 'pieces:\n  - no-such-piece\n' },
    images: ['images/pieces/hollow-band.jpg'],
  });
  expect(() => getPieceList('gallery', { rootDir })).toThrow(
    /content\/gallery\.yaml.*no-such-piece/,
  );
});

it('rejects a slug listed twice', () => {
  const rootDir = makeSite({
    pieces: { 'hollow-band': pieceMd() },
    lists: { gallery: 'pieces:\n  - hollow-band\n  - hollow-band\n' },
    images: ['images/pieces/hollow-band.jpg'],
  });
  expect(() => getPieceList('gallery', { rootDir })).toThrow(/listed twice/);
});

it('rejects a list file without a pieces list', () => {
  const rootDir = makeSite({
    pieces: { 'hollow-band': pieceMd() },
    lists: { landing: 'title: front page\n' },
    images: ['images/pieces/hollow-band.jpg'],
  });
  expect(() => getPieceList('landing', { rootDir })).toThrow(
    /content\/landing\.yaml.*"pieces"/,
  );
});

it('rejects missing required field', () => {
  const rootDir = makeSite({
    pieces: { 'hollow-band': pieceMd({}, { omit: ['material'] }) },
    images: ['images/pieces/hollow-band.jpg'],
  });
  expect(() => getPiece('hollow-band', { rootDir })).toThrow(
    /content\/pieces\/hollow-band\.md.*"material"/,
  );
});

it('rejects number 0 and non-numeric number', () => {
  const zeroRoot = makeSite({
    pieces: { 'hollow-band': pieceMd({ number: 0 }) },
    images: ['images/pieces/hollow-band.jpg'],
  });
  expect(() => getPiece('hollow-band', { rootDir: zeroRoot })).toThrow(/"number"/);

  const nanRoot = makeSite({
    pieces: { 'hollow-band': pieceMd({ number: 'abc' }) },
    images: ['images/pieces/hollow-band.jpg'],
  });
  expect(() => getPiece('hollow-band', { rootDir: nanRoot })).toThrow(/"number"/);
});

it('rejects slug that does not match filename', () => {
  const rootDir = makeSite({
    pieces: { 'hollow-band': pieceMd({ slug: 'hollow' }) },
    images: ['images/pieces/hollow-band.jpg'],
  });
  let message = '';
  try {
    getPiece('hollow-band', { rootDir });
  } catch (err) {
    message = (err as Error).message;
  }
  expect(message).toContain('hollow-band');
  expect(message).toContain('"hollow"');
});

it('rejects slug with spaces or capitals', () => {
  const rootDir = makeSite({
    pieces: { 'hollow-band': pieceMd({ slug: 'Hollow Band' }) },
    images: ['images/pieces/hollow-band.jpg'],
  });
  expect(() => getPiece('hollow-band', { rootDir })).toThrow(/"slug"/);
});

it('rejects image outside /images/', () => {
  const rootDir = makeSite({
    pieces: { 'hollow-band': pieceMd({ image: 'images/x.jpg' }) },
    images: ['images/pieces/hollow-band.jpg'],
  });
  expect(() => getPiece('hollow-band', { rootDir })).toThrow(/"image"/);
});

it('rejects missing image file', () => {
  const rootDir = makeSite({
    pieces: { 'hollow-band': pieceMd() },
    images: [],
  });
  expect(() => getPiece('hollow-band', { rootDir })).toThrow(
    /public\/images\/pieces\/hollow-band\.jpg/,
  );
});

it('ignores unknown frontmatter keys', () => {
  const rootDir = makeSite({
    pieces: { 'hollow-band': pieceMd({ internal_note: 'private note to self' }) },
    images: ['images/pieces/hollow-band.jpg'],
  });
  expect(() => getPiece('hollow-band', { rootDir })).not.toThrow();
});

it('getPiece throws ContentError for unknown slug', () => {
  const rootDir = makeSite(okSite);
  expect(() => getPiece('nope', { rootDir })).toThrow(ContentError);
});

describe('all validation errors are ContentError instances', () => {
  it('unknown slug in list', () => {
    const rootDir = makeSite({
      pieces: { 'hollow-band': pieceMd() },
      lists: { gallery: 'pieces:\n  - no-such-piece\n' },
      images: ['images/pieces/hollow-band.jpg'],
    });
    expect(() => getPieceList('gallery', { rootDir })).toThrow(ContentError);
  });

  it('missing required field', () => {
    const rootDir = makeSite({
      pieces: { 'hollow-band': pieceMd({}, { omit: ['name'] }) },
      images: ['images/pieces/hollow-band.jpg'],
    });
    expect(() => getPiece('hollow-band', { rootDir })).toThrow(ContentError);
  });
});
