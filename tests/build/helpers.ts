import fs from 'node:fs';
import path from 'node:path';
import { parse, HTMLElement } from 'node-html-parser';

export const BASE = '/mackenzie-reid';

export const OUT_DIR = path.join(process.cwd(), 'out');

export function loadPage(route: string): HTMLElement {
  const filePath =
    route === '/'
      ? path.join(OUT_DIR, 'index.html')
      : path.join(OUT_DIR, route.replace(/^\/+/, '').replace(/\/+$/, ''), 'index.html');

  if (!fs.existsSync(filePath)) {
    throw new Error(`No exported page for ${route}`);
  }

  return parse(fs.readFileSync(filePath, 'utf8'));
}
