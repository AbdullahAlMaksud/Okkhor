#!/usr/bin/env bash
# Keep all package manager operations inside a disposable, unprivileged Docker container.
set -euo pipefail
cd "$(dirname "$0")/../build/linux"
case "${1:-}" in
  debian) image=debian:13-slim ;;
  fedora) image=fedora:44 ;;
  *) echo "Usage: bash scripts/check-ibus-distro.sh debian|fedora" >&2; exit 2 ;;
esac
docker run --rm -i --platform linux/amd64 \
  --mount "type=bind,src=$PWD,dst=/packages,readonly" "$image" bash -seu <<'TEST'
set -o pipefail
cd /packages
sha256sum -c SHA256SUMS.txt
if command -v apt-get >/dev/null; then
  export DEBIAN_FRONTEND=noninteractive
  apt-get update -qq
  apt-get install -y --no-install-recommends unzip ibus ./okkhor-ibus_amd64.deb
  dpkg -i ./okkhor-ibus_amd64.deb
  LD_BIND_NOW=1 /usr/libexec/ibus-engine-okkhor --check
  apt-get purge -y okkhor-ibus
  test ! -e /usr/share/ibus/component/okkhor.xml
else
  dnf -y --setopt=install_weak_deps=False install ibus unzip
fi
unzip -q Okkhor-IBus-x86_64.zip -d /tmp
cd /tmp/Okkhor-IBus
bash install.sh
bash install.sh
LD_BIND_NOW=1 /usr/libexec/ibus-engine-okkhor --check
grep -Fq '<name>okkhor</name>' /usr/share/ibus/component/okkhor.xml
grep -Fq '<name>okkhor-national</name>' /usr/share/ibus/component/okkhor.xml
bash uninstall.sh
test ! -e /usr/libexec/ibus-engine-okkhor
test ! -e /usr/share/ibus/component/okkhor.xml
test ! -e /usr/share/okkhor-ibus/zip-files
TEST
