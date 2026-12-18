#!/usr/bin/env bash
# Run after scripts/linux.sh with WHISPER_CLI supplied.
set -euo pipefail
umask 022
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
ibus="$pkg/usr/libexec/ibus-engine-okkhor"
install -Dm755 build/fcitx/ibus-engine-okkhor "$ibus"
mkdir -p "$pkg/usr/share/ibus/component"
sed "s/@VERSION@/$version/g" native/linux/ibus-okkhor.xml.in > "$pkg/usr/share/ibus/component/okkhor.xml"
extension="$pkg/usr/share/gnome-shell/extensions/suggestions@okkhor.org"
install -d "$extension"
install -m644 native/linux/gnome/{extension.js,metadata.json,candidates.css} "$extension/"
ldd -r "$ibus" > "$work/ibus-check"
if grep -E 'not found|undefined symbol' "$work/ibus-check"; then exit 1; fi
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
deps=$(cd "$work" && dpkg-shlibdeps -O -e"$bin/okkhor" -e"$bin/whisper/whisper-cli" -e"$ibus")
deps=${deps#shlibs:Depends=}
test -n "$deps"
cat > "$pkg/DEBIAN/control" <<EOF
Package: okkhor
Version: $version-1
Architecture: $arch
Section: utils
Priority: optional
Maintainer: AbdullahAlMaksud <AbdullahAlMaksud@users.noreply.github.com>
Homepage: https://abdullahalmaksud.github.io/okkhor/
Depends: ibus, libayatana-appindicator3-1, $deps
Recommends: fonts-noto-core
Description: Bengali phonetic keyboard and voice typing
 Okkhor desktop editor, IBus keyboard and Whisper CPU runtime.
 Download the optional offline model in the voice settings.
EOF
# A Flatpak or portable user needs only the host input method, not a second desktop.
addon="$work/addon"
mkdir -p "$addon/DEBIAN"
DESTDIR="$addon" cmake --install build/fcitx
module=$(find "$addon/usr/lib" -name okkhor.so -print -quit)
test -s "$module"
ldd -r "$module" > "$work/plugin-check"
if grep -E 'not found|undefined symbol' "$work/plugin-check"; then exit 1; fi
install -Dm644 "$pkg/usr/share/doc/okkhor/copyright" "$addon/usr/share/doc/fcitx5-okkhor/copyright"
plugin_deps=$(cd "$work" && dpkg-shlibdeps -O -e"$module")
plugin_deps=${plugin_deps#shlibs:Depends=}
test -n "$plugin_deps"
cat > "$addon/DEBIAN/control" <<EOF
Package: fcitx5-okkhor
Version: $version-1
Architecture: $arch
Section: utils
Priority: optional
Maintainer: AbdullahAlMaksud <AbdullahAlMaksud@users.noreply.github.com>
Homepage: https://abdullahalmaksud.github.io/okkhor/
Depends: fcitx5, $plugin_deps
Recommends: fonts-noto-core
Breaks: okkhor (<< 0.2.0)
Replaces: okkhor (<< 0.2.0)
Description: Okkhor Bengali phonetic input method and themes for Fcitx 5
 Host keyboard integration for use with the Flatpak or portable desktop.
EOF
plugin_deb="$out/fcitx5-okkhor_amd64.deb"
dpkg-deb --root-owner-group --build "$addon" "$plugin_deb"
dpkg-deb -x "$plugin_deb" "$work/check-addon"
cmp "$module" "$work/check-addon/${module#"$addon/"}"
test -s "$work/check-addon/usr/share/fcitx5/themes/okkhor-ink/theme.conf"
test ! -e "$work/check-addon/usr/bin/okkhor"

deb="$out/okkhor_${version}-1_${arch}.deb"
tarball="$out/Okkhor-Linux-x86_64-portable.tar.gz"
dpkg-deb --root-owner-group --build "$pkg" "$deb"
tar -czf "$tarball" -C "$work" okkhor
tar -xzf "$tarball" -C "$work/debian"
cmp "$bin/okkhor" "$work/debian/okkhor/okkhor"
dpkg-deb --info "$deb"
dpkg-deb -x "$deb" "$work/check"
test -x "$work/check/usr/bin/okkhor"
test -s "$work/check/usr/share/ibus/component/okkhor.xml"
test -x "$work/check/usr/libexec/ibus-engine-okkhor"
test ! -e "$work/check/usr/share/fcitx5"
cmp "$bin/okkhor" "$work/check/usr/bin/okkhor"
sha256sum "$deb" "$tarball" "$plugin_deb"
