# CLI structure

- [src/bin.ts](../../../../src/bin.ts): entry point; wires `process.stdout`/`stderr` and the stderr TTY flag into `run` and sets `process.exitCode`.
- [src/run.ts](../../../../src/run.ts): `run(argv, io): number` parses arguments, parses the value with `parseValue`, converts with `convert`/`format` from `@meridian/core`, maps `ConversionError` to a `meridian: ` stderr line and exit 2, writes through the injected `Io` (`stdout`, `stderr`, optional `isTTY`) and returns the exit code. Tests call it directly.
- [tsup.config.ts](../../../../tsup.config.ts): builds the bin and bundles `@meridian/core` (`noExternal`).
- [scripts/release-check.mjs](../../../../scripts/release-check.mjs): `release:check` builds, packs, installs the tarball in a scratch project and verifies the installed bin and the packed manifest.

Numbers are accepted only in decimal form (optional sign, fraction, exponent).
