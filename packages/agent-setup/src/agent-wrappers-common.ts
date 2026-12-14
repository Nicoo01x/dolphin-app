import fs from "node:fs";
import path from "node:path";
import { quoteSingleShell } from "@dolphin/shared/agent-prompt-launch";
import { wrapperBinDirCasePattern } from "./agent-binary";
import { DOLPHIN_MANAGED_BINARIES } from "./agent-setup-targets";
import { ARTIFACT_GUARD_SCRIPT_NAME } from "./artifact-guard-hook";
import { NOTIFY_SCRIPT_NAME } from "./notify-hook";
import { getBinDir } from "./paths";

export { DOLPHIN_MANAGED_BINARIES };

export const WRAPPER_MARKER_PREFIX = "# Dolphin agent-wrapper";
export const WRAPPER_MARKER = `${WRAPPER_MARKER_PREFIX} v5`;

/** Wrapper passes allowed per binary in one process tree before it refuses to run. */
export const MAX_WRAPPER_NESTING = 8;
export const WRAPPER_LOOP_EXIT_STATUS = 126;

export function getWrapperDepthVar(binaryName: string): string {
	return `DOLPHIN_WRAPPER_DEPTH_${binaryName.replace(/[^A-Za-z0-9]/g, "_")}`;
}

/** Path (under DOLPHIN_HOME_DIR) of the runtime notify hook script. */
export const MANAGED_NOTIFY_RELATIVE_PATH = `hooks/${NOTIFY_SCRIPT_NAME}`;

/**
 * Literal substring every guarded managed command contains. Managed-command
 * predicates must match it: the guarded form carries neither an absolute
 * notify path nor a `/.dolphin/` segment, so without this check a re-merge
 * would fail to recognize its own entries and append duplicates.
 */
export const DYNAMIC_NOTIFY_PATH_MARKER = `$DOLPHIN_HOME_DIR/${MANAGED_NOTIFY_RELATIVE_PATH}`;

/**
 * Shell command written into an agent's global hook config. The notify path is
 * resolved at runtime from DOLPHIN_HOME_DIR so one shared config works for both
 * dev and prod installs. `DOLPHIN_HOOK_HARNESS` names the harness whose config
 * this command lives in; it is the identity fallback when the agent was
 * launched outside the Dolphin wrapper (system PATH resolved the real binary,
 * so no `DOLPHIN_AGENT_ID` was exported). It must never override the wrapper's
 * export: one harness can run another's hook config — cursor-agent replays
 * `~/.claude/settings.json`, and an agent's tool call can launch a second CLI
 * whose config fires under the terminal's agent — and the notify script uses
 * the disagreement to drop those events instead of relabeling the terminal.
 *
 * `eventType` sets `DOLPHIN_HOOK_EVENT` for harnesses whose payload does not
 * name the event (Antigravity); the notify script prefers it over the payload.
 */
export function getManagedNotifyHookCommand(
	agentId: string,
	eventType?: string,
): string {
	const eventAssignment = eventType ? ` DOLPHIN_HOOK_EVENT=${eventType}` : "";
	return `[ -n "$DOLPHIN_HOME_DIR" ] && [ -x "$DOLPHIN_HOME_DIR/${MANAGED_NOTIFY_RELATIVE_PATH}" ] && DOLPHIN_HOOK_HARNESS=${agentId}${eventAssignment} "$DOLPHIN_HOME_DIR/${MANAGED_NOTIFY_RELATIVE_PATH}" || true`;
}

export const MANAGED_ARTIFACT_GUARD_RELATIVE_PATH = `hooks/${ARTIFACT_GUARD_SCRIPT_NAME}`;

export const DYNAMIC_ARTIFACT_GUARD_PATH_MARKER = `$DOLPHIN_HOME_DIR/${MANAGED_ARTIFACT_GUARD_RELATIVE_PATH}`;

export function getManagedArtifactGuardHookCommand(): string {
	return `[ -n "$DOLPHIN_HOME_DIR" ] && [ -x "$DOLPHIN_HOME_DIR/${MANAGED_ARTIFACT_GUARD_RELATIVE_PATH}" ] && "$DOLPHIN_HOME_DIR/${MANAGED_ARTIFACT_GUARD_RELATIVE_PATH}" || true`;
}

// Dev setup (.dolphin/lib/setup/steps.sh) points DOLPHIN_HOME_DIR at
// $PWD/dolphin-dev-data — without a leading dot — so we must recognize that
// variant to reap stale notify.sh paths from deleted worktrees.
const DOLPHIN_MANAGED_HOOK_PATH_PATTERN =
	/\/(?:\.dolphin(?:-[^/'"\s\\]+)?|dolphin-dev-data)\//;

import { writeFileIfChanged } from "./write-file-if-changed";

export { writeFileIfChanged };

/**
 * Deletes a wholly Dolphin-owned file, gated on its content signature so a
 * user file at the same path is never removed.
 */
export function removeOwnedFileIfMarked(
	filePath: string,
	signature: string,
	label: string,
): void {
	try {
		if (!fs.existsSync(filePath)) return;
		const content = fs.readFileSync(filePath, "utf-8");
		if (!content.includes(signature)) return;
		fs.unlinkSync(filePath);
		console.log(`[agent-setup] Removed ${label}`);
	} catch (error) {
		console.warn(`[agent-setup] Failed to remove ${label}:`, error);
	}
}

export function isDolphinManagedHookCommand(
	command: string | undefined,
	scriptName: string,
): boolean {
	if (!command) return false;
	const normalized = command.replaceAll("\\", "/");
	if (!normalized.includes(`/hooks/${scriptName}`)) return false;
	return DOLPHIN_MANAGED_HOOK_PATH_PATTERN.test(normalized);
}

/**
 * Recognizes every form of Dolphin's notify hook command: the current
 * guarded form (dynamic marker), a current absolute notify path, and stale
 * absolute paths from other installs/worktrees.
 */
export function isManagedNotifyCommand(
	command: string | undefined,
	notifyScriptPath: string,
): boolean {
	return Boolean(
		command?.includes(notifyScriptPath) ||
			command?.includes(DYNAMIC_NOTIFY_PATH_MARKER) ||
			isDolphinManagedHookCommand(command, NOTIFY_SCRIPT_NAME),
	);
}

export function isManagedArtifactGuardCommand(
	command: string | undefined,
	artifactGuardScriptPath: string,
): boolean {
	return Boolean(
		command?.includes(artifactGuardScriptPath) ||
			command?.includes(DYNAMIC_ARTIFACT_GUARD_PATH_MARKER) ||
			isDolphinManagedHookCommand(command, ARTIFACT_GUARD_SCRIPT_NAME),
	);
}

/**
 * A candidate is never the real binary when it is this wrapper (`-ef` follows
 * symlinks, so aliased bin dirs, links elsewhere on PATH and relative or
 * duplicate entries all match) or any other Dolphin wrapper, found by the
 * marker on its second line. Neither check depends on HOME or on where the
 * wrapper was generated.
 */
function buildRealBinaryResolver(): string {
	return `find_real_binary() {
  local name="$1"
  local IFS=:
  local dir candidate first_line marker_line
  for dir in $PATH; do
    [ -z "$dir" ] && continue
    dir="\${dir%/}"
    case "$dir" in
      ${wrapperBinDirCasePattern()}) continue ;;
    esac
    candidate="$dir/$name"
    [ -x "$candidate" ] && [ ! -d "$candidate" ] || continue
    [ "$candidate" -ef "$0" ] && continue
    marker_line=""
    { IFS= read -r -n 256 first_line; IFS= read -r -n 256 marker_line; } 2>/dev/null <"$candidate"
    case "$marker_line" in
      "${WRAPPER_MARKER_PREFIX}"*) continue ;;
    esac
    printf "%s\\n" "$candidate"
    return 0
  done
  return 1
}
`;
}

/**
 * Last line of defense if the resolver ever lets the wrapper find itself: the
 * counter lives in the environment, which every re-entry inherits (child or
 * exec), so the loop ends after a few passes with a clear message.
 */
function buildLoopGuard(binaryName: string): string {
	const depthVar = getWrapperDepthVar(binaryName);
	return `_dolphin_depth="\${${depthVar}:-0}"
case "$_dolphin_depth" in *[!0-9]*) _dolphin_depth=0 ;; esac
if [ "$_dolphin_depth" -ge ${MAX_WRAPPER_NESTING} ]; then
  echo "Dolphin: ${binaryName} wrapper started ${MAX_WRAPPER_NESTING} times in one process tree. Either a PATH entry leads back to this wrapper ($0), or ${binaryName} is nested more than ${MAX_WRAPPER_NESTING} levels deep. Run 'type -a ${binaryName}' to see each ${binaryName} on PATH." >&2
  exit ${WRAPPER_LOOP_EXIT_STATUS}
fi
export ${depthVar}=$((10#$_dolphin_depth + 1))

`;
}

/**
 * Shell block that re-resolves the Usage-tab default account at launch.
 * The PTY env is frozen at terminal spawn, so an account switch would
 * otherwise reach only brand-new terminals; this re-reads the host's
 * pointer file every time the agent starts instead. Dolphin terminals
 * only, and a value the user exported by hand — one that differs from what
 * Dolphin injected at spawn — always wins. A missing pointer file (older
 * host build) changes nothing; an empty one means the system default.
 */
export function buildDefaultAccountResolver(
	envVar: string,
	pointerName: string,
	ambientEnvVar?: string,
): string {
	const pointer = `"$DOLPHIN_HOME_DIR/state/${pointerName}"`;
	const restoreSystemDefault = ambientEnvVar
		? `if [ -n "\${${ambientEnvVar}}" ]; then
    export ${envVar}="\${${ambientEnvVar}}"
    export DOLPHIN_DEFAULT_${envVar}="\${${ambientEnvVar}}"
  else
    unset ${envVar}
    unset DOLPHIN_DEFAULT_${envVar}
  fi`
		: `unset ${envVar}
  unset DOLPHIN_DEFAULT_${envVar}`;
	return `if [ -n "$DOLPHIN_TERMINAL_ID" ] && [ -n "$DOLPHIN_HOME_DIR" ] \\
  && { [ -z "\${${envVar}}" ] || [ "\${${envVar}}" = "\${DOLPHIN_DEFAULT_${envVar}}" ]; } \\
  && [ -f ${pointer} ]; then
  dolphin_default_account="$(cat ${pointer} 2>/dev/null)"
  if [ -n "$dolphin_default_account" ] && [ -d "$dolphin_default_account" ]; then
    export ${envVar}="$dolphin_default_account"
    export DOLPHIN_DEFAULT_${envVar}="$dolphin_default_account"
  else
    ${restoreSystemDefault}
  fi
fi

`;
}

const OWN_CLAUDE_SETUP =
	'"(apiKeyHelper|ANTHROPIC_(BASE_URL|AUTH_TOKEN|API_KEY)|CLAUDE_CODE_USE_[A-Z]+)"[[:space:]]*:';

/**
 * Claude's settings files win over the environment, so a gateway set there
 * would receive the Dolphin token.
 */
function buildOwnClaudeSetupCheck(): string {
	return `_dolphin_own_claude_setup() {
  [ -n "$CLAUDE_CODE_USE_BEDROCK$CLAUDE_CODE_USE_VERTEX$CLAUDE_CODE_USE_FOUNDRY" ] && return 0
  local arg
  for arg in "$@"; do
    case "$arg" in
      --) break ;;
      --settings|--settings=*) return 0 ;;
    esac
  done
  grep -qsE '${OWN_CLAUDE_SETUP}' \\
    "\${CLAUDE_CONFIG_DIR:-$HOME/.claude}/settings.json" \\
    "$PWD/.claude/settings.json" "$PWD/.claude/settings.local.json" \\
    "/Library/Application Support/ClaudeCode/managed-settings.json" \\
    /etc/claude-code/managed-settings.json
}
`;
}

// A box sends the placeholder; its firewall adds the credential.
export function buildClaudeRouterBlock(
	dolphinBin: string,
	placeholder: string,
): string {
	const bin = quoteSingleShell(dolphinBin);
	const settings = quoteSingleShell(
		JSON.stringify({ apiKeyHelper: `${bin} auth token` }),
	);
	return `${buildOwnClaudeSetupCheck()}_dolphin_claude_args=()
if [ -n "$DOLPHIN_ROUTED_ANTHROPIC_BASE_URL" ] && [ "$ANTHROPIC_BASE_URL" = "$DOLPHIN_ROUTED_ANTHROPIC_BASE_URL" ]; then
  unset ANTHROPIC_BASE_URL
fi
unset DOLPHIN_ROUTED_ANTHROPIC_BASE_URL
dolphin_router_url=""
if [ -n "$DOLPHIN_HOME_DIR" ] && [ -n "$DOLPHIN_ORGANIZATION_ID" ] \\
  && [ -z "$ANTHROPIC_BASE_URL" ] && [ ! -e "$DOLPHIN_HOME_DIR/state/agent-local-default-claude" ] \\
  && { [ -n "$DOLPHIN_SANDBOX_WORKSPACE_ID" ] || [ -x ${bin} ]; }; then
  dolphin_router_url="$(cat "$DOLPHIN_HOME_DIR/state/agent-router-claude-$DOLPHIN_ORGANIZATION_ID" 2>/dev/null)"
fi
if [ -n "$dolphin_router_url" ] && ! _dolphin_own_claude_setup "$@"; then
  export ANTHROPIC_BASE_URL="$dolphin_router_url/claude"
  export DOLPHIN_ROUTED_ANTHROPIC_BASE_URL="$ANTHROPIC_BASE_URL"
  unset CLAUDE_CODE_OAUTH_TOKEN ANTHROPIC_API_KEY
  dolphin_org_header="x-dolphin-organization-id: $DOLPHIN_ORGANIZATION_ID"
  case "$ANTHROPIC_CUSTOM_HEADERS" in
    *"$dolphin_org_header"*) ;;
    *) export ANTHROPIC_CUSTOM_HEADERS="\${ANTHROPIC_CUSTOM_HEADERS:+$ANTHROPIC_CUSTOM_HEADERS
}$dolphin_org_header" ;;
  esac
  if [ -n "$DOLPHIN_SANDBOX_WORKSPACE_ID" ]; then
    export ANTHROPIC_AUTH_TOKEN="${placeholder}"
  else
    unset ANTHROPIC_AUTH_TOKEN
    export CLAUDE_CODE_API_KEY_HELPER_TTL_MS="\${CLAUDE_CODE_API_KEY_HELPER_TTL_MS:-600000}"
    _dolphin_claude_args=(--settings ${settings})
  fi
fi

`;
}

function getMissingBinaryMessage(name: string): string {
	return `Dolphin: ${name} not found in PATH. Install it and ensure it is on PATH, then retry.`;
}

export function getWrapperPath(binaryName: string): string {
	return path.join(getBinDir(), binaryName);
}

function buildExitReportBlock(): string {
	return `if [ -n "$_dolphin_owns_launch" ] && [ -z "$_dolphin_skip_launch_report" ] \\
  && [ -n "$DOLPHIN_TERMINAL_ID" ] && [ -n "$DOLPHIN_HOME_DIR" ] \\
  && [ -x "$DOLPHIN_HOME_DIR/${MANAGED_NOTIFY_RELATIVE_PATH}" ]; then
  "$REAL_BIN" "$@"
  _dolphin_status=$?
  if [ "$_dolphin_status" -lt 128 ]; then
    "$DOLPHIN_HOME_DIR/${MANAGED_NOTIFY_RELATIVE_PATH}" '{"hook_event_name":"SessionEnd"}' >/dev/null 2>&1 </dev/null || true
  fi
  exit "$_dolphin_status"
fi

`;
}

export interface BuildWrapperScriptOptions {
	/**
	 * `BuiltinAgentId` for the wrapped binary (e.g. "claude", "codex"). When
	 * set, the wrapper exports `DOLPHIN_AGENT_ID` so the agent process and
	 * any hook subprocess it spawns inherit the wrapper-level identity. The
	 * notify-hook script forwards this into the v2 hook payload.
	 *
	 * The export is first-wins: `DOLPHIN_AGENT_ID` already being set means a
	 * wrapper ran earlier in this terminal and this launch is nested under
	 * its agent (a tool call running another CLI). The terminal's agent is
	 * the outer one, so the wrapper keeps that identity and skips the launch
	 * report. The host strips `DOLPHIN_*` from every PTY env, so the
	 * variable can only arrive from a wrapper in the same terminal.
	 */
	agentId?: string;
	beforeLaunch?: string;
	/**
	 * For a harness with no session-end hook: run it as a child and report
	 * its exit, so a session quit in the middle of a turn does not stay
	 * "working". A signal death is not reported, which keeps a session that
	 * died with its pty a resume candidate.
	 */
	reportExit?: boolean;
	/** Used only when PATH has no such binary, so the user's own install wins. */
	fallbackBinary?: string;
}

/**
 * Shell block that reports the agent launch to the host so the terminal gets
 * an agent binding the moment a harness starts — not on its first native hook.
 * Some harnesses defer their SessionStart hook until the first turn (Codex
 * creates its rollout lazily, so an idle or resumed TUI fires nothing) and
 * some have no session hooks at all (vibe); the wrapper is the one launch-time
 * signal every harness shares. The report is delayed and liveness-gated so
 * `--help`-style probes that exit right away never bind a pane, and the
 * subshell survives `exec` — after it, the captured pid IS the agent process.
 * Harnesses with working native SessionStart hooks fire too; the host upsert
 * makes the duplicate harmless and lets them attach the real session id.
 */
function buildLaunchReportBlock(): string {
	return `_dolphin_skip_launch_report=""
for _dolphin_arg in "$@"; do
  # Tokens past \`--\` are prompt text, never flags.
  [ "$_dolphin_arg" = "--" ] && break
  case "$_dolphin_arg" in
    --help|-h|--version|-V|-v)
      _dolphin_skip_launch_report="1"
      break
      ;;
  esac
done
if [ -z "$_dolphin_skip_launch_report" ] && [ -n "$DOLPHIN_TERMINAL_ID" ] \\
  && [ -n "$DOLPHIN_HOME_DIR" ] && [ -x "$DOLPHIN_HOME_DIR/${MANAGED_NOTIFY_RELATIVE_PATH}" ]; then
  _dolphin_launch_pid=$$
  (
    sleep 2
    kill -0 "$_dolphin_launch_pid" 2>/dev/null || exit 0
    exec "$DOLPHIN_HOME_DIR/${MANAGED_NOTIFY_RELATIVE_PATH}" '{"hook_event_name":"SessionStart"}'
  ) >/dev/null 2>&1 </dev/null &
fi

`;
}

function buildFallbackBinaryBlock(fallbackBinary: string | undefined): string {
	if (!fallbackBinary) return "";
	const quoted = quoteSingleShell(fallbackBinary);
	return `if [ -z "$REAL_BIN" ] && [ -x ${quoted} ] && [ ! -d ${quoted} ]; then
  REAL_BIN=${quoted}
fi
`;
}

export function buildWrapperScript(
	binaryName: string,
	execLine: string,
	options: BuildWrapperScriptOptions = {},
): string {
	// See BuildWrapperScriptOptions.agentId for why the export is first-wins.
	const identity = options.agentId
		? `if [ -z "$DOLPHIN_AGENT_ID" ]; then
export DOLPHIN_AGENT_ID="${options.agentId}"
export DOLPHIN_AGENT_LAUNCH_ID="$$-$(date +%s)"
_dolphin_owns_launch="1"

${buildLaunchReportBlock()}fi

`
		: "";
	const exitReport = options.reportExit ? buildExitReportBlock() : "";
	return `#!/bin/bash
${WRAPPER_MARKER}
# Dolphin wrapper for ${binaryName}

${buildLoopGuard(binaryName)}${buildRealBinaryResolver()}
REAL_BIN="$(find_real_binary "${binaryName}")"
${buildFallbackBinaryBlock(options.fallbackBinary)}if [ -z "$REAL_BIN" ]; then
  echo "${getMissingBinaryMessage(binaryName)}" >&2
  exit 127
fi

${options.beforeLaunch ?? ""}${identity}${exitReport}${execLine}
`;
}

export function createWrapper(binaryName: string, script: string): void {
	const changed = writeFileIfChanged(getWrapperPath(binaryName), script, 0o755);
	(changed ? console.log : console.debug)(
		`[agent-setup] ${changed ? "Updated" : "Verified"} ${binaryName} wrapper`,
	);
}
