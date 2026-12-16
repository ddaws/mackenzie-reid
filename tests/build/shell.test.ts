import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { BASE, loadPage, OUT_DIR } from './helpers';

describe('build shell', () => {
  it('writes .nojekyll', () => expect(fs.existsSync(path.join(OUT_DIR, '.nojekyll'))).toBe(true));

  it('nav links carry the base path and trailing slash', () => {
    const hrefs = loadPage('/')
      .querySelectorAll('nav a')
      .map((a) => a.getAttribute('href'));
    expect(hrefs).toEqual([`${BASE}/`, `${BASE}/gallery/`, `${BASE}/about/`, `${BASE}/commissions/`]);
  });

  it('nav labels', () =>
    expect(
      loadPage('/')
        .querySelectorAll('nav a')
        .map((a) => a.text.trim()),
    ).toEqual(['Mackenzie Reid', 'Gallery', 'About', 'Commissions']));

  it('footer', () => expect(loadPage('/').querySelector('footer')!.text).toContain('© Mackenzie Reid'));

  it('Next assets are served under the base path', () => {
    const srcs = loadPage('/')
      .querySelectorAll('script[src]')
      .map((s) => s.getAttribute('src')!);
    expect(srcs.length).toBeGreaterThan(0);
    srcs.forEach((s) => expect(s.startsWith(`${BASE}/_next/`)).toBe(true));
  });
});
