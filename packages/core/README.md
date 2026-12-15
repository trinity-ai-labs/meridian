# core

Conversion logic shared by the SDK, the web app and the CLI. It is embedded in them and never published.

## Exports

`parseValue`, `convert`, `format`, `UNITS`, `unitsFor`, `ConversionError`, and the types `Dimension`, `UnitDef`, `ConversionErrorCode`.

## Parsing

`parseValue(text)` trims the text, then accepts an optional sign, digits with an optional dot-decimal part, and an optional exponent. Anything else is refused.

## Error codes

- `UNKNOWN_UNIT`: a unit symbol is not in `UNITS`.
- `DIMENSION_MISMATCH`: the two units measure different dimensions.
- `NOT_A_NUMBER`: text that is not a number (a comma, empty input, `Infinity`, `NaN`, hex), or a non-number value.
- `INVALID_VALUE`: a number that is not finite.
- `OUT_OF_RANGE`: overflow, a non-finite parse such as `1e999`, or a temperature below 0 K.

Temperatures use a 1e-9 tolerance, and near-zero results snap to 0.

## Formatting

`format` gives 6 significant digits, trims trailing fractional zeros, keeps exponent form for small values and prints `-0` as `0`.

## Units

`UNITS` and every `UnitDef` are deep-frozen. `unitsFor(dimension)` returns units in table order.
