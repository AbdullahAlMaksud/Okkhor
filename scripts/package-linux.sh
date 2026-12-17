#!/usr/bin/env bash
# Run after scripts/linux.sh with WHISPER_CLI supplied.
set -euo pipefail
cd "$(dirname "$0")/.."
version=$(node -p "require('./desktop/tauri.conf.json').version")
arch=$(dpkg --print-architecture)
[[ "$arch" == amd64 ]] || { echo "Expected amd64"; exit 1; }
out="$PWD/build/linux"
work=$(mktemp -d "$out/stage.XXXXXX")
pkg="$work/package"
portable="$work/okkhor"
bin="$pkg/usr/lib/okkhor"
mkdir -p "$bin/whisper" "$portable/notices" "$pkg/DEBIAN" "$work/debian" "$pkg/usr/bin"
install -m755 "$out/okkhor" "$bin/okkhor"
install -m755 "$out/whisper/whisper-cli" "$bin/whisper/"
install -Dm644 desktop/icons/icon.png "$pkg/usr/share/icons/hicolor/256x256/apps/okkhor.png"
install -Dm644 native/linux/okkhor.desktop "$pkg/usr/share/applications/okkhor.desktop"
desktop-file-validate "$pkg/usr/share/applications/okkhor.desktop"
ln -s ../lib/okkhor/okkhor "$pkg/usr/bin/okkhor"
DESTDIR="$pkg" cmake --install build/fcitx
module=$(find "$pkg/usr/lib" -name okkhor.so -print -quit)
test -s "$module"
ldd -r "$module" > "$work/plugin-check"
if grep -E 'not found|undefined symbol' "$work/plugin-check"; then exit 1; fi
"$bin/whisper/whisper-cli" --help > /dev/null
cp -a "$bin/." "$portable/"
cp desktop/icons/icon.png "$portable/"
cp README.md Okkhor-BN.md THIRD-PARTY.md "$portable/"
cp engine/tests/LICENSE-okkhor.txt "$portable/notices/"
cp "$WHISPER_LICENSE" "$portable/notices/whisper.cpp.txt"
cp node_modules/@fontsource-variable/noto-serif/LICENSE "$portable/notices/noto-serif.txt"
cp node_modules/@fontsource-variable/noto-serif-bengali/LICENSE "$portable/notices/noto-serif-bengali.txt"
cp node_modules/react/LICENSE "$portable/notices/react.txt"
cp node_modules/lucide-react/LICENSE "$portable/notices/lucide.txt"
cp "$(find "${CARGO_HOME:-$HOME/.cargo}/registry/src" -path '*/upodesh-0.4.0/LICENSE*' -type f -print -quit)" "$portable/notices/upodesh.txt"
mkdir -p "$pkg/usr/share/doc/okkhor"
cat "$portable"/notices/*.txt > "$pkg/usr/share/doc/okkhor/copyright"
cat > "$work/debian/control" <<EOF
Source: okkhor
Section: utils
Priority: optional
Maintainer: AbdullahAlMaksud <AbdullahAlMaksud@users.noreply.github.com>

Package: okkhor
Architecture: amd64
Description: Okkhor Bengali keyboard
EOF
deps=$(cd "$work" && dpkg-shlibdeps -O -e"$bin/okkhor" -e"$bin/whisper/whisper-cli" -e"$module")
deps=${deps#shlibs:Depends=}
test -n "$deps"
cat > "$pkg/DEBIAN/control" <<EOF
Package: okkhor
Version: $version-1
Architecture: $arch
Section: utils
Priority: optional
Maintainer: AbdullahAlMaksud <AbdullahAlMaksud@users.noreply.github.com>
Homepage: https://abdullahalmaksud.github.io/Okkhor/
Depends: fcitx5, libayatana-appindicator3-1, $deps
Recommends: fonts-noto-core
Conflicts: fcitx5-okkhor
Replaces: fcitx5-okkhor
Description: Bengali phonetic keyboard and voice typing
 Okkhor desktop editor, Fcitx 5 integration and Whisper CPU runtime.
 Download the optional offline model in the voice settings.
EOF
deb="$out/okkhor_${version}-1_${arch}.deb"
tarball="$out/Okkhor-Linux-x86_64-portable.tar.gz"
dpkg-deb --root-owner-group --build "$pkg" "$deb"
tar -czf "$tarball" -C "$work" okkhor
tar -xzf "$tarball" -C "$work/debian"
cmp "$bin/okkhor" "$work/debian/okkhor/okkhor"
dpkg-deb --info "$deb"
dpkg-deb -x "$deb" "$work/check"
test -x "$work/check/usr/bin/okkhor"
test -f "$work/check/usr/share/fcitx5/inputmethod/okkhor.conf"
cmp "$bin/okkhor" "$work/check/usr/bin/okkhor"
sha256sum "$deb" "$tarball"
