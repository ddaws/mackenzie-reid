'use client';

import type { FormEvent, ReactNode } from 'react';

export default function InertForm({
  className = '',
  'aria-label': ariaLabel,
  children,
}: {
  className?: string;
  'aria-label'?: string;
  children: ReactNode;
}) {
  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
  }

  return (
    <form className={className} aria-label={ariaLabel} onSubmit={handleSubmit}>
      {children}
    </form>
  );
}
