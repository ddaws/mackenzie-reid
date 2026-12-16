import fs from 'node:fs';
import path from 'node:path';
import { parse } from 'node-html-parser';
import { describe, expect, it } from 'vitest';
import { BASE, OUT_DIR } from './helpers';

function walkHtmlFiles(dir: string): string[] {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) return walkHtmlFiles(full);
    return entry.isFile() && entry.name.endsWith('.html') ? [full] : [];
  });
}

describe('exported links and assets', () => {
  const htmlFiles = walkHtmlFiles(OUT_DIR);

  it('found html files to check', () => expect(htmlFiles.length).toBeGreaterThan(0));

  it('every internal href/src resolves inside out/', () => {
    const problems: string[] = [];

    for (const file of htmlFiles) {
      const page = parse(fs.readFileSync(file, 'utf8'));
      const urls = [
        ...page.querySelectorAll('a[href]').map((el) => el.getAttribute('href')!),
        ...page.querySelectorAll('img[src]').map((el) => el.getAttribute('src')!),
        ...page.querySelectorAll('link[href]').map((el) => el.getAttribute('href')!),
        ...page.querySelectorAll('script[src]').map((el) => el.getAttribute('src')!),
      ];

      for (const url of urls) {
        if (!url.startsWith('/')) continue; // external, mailto:, relative, etc.

        if (!url.startsWith(`${BASE}/`)) {
          problems.push(`${file}: ${url} (missing base path)`);
          continue;
        }

        const withoutBase = url.slice(BASE.length);
        const withoutHash = withoutBase.split('#')[0];
        const withoutQuery = withoutHash.split('?')[0];

        const targetPath = withoutQuery.endsWith('/')
          ? path.join(OUT_DIR, withoutQuery, 'index.html')
          : path.join(OUT_DIR, withoutQuery);

        if (!fs.existsSync(targetPath)) {
          problems.push(`${file}: ${url} -> ${path.relative(OUT_DIR, targetPath)} (missing)`);
        }
      }
    }

    expect(problems).toEqual([]);
  });

  it('exports exactly the expected routes', () => {
    const expected = [
      'index.html',
      'gallery/index.html',
      'about/index.html',
      'commissions/index.html',
      '404.html',
      'pieces/hollow-band/index.html',
      'pieces/drift-pendant/index.html',
      'pieces/arc-hoops/index.html',
      'pieces/raw-edge-cuff/index.html',
      'pieces/scatter-chain/index.html',
      'pieces/knot-pin/index.html',
    ];

    for (const route of expected) {
      expect(fs.existsSync(path.join(OUT_DIR, route)), `${route} should exist`).toBe(true);
    }
  });
});
