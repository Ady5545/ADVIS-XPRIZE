#!/bin/sh
# Vercel installCommand (see vercel.json): ensure the pinned Rust toolchain with the
# wasm32-unknown-unknown target exists, then install npm dependencies.
# Kept in a script so the vercel.json command stays short (the 367-character inline
# version coincided with failing deployments; Vercel may cap command length).
# RUST_VERSION must match `channel` in rust/*/rust-toolchain.toml and .github/workflows/static.yml.
set -eu

RUST_VERSION="1.100.1"
PATH="$HOME/.cargo/bin:$PATH"

echo "[vercel-install] 1/3 checking for rustup"
if command -v rustup >/dev/null 2>&1; then
  echo "[vercel-install] rustup found, skipping rustup download"
else
  echo "[vercel-install] rustup not found, installing rustup (minimal, $RUST_VERSION)"
  curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh -s -- -y --profile minimal --default-toolchain "$RUST_VERSION"
fi

echo "[vercel-install] 2/3 installing Rust $RUST_VERSION (wasm32-unknown-unknown, clippy, rustfmt)"
rustup toolchain install "$RUST_VERSION" --profile minimal --component clippy --component rustfmt --target wasm32-unknown-unknown

echo "[vercel-install] 3/3 npm install --legacy-peer-deps"
npm install --legacy-peer-deps

echo "[vercel-install] done: $(rustup run "$RUST_VERSION" cargo --version)"
