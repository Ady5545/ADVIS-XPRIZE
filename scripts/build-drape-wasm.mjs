// Builds rust/advis-drape to rust/advis-drape/pkg/advis_drape.wasm (git-ignored; built on every deploy).
import { spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { copyFile, mkdir } from 'node:fs/promises';
import { homedir } from 'node:os';
import { delimiter, join, resolve } from 'node:path';

const exe = process.platform === 'win32' ? 'cargo.exe' : 'cargo';
const onPath = (process.env.PATH ?? '').split(delimiter).some((dir) => dir && existsSync(join(dir, exe)));
// Vercel's build step runs in a fresh shell where rustup's PATH edit may not apply, so also try ~/.cargo/bin.
const home = join(homedir(), '.cargo', 'bin', exe);
const cargo = onPath ? 'cargo' : existsSync(home) ? home : null;
if (!cargo) {
  throw new Error('cargo not found on PATH or at ~/.cargo/bin/cargo. Install Rust (https://rustup.rs) with the wasm32-unknown-unknown target; Vercel installs it via installCommand in vercel.json.');
}

// cwd is the crate so rust-toolchain.toml there selects the pinned toolchain and target.
const crate = resolve('rust/advis-drape');
const env = { ...process.env, PATH: `${join(homedir(), '.cargo', 'bin')}${delimiter}${process.env.PATH ?? ''}` };
const build = spawnSync(cargo, ['build', '--release', '--target', 'wasm32-unknown-unknown'], { cwd: crate, env, stdio: 'inherit' });
if (build.error) throw build.error;
if (build.status !== 0) throw new Error('cargo build failed (is the wasm32-unknown-unknown target installed? try: rustup target add wasm32-unknown-unknown)');
await mkdir(resolve(crate, 'pkg'), { recursive: true });
const out = resolve(crate, 'pkg/advis_drape.wasm');
await copyFile(resolve(crate, 'target/wasm32-unknown-unknown/release/advis_drape.wasm'), out);
console.log(`Wrote ${out}`);
