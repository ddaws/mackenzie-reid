// @vitest-environment jsdom
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { forwardRef } from 'react';
import { render } from '@testing-library/react';
import PieceRow from '@/components/PieceRow';
import type { Piece } from '@/lib/types';

vi.mock('next/link', () => ({
  __esModule: true,
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  default: forwardRef<HTMLAnchorElement, any>(function Link(
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    { href, children, ...rest }: any,
    ref
  ) {
    return (
      <a href={href} ref={ref} {...rest}>
        {children}
      </a>
    );
  }),
}));

beforeEach(() => {
  process.env.NEXT_PUBLIC_BASE_PATH = '/mackenzie-reid';
});

// Fixture Piece = hollow-band from spec §9.
const hollowBand: Piece = {
  slug: 'hollow-band',
  name: 'The Hollow Band',
  number: 1,
  material: 'Recycled sterling silver',
  made: 'Hand-formed, one at a time',
  image: '/images/pieces/hollow-band.jpg',
  imageAlt: 'The Hollow Band ring',
  summary:
    "Started as a scrap of silver that wouldn't lie flat, so I let it curve instead. Now it's the ring people ask about most.",
  ctaHeading: 'Want one like this?',
  bodyHtml: '<p>This one came out of a mistake.</p>',
};

describe('PieceRow', () => {
  it('renders link, number, name, summary, CTA', () => {
    const { container } = render(<PieceRow piece={hollowBand} index={0} />);
    const link = container.querySelector('a[data-piece-row="hollow-band"]')!;
    expect(link.getAttribute('href')).toBe('/pieces/hollow-band/');
    expect(container.textContent).toContain('piece no. 01');
    expect(container.querySelector('h3')!.textContent).toBe('The Hollow Band');
    expect(container.textContent).toContain('Read the story →');
  });

  it('image uses base path and alt', () => {
    const { container } = render(<PieceRow piece={hollowBand} index={0} />);
    const img = container.querySelector('img')!;
    expect(img.getAttribute('src')).toBe('/mackenzie-reid/images/pieces/hollow-band.jpg');
    expect(img.getAttribute('alt')).toBe('The Hollow Band ring');
  });

  it('odd index reverses at md', () => {
    const { container: even } = render(<PieceRow piece={hollowBand} index={0} />);
    const { container: odd } = render(<PieceRow piece={hollowBand} index={1} />);
    expect(even.querySelector('a')!.className).not.toContain('md:flex-row-reverse');
    expect(odd.querySelector('a')!.className).toContain('md:flex-row-reverse');
  });

  it('no effect classes by default', () => {
    const { container } = render(<PieceRow piece={hollowBand} index={0} />);
    expect(container.querySelectorAll('.reveal')).toHaveLength(0);
    expect(container.querySelectorAll('.tilt-image')).toHaveLength(0);
  });

  it('effects adds tilt-image and reveal', () => {
    const { container } = render(<PieceRow piece={hollowBand} index={0} effects />);
    expect(container.querySelectorAll('img.tilt-image')).toHaveLength(1);
    expect(container.querySelectorAll('.reveal')).toHaveLength(1);
  });
});
