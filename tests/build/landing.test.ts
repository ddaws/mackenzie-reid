import { describe, expect, it } from 'vitest';
import { BASE, loadPage } from './helpers';

describe('landing page', () => {
  const page = loadPage('/');

  it('hero', () => {
    const img = page.querySelector('img[alt="Two silver rings, freshly made"]')!;
    expect(img.getAttribute('src')).toBe(`${BASE}/images/hero.jpg`);
    expect(page.querySelector('h1')!.text).toBe(
      'Every piece has a story. Here are a few of them.',
    );
    expect(page.text).toContain('a little shop, a lot of heart');
  });

  it('teases landing.yaml pieces in order without effects', () => {
    const rows = page.querySelectorAll('#gallery [data-piece-row]');
    expect(rows.map((r) => r.getAttribute('data-piece-row'))).toEqual([
      'hollow-band',
      'drift-pendant',
      'arc-hoops',
    ]);
    expect(rows[0].getAttribute('href')).toBe(`${BASE}/pieces/hollow-band/`);
    expect(page.querySelectorAll('.reveal, .tilt-image')).toHaveLength(0);
  });

  it('say-hello form is inert', () => {
    const form = page.querySelector('form')!;
    expect(form.hasAttribute('action')).toBe(false);
    expect(form.querySelectorAll('input, textarea').map((f) => f.getAttribute('name'))).toEqual([
      'name',
      'email',
      'message',
    ]);
    const btn = form.querySelector('button')!;
    expect(btn.getAttribute('type')).toBe('button');
    expect(btn.text.trim()).toBe('Send a note');
    expect(page.text).toContain(
      'Custom orders, questions about a piece you saw, or just to talk metal. Send a note below.',
    );
  });
});
