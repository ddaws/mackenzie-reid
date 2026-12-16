import fs from 'node:fs';
import path from 'node:path';
import matter from 'gray-matter';
import { parse as parseYaml } from 'yaml';
import { remark } from 'remark';
import remarkHtml from 'remark-html';
import type { Piece, PieceListName } from './types';

export const DEFAULT_CTA_HEADING = 'Want one like this?';

export class ContentError extends Error {}

export interface ContentOptions {
  rootDir?: string;
}

const SLUG_PATTERN = /^[a-z0-9]+(-[a-z0-9]+)*$/;

function resolveRoot(opts?: ContentOptions): string {
  return opts?.rootDir ?? process.cwd();
}

function piecesDirAbs(root: string): string {
  return path.join(root, 'content', 'pieces');
}

function requireString(
  data: Record<string, unknown>,
  field: string,
  relPath: string,
): string {
  const value = data[field];
  if (typeof value !== 'string' || value.trim() === '') {
    throw new ContentError(`${relPath}: missing or empty required field "${field}"`);
  }
  return value;
}

function coerceNumber(data: Record<string, unknown>, relPath: string): number {
  const raw = data.number;
  let n: number;
  if (typeof raw === 'number') {
    n = raw;
  } else if (typeof raw === 'string' && /^\d+$/.test(raw)) {
    n = parseInt(raw, 10);
  } else {
    throw new ContentError(
      `${relPath}: "number" must be a positive integer, got ${JSON.stringify(raw)}`,
    );
  }
  if (!Number.isInteger(n) || n < 1) {
    throw new ContentError(
      `${relPath}: "number" must be a positive integer, got ${JSON.stringify(raw)}`,
    );
  }
  return n;
}

function parsePieceFile(filename: string, root: string): Piece {
  const slugFromFile = filename.replace(/\.md$/, '');
  const relPath = `content/pieces/${filename}`;
  const absPath = path.join(piecesDirAbs(root), filename);
  const raw = fs.readFileSync(absPath, 'utf8');
  const { data, content } = matter(raw);

  const slug = requireString(data, 'slug', relPath);
  if (!SLUG_PATTERN.test(slug)) {
    throw new ContentError(
      `${relPath}: "slug" must be lowercase letters, digits, and single hyphens, got "${slug}"`,
    );
  }
  if (slug !== slugFromFile) {
    throw new ContentError(
      `${relPath}: "slug" ("${slug}") does not match filename ("${slugFromFile}")`,
    );
  }

  const name = requireString(data, 'name', relPath);
  const number = coerceNumber(data, relPath);
  const material = requireString(data, 'material', relPath);
  const made = requireString(data, 'made', relPath);
  const image = requireString(data, 'image', relPath);
  if (!image.startsWith('/images/')) {
    throw new ContentError(
      `${relPath}: "image" must start with "/images/", got "${image}"`,
    );
  }
  const imageRel = `public${image}`;
  const imageAbs = path.join(root, 'public', image);
  if (!fs.existsSync(imageAbs)) {
    throw new ContentError(`${relPath}: "image" file not found: ${imageRel}`);
  }
  const imageAlt = requireString(data, 'image_alt', relPath);
  const summary = requireString(data, 'summary', relPath);

  const ctaHeadingRaw = data.cta_heading;
  const ctaHeading =
    typeof ctaHeadingRaw === 'string' && ctaHeadingRaw.trim() !== ''
      ? ctaHeadingRaw
      : DEFAULT_CTA_HEADING;

  const bodyHtml = remark().use(remarkHtml).processSync(content).toString();

  return {
    slug,
    name,
    number,
    material,
    made,
    image,
    imageAlt,
    summary,
    ctaHeading,
    bodyHtml,
  };
}

export function getAllPieces(opts?: ContentOptions): Piece[] {
  const root = resolveRoot(opts);
  const dir = piecesDirAbs(root);
  const files = fs.readdirSync(dir).filter((f) => f.endsWith('.md'));
  const pieces = files.map((f) => parsePieceFile(f, root));
  pieces.sort((a, b) => a.number - b.number || a.slug.localeCompare(b.slug));
  return pieces;
}

export function getPiece(slug: string, opts?: ContentOptions): Piece {
  const root = resolveRoot(opts);
  const filename = `${slug}.md`;
  const absPath = path.join(piecesDirAbs(root), filename);
  if (!fs.existsSync(absPath)) {
    throw new ContentError(`content/pieces/${filename}: no such piece`);
  }
  return parsePieceFile(filename, root);
}

export function getPieceList(list: PieceListName, opts?: ContentOptions): Piece[] {
  const root = resolveRoot(opts);
  const relPath = `content/${list}.yaml`;
  const absPath = path.join(root, 'content', `${list}.yaml`);
  const raw = fs.readFileSync(absPath, 'utf8');
  const parsed: unknown = parseYaml(raw);

  if (
    parsed === null ||
    typeof parsed !== 'object' ||
    Array.isArray(parsed) ||
    !('pieces' in (parsed as Record<string, unknown>))
  ) {
    throw new ContentError(`${relPath}: missing required top-level key "pieces"`);
  }

  const slugs = (parsed as Record<string, unknown>).pieces;
  if (!Array.isArray(slugs) || !slugs.every((s) => typeof s === 'string')) {
    throw new ContentError(`${relPath}: "pieces" must be a list of strings`);
  }

  const seen = new Set<string>();
  for (const s of slugs as string[]) {
    if (seen.has(s)) {
      throw new ContentError(`${relPath}: slug "${s}" listed twice`);
    }
    seen.add(s);
  }

  const bySlug = new Map(getAllPieces(opts).map((p) => [p.slug, p] as const));
  return (slugs as string[]).map((slug) => {
    const piece = bySlug.get(slug);
    if (!piece) {
      throw new ContentError(
        `${relPath}: unknown slug "${slug}" (no content/pieces/${slug}.md)`,
      );
    }
    return piece;
  });
}
