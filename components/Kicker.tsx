import type { ReactNode } from 'react';

export default function Kicker({
  children,
  className = '',
}: {
  children: ReactNode;
  className?: string;
}) {
  return <div className={`font-script text-accent ${className}`.trim()}>{children}</div>;
}
