# meridian

Meridian converts length, mass and temperature values. It ships as a CLI, a web converter with a browser extension popup, and an SDK. All of them use `packages/core`.

## Surfaces

- CLI: `apps/cli`
- Web converter (GitHub Pages) and MV3 extension popup: `apps/web`
- `@meridian/sdk`: `packages/sdk`
- Shared logic: `packages/core`

## The promise

The same input gives the same answer, or the same refusal, on every surface. `fixtures/golden-vectors.json` runs against core, the built SDK (ESM and CJS), the CLI, the web form and the popup. One exemption: an empty web-form field shows nothing, not an error.

## Input and output rules

- Input is trimmed. A value is an optional sign, digits with an optional dot-decimal part, and an optional exponent (`1e3`, `.5`, `-2.`).
- A comma anywhere is refused with `NOT_A_NUMBER` and a hint to use a dot as the decimal mark.
- Empty input, `Infinity`, `NaN` and hex are refused with `NOT_A_NUMBER`.
- A value that overflows (for example `1e999`) or a temperature below 0 K gives `OUT_OF_RANGE`.
- Output has 6 significant digits, trailing fractional zeros trimmed. Very small values keep exponent form (`1e-11`). `-0` prints as `0`.

| Dimension   | Units                    |
| ----------- | ------------------------ |
| length      | `m km cm mm in ft yd mi` |
| mass        | `kg g lb oz`             |
| temperature | `C F K`                  |

## Using it from source

```sh
pnpm install
pnpm build
node apps/cli/dist/meridian.js 10 km mi
node apps/cli/dist/meridian.js units length
```

The CLI exits 0 on success and 2 on a usage or conversion error.

- Web: https://trinity-ai-labs.github.io/meridian/
- Extension: load `apps/web/dist/extension` unpacked in your browser.
- SDK: not on npm yet. See [packages/sdk/README.md](packages/sdk/README.md).

## Development

`pnpm test`, `pnpm lint`, `pnpm typecheck`, `pnpm format:check`, `pnpm build`.

## Release history notes

Existing tags are left as they are.

- The `@meridian/cli@0.2.0-rc.1` tag message describes the SDK's `unitCount`, not the CLI's `meridian units <kind>`.
- `@meridian/cli@0.2.0-rc.1`, `@meridian/sdk@0.3.0-rc.1` and `@meridian/sdk@0.3.0-rc.2` are on `dev` and not on `main`. `git merge-base --is-ancestor <tag> origin/main` exits 1 for them and 0 for `@meridian/sdk@0.2.0`.
- Backticks were stripped from every tag message, so annotations read with gaps.

Each CHANGELOG is the corrected record: [CLI](apps/cli/CHANGELOG.md), [web](apps/web/CHANGELOG.md), [SDK](packages/sdk/CHANGELOG.md).
