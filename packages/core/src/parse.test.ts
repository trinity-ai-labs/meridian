import { describe, expect, it } from 'vitest';
import { ConversionError } from './convert';
import { parseValue } from './parse';

const fail = (input: string): ConversionError => {
  try {
    parseValue(input);
  } catch (e) {
    expect(e).toBeInstanceOf(ConversionError);
    return e as ConversionError;
  }
  throw new Error(`expected "${input}" to be refused`);
};

describe('parseValue', () => {
  it.each([
    ['5', 5],
    [' -40 ', -40],
    ['+1.5', 1.5],
    ['.5', 0.5],
    ['5.', 5],
    ['1e3', 1000],
    ['1.5E-7', 1.5e-7],
  ])('accepts %j', (input, expected) => {
    expect(parseValue(input)).toBe(expected);
  });

  it.each(['', '   ', 'Infinity', '-Infinity', 'NaN', '0x10', '0b1', '1_000', 'abc', '1e', '--1'])(
    'refuses %j',
    (input) => {
      const e = fail(input);
      expect(e.code).toBe('NOT_A_NUMBER');
      expect(e.message).toBe(`Not a number: "${input}"`);
    },
  );

  it.each(['1,5', '1,000'])('refuses comma input %j', (input) => {
    const e = fail(input);
    expect(e.code).toBe('NOT_A_NUMBER');
    expect(e.message).toBe(`Not a number: "${input}" (use a dot as the decimal separator)`);
  });

  it('refuses overflow', () => {
    const e = fail('1e400');
    expect(e.code).toBe('OUT_OF_RANGE');
    expect(e.message).toBe('Value out of range');
  });
});
