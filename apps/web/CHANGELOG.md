# Changelog

Note: backticks were stripped from the tag messages. See [release history notes](../../README.md#release-history-notes).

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

## 0.1.1 - 2026-11-13

### Highlights

**Yard conversions are now fully covered by tests.** The yard (`yd`) unit was already available in `@meridian/sdk`, the web converter on GitHub Pages and the browser extension. Before this release, only one test checked it. New tests now check yard conversions to and from metres, kilometres, miles and feet. They pin the exact international yard (1 yd = 0.9144 m), so if the shared conversion table is changed later and a yard result drifts, the build fails before anything ships.

### Changed

Nothing. Conversion results, unit names and the SDK API stay the same. The `meridian` CLI keeps its own conversion table and is not affected by this release.

## 0.1.0 - 2026-11-13

### Highlights

This is Meridian's first release. One small unit converter for length, mass and temperature now ships in four forms: an npm library, a website, a browser extension and a command-line tool. All four give identical answers.

### One conversion engine, one set of answers

Meridian converts length (`m km cm mm in ft yd mi`), mass (`kg g lb oz`) and temperature (`C F K`) using exact factors. Every result is formatted to 6 significant digits. Every surface is checked against one shared set of reference conversions, so a value gives the same result whichever tool you use.

### `@meridian/sdk` on npm

The library ships as `@meridian/sdk` 0.1.0. The conversion engine is built in, so it installs and runs on its own. Before release, the packed tarball was installed and tested by itself.

### Web converter on GitHub Pages

The converter is live as a static page on GitHub Pages. It is styled with Meridian's Calm Teal design, which meets WCAG AA contrast. The site redeploys automatically when a release reaches `main`, so it always shows the latest shipped version.

### Browser extension

The same form and stylesheet are packaged as a Manifest V3 extension popup. This release produces a loadable unpacked build. The store listing is subject to review. The extension's version follows the web app's version.

### `meridian` CLI

`meridian 10 km mi` converts from the terminal. Results go only to stdout and errors go to stderr as a single line. Exit codes are `0` for success, help and version, and `2` for any usage error. That includes unknown units, mismatched dimensions and values that aren't finite numbers. The CLI has its own conversion table and is checked against the same reference conversions as everything else.
