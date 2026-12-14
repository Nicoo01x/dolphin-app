# Login shells on a cloud workspace sandbox. The image ships no locale
# database; C.UTF-8 is built into glibc and keeps prompt glyphs rendering.
export LANG="${LANG:-C.UTF-8}" LC_ALL="${LC_ALL:-C.UTF-8}"
[ -f /etc/dolphin/contract.sh ] && . /etc/dolphin/contract.sh
export DOLPHIN_WORKSPACE_PATH="${DOLPHIN_WORKSPACE_DIR:-/workspace}"
export DOLPHIN_WORKSPACE_PATH="$DOLPHIN_WORKSPACE_PATH"
export BROWSER=/usr/local/bin/google-chrome
export DISPLAY="${DISPLAY:-${DOLPHIN_DISPLAY:-:1}}"
# The desktop session's bus, written by dolphin-desktop-init once it is up.
[ -r "${DOLPHIN_RUN_DIR:-/run/dolphin}/desktop.env" ] && . "${DOLPHIN_RUN_DIR:-/run/dolphin}/desktop.env"
# The box's memory ceiling and CPUs, written by dolphin-boot from the cgroup.
[ -r "${DOLPHIN_RUN_DIR:-/run/dolphin}/resources.env" ] && . "${DOLPHIN_RUN_DIR:-/run/dolphin}/resources.env"
case ":$PATH:" in *":/usr/local/go/bin:"*) ;; *) export PATH="$PATH:/usr/local/go/bin" ;; esac
# The agent CLIs run from the read-only agents drive, pinned by the bundle; a
# self-update would drift from the pin and only prints a warning every session.
export DISABLE_AUTOUPDATER=1 OPENCODE_DISABLE_AUTOUPDATE=1 PI_SKIP_VERSION_CHECK=1
