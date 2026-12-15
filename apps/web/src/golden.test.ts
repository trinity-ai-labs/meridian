import { beforeEach, describe, expect, it, vi } from 'vitest';
import raw from '../../../fixtures/golden-vectors.json';
import popupHtml from '../popup.html?raw';
import { mountConverter } from './converter-form';

interface Vector {
  from: string;
  to: string;
  value?: number;
  input?: string;
  expected?: string;
  error?: string;
}

const vectors = raw as Vector[];

const DIMENSION: Record<string, string> = {};
for (const s of ['m', 'km', 'cm', 'mm', 'in', 'ft', 'yd', 'mi']) DIMENSION[s] = 'length';
for (const s of ['kg', 'g', 'lb', 'oz']) DIMENSION[s] = 'mass';
for (const s of ['C', 'F', 'K']) DIMENSION[s] = 'temperature';

const cases = vectors.map(
  (v) => [`${JSON.stringify(v.input ?? v.value)} ${v.from}->${v.to}`, v] as const,
);

const byLabel = <T extends HTMLElement>(text: string) => {
  const label = Array.from(document.querySelectorAll('label')).find((l) => l.textContent === text);
  return document.getElementById(label?.htmlFor ?? '') as T;
};

const fire = (el: HTMLElement, type: string) =>
  el.dispatchEvent(new Event(type, { bubbles: true }));

/** Drives the mounted form for one vector and checks what the person sees. */
function check(v: Vector) {
  const dimension = byLabel<HTMLSelectElement>('Dimension');
  const from = byLabel<HTMLSelectElement>('From');
  const to = byLabel<HTMLSelectElement>('To');
  const input = byLabel<HTMLInputElement>('Value');
  const output = document.querySelector('output') as HTMLOutputElement;
  const alert = document.querySelector('[role="alert"]') as HTMLElement;
  dimension.value = DIMENSION[v.from];
  fire(dimension, 'change');
  from.value = v.from;
  fire(from, 'change');
  to.value = v.to;
  fire(to, 'change');
  input.value = v.input ?? String(v.value);
  fire(input, 'input');
  if (v.error !== undefined && (v.input ?? '').trim() === '') {
    // Exemption: an empty or whitespace-only value is the form's empty state, not an error.
    // Core, the SDK and the CLI still refuse it with NOT_A_NUMBER; the form shows nothing.
    expect(output.textContent).toBe('');
    expect(alert.hidden).toBe(true);
    expect(input.hasAttribute('aria-invalid')).toBe(false);
  } else if (v.error !== undefined) {
    expect(alert.hidden).toBe(false);
    expect(alert.textContent).not.toBe('');
    expect(input.getAttribute('aria-invalid')).toBe('true');
  } else {
    expect(output.textContent).toBe(v.expected);
    expect(alert.hidden).toBe(true);
    expect(alert.textContent).toBe('');
  }
}

describe('golden vectors (site form)', () => {
  beforeEach(() => {
    document.body.innerHTML = '<div id="root"></div>';
    mountConverter(document.getElementById('root') as HTMLElement);
  });
  it.each(cases)('%s', (_name, v) => check(v));
});

describe('golden vectors (popup)', () => {
  const body = (/<body[^>]*>([\s\S]*)<\/body>/.exec(popupHtml)?.[1] ?? '').replace(
    /<script[\s\S]*?<\/script>/g,
    '',
  );
  beforeEach(async () => {
    document.body.innerHTML = body;
    vi.resetModules();
    await import('./popup');
  });
  it.each(cases)('%s', (_name, v) => check(v));
});
