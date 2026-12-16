import { describe, it, expect, beforeEach } from 'vitest';
import { withBasePath, formatPieceNumber, pieceHref } from '@/lib/site';

describe('withBasePath', () => {
  beforeEach(() => {
    process.env.NEXT_PUBLIC_BASE_PATH = '/mackenzie-reid';
  });

  it('prefixes the base path', () =>
    expect(withBasePath('/images/hero.jpg')).toBe('/mackenzie-reid/images/hero.jpg'));

  it('returns the bare path when base path is unset', () => {
    delete process.env.NEXT_PUBLIC_BASE_PATH;
    expect(withBasePath('/x.jpg')).toBe('/x.jpg');
  });

  it('rejects relative paths', () => expect(() => withBasePath('images/hero.jpg')).toThrow());
});

it('formatPieceNumber pads to two digits', () => {
  expect(formatPieceNumber(1)).toBe('01');
  expect(formatPieceNumber(12)).toBe('12');
});

it('pieceHref has a trailing slash', () => expect(pieceHref('knot-pin')).toBe('/pieces/knot-pin/'));
