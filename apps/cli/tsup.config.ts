import { defineConfig } from 'tsup';

export default defineConfig({
  entry: { meridian: 'src/bin.ts' },
  format: ['esm'],
  platform: 'node',
  target: 'node18',
  banner: { js: '#!/usr/bin/env node' },
  noExternal: ['@meridian/core'],
  clean: true,
});
