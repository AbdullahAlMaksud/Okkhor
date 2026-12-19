#!/usr/bin/env bash
set -euo pipefail
out="$PWD/build/linux"
temp=$(mktemp -d)
trap 'rm -rf -- "$temp"' EXIT
dpkg-deb -x "$out/okkhor-ibus_amd64.deb" "$temp/deb"
unzip -q "$out/Okkhor-IBus-x86_64.zip" -d "$temp"
cd "$temp/Okkhor-IBus"
diff -qr usr "$temp/deb/usr"
bash install.sh --stage "$temp/fresh"
bash install.sh --stage "$temp/fresh"
diff -qr usr/libexec "$temp/fresh/usr/libexec"
bash uninstall.sh --stage "$temp/fresh"
test -z "$(find "$temp/fresh" -type f -print -quit)"
if bash install.sh --stage "$temp/deb"; then
  echo "ZIP overwrote an existing installation" >&2
  exit 1
fi
diff -qr usr "$temp/deb/usr"
