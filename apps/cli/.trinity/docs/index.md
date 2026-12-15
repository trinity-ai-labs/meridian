# @meridian/cli

The `@meridian/cli` package, the `meridian` command-line tool. It converts a value between units: `meridian <value> <from> <to>`. Its entry is [src/bin.ts](../../src/bin.ts). It builds on `@meridian/core`, which tsup bundles into `dist/meridian.js`.

## Commands

Run from the repo root: `pnpm build`, `pnpm test`, `pnpm lint`, `pnpm typecheck`, `pnpm format:check`.

Tests run as the `cli` Vitest project (node environment), declared in the root `vitest.config.ts`.

## Guides

- [Converting a value](user-guide/usage/convert.md)
- [Listing units](user-guide/usage/units.md)
- [CLI structure](tech-guide/cli/structure.md)
- [Tests](rules/tests.md)
