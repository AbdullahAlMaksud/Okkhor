#!/usr/bin/env bash
# Run after package-linux.sh to reuse its tested CPU runtime and license notices.
set -euo pipefail
cd "$(dirname "$0")/.."
app_id=$(node -p "require('./desktop/tauri.conf.json').identifier")
version=$(node -p "require('./desktop/tauri.conf.json').version")
runtime=org.gnome.Platform
branch=51
out="$PWD/build/linux"
portable="$out/Okkhor-Linux-x86_64-portable.tar.gz"
[[ $(flatpak --default-arch) == x86_64 ]] || { echo "Expected x86_64" >&2; exit 1; }
[[ -f "$portable" ]] || { echo "Run scripts/package-linux.sh first" >&2; exit 1; }
flatpak info "$runtime//$branch" >/dev/null

# Use the native D-Bus tray backend inside Flatpak, where AppIndicator is absent.
cargo build --locked --release -p okkhor-desktop --features flatpak
work=$(mktemp -d "$out/flatpak.XXXXXX")
stage="$work/app"
files="$stage/files"
repo="$out/flatpak-repo"
bundle="Okkhor-$version-x86_64.flatpak"
# Everything is precompiled. Stage against the installed runtime and declare its matching SDK.
flatpak build-init "$stage" "$app_id" "$runtime" "$runtime" "$branch"
install -Dm755 "${CARGO_TARGET_DIR:-target}/release/okkhor-desktop" "$files/bin/okkhor"
tar -xzf "$portable" -C "$work" okkhor/whisper/whisper-cli okkhor/notices
install -Dm755 "$work/okkhor/whisper/whisper-cli" "$files/bin/whisper/whisper-cli"
mkdir -p "$files/share/doc/$app_id" "$files/share/applications"
cp -r "$work/okkhor/notices" THIRD-PARTY.md "$files/share/doc/$app_id/"
install -Dm644 desktop/icons/icon.png "$files/share/icons/hicolor/256x256/apps/$app_id.png"
desktop="$files/share/applications/$app_id.desktop"
sed "s/^Icon=okkhor$/Icon=$app_id/" native/linux/okkhor.desktop > "$desktop"
desktop-file-validate "$desktop"

# Share only Okkhor's data with the host Fcitx add-on. Voice uses audio, HTTPS and Secret Service.
flatpak build-finish "$stage" --command=okkhor --sdk="org.gnome.Sdk/x86_64/$branch" \
  --socket=wayland --socket=fallback-x11 --share=ipc --device=dri \
  --socket=pulseaudio --share=network --filesystem=xdg-data/Okkhor:create \
  --talk-name=org.kde.StatusNotifierWatcher --talk-name=org.freedesktop.secrets
flatpak build-export "$repo" "$stage" stable
flatpak build-bundle "$repo" "$work/$bundle" "$app_id" stable \
  --runtime-repo=https://dl.flathub.org/repo/flathub.flatpakrepo
mv "$work/$bundle" "$out/$bundle"
cd "$out"
sha256sum "$bundle" | tee "$bundle.sha256"
