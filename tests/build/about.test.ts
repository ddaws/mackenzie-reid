import { describe, expect, it } from 'vitest';
import { BASE, loadPage } from './helpers';

describe('about page', () => {
  const page = loadPage('/about/');

  it('portrait and heading', () => {
    expect(page.querySelector('img[alt="Mackenzie, portrait"]')!.getAttribute('src')).toBe(
      `${BASE}/images/about-portrait.jpg`,
    );
    expect(page.querySelector('h1')!.text).toBe('About Mackenzie');
    expect(page.text).toContain('the person behind it');
  });

  it('story, quote, steps', () => {
    expect(page.text).toContain('I started making jewelry on the kitchen table');
    expect(page.text).toContain('I kept fussing with it until it felt right.');
    expect(page.text).toContain(
      "I make jewelry the way I'd want to receive it, with real care and someone specific in mind.",
    );
    expect(page.querySelectorAll('h3').map((h) => h.text)).toEqual(['Sketch', 'Shape', 'Finish']);
  });

  it('say hello links to commissions', () => {
    const a = page.querySelectorAll('main a').find((a) => a.text.trim() === 'Say hello')!;
    expect(a.getAttribute('href')).toBe(`${BASE}/commissions/`);
  });
});
