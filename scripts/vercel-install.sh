#!/bin/sh
# Vercel installCommand (see vercel.json): ensure a Rust toolchain with the
# wasm32-unknown-unknown target exists, then install npm dependencies.
# Kept in a script so the vercel.json command stays short (the 367-character inline
# version coincided with failing deployments; Vercel may cap command length).
set -eu

echo "[vercel-install] 1/3 checking for cargo"
if command -v cargo >/dev/null 2>&1 || [ -x "$HOME/.cargo/bin/cargo" ]; then
  echo "[vercel-install] cargo found, skipping rustup download"
else
  echo "[vercel-install] cargo not found, installing rustup (minimal, stable, wasm32)"
  curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh -s -- -y --profile minimal --default-toolchain stable --target wasm32-unknown-unknown
fi

echo "[vercel-install] 2/3 ensuring wasm32-unknown-unknown target"
if [ -x "$HOME/.cargo/bin/rustup" ]; then
  "$HOME/.cargo/bin/rustup" target add wasm32-unknown-unknown || true
elif command -v rustup >/dev/null 2>&1; then
  rustup target add wasm32-unknown-unknown || true
else
  echo "[vercel-install] rustup not found, assuming the target is already available"
fi

echo "[vercel-install] 3/3 npm install --legacy-peer-deps"
npm install --legacy-peer-deps

PATH="$HOME/.cargo/bin:$PATH"
echo "[vercel-install] done: $(cargo --version)"
