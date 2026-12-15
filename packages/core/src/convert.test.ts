import { describe, expect, it } from 'vitest';
import vectors from '../../../fixtures/golden-vectors.json';
import { ConversionError, convert } from './convert';
import { format } from './format';
import { UNITS, unitsFor } from './units';

const codeOf = (fn: () => unknown): unknown => {
  try {
    fn();
  } catch (e) {
    expect(e).toBeInstanceOf(ConversionError);
    return (e as ConversionError).code;
  }
  return undefined;
};

describe('convert', () => {
  // Only numeric-`value` vectors with an `expected`; `input` (string) and `error` vectors run in golden.test.ts.
  const numeric = vectors.filter(
    (v): v is typeof v & { value: number; expected: string } =>
      'value' in v && 'expected' in v && typeof v.value === 'number',
  );
  it.each(numeric)('$value $from -> $to = $expected', ({ value, from, to, expected }) => {
    expect(format(convert(value, from, to))).toBe(expected);
  });

  it('throws UNKNOWN_UNIT for a missing symbol on either side', () => {
    expect(codeOf(() => convert(1, 'm', 'parsec'))).toBe('UNKNOWN_UNIT');
    expect(codeOf(() => convert(1, 'x', 'm'))).toBe('UNKNOWN_UNIT');
    expect(codeOf(() => convert(1, 'toString', 'm'))).toBe('UNKNOWN_UNIT');
  });

  it('throws DIMENSION_MISMATCH across dimensions', () => {
    expect(codeOf(() => convert(1, 'm', 'kg'))).toBe('DIMENSION_MISMATCH');
    expect(codeOf(() => convert(1, 'C', 'm'))).toBe('DIMENSION_MISMATCH');
  });

  it('throws INVALID_VALUE for non-finite values', () => {
    expect(codeOf(() => convert(NaN, 'm', 'km'))).toBe('INVALID_VALUE');
    expect(codeOf(() => convert(Infinity, 'm', 'km'))).toBe('INVALID_VALUE');
  });

  it('round-trips temperature within float noise', () => {
    expect(convert(convert(37, 'C', 'F'), 'F', 'C')).toBeCloseTo(37, 9);
  });
});

describe('convert strictness', () => {
  const msgOf = (fn: () => unknown): string => {
    try {
      fn();
    } catch (e) {
      return (e as Error).message;
    }
    return '';
  };

  it('rejects non-number input and overflow', () => {
    expect(codeOf(() => convert('5', 'm', 'km'))).toBe('NOT_A_NUMBER');
    expect(codeOf(() => convert(Infinity, 'm', 'km'))).toBe('INVALID_VALUE');
    expect(codeOf(() => convert(1e308, 'km', 'mm'))).toBe('OUT_OF_RANGE');
    expect(msgOf(() => convert(1e308, 'km', 'mm'))).toBe('Result out of range');
  });

  it('rejects below absolute zero', () => {
    for (const [v, f, t] of [
      [-1, 'K', 'C'],
      [-300, 'C', 'K'],
      [-500, 'F', 'C'],
    ] as const) {
      expect(codeOf(() => convert(v, f, t))).toBe('OUT_OF_RANGE');
      expect(msgOf(() => convert(v, f, t))).toBe('Below absolute zero (0 K)');
    }
  });

  it('snaps absolute zero and noise exactly', () => {
    expect(convert(-459.67, 'F', 'K')).toBe(0);
    expect(convert(-273.15, 'C', 'K')).toBe(0);
    expect(format(convert(-459.67, 'F', 'C'))).toBe('-273.15');
    expect(format(convert(1e-11, 'm', 'm'))).toBe('1e-11');
  });

  it('clamps a hair below absolute zero but refuses beyond the tolerance', () => {
    expect(convert(-1e-10, 'K', 'C')).toBe(-273.15);
    expect(convert(-1e-10, 'K', 'K')).toBe(0);
    expect(() => convert(-1e-8, 'K', 'C')).toThrow('Below absolute zero (0 K)');
  });
});

describe('units', () => {
  it('is deeply frozen', () => {
    expect(Object.isFrozen(UNITS)).toBe(true);
    for (const u of Object.values(UNITS)) expect(Object.isFrozen(u)).toBe(true);
    expect(() => {
      (UNITS.m as { scale: number }).scale = 2;
    }).toThrow();
    expect(() => {
      (UNITS as Record<string, unknown>).x = 1;
    }).toThrow();
  });

  it('holds the fifteen symbols with exact factors', () => {
    expect(Object.keys(UNITS)).toEqual([
      'm',
      'km',
      'cm',
      'mm',
      'in',
      'ft',
      'yd',
      'mi',
      'kg',
      'g',
      'lb',
      'oz',
      'C',
      'F',
      'K',
    ]);
    expect(UNITS.in.scale).toBe(0.0254);
    expect(UNITS.lb.scale).toBe(0.45359237);
    expect(UNITS.oz.scale).toBe(0.028349523125);
  });

  it('lists units per dimension in table order', () => {
    expect(unitsFor('temperature').map((u) => u.symbol)).toEqual(['C', 'F', 'K']);
    expect(unitsFor('mass').map((u) => u.symbol)).toEqual(['kg', 'g', 'lb', 'oz']);
  });
});

describe('yard', () => {
  it('converts between yards and metric', () => {
    expect(convert(1, 'yd', 'm')).toBe(0.9144);
    expect(convert(0.9144, 'm', 'yd')).toBe(1);
    expect(convert(1, 'm', 'yd')).toBeCloseTo(1 / 0.9144, 10);
    expect(convert(1, 'yd', 'km')).toBe(0.0009144);
    expect(convert(1, 'km', 'yd')).toBeCloseTo(1000 / 0.9144, 8);
  });

  it('converts between yards and miles', () => {
    expect(convert(1, 'mi', 'yd')).toBe(1760);
    expect(convert(1760, 'yd', 'mi')).toBe(1);
    expect(convert(1, 'yd', 'mi')).toBeCloseTo(1 / 1760, 12);
  });

  it('converts between yards and feet', () => {
    expect(convert(1, 'yd', 'ft')).toBe(3);
    expect(convert(3, 'ft', 'yd')).toBeCloseTo(1, 12);
  });

  it('is listed in the catalogue', () => {
    expect(unitsFor('length').map((u) => u.symbol)).toContain('yd');
    expect(UNITS.yd).toMatchObject({ name: 'yard', dimension: 'length', scale: 0.9144, offset: 0 });
  });
});
