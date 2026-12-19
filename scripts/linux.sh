#!/usr/bin/env bash
# Build only the offline IBus engine. The desktop workspace is independent.
set -euo pipefail
cd "$(dirname "$0")/.."
cargo build --locked --release -p okkhor-engine --no-default-features
out="$(realpath "${CARGO_TARGET_DIR:-target}/release")"
cmake -S native/linux -B build/ibus -DCMAKE_BUILD_TYPE=Release \
  -DENGINE="$out/libokkhor_engine.a" -DCMAKE_INSTALL_PREFIX=/usr
cmake --build build/ibus
bash scripts/package-linux.sh
