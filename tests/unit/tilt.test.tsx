// @vitest-environment jsdom
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { forwardRef } from 'react';
import { fireEvent, render } from '@testing-library/react';
import TiltRow, { computeTilt } from '@/components/TiltRow';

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

describe('computeTilt', () => {
  it('at centre is flat', () => {
    expect(computeTilt({ left: 0, top: 0, width: 200, height: 100 }, 100, 50)).toEqual({
      x: '0deg',
      y: '0deg',
    });
  });

  it('at bottom-right corner', () => {
    expect(computeTilt({ left: 0, top: 0, width: 200, height: 100 }, 200, 100)).toEqual({
      x: '-2.5deg',
      y: '2.5deg',
    });
  });
});

describe('TiltRow', () => {
  it('writes CSS vars on move and resets on leave', () => {
    const { getByTestId } = render(
      <TiltRow href="/pieces/x/" data-piece-row="x">
        <span data-testid="child">child</span>
      </TiltRow>
    );
    const link = getByTestId('child').closest('a')!;
    link.getBoundingClientRect = () =>
      ({
        left: 0,
        top: 0,
        width: 200,
        height: 100,
        right: 200,
        bottom: 100,
        x: 0,
        y: 0,
        toJSON() {},
      }) as DOMRect;

    fireEvent.mouseMove(link, { clientX: 150, clientY: 25 });
    expect(link.style.getPropertyValue('--tilt-x')).toBe('1.25deg');
    expect(link.style.getPropertyValue('--tilt-y')).toBe('1.25deg');

    fireEvent.mouseLeave(link);
    expect(link.style.getPropertyValue('--tilt-x')).toBe('0deg');
    expect(link.style.getPropertyValue('--tilt-y')).toBe('0deg');
  });
});
