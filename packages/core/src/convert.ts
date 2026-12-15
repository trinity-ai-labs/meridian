import { UNITS } from './units';

export type ConversionErrorCode =
  'UNKNOWN_UNIT' | 'DIMENSION_MISMATCH' | 'INVALID_VALUE' | 'NOT_A_NUMBER' | 'OUT_OF_RANGE';

export class ConversionError extends Error {
  code: ConversionErrorCode;

  constructor(code: ConversionErrorCode, message: string) {
    super(message);
    this.name = 'ConversionError';
    this.code = code;
  }
}

const lookup = (symbol: string) => (Object.hasOwn(UNITS, symbol) ? UNITS[symbol] : undefined);

/** Convert `value` between two unit symbols of the same dimension. */
export function convert(value: unknown, from: string, to: string): number {
  const a = lookup(from);
  const b = lookup(to);
  if (!a) throw new ConversionError('UNKNOWN_UNIT', `Unknown unit: ${from}`);
  if (!b) throw new ConversionError('UNKNOWN_UNIT', `Unknown unit: ${to}`);
  if (a.dimension !== b.dimension) {
    throw new ConversionError(
      'DIMENSION_MISMATCH',
      `Cannot convert ${a.dimension} (${from}) to ${b.dimension} (${to})`,
    );
  }
  if (typeof value !== 'number') {
    throw new ConversionError('NOT_A_NUMBER', `Not a number: ${String(value)}`);
  }
  if (!Number.isFinite(value)) {
    throw new ConversionError('INVALID_VALUE', `Value is not finite: ${value}`);
  }
  const isTemp = a.dimension === 'temperature';
  let si = value * a.scale + a.offset;
  if (!Number.isFinite(si)) throw new ConversionError('OUT_OF_RANGE', 'Result out of range');
  if (isTemp) {
    if (si < -1e-9) throw new ConversionError('OUT_OF_RANGE', 'Below absolute zero (0 K)');
    if (si < 0) si = 0;
  }
  const r = (si - b.offset) / b.scale;
  if (!Number.isFinite(r)) throw new ConversionError('OUT_OF_RANGE', 'Result out of range');
  // Snap float noise around zero for temperatures (e.g. 32 F -> C).
  if (isTemp && Math.abs(r) < 1e-9) return 0;
  return r;
}
