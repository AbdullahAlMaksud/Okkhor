#!/usr/bin/env bash
# This allow-list is also used for removal. Never interpret a user-supplied manifest as root.
set -euo pipefail
umask 022
cd "$(dirname "$0")"
root=/usr
if [[ $EUID == 0 && ${1:-} == --stage ]]; then echo "Run staging tests as an ordinary user."; exit 1; fi
if [[ $EUID == 0 ]]; then
  [[ $(uname -m) == x86_64 ]] || { echo "Requires x86-64."; exit 1; }
  if command -v dpkg-query >/dev/null && dpkg-query -S /usr/share/ibus/component/okkhor.xml >/dev/null 2>&1; then
    echo "This keyboard is managed by APT. Use APT to update or remove it."; exit 1
  fi
elif [[ ${1:-} == --stage && ${2:-} == /* && $2 != / ]]; then
  root=$2/usr
  shift 2
else
  echo "Run sudo bash install.sh or sudo bash uninstall.sh."; exit 1
fi
files=(libexec/ibus-engine-okkhor share/ibus/component/okkhor.xml
  share/icons/hicolor/256x256/apps/okkhor-ibus.png
  share/gnome-shell/extensions/suggestions@okkhor.org/{extension.js,prefs.js,metadata.json,candidates.css,ink.css}
  share/gnome-shell/extensions/suggestions@okkhor.org/schemas/{org.gnome.shell.extensions.okkhor.gschema.xml,gschemas.compiled}
  share/doc/okkhor-ibus/{copyright,INSTALL.md})
marker="$root/share/okkhor-ibus/zip-files"
if [[ ${1:-} == --remove ]]; then
  [[ -f "$marker" ]] || { echo "No ZIP installation found."; exit 1; }
  for f in "${files[@]}"; do rm -f -- "$root/$f"; done
  rm -f -- "$marker"
  rmdir "$root/share/okkhor-ibus" "$root/share/doc/okkhor-ibus" \
    "$root/share/gnome-shell/extensions/suggestions@okkhor.org"/schemas "$root/share/gnome-shell/extensions/suggestions@okkhor.org" 2>/dev/null || true
  echo "Removed Okkhor. Sign out and back in."
  exit
fi
command -v ibus-daemon >/dev/null || { echo "Install IBus first."; exit 1; }
version=$(ibus version | awk '{print $NF}')
if [[ $(printf '%s\n' 1.5.26 "$version" | sort -V | head -n 1) != 1.5.26 ]]; then
  echo "Install IBus 1.5.26 or newer."; exit 1
fi
for f in "${files[@]}"; do
  [[ -f usr/$f && ! -L usr/$f ]] || { echo "Missing file: $f"; exit 1; }
  if [[ -L $root/$f || ( -e $root/$f && ! -f $marker ) ]]; then
    echo "Existing installation detected at $root/$f. Remove it with its package manager first."; exit 1
  fi
done
# The executable only checks dependencies in this mode and does not connect to IBus.
LD_BIND_NOW=1 ./usr/libexec/ibus-engine-okkhor --check || { echo "Unsupported libraries or architecture."; exit 1; }
install -d "$(dirname "$marker")"
printf '%s\n' "${files[@]}" > "$marker"
for f in "${files[@]}"; do
  mode=644
  if [[ $f == libexec/* ]]; then mode=755; fi
  install -D -m "$mode" "usr/$f" "$root/$f"
done
echo "Sign out, sign in, then add Bangla (Okkhor) and Bangla (BD) from Input Sources."
