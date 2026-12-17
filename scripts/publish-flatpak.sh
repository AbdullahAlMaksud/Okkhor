#!/usr/bin/env bash
# Convert the tested bundle to a signed, static Flatpak repository for GitHub Pages.
set -euo pipefail
: "${GNUPGHOME:?Use the dedicated Okkhor signing keyring}"
bundle=${1:?Pass the tested Flatpak bundle}
site=${2:?Pass the website output directory}
key=2C436544B59C678E7A3D4A316555578F7203DD6A
app=org.okkhor.keyboard
base=https://abdullahalmaksud.github.io/Okkhor
repo="$site/flatpak"
[[ ! -e "$repo" ]] || { echo "Use a fresh site directory" >&2; exit 1; }
mkdir -p "$site"
gpg --batch --list-secret-keys "$key" >/dev/null
gpg --batch --export "$key" > "$site/okkhor.gpg"
pub=$(base64 -w0 "$site/okkhor.gpg")
sign=(--gpg-homedir="$GNUPGHOME" --gpg-sign="$key")
ostree --repo="$repo" init --mode=archive-z2
flatpak build-import-bundle --no-update-summary "${sign[@]}" "$repo" "$bundle"
flatpak build-update-repo "${sign[@]}" --title=Okkhor --homepage="$base/" \
  --default-branch=stable --generate-static-deltas "$repo"
cat > "$site/okkhor.flatpakrepo" <<EOF
[Flatpak Repo]
Title=Okkhor
Url=$base/flatpak/
Homepage=$base/
Comment=Okkhor Bengali phonetic keyboard and voice typing
DefaultBranch=stable
GPGKey=$pub
EOF
cat > "$site/okkhor.flatpakref" <<EOF
[Flatpak Ref]
Name=$app
Branch=stable
Title=Okkhor
Url=$base/flatpak/
SuggestRemoteName=okkhor
IsRuntime=false
RuntimeRepo=https://dl.flathub.org/repo/flathub.flatpakrepo
GPGKey=$pub
EOF

# Install through a new remote to verify both the summary and the app signature.
export FLATPAK_USER_DIR
FLATPAK_USER_DIR=$(mktemp -d)
flatpak remote-add --user --gpg-import="$site/okkhor.gpg" okkhor "file://$(realpath "$repo")"
flatpak install --user --noninteractive --no-deps --no-related okkhor "$app//stable"
flatpak info --user --show-commit "$app"
