#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
npm ci
npm run build
cargo build --locked --release --workspace
out="$(realpath "${CARGO_TARGET_DIR:-target}/release")"
cmake -S native/linux -B build/fcitx -DENGINE="$out/libokkhor_engine.a" -DCMAKE_INSTALL_PREFIX=/usr
cmake --build build/fcitx
mkdir -p build/linux/whisper
cp "$out/okkhor-desktop" build/linux/okkhor
if [[ -n "${WHISPER_CLI:-}" ]]; then
  install -m755 "$WHISPER_CLI" build/linux/whisper/whisper-cli
fi
echo "Package the Ubuntu IBus desktop and optional Fcitx add-on with scripts/package-linux.sh"
