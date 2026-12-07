// Builds rust/advis-circuit to WebAssembly and copies it to the git-ignored rust/advis-circuit/pkg/.
import { spawnSync } from 'node:child_process';
import { copyFile, mkdir } from 'node:fs/promises';
import { join, resolve } from 'node:path';

const crate = resolve('rust/advis-circuit');
const target = 'wasm32-unknown-unknown';

const installed = spawnSync('rustup', ['target', 'list', '--installed'], { encoding: 'utf8' });
if (installed.status === 0 && !installed.stdout.split('\n').includes(target)) {
  console.log(`Installing Rust target ${target}...`);
  if (spawnSync('rustup', ['target', 'add', target], { stdio: 'inherit' }).status !== 0) process.exit(1);
}
const cargo = spawnSync('cargo', ['build', '--release', '--target', target], { cwd: crate, stdio: 'inherit' });
if (cargo.status !== 0) {
  console.error('cargo build failed (is the Rust toolchain installed?)');
  process.exit(cargo.status ?? 1);
}
const pkg = join(crate, 'pkg');
await mkdir(pkg, { recursive: true });
await copyFile(join(crate, 'target', target, 'release', 'advis_circuit.wasm'), join(pkg, 'advis_circuit.wasm'));
console.log(`Wrote ${join('rust/advis-circuit/pkg', 'advis_circuit.wasm')}`);
