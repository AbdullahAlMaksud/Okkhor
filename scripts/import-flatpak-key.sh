#!/usr/bin/env bash
# Read the repository secret from stdin. Only the reissued public certificate is distributed.
set -euo pipefail
: "${GNUPGHOME:?Use a temporary signing keyring}"
# The original secret was exported with its machine clock ahead by one day.
# Apply its creation time only to the import. All signatures use the real clock.
created=1797606105
opts=()
if (( $(date +%s) < created )); then
  opts+=(--faked-system-time "$created")
fi
gpg --batch "${opts[@]}" --import
gpg --batch --import native/linux/okkhor-signing-public.asc
