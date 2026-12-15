import { describe, expect, it } from 'vitest';
import raw from './golden-vectors.json';

type Vector = {
  from: string;
  to: string;
  value?: number;
  input?: string;
  expected?: string;
  error?: string;
};
const vectors = raw as Vector[];
const ERRORS = ['NOT_A_NUMBER', 'OUT_OF_RANGE', 'UNKNOWN_UNIT', 'DIMENSION_MISMATCH'];

const DIMENSIONS: Record<string, string[]> = {
  length: ['m', 'km', 'cm', 'mm', 'in', 'ft', 'yd', 'mi'],
  mass: ['kg', 'g', 'lb', 'oz'],
  temperature: ['C', 'F', 'K'],
};

const dimensionOf = (symbol: string): string | undefined =>
  Object.keys(DIMENSIONS).find((d) => DIMENSIONS[d].includes(symbol));

const has = (value: number, from: string, to: string, expected: string): boolean =>
  vectors.some(
    (v) => v.value === value && v.from === from && v.to === to && v.expected === expected,
  );

describe('golden vectors', () => {
  it('is an array of {from, to, value|input, expected|error} entries', () => {
    expect(Array.isArray(vectors)).toBe(true);
    const allowed = ['from', 'to', 'value', 'input', 'expected', 'error'];
    for (const [i, v] of vectors.entries()) {
      const at = `vector ${i}`;
      for (const k of Object.keys(v)) expect(allowed, `${at} key ${k}`).toContain(k);
      expect(typeof v.from, at).toBe('string');
      expect(typeof v.to, at).toBe('string');
      expect([v.value !== undefined, v.input !== undefined], `${at} value xor input`).toContain(
        true,
      );
      expect(v.value !== undefined && v.input !== undefined, `${at} value xor input`).toBe(false);
      if (v.value !== undefined) expect(typeof v.value, at).toBe('number');
      if (v.input !== undefined) expect(typeof v.input, at).toBe('string');
      expect(v.expected !== undefined && v.error !== undefined, `${at} expected xor error`).toBe(
        false,
      );
      expect(v.expected !== undefined || v.error !== undefined, `${at} expected xor error`).toBe(
        true,
      );
      if (v.expected !== undefined) {
        expect(typeof v.expected, at).toBe('string');
        expect(v.expected, at).toMatch(/^-?\d+(\.\d+)?(e[+-]\d+)?$/);
      }
      if (v.error !== undefined) expect(ERRORS, at).toContain(v.error);
    }
  });

  it('uses documented unit symbols within one dimension per entry', () => {
    for (const v of vectors.filter((x) => x.expected !== undefined)) {
      const dim = dimensionOf(v.from);
      expect(dim, `unknown unit ${v.from}`).toBeDefined();
      expect(dimensionOf(v.to), `${v.from}->${v.to} crosses dimensions`).toBe(dim);
    }
  });

  it('covers every dimension with at least 4 vectors, a reverse and an identity case', () => {
    for (const dim of Object.keys(DIMENSIONS)) {
      const own = vectors.filter((v) => v.expected !== undefined && dimensionOf(v.from) === dim);
      expect(own.length, dim).toBeGreaterThanOrEqual(4);
      expect(
        own.some((v) => v.from === v.to),
        `${dim} identity`,
      ).toBe(true);
      expect(
        own.some((v) => own.some((w) => w.from === v.to && w.to === v.from && v.from !== v.to)),
        `${dim} reverse`,
      ).toBe(true);
    }
  });

  it('covers small values and both refusal codes', () => {
    expect(vectors.some((v) => /e[+-]\d+/.test(v.expected ?? ''))).toBe(true);
    for (const code of ['NOT_A_NUMBER', 'OUT_OF_RANGE']) {
      expect(
        vectors.some((v) => v.error === code),
        code,
      ).toBe(true);
    }
  });

  it('includes the required vectors', () => {
    expect(has(1, 'in', 'm', '0.0254')).toBe(true);
    expect(has(1, 'mi', 'km', '1.60934')).toBe(true);
    expect(has(10, 'km', 'mi', '6.21371')).toBe(true);
    expect(has(1, 'lb', 'kg', '0.453592')).toBe(true);
    expect(has(16, 'oz', 'lb', '1')).toBe(true);
    expect(has(100, 'C', 'F', '212')).toBe(true);
    expect(has(-40, 'C', 'F', '-40')).toBe(true);
    expect(has(0, 'C', 'K', '273.15')).toBe(true);
    expect(has(32, 'F', 'C', '0')).toBe(true);
    expect(has(212, 'F', 'C', '100')).toBe(true);
  });
});
