#!/usr/bin/env bash
# Puts `dolphin` on PATH for everything in the box.
# The binary sync-assets staged is named by version; the links are what
# terminals and agents find.
set -euo pipefail
. /etc/dolphin/contract.sh

binary=""
for candidate in "${DOLPHIN_MEDIA_DIR}"/dolphin-*; do
	[ -f "${candidate}.hash" ] || continue
	if grep -qF "$(tr -d '\n\r' < "${candidate}.hash")" "${DOLPHIN_BUNDLE_DIR}/assets.tsv"; then
		binary="$candidate"
	fi
done
[ -n "$binary" ] || { echo "no dolphin binary of this bundle under ${DOLPHIN_MEDIA_DIR}" >&2; exit 1; }

chmod 0755 "$binary"
install -d /usr/local/bin
ln -sfn "$binary" /usr/local/bin/dolphin.tmp
mv -T /usr/local/bin/dolphin.tmp /usr/local/bin/dolphin
