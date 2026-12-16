'use client';

import Link from 'next/link';
import { useCallback, useRef, type MouseEvent, type ReactNode } from 'react';

export interface TiltRect {
  left: number;
  top: number;
  width: number;
  height: number;
}

/**
 * Pure cursor-tilt formula (spec §6.1). `rect` is the row's bounding box;
 * `clientX`/`clientY` is the pointer position. Returns the CSS `rotateX`/
 * `rotateY` values to write onto `--tilt-x`/`--tilt-y`.
 */
export function computeTilt(
  rect: TiltRect,
  clientX: number,
  clientY: number
): { x: string; y: string } {
  const relX = (clientX - rect.left) / rect.width - 0.5;
  const relY = (clientY - rect.top) / rect.height - 0.5;
  const rotateX = relY * -5;
  const rotateY = relX * 14;
  return { x: formatDeg(rotateX), y: formatDeg(rotateY) };
}

function formatDeg(deg: number): string {
  const rounded = Math.round(deg * 100) / 100;
  return `${rounded}deg`;
}

export default function TiltRow({
  href,
  className = '',
  children,
  'data-piece-row': dataPieceRow,
}: {
  href: string;
  className?: string;
  children: ReactNode;
  'data-piece-row'?: string;
}) {
  const linkRef = useRef<HTMLAnchorElement>(null);

  const handleMouseMove = useCallback((event: MouseEvent<HTMLAnchorElement>) => {
    const el = linkRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const { x, y } = computeTilt(rect, event.clientX, event.clientY);
    el.style.setProperty('--tilt-x', x);
    el.style.setProperty('--tilt-y', y);
  }, []);

  const handleMouseLeave = useCallback(() => {
    const el = linkRef.current;
    if (!el) return;
    el.style.setProperty('--tilt-x', '0deg');
    el.style.setProperty('--tilt-y', '0deg');
  }, []);

  return (
    <Link
      href={href}
      ref={linkRef}
      className={className}
      data-piece-row={dataPieceRow}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
    >
      {children}
    </Link>
  );
}
