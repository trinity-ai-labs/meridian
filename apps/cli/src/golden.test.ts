import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { run } from './run';

interface Vector {
  from: string;
  to: string;
  value?: number;
  input?: string;
  expected?: string;
  error?: string;
}

const vectors = JSON.parse(
  readFileSync(new URL('../../../fixtures/golden-vectors.json', import.meta.url), 'utf8'),
) as Vector[];

describe('golden vectors (cli)', () => {
  it.each(
    vectors.map((v) => [`${JSON.stringify(v.input ?? v.value)} ${v.from}->${v.to}`, v] as const),
  )('%s', (_name, v) => {
    const out: string[] = [];
    const err: string[] = [];
    const code = run([v.input ?? String(v.value), v.from, v.to], {
      stdout: (t) => out.push(t),
      stderr: (t) => err.push(t),
    });
    if (v.error !== undefined) {
      expect(code).toBe(2);
      expect(out.join('')).toBe('');
      expect(err.join('')).toMatch(/^meridian: [^\n]*\n$/);
    } else {
      expect(code).toBe(0);
      expect(out.join('')).toBe(`${v.expected}\n`);
      expect(err.join('')).toBe('');
    }
  });
});
