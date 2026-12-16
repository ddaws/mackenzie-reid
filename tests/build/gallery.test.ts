import { describe, expect, it } from 'vitest';
import { BASE, loadPage } from './helpers';

describe('gallery page', () => {
  const page = loadPage('/gallery/');

  it('header', () => {
    expect(page.querySelector('h1')!.text).toBe('Every piece, in one place.');
    expect(page.text).toContain('the gallery');
  });

  it('all gallery.yaml pieces in order', () =>
    expect(
      page.querySelectorAll('[data-piece-row]').map((r) => r.getAttribute('data-piece-row')),
    ).toEqual([
      'hollow-band',
      'drift-pendant',
      'arc-hoops',
      'raw-edge-cuff',
      'scatter-chain',
      'knot-pin',
    ]));

  it('every row has both effects', () => {
    expect(page.querySelectorAll('img.tilt-image')).toHaveLength(6);
    expect(page.querySelectorAll('.reveal')).toHaveLength(6);
  });

  it('numbers and links', () => {
    expect(page.text).toContain('piece no. 06');
    expect(page.querySelector('[data-piece-row="knot-pin"]')!.getAttribute('href')).toBe(
      `${BASE}/pieces/knot-pin/`,
    );
  });

  it('has no form', () => expect(page.querySelector('form')).toBeNull());
});
