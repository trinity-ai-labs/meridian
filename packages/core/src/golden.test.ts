import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { ConversionError, convert, format, parseValue } from './index';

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

const label = (v: Vector) => `${JSON.stringify(v.input ?? v.value)} ${v.from}->${v.to}`;

describe('golden vectors (core)', () => {
  it.each(vectors.map((v) => [label(v), v] as const))('%s', (_name, v) => {
    const go = () => {
      const n = v.input !== undefined ? parseValue(v.input) : (v.value as number);
      return format(convert(n, v.from, v.to));
    };
    if (v.error !== undefined) {
      let caught: unknown;
      try {
        go();
      } catch (e) {
        caught = e;
      }
      expect(caught).toBeInstanceOf(ConversionError);
      expect((caught as ConversionError).code).toBe(v.error);
    } else {
      expect(go()).toBe(v.expected);
    }
  });
});
