#!/usr/bin/env bash
set -euo pipefail
umask 022
cd "$(dirname "$0")/.."
version=$(sed -n 's/^version = "\([0-9.]*\)"/\1/p' desktop/Cargo.toml)
[[ $version =~ ^[0-9]+\.[0-9]+\.[0-9]+$ && $(dpkg --print-architecture) == amd64 ]]
out="$PWD/build/linux"
mkdir -p "$out"
work=$(mktemp -d "$out/ibus.XXXXXX")
trap 'rm -rf -- "$work"' EXIT
pkg="$work/Okkhor-IBus"
usr="$pkg/usr"
mkdir -p "$usr/share/ibus/component" "$work/debian" "$usr/share/doc/okkhor-ibus"
DESTDIR="$pkg" cmake --install build/ibus --prefix /usr --strip
bin="$usr/libexec/ibus-engine-okkhor"
sed "s/@VERSION@/$version/g" native/linux/ibus-okkhor.xml.in > "$usr/share/ibus/component/okkhor.xml"
install -Dm644 desktop/icons/icon.png "$usr/share/icons/hicolor/256x256/apps/okkhor-ibus.png"
extension="$usr/share/gnome-shell/extensions/suggestions@okkhor.org"
install -d "$extension/schemas"
install -m644 native/linux/gnome/{extension.js,prefs.js,metadata.json,candidates.css,ink.css} "$extension/"
install -m644 native/linux/gnome/schemas/*.gschema.xml "$extension/schemas/"
glib-compile-schemas --strict "$extension/schemas"
license=$(find "${CARGO_HOME:-$HOME/.cargo}/registry/src" -path '*/upodesh-0.4.0/LICENSE*' -type f -print -quit)
cat engine/tests/LICENSE-okkhor.txt engine/LICENSE-jatiya.txt "$license" > "$usr/share/doc/okkhor-ibus/copyright"
install -m644 native/linux/INSTALL.md "$usr/share/doc/okkhor-ibus/"
ldd -r "$bin" > "$work/libs"
if grep -Ei 'not found|undefined symbol|webkit|fcitx|whisper|libasound|libgtk' "$work/libs"; then exit 1; fi
cat > "$work/debian/control" <<EOF
Source: okkhor-ibus
Section: utils
Priority: optional
Maintainer: Okkhor <AbdullahAlMaksud@users.noreply.github.com>

Package: okkhor-ibus
Architecture: amd64
Description: Okkhor IBus
EOF
deps=$(cd "$work" && dpkg-shlibdeps -O -e"$bin")
deps=${deps#shlibs:Depends=}
test -n "$deps"
# Debian Policy 5.6.20 counts each file in whole KiB and each directory as 1 KiB.
installed_size=$(find "$usr" -printf '%y %s\n' | awk '{ total += ($1 == "d" ? 1 : int(($2 + 1023) / 1024)) } END { print total }')
mkdir "$pkg/DEBIAN"
cat > "$pkg/DEBIAN/control" <<EOF
Package: okkhor-ibus
Version: $version-1
Installed-Size: $installed_size
Architecture: amd64
Section: utils
Priority: optional
Maintainer: Okkhor <AbdullahAlMaksud@users.noreply.github.com>
Homepage: https://abdullahalmaksud.github.io/okkhor/
Depends: ibus (>= 1.5.26), $deps
Recommends: fonts-noto-core
Conflicts: okkhor
Replaces: okkhor
Description: Offline Bangla keyboard for IBus
 Phonetic typing with dictionary suggestions and Bangladesh National layout.
 Includes an optional GNOME Shell suggestion theme.
EOF
cat > "$pkg/DEBIAN/preinst" <<'EOF'
#!/bin/sh
if [ -f /usr/share/okkhor-ibus/zip-files ]; then
  echo "Remove the ZIP installation with sudo bash uninstall.sh before installing this DEB." >&2
  exit 1
fi
exit 0
EOF
chmod 755 "$pkg/DEBIAN/preinst"
deb=okkhor-ibus_amd64.deb
archive=Okkhor-IBus-x86_64.zip
dpkg-deb --root-owner-group --build "$pkg" "$out/$deb"
install -m755 native/linux/{install,uninstall}.sh "$pkg/"
cp native/linux/INSTALL.md "$pkg/"
(cd "$work" && zip -qr "$archive" Okkhor-IBus/usr Okkhor-IBus/{install.sh,uninstall.sh,INSTALL.md})
mv "$work/$archive" "$out/$archive"
install -m644 docs/Okkhor-Layout-BN.pdf "$out/"
(cd "$out" && sha256sum "$deb" "$archive" Okkhor-Layout-BN.pdf | tee SHA256SUMS.txt)
