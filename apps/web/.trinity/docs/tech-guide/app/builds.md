# Builds and the converter form

`pnpm build` in this package runs two Vite builds: the site, then the extension popup.

```mermaid
flowchart LR
  F[src/converter-form.ts] --> M[main.ts, index.html]
  F --> P[popup.ts, popup.html]
  M --> S[dist/site, base /meridian/]
  P --> E[dist/extension, base ./]
```

## Site

[vite.config.ts](../../../../vite.config.ts) builds `index.html` into `dist/site` with base `/meridian/` for GitHub Pages.

## Extension popup

[vite.config.extension.ts](../../../../vite.config.extension.ts) builds `popup.html` into `dist/extension` with relative asset paths, no module preload and no inlined assets, so the popup has no inline script. A plugin emits `manifest.json` from `extension/manifest.json`, setting `version` from `package.json` through `writeManifestVersion` in `src/manifest-version.ts`. That function throws unless the version is 1 to 4 dot-separated integers.

## Icons

Static icons live in `public/`. The site's `index.html` links `favicon.svg`, `favicon-32.png` and `apple-touch-icon.png`. The extension manifest declares `icons` at 16, 32, 48 and 128 and the action's `default_icon` at 16 and 32, all from `public/icons/icon-<size>.png`; `extension/manifest.test.ts` pins those sizes.

## Link preview metadata

`index.html` carries one `meta name="description"`, Open Graph tags (`title`, `description`, `type`, `url`, `image`) and Twitter tags (`card` set to `summary_large_image`, `title`, `description`, `image`). `og:description` and `twitter:description` equal the page description. `og:url` and the two image tags sit under the `homepage` in `package.json`, and `public/og-image.png` is a 1200x630 PNG. `src/metadata.test.ts` asserts all of this.

## Converter form

`mountConverter(root)` in `src/converter-form.ts` renders the form shared by the site (`main.ts`) and the popup (`popup.ts`), styled by `src/styles.css` (the Calm Teal theme, defined as role tokens with light and dark palettes). It labels every control, shows the result in a polite live region and reports bad input through an alert tied to the input with `aria-invalid` and `aria-describedby`.

Input is parsed by core's `parseValue`, exactly as in the CLI and SDK: an optional sign, digits, a `.` decimal separator and an optional exponent (`1e3` is accepted). `1,5` is refused with a hint to use a dot, and `0x10` and `Infinity` are refused as `Not a number`.
