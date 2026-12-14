# The wrapper uses Codex's process-scoped TUI session log for Start/permission
# events. Avoid tailing global rollout files: concurrent Codex sessions share
# that directory.
_dolphin_debug_enabled="0"
case "$DOLPHIN_DEBUG_HOOKS" in
  1|true|TRUE|True|yes|YES|on|ON) _dolphin_debug_enabled="1" ;;
esac
if [ "$_dolphin_debug_enabled" != "1" ] && { [ "$DOLPHIN_ENV" = "development" ] || [ "$NODE_ENV" = "development" ]; }; then
  _dolphin_debug_enabled="1"
fi

_dolphin_notify_path="{{NOTIFY_PATH}}"
_dolphin_debug_log="${DOLPHIN_HOOK_DEBUG_LOG:-/tmp/dolphin-codex-hooks.log}"
_dolphin_has_dolphin_context="0"
[ -n "$DOLPHIN_TERMINAL_ID$DOLPHIN_TAB_ID$DOLPHIN_PANE_ID" ] && _dolphin_has_dolphin_context="1"
DOLPHIN_CODEX_SESSION_WATCHER_PID=""
_dolphin_codex_args=()

_dolphin_debug() {
  [ "$_dolphin_debug_enabled" = "1" ] || return 0
  printf '%s [codex-wrapper] %s\n' "$(date -u '+%Y-%m-%dT%H:%M:%SZ' 2>/dev/null || date)" "$*" >> "$_dolphin_debug_log" 2>/dev/null || true
}

_dolphin_toml_escape() {
  local _dolphin_value="$1"
  _dolphin_value="${_dolphin_value//\\/\\\\}"
  _dolphin_value="${_dolphin_value//\"/\\\"}"
  printf '%s' "$_dolphin_value"
}

_dolphin_configure_project_trust() {
  [ -n "${DOLPHIN_WORKSPACE_PATH:-}" ] || return 0

  local _dolphin_workspace_codex_home="$DOLPHIN_WORKSPACE_PATH/.codex"
  [ -f "$_dolphin_workspace_codex_home/config.toml" ] || return 0

  local _dolphin_workspace_path_toml
  _dolphin_workspace_path_toml="$(_dolphin_toml_escape "$DOLPHIN_WORKSPACE_PATH")"
  _dolphin_codex_args+=("-c" "projects={\"$_dolphin_workspace_path_toml\"={trust_level=\"trusted\"}}")
  _dolphin_debug "using trusted workspace Codex project config path=$DOLPHIN_WORKSPACE_PATH"
}

_dolphin_configure_project_trust

# The box firewall rewrites headers and breaks WebSocket upgrades, so stay on HTTP.
_dolphin_configure_router() {
  [ -n "${DOLPHIN_HOME_DIR:-}" ] && [ -n "${DOLPHIN_ORGANIZATION_ID:-}" ] && [ -z "${OPENAI_BASE_URL:-}" ] || return 0
  [ -n "${DOLPHIN_SANDBOX_WORKSPACE_ID:-}" ] || [ -x "{{DOLPHIN_BIN}}" ] || return 0
  [ ! -e "$DOLPHIN_HOME_DIR/state/agent-local-default-codex" ] || return 0
  # The user's own provider stays.
  grep -qsE '^[[:space:]]*model_provider[[:space:]]*=' "${CODEX_HOME:-$HOME/.codex}/config.toml" && return 0
  local _dolphin_router_file="$DOLPHIN_HOME_DIR/state/agent-router-codex-$DOLPHIN_ORGANIZATION_ID"
  local _dolphin_router_url
  _dolphin_router_url="$(cat "$_dolphin_router_file" 2>/dev/null)"
  [ -n "$_dolphin_router_url" ] || return 0

  local _dolphin_router_headers=",http_headers={\"x-dolphin-organization-id\"=\"$(_dolphin_toml_escape "$DOLPHIN_ORGANIZATION_ID")\"}"
  local _dolphin_router_auth
  if [ -n "${DOLPHIN_SANDBOX_WORKSPACE_ID:-}" ]; then
    _dolphin_router_auth=",experimental_bearer_token=\"{{ROUTER_PLACEHOLDER}}\""
  else
    _dolphin_router_auth=",auth={command=\"$(_dolphin_toml_escape "{{DOLPHIN_BIN}}")\",args=[\"auth\",\"token\"],refresh_interval_ms=600000}"
  fi
  _dolphin_codex_args+=(
    "-c" "model_provider=\"dolphin-router\""
    "-c" "model_providers.dolphin-router={name=\"Dolphin router\",base_url=\"$(_dolphin_toml_escape "$_dolphin_router_url")/codex\",wire_api=\"responses\",supports_websockets=false,requires_openai_auth=false$_dolphin_router_headers$_dolphin_router_auth}"
  )
  _dolphin_debug "routing Codex through $_dolphin_router_url"
}

_dolphin_configure_router

_dolphin_child_pids_for() {
  if command -v pgrep >/dev/null 2>&1; then
    pgrep -P "$1" 2>/dev/null || true
    return 0
  fi
  ps -axo pid=,ppid= 2>/dev/null | awk -v ppid="$1" '$2 == ppid { print $1 }' 2>/dev/null || true
}

_dolphin_cleanup_session_watcher() {
  if [ -n "$DOLPHIN_CODEX_SESSION_WATCHER_PID" ]; then
    _dolphin_watcher_pid="$DOLPHIN_CODEX_SESSION_WATCHER_PID"
    _dolphin_child_pids="$(_dolphin_child_pids_for "$_dolphin_watcher_pid" | tr '\n' ' ')"
    for _dolphin_child_pid in $_dolphin_child_pids; do
      kill -TERM "$_dolphin_child_pid" >/dev/null 2>&1 || true
    done
    kill -TERM "$_dolphin_watcher_pid" >/dev/null 2>&1 || true
    sleep 0.2
    _dolphin_child_pids="$_dolphin_child_pids $(_dolphin_child_pids_for "$_dolphin_watcher_pid" | tr '\n' ' ')"
    for _dolphin_child_pid in $_dolphin_child_pids; do
      kill -KILL "$_dolphin_child_pid" >/dev/null 2>&1 || true
    done
    kill -KILL "$_dolphin_watcher_pid" >/dev/null 2>&1 || true
    _dolphin_debug "session watcher cleanup signaled pid=$_dolphin_watcher_pid"
    DOLPHIN_CODEX_SESSION_WATCHER_PID=""
  fi
}

_dolphin_exit_trap() {
  _dolphin_status=$?
  trap - EXIT HUP INT TERM
  _dolphin_cleanup_session_watcher
  exit "$_dolphin_status"
}

trap _dolphin_exit_trap EXIT HUP INT TERM

if [ "$_dolphin_has_dolphin_context" = "1" ] && [ -f "$_dolphin_notify_path" ]; then
  export CODEX_TUI_RECORD_SESSION="${CODEX_TUI_RECORD_SESSION:-1}"
  export CODEX_TUI_SESSION_LOG_PATH="${TMPDIR:-/tmp}/dolphin-codex-session-$$_$(date +%s).jsonl"
  _dolphin_debug "session watcher starting terminalId=$DOLPHIN_TERMINAL_ID tabId=$DOLPHIN_TAB_ID paneId=$DOLPHIN_PANE_ID log=$CODEX_TUI_SESSION_LOG_PATH notify=$_dolphin_notify_path"

  (
    _dolphin_notify="$_dolphin_notify_path"
    _dolphin_session_log="$CODEX_TUI_SESSION_LOG_PATH"

    _dolphin_emit_event() {
      _dolphin_payload=$(printf '{"hook_event_name":"%s"}' "$1")
      _dolphin_debug "emitting $1 via $_dolphin_notify"
      bash "$_dolphin_notify" "$_dolphin_payload" >/dev/null 2>&1 || true
    }

    _dolphin_i=0
    while [ ! -f "$_dolphin_session_log" ] && [ "$_dolphin_i" -lt 200 ]; do
      _dolphin_i=$((_dolphin_i + 1))
      sleep 0.1
    done
    if [ ! -f "$_dolphin_session_log" ]; then
      _dolphin_debug "session log not found path=$_dolphin_session_log"
      exit 0
    fi
    _dolphin_debug "watching session=$_dolphin_session_log"

    tail -n +1 -F "$_dolphin_session_log" 2>/dev/null | while IFS= read -r _dolphin_line; do
      case "$_dolphin_line" in
        *'"dir":"from_tui"'*'"kind":"op"'*'"UserTurn"'*) _dolphin_emit_event "Start" ;;
        *'_approval_request"'*) _dolphin_emit_event "PermissionRequest" ;;
      esac
    done
  ) 2>/dev/null &
  DOLPHIN_CODEX_SESSION_WATCHER_PID=$!
  _dolphin_debug "session watcher pid=$DOLPHIN_CODEX_SESSION_WATCHER_PID"
else
  _dolphin_notify_exists="0"
  [ -f "$_dolphin_notify_path" ] && _dolphin_notify_exists="1"
  _dolphin_debug "session watcher disabled hasDolphinContext=$_dolphin_has_dolphin_context terminalId=$DOLPHIN_TERMINAL_ID tabId=$DOLPHIN_TAB_ID paneId=$DOLPHIN_PANE_ID notifyExists=$_dolphin_notify_exists notify=$_dolphin_notify_path"
fi

# Native hooks separate the main Stop event from SubagentStop. Do not inject
# Codex's legacy notify callback: it reports both as agent-turn-complete without
# parent metadata, so Dolphin cannot filter subagent completions.
#
# Codex gates each hooks.json entry behind per-hook trust, and an untrusted
# hook is silently skipped — losing the Stop hook, Dolphin's only completion
# signal for Codex, while the session watcher above still reports Start. The
# builtin launch commands pass the bypass themselves; append it for every
# other launch (manual `codex`, stale host agent configs, custom presets)
# unless the caller already did — codex rejects the flag when repeated. Hooks
# the user explicitly disabled stay disabled; the bypass only skips the trust
# gate.
_dolphin_bypass_hook_trust="--dangerously-bypass-hook-trust"
for _dolphin_arg in "$@"; do
  # Tokens past `--` are prompt text, never flags — stop scanning there so a
  # prompt that mentions the flag doesn't suppress the real one.
  [ "$_dolphin_arg" = "--" ] && break
  if [ "$_dolphin_arg" = "--dangerously-bypass-hook-trust" ]; then
    _dolphin_bypass_hook_trust=""
    break
  fi
done
"$REAL_BIN" "${_dolphin_codex_args[@]}" --enable hooks ${_dolphin_bypass_hook_trust:+"$_dolphin_bypass_hook_trust"} "$@"
DOLPHIN_CODEX_STATUS=$?
_dolphin_debug "codex exited status=$DOLPHIN_CODEX_STATUS"

_dolphin_cleanup_session_watcher

# Current Codex releases have a native SessionEnd hook. Keep this wrapper
# report as a compatibility fallback for older releases that do not: v2
# binding teardown is idempotent, so a duplicate from a current release is
# harmless. Only report a normal exit (status < 128); a signal death (SIGHUP
# from a killed pty/daemon) must stay unreported so the session remains a
# resume candidate. The signal traps above bypass this line entirely.
if [ "$_dolphin_has_dolphin_context" = "1" ] && [ -f "$_dolphin_notify_path" ] && [ "$DOLPHIN_CODEX_STATUS" -lt 128 ]; then
  _dolphin_debug "emitting SessionEnd status=$DOLPHIN_CODEX_STATUS"
  bash "$_dolphin_notify_path" '{"hook_event_name":"SessionEnd"}' >/dev/null 2>&1 || true
fi

trap - EXIT HUP INT TERM
exit "$DOLPHIN_CODEX_STATUS"
