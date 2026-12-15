import { existsSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import manifest from './manifest.json';

describe('extension manifest', () => {
  it('is an MV3 popup extension with no permissions or scripts', () => {
    expect(manifest.manifest_version).toBe(3);
    expect(manifest.action.default_popup).toBe('popup.html');
    for (const key of ['permissions', 'host_permissions', 'background', 'content_scripts']) {
      expect(manifest).not.toHaveProperty(key);
    }
  });

  // A missing icon fails only in the browser or at store upload, so guard the files exist.
  it('declares icon sizes whose files exist in public/', () => {
    expect(Object.keys(manifest.icons).sort()).toEqual(['128', '16', '32', '48']);
    expect(Object.keys(manifest.action.default_icon).sort()).toEqual(['16', '32']);
    for (const p of [
      ...Object.values(manifest.icons),
      ...Object.values(manifest.action.default_icon),
    ]) {
      const file = resolve(dirname(fileURLToPath(import.meta.url)), '..', 'public', p);
      expect(existsSync(file), p).toBe(true);
    }
  });
});
