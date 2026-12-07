import { spawnSync } from 'node:child_process';
import { copyFile, mkdir } from 'node:fs/promises';
import { resolve } from 'node:path';

const crate = resolve('rust/advis-drape');
const build = spawnSync('cargo', ['build', '--release', '--target', 'wasm32-unknown-unknown', '--manifest-path', resolve(crate, 'Cargo.toml')], { stdio: 'inherit' });
if (build.status !== 0) throw new Error('cargo build failed');
await mkdir(resolve(crate, 'pkg'), { recursive: true });
const out = resolve(crate, 'pkg/advis_drape.wasm');
await copyFile(resolve(crate, 'target/wasm32-unknown-unknown/release/advis_drape.wasm'), out);
console.log(`Wrote ${out}`);
