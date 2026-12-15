import { ConversionError, UNITS, convert, format, parseValue, unitsFor } from '@meridian/core';
import type { Dimension } from '@meridian/core';
import pkg from '../package.json';

export interface Io {
  stdout: (text: string) => void;
  stderr: (text: string) => void;
  isTTY?: boolean;
}

const KINDS: Dimension[] = ['length', 'mass', 'temperature'];

function usage(): string {
  const lines = [
    'Usage: meridian <value> <from> <to>',
    '       meridian units <kind>',
    '',
    'Units:',
    ...KINDS.map(
      (dim) =>
        `  ${dim}: ${unitsFor(dim)
          .map((u) => u.symbol)
          .join(' ')}`,
    ),
    '',
    'Example: meridian 10 km mi',
  ];
  return lines.join('\n') + '\n';
}

function describe(e: ConversionError): string {
  return `meridian: ${e.message.charAt(0).toLowerCase()}${e.message.slice(1)}`;
}

export function run(argv: string[], io: Io): number {
  if (argv.includes('--help') || argv.includes('-h')) {
    io.stdout(usage());
    return 0;
  }
  if (argv.includes('--version') || argv.includes('-v')) {
    io.stdout(`${pkg.version}\n`);
    return 0;
  }
  const useColor = io.isTTY && !process.env.NO_COLOR;
  const fail = (msg: string): number => {
    io.stderr((useColor ? `\x1b[31m${msg}\x1b[0m` : msg) + '\n');
    return 2;
  };
  if (argv[0] === 'units') {
    if (argv.length !== 2 || argv[1].startsWith('-')) {
      io.stderr(usage());
      return 2;
    }
    const kind = KINDS.find((k) => k === argv[1]);
    if (!kind) {
      return fail(`meridian: unknown kind "${argv[1]}" (valid: ${KINDS.join(', ')})`);
    }
    const symbols = unitsFor(kind)
      .map((u) => u.symbol)
      .sort();
    io.stdout(symbols.join('\n') + '\n');
    return 0;
  }
  if (argv.some((a) => a.startsWith('-') && !/^-?\.?\d/.test(a)) || argv.length !== 3) {
    io.stderr(usage());
    return 2;
  }
  const [raw, fromSym, toSym] = argv;
  if (!Object.hasOwn(UNITS, fromSym)) return fail(`meridian: unknown unit "${fromSym}"`);
  if (!Object.hasOwn(UNITS, toSym)) return fail(`meridian: unknown unit "${toSym}"`);
  try {
    const value = parseValue(raw);
    const from = UNITS[fromSym];
    const to = UNITS[toSym];
    if (from.dimension !== to.dimension) {
      return fail(
        `meridian: cannot convert ${from.dimension} (${from.symbol}) to ${to.dimension} (${to.symbol})`,
      );
    }
    io.stdout(format(convert(value, fromSym, toSym)) + '\n');
    return 0;
  } catch (e) {
    if (e instanceof ConversionError) return fail(describe(e));
    throw e;
  }
}
