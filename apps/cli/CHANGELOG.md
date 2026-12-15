# Changelog

Note: the `0.2.0-rc.1` tag message describes the SDK, and backticks were stripped from it. See [release history notes](../../README.md#release-history-notes).

## 0.2.0 - 2026-12-15

### Highlights

**One answer everywhere.** The CLI, the web converter, the browser extension popup and the SDK now share one number parser, one conversion engine and one formatter. The same input gives the same answer, or the same refusal, on every surface. A shared set of reference conversions now runs against every surface. It covers small values, refusals and edge cases in number input.

### Changed

**Stricter number input.** Every surface now uses the same input rules:

- A value is an optional sign, decimal digits with a dot, and an optional exponent, such as `1e3`, `.5` or `-2.`.
- A comma is refused, with a hint to use a dot as the decimal separator.
- `Infinity`, `NaN` and hex are refused.
- A value that overflows, or a temperature below 0 K, is refused as out of range. The message for the second case is "Below absolute zero (0 K)".

The web form used to accept `1,5` and refuse `1e3`, which is the opposite of the CLI. It now matches the CLI.

**Small values are kept.** Very small results now print in exponent form, such as `1e-11`, instead of being rounded to `0`.

### New

- **Icons:** the website has a Meridian favicon and an Apple touch icon. The extension has icons at 16, 32, 48 and 128 px.
- **Link previews:** the website has a description and Open Graph and Twitter card metadata, so shared links show a preview card with an image.

### Docs and housekeeping

The root, core and CLI READMEs now describe the surfaces, the identical-answers promise and the input rules. The SDK README now states that the SDK is not yet on npm. The CHANGELOGs correct the existing tag messages, and the tags themselves are left as they are. Every package's repository, issues and homepage links now point to `trinity-ai-labs/meridian`.

Two changes affect only people who build Meridian from source. The CLI now builds itself when it is packed. A new `release:check` step installs the packed CLI and verifies it.

### 0.2.0-rc.1

#### Highlights

##### `meridian units <kind>`

`meridian units length` (or `mass`, `temperature`) lists the unit symbols of that kind, one per line, sorted. An unknown kind prints `meridian: unknown kind "<kind>" (valid: length, mass, temperature)` to stderr and exits 2.

The `@meridian/cli@0.2.0-rc.1` tag message describes the SDK's `unitCount` instead; the tag is left as it is.

## 0.1.0 - 2026-11-13

### Highlights

`meridian <value> <from> <to>` converts a value between units from the terminal, for length, mass and temperature, for example `meridian 10 km mi`. Results are formatted to 6 significant digits.

Results go only to stdout and errors go to stderr as a single `meridian: ` line. Exit codes are `0` for success, help and version, and `2` for any usage error, including unknown units, mismatched dimensions and values that are not finite numbers.
