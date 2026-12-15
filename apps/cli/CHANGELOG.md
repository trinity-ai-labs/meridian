# Changelog

Note: the `0.2.0-rc.1` tag message describes the SDK, and backticks were stripped from it. See [release history notes](../../README.md#release-history-notes).

## [Unreleased]

### 0.2.0-rc.1

#### Highlights

##### `meridian units <kind>`

`meridian units length` (or `mass`, `temperature`) lists the unit symbols of that kind, one per line, sorted. An unknown kind prints `meridian: unknown kind "<kind>" (valid: length, mass, temperature)` to stderr and exits 2.

The `@meridian/cli@0.2.0-rc.1` tag message describes the SDK's `unitCount` instead; the tag is left as it is.

## 0.1.0 - 2026-11-13

### Highlights

`meridian <value> <from> <to>` converts a value between units from the terminal, for length, mass and temperature, for example `meridian 10 km mi`. Results are formatted to 6 significant digits.

Results go only to stdout and errors go to stderr as a single `meridian: ` line. Exit codes are `0` for success, help and version, and `2` for any usage error, including unknown units, mismatched dimensions and values that are not finite numbers.
