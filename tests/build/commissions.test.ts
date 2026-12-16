import { parse } from 'node-html-parser';
import { describe, expect, it } from 'vitest';
import { loadPage } from './helpers';

describe('commissions page', () => {
  const page = loadPage('/commissions/');
  const form = page.querySelector('form')!;

  it('header copy', () => {
    expect(page.querySelector('h1')!.text).toBe('Have a piece in mind?');
    expect(page.text).toContain('I read every message myself.');
  });

  it('fields in order', () => {
    expect(form.querySelectorAll('input, textarea, select').map((f) => f.getAttribute('name'))).toEqual([
      'email',
      'description',
      'meaning',
      'budget',
      'photos',
    ]);
  });

  it('price options', () => {
    expect(form.querySelectorAll('select option').map((o) => o.text)).toEqual([
      'Under $500',
      '$500–1,000',
      '$1,000–2,000',
      '$2,000–5,000',
      '$5,000 and up',
      'Not sure yet',
    ]);
  });

  it('photo upload', () => {
    const f = form.querySelector('input[type="file"]')!;
    expect(f.getAttribute('accept')).toBe('image/*');
    expect(f.hasAttribute('multiple')).toBe(true);
    expect(page.text).toContain("Anything close to what you're picturing helps, even if it's not jewelry.");
  });

  it('no captcha', () => {
    expect(form.querySelector('input[type="checkbox"]')).toBeNull();
    // Exclude inline <script> payloads (Next's RSC flight data embeds the
    // default not-found boundary's font stack, which contains "Roboto" and
    // would otherwise produce a false positive here) and check only the
    // page's visible, rendered text.
    const visible = parse(page.toString());
    visible.querySelectorAll('script').forEach((el) => el.remove());
    expect(visible.text).not.toMatch(/robot/i);
  });

  it('inert submit', () => {
    expect(form.hasAttribute('action')).toBe(false);
    const btn = form.querySelector('button')!;
    expect(btn.getAttribute('type')).toBe('button');
    expect(btn.text.trim()).toBe('Send a note');
  });
});
