/* global process, console */
// Packs the CLI, installs the tarball into a scratch project and runs the installed bin.
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const cliDir = join(dirname(fileURLToPath(import.meta.url)), '..');
const tmp = mkdtempSync(join(tmpdir(), 'meridian-cli-release-'));

function step(name, fn) {
  try {
    return fn();
  } catch (e) {
    console.error(`release:check failed at step "${name}": ${e instanceof Error ? e.message : e}`);
    rmSync(tmp, { recursive: true, force: true });
    process.exit(1);
  }
}

const sh = (cmd, args, cwd) =>
  execFileSync(cmd, args, { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });

try {
  const pkg = JSON.parse(readFileSync(join(cliDir, 'package.json'), 'utf8'));
  step('build', () => sh('pnpm', ['run', 'build'], cliDir));
  const tgz = step('pack', () => {
    sh('pnpm', ['pack', '--pack-destination', tmp], cliDir);
    const f = readdirSync(tmp).find((n) => n.endsWith('.tgz'));
    if (!f) throw new Error('no tarball was produced');
    return join(tmp, f);
  });
  const scratch = join(tmp, 'scratch');
  step('install', () => {
    mkdirSync(scratch);
    writeFileSync(
      join(scratch, 'package.json'),
      JSON.stringify({ name: 'scratch', private: true, type: 'module' }),
    );
    const install = ['install', tgz, '--no-audit', '--no-fund'];
    try {
      sh('npm', [...install, '--offline'], scratch);
    } catch {
      sh('npm', install, scratch);
    }
  });
  const bin = join(scratch, 'node_modules', '.bin', 'meridian');
  step('version', () => {
    const out = sh(bin, ['--version'], scratch).trim();
    if (out !== pkg.version)
      throw new Error(`installed bin printed "${out}", expected "${pkg.version}"`);
  });
  step('golden', () => {
    const vectors = JSON.parse(
      readFileSync(join(cliDir, '..', '..', 'fixtures', 'golden-vectors.json'), 'utf8'),
    );
    const v = vectors.find((x) => x.value === 10 && x.from === 'km' && x.to === 'mi');
    if (!v) throw new Error('golden vector 10 km mi is missing');
    const out = sh(bin, ['10', 'km', 'mi'], scratch).trim();
    if (out !== v.expected) throw new Error(`got "${out}", expected "${v.expected}"`);
  });
  step('manifest', () => {
    const text = sh('tar', ['-xzOf', tgz, 'package/package.json'], tmp);
    if (text.includes('workspace:')) throw new Error('packed package.json contains "workspace:"');
    // core is bundled into dist, so it may stay a devDependency but never a runtime one
    const packed = JSON.parse(text);
    for (const field of ['dependencies', 'optionalDependencies', 'peerDependencies']) {
      if (packed[field] && '@meridian/core' in packed[field])
        throw new Error(`packed package.json lists "@meridian/core" under ${field}`);
    }
  });
  console.log(`release:check OK (@meridian/cli ${pkg.version})`);
} finally {
  rmSync(tmp, { recursive: true, force: true });
}
