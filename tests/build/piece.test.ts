import { describe, expect, it } from 'vitest';
import { BASE, loadPage } from './helpers';

describe('piece page', () => {
  it.each(['hollow-band', 'drift-pendant', 'arc-hoops', 'raw-edge-cuff', 'scatter-chain', 'knot-pin'])(
    '%s is exported',
    (s) => expect(() => loadPage(`/pieces/${s}/`)).not.toThrow(),
  );

  const ring = loadPage('/pieces/hollow-band/');

  it('header, image, meta', () => {
    expect(ring.text).toContain('piece no. 01');
    expect(ring.querySelector('h1')!.text).toBe('The Hollow Band');
    expect(ring.querySelector('title')!.text).toBe('The Hollow Band — Mackenzie Reid');
    const img = ring.querySelector('img[alt="The Hollow Band ring"]')!;
    expect(img.getAttribute('src')).toBe(`${BASE}/images/pieces/hollow-band.jpg`);
    expect(ring.text).toContain('Recycled sterling silver');
    expect(ring.text).toContain('Hand-formed, one at a time');
  });

  it('story renders as two paragraphs', () => {
    const ps = ring.querySelectorAll('[data-story] p');
    expect(ps).toHaveLength(2);
    expect(ps[0].text.startsWith('This one came out of a mistake.')).toBe(true);
  });

  it('links', () => {
    const back = ring.querySelectorAll('main a').find((a) => a.text.includes('Back to the gallery'))!;
    expect(back.getAttribute('href')).toBe(`${BASE}/gallery/`);
    const cta = ring.querySelectorAll('main a').find((a) => a.text.trim() === 'Get in touch')!;
    expect(cta.getAttribute('href')).toBe(`${BASE}/commissions/`);
  });

  it('default and custom CTA headings', () => {
    expect(ring.querySelector('h2')!.text).toBe('Want one like this?');
    expect(loadPage('/pieces/arc-hoops/').querySelector('h2')!.text).toBe('Want a pair like this?');
  });
});
