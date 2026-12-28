#!/usr/bin/env bash
# Runs scripts/framer/preview.mjs with a memory limit, and one browser at a time for each lock file.
# Workers of one build share one lock file, so their browsers do not fill the memory together. Two builds with their
# own lock files do not wait for each other.
#
#   scripts/framer/preview-limited.sh <lock file> --url <preview url> --path /agent-preview ...
if [ $# -lt 2 ] || [ "${1#--}" != "$1" ]; then
  echo "Usage: preview-limited.sh <lock file> <arguments of preview.mjs>" >&2
  exit 2
fi
lock="$1"; shift
cd "$(dirname "${BASH_SOURCE[0]}")/../.." || exit 1
run=(node scripts/framer/preview.mjs "$@")
if systemctl --user --quiet is-system-running 2>/dev/null || systemctl --user show-environment >/dev/null 2>&1; then
  run=(systemd-run --user --scope --quiet --collect -p MemoryMax=3G -p MemorySwapMax=256M -p OOMPolicy=continue -- "${run[@]}")
fi
command -v flock >/dev/null && exec flock "$lock" "${run[@]}"
exec "${run[@]}"
