# @meridian/sdk

A tiny unit converter for length, mass and temperature.

## Not on npm yet

Use it from source: run `pnpm --filter @meridian/sdk build`. Or run `pnpm pack` in `packages/sdk` and install the tarball by path.

## Usage

ESM:

```js
import { convert, format } from '@meridian/sdk';

console.log(format(convert(10, 'km', 'mi'))); // 6.21371
```

CommonJS:

```js
const { convert, format } = require('@meridian/sdk');

console.log(format(convert(10, 'km', 'mi'))); // 6.21371
```

## API

- `convert(value, from, to)`: convert a number between two units of the same dimension. Throws a `ConversionError` otherwise.
- `format(value)`: format a converted number for display.
- `parseValue(text)`: parse a string into a number, or throw a `ConversionError`.
- `listUnits(kind)`: the unit symbols of one kind, sorted. Throws `RangeError` on an unknown kind.
- `hasUnit(kind, symbol)`: whether a symbol exists for a kind (case-sensitive).
- `unitCount(kind)`: how many units a kind has.
- `UNITS`: the table of supported units.
- `unitsFor(dimension)`: the units of one dimension.
- `ConversionError`: the error `convert` throws.
- Error codes: `UNKNOWN_UNIT`, `DIMENSION_MISMATCH`, `NOT_A_NUMBER`, `INVALID_VALUE`, `OUT_OF_RANGE`.
- Types: `Dimension`, `UnitDef`, `ConversionErrorCode`.

## License

MIT
