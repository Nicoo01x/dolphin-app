import { SANDBOX_PATHS, SANDBOX_USER } from "@dolphin/shared/sandbox/contract";

/** Runs a build command as the user inside the builder's overlay, keeping the command's env. */
export const IN_OVERLAY = `sudo --preserve-env ${SANDBOX_PATHS.overlayRootCommand} run setpriv --reuid=${SANDBOX_USER} --regid=${SANDBOX_USER} --init-groups -- `;

export const TEMPLATE_LAYOUT_SCRIPT = `set -euo pipefail
. ${SANDBOX_PATHS.contract}
install -d -o "$DOLPHIN_USER" -g "$DOLPHIN_USER" "$DOLPHIN_DRIVE_HOME_DIR"
install -d "$DOLPHIN_DRIVE_STATE_DIR" "$DOLPHIN_DRIVE_DOCKER_DIR"
[ -d "$DOLPHIN_DRIVE_WORKSPACE_DIR" ] || cp -a "$DOLPHIN_USER_HOME"/. "$DOLPHIN_DRIVE_HOME_DIR"/
install -d -o "$DOLPHIN_USER" -g "$DOLPHIN_USER" "$DOLPHIN_DRIVE_WORKSPACE_DIR"
while read -r src dst; do
	mkdir -p "$dst"
	mountpoint -q "$dst" || mount --bind "$src" "$dst"
done <<END
$DOLPHIN_DRIVE_WORKSPACE_DIR $DOLPHIN_WORKSPACE_DIR
$DOLPHIN_DRIVE_HOME_DIR $DOLPHIN_USER_HOME
$DOLPHIN_DRIVE_STATE_DIR $DOLPHIN_STATE_DIR
$DOLPHIN_DRIVE_DOCKER_DIR $DOLPHIN_DOCKER_DIR
END
"$DOLPHIN_OVERLAY_ROOT_COMMAND" enter true`;

/**
 * Ends every process in the overlay, so the upper is still; drops from the
 * upper what a build leaves behind, host keys included, and unmounts it.
 * `stopBuildBox` then scrubs home and the checkout through the binds, as for
 * a golden.
 */
export const SEAL_TEMPLATE_SCRIPT = `set -euo pipefail
. ${SANDBOX_PATHS.contract}
upper_fs=/var/lib/dolphin-overlay/upper
mountpoint -q "$upper_fs" || exit 0
if ns="$("$DOLPHIN_OVERLAY_ROOT_COMMAND" run readlink /proc/self/ns/mnt 2>/dev/null)"; then
	for _ in $(seq 1 100); do
		pids="$(for p in /proc/[0-9]*; do [ "$(readlink "$p/ns/mnt" 2>/dev/null)" = "$ns" ] && echo "\${p#/proc/}"; done || true)"
		[ -n "$pids" ] || break
		kill -9 $pids 2>/dev/null || true
		sleep 0.1
	done
	[ -z "$pids" ] || { echo "still in the overlay: $pids" >&2; exit 1; }
fi
rm -rf "$upper_fs"/upper/var/cache/apt "$upper_fs"/upper/var/lib/apt/lists "$upper_fs"/upper/var/log \\
	"$upper_fs"/upper/root "$upper_fs"/upper/etc/ssh/ssh_host_*
umount "$upper_fs"
sync`;
