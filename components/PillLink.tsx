import Link from 'next/link';
import type { ReactNode } from 'react';

export default function PillLink({
  href,
  children,
  className = '',
}: {
  href: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <Link
      href={href}
      className={`inline-flex items-center justify-center rounded-full bg-accent px-9 py-3.5 text-sm text-cream ${className}`.trim()}
    >
      {children}
    </Link>
  );
}
