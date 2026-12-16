// @vitest-environment jsdom
import { describe, it, expect } from 'vitest';
import { createEvent, fireEvent, render } from '@testing-library/react';
import InertForm from '@/components/InertForm';

describe('InertForm', () => {
  it('prevents default submit', () => {
    const { container } = render(
      <InertForm>
        <input name="email" type="email" />
      </InertForm>
    );
    const form = container.querySelector('form')!;
    const ev = createEvent.submit(form);
    fireEvent(form, ev);
    expect(ev.defaultPrevented).toBe(true);
    expect(form.hasAttribute('action')).toBe(false);
  });
});
