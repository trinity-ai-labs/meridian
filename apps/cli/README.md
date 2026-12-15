# @meridian/cli

The `meridian` command-line tool. It converts a value from one unit to another, using the conversion code of `@meridian/core`, which is bundled into the built bin.

## Usage

Build, then run the bin:

```sh
pnpm --filter @meridian/cli build
node apps/cli/dist/meridian.js 10 km mi
# 6.21371
node apps/cli/dist/meridian.js -40 C F
# -40
```

The command is `meridian <value> <from> <to>`. Numbers are decimal only (optional sign, fraction, exponent). A conversion error prints a `meridian: ` line on stderr and exits 2.

## Release check

`pnpm release:check`, run in this directory, builds the package, packs it, installs the tarball in a scratch project and verifies the installed bin and the packed manifest.
