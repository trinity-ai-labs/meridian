import { ConversionError } from './convert';

const NUMBER = /^[+-]?(\d+(\.\d*)?|\.\d+)([eE][+-]?\d+)?$/;

/** Parse user text into a finite number, or throw a ConversionError. Dot decimals only. */
export function parseValue(input: string): number {
  const s = input.trim();
  if (s.includes(',')) {
    throw new ConversionError(
      'NOT_A_NUMBER',
      `Not a number: "${input}" (use a dot as the decimal separator)`,
    );
  }
  if (!NUMBER.test(s)) throw new ConversionError('NOT_A_NUMBER', `Not a number: "${input}"`);
  const n = Number(s);
  if (!Number.isFinite(n)) throw new ConversionError('OUT_OF_RANGE', 'Value out of range');
  return n;
}
