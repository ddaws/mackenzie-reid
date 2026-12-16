import { describe, it, expect } from 'vitest';
import fs from 'node:fs';

describe('effects CSS', () => {
  it('reveal animation is gated by @supports and reduced-motion', () => {
    const css = fs.readFileSync('app/globals.css', 'utf8');
    const sup = css.indexOf('@supports (animation-timeline: view())');
    expect(sup).toBeGreaterThan(-1);
    expect(css.indexOf('animation-timeline: view()', sup + 40)).toBeGreaterThan(sup);
    expect(css).toMatch(/prefers-reduced-motion/);
    expect(css).toMatch(/\.tilt-image[^}]*perspective\(800px\)/);
  });
});
