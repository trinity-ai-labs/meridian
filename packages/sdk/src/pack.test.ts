// @vitest-environment node
import { execFileSync } from 'node:child_process';
import {
  copyFileSync,
  existsSync,
  mkdirSync,
  readFileSync,
  mkdtempSync,
  readdirSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

const pkgDir = join(dirname(fileURLToPath(import.meta.url)), '..');
const tmp = mkdtempSync(join(tmpdir(), 'meridian-sdk-'));
const scratch = join(tmp, 'scratch');
let tgz = '';
let entries: string[] = [];

const run = (cmd: string, args: string[], cwd: string): string =>
  execFileSync(cmd, args, { cwd, env: process.env, encoding: 'utf8' });

describe('packed @meridian/sdk', () => {
  beforeAll(() => {
    // A fresh checkout has no dist/: only the package's prepack hook may create it.
    rmSync(join(pkgDir, 'dist'), { recursive: true, force: true });
    run('pnpm', ['pack', '--pack-destination', tmp], pkgDir);
    tgz = join(tmp, readdirSync(tmp).find((f) => f.endsWith('.tgz')) ?? 'missing.tgz');
    entries = run('tar', ['-tzf', tgz], tmp)
      .split('\n')
      .filter(Boolean)
      .map((e) => e.replace(/^package\//, ''));
    mkdirSync(scratch);
    writeFileSync(
      join(scratch, 'package.json'),
      JSON.stringify({ name: 'scratch', private: true, type: 'module' }),
    );
    writeFileSync(
      join(scratch, 'esm.mjs'),
      "import { convert, format } from '@meridian/sdk';\nconsole.log(format(convert(10, 'km', 'mi')));\n",
    );
    writeFileSync(
      join(scratch, 'cjs.cjs'),
      "const { convert, format } = require('@meridian/sdk');\nconsole.log(format(convert(10, 'km', 'mi')));\n",
    );
    writeFileSync(
      join(scratch, 'esm-list.mjs'),
      "import { listUnits } from '@meridian/sdk';\nconsole.log(listUnits('mass').join(','));\n",
    );
    writeFileSync(
      join(scratch, 'cjs-list.cjs'),
      "const { listUnits } = require('@meridian/sdk');\nconsole.log(listUnits('mass').join(','));\n",
    );
    writeFileSync(
      join(scratch, 'esm-parse.mjs'),
      "import { parseValue } from '@meridian/sdk';\nconsole.log(parseValue(' 2.5 '));\n",
    );
    writeFileSync(
      join(scratch, 'cjs-parse.cjs'),
      "const { parseValue } = require('@meridian/sdk');\nconsole.log(parseValue(' 2.5 '));\n",
    );
    copyFileSync(
      join(pkgDir, '..', '..', 'fixtures', 'golden-vectors.json'),
      join(scratch, 'vectors.json'),
    );
    const body = `
const run = (v) => {
  try {
    const n = v.input !== undefined ? parseValue(v.input) : v.value;
    return 'ok ' + format(convert(n, v.from, v.to));
  } catch (e) {
    return 'err ' + e.code;
  }
};
for (const v of vectors) console.log(run(v));
`;
    writeFileSync(
      join(scratch, 'golden.mjs'),
      "import { readFileSync } from 'node:fs';\nimport { convert, format, parseValue } from '@meridian/sdk';\nconst vectors = JSON.parse(readFileSync(new URL('./vectors.json', import.meta.url), 'utf8'));" +
        body,
    );
    writeFileSync(
      join(scratch, 'golden.cjs'),
      "const { convert, format, parseValue } = require('@meridian/sdk');\nconst vectors = require('./vectors.json');" +
        body,
    );
    const install = ['install', tgz, '--no-audit', '--no-fund'];
    try {
      run('npm', [...install, '--offline'], scratch);
    } catch {
      run('npm', install, scratch);
    }
  }, 180_000);

  afterAll(() => {
    rmSync(tmp, { recursive: true, force: true });
  });

  it('packs only the manifest, readme, license and dist', () => {
    const top = ['package.json', 'README.md', 'LICENSE'];
    for (const f of top) expect(entries).toContain(f);
    for (const f of ['dist/index.js', 'dist/index.cjs', 'dist/index.d.ts', 'dist/index.d.cts']) {
      expect(entries).toContain(f);
    }
    for (const e of entries) {
      if (!top.includes(e)) expect(e.startsWith('dist/')).toBe(true);
      expect(e).not.toMatch(/src\/|\.test\.ts|tsconfig/);
    }
  });

  it('packs dist and every entry point the manifest names', () => {
    expect(entries.some((e) => e.startsWith('dist/'))).toBe(true);
    const parsed = JSON.parse(run('tar', ['-xzOf', tgz, 'package/package.json'], tmp)) as {
      main?: string;
      module?: string;
      types?: string;
      exports?: Record<string, unknown>;
    };
    const dot = (parsed.exports?.['.'] ?? {}) as Record<string, unknown>;
    const paths: string[] = [];
    const collect = (v: unknown): void => {
      if (typeof v === 'string') paths.push(v);
      else if (v && typeof v === 'object') Object.values(v).forEach(collect);
    };
    collect([parsed.main, parsed.module, parsed.types, dot]);
    expect(paths.length).toBeGreaterThanOrEqual(7);
    for (const p of paths) expect(entries).toContain(p.replace(/^\.\//, ''));
  });

  it('ships a manifest without workspace or core dependencies', () => {
    const manifest = run('tar', ['-xzOf', tgz, 'package/package.json'], tmp);
    const parsed = JSON.parse(manifest) as { dependencies?: Record<string, string> };
    expect(Object.keys(parsed.dependencies ?? {})).not.toContain('@meridian/core');
    expect(manifest).not.toContain('workspace:');
  });

  it('ships self-contained type declarations', () => {
    for (const f of ['dist/index.d.ts', 'dist/index.d.cts']) {
      const dts = run('tar', ['-xzOf', tgz, `package/${f}`], tmp);
      expect(dts).not.toContain('@meridian/core');
      expect(dts).not.toMatch(/from\s+['"]\.\.?\//);
      expect(dts).toContain('convert');
      expect(dts).toContain('listUnits');
      expect(dts).toContain('parseValue');
    }
  });

  it('exposes listUnits from ESM and CJS', () => {
    expect(run(process.execPath, ['esm-list.mjs'], scratch).trim()).toBe('g,kg,lb,oz');
    expect(run(process.execPath, ['cjs-list.cjs'], scratch).trim()).toBe('g,kg,lb,oz');
  });

  it('exposes parseValue from ESM and CJS', () => {
    expect(run(process.execPath, ['esm-parse.mjs'], scratch).trim()).toBe('2.5');
    expect(run(process.execPath, ['cjs-parse.cjs'], scratch).trim()).toBe('2.5');
  });

  it('works from ESM and CJS with core bundled in', () => {
    expect(run(process.execPath, ['esm.mjs'], scratch).trim()).toBe('6.21371');
    expect(run(process.execPath, ['cjs.cjs'], scratch).trim()).toBe('6.21371');
    expect(existsSync(join(scratch, 'node_modules', '@meridian', 'core'))).toBe(false);
  });

  it('agrees with the golden vectors from ESM and CJS', () => {
    const vectors = JSON.parse(readFileSync(join(scratch, 'vectors.json'), 'utf8')) as {
      expected?: string;
      error?: string;
    }[];
    for (const file of ['golden.mjs', 'golden.cjs']) {
      const lines = run(process.execPath, [file], scratch).split('\n').filter(Boolean);
      expect(lines.length, file).toBe(vectors.length);
      vectors.forEach((v, i) => {
        const want = v.error !== undefined ? `err ${v.error}` : `ok ${v.expected}`;
        expect(lines[i], `${file} vector ${i}`).toBe(want);
      });
    }
  });
});
