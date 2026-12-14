/**
 * Shell launch configuration for v2 terminals.
 *
 * Behavioral reference: packages/agent-setup/src/shell-wrappers.ts
 *
 * Upstream patterns:
 * - VS Code: ZDOTDIR for zsh, --init-file for bash, --init-command for fish
 * - Kitty: KITTY_ORIG_ZDOTDIR for zsh, ENV for bash, XDG_DATA_DIRS for fish
 */
import { existsSync, readFileSync } from "node:fs";
import { homedir } from "node:os";
import path from "node:path";
import { SHELL_EXIT_MARKER_SCRIPT } from "@dolphin/shared/shell-exit-marker";
import {
	type ResolveConfiguredShellOptions,
	resolveConfiguredShell,
} from "./user-shell.ts";

/** Does not default to /bin/zsh — falls back to /bin/sh (POSIX-guaranteed). */
export function resolveLaunchShell(
	baseEnv: Record<string, string>,
	options?: ResolveConfiguredShellOptions,
): string {
	return resolveConfiguredShell(baseEnv, options);
}

export function getDolphinShellPaths(dolphinHomeDir: string): {
	BIN_DIR: string;
	ZSH_DIR: string;
	BASH_DIR: string;
} {
	return {
		BIN_DIR: path.join(dolphinHomeDir, "bin"),
		ZSH_DIR: path.join(dolphinHomeDir, "zsh"),
		BASH_DIR: path.join(dolphinHomeDir, "bash"),
	};
}

function getShellName(shell: string): string {
	return path.basename(shell);
}

const SHELL_READY_MARKER_SCRIPT = "\\033]133;A\\007";

function fileContainsShellReadyMarker(filePath: string): boolean {
	try {
		return readFileSync(filePath, "utf8").includes(SHELL_READY_MARKER_SCRIPT);
	} catch {
		return false;
	}
}

/**
 * Matches desktop shell-wrappers.ts fish init: idempotent PATH prepend +
 * OSC 133;A prompt marker (FinalTerm standard) for shell readiness.
 *
 * Protocol ref: https://gitlab.freedesktop.org/Per_Bothner/specifications/blob/master/proposals/semantic-prompts.md
 */
function buildFishInitCommand(binDir: string): string {
	const escaped = binDir
		.replaceAll("\\", "\\\\")
		.replaceAll('"', '\\"')
		.replaceAll("$", "\\$");
	return [
		`set -l _dolphin_bin "${escaped}"`,
		`contains -- "$_dolphin_bin" $PATH`,
		`or set -gx PATH "$_dolphin_bin" $PATH`,
		`function _dolphin_prompt_mark --on-event fish_prompt`,
		`printf '\\033]133;A\\007'`,
		`end`,
		`function _dolphin_exit_mark --on-event fish_exit`,
		`isatty stdout; and printf '${SHELL_EXIT_MARKER_SCRIPT}'`,
		`end`,
	].join("; ");
}

export interface ShellBootstrapParams {
	shell: string;
	baseEnv: Record<string, string>;
	dolphinHomeDir: string;
}

/**
 * Private bootstrap env for shell startup redirection.
 * Only zsh needs env vars (ZDOTDIR). Bash/fish use args only.
 */
export function getShellBootstrapEnv(
	params: ShellBootstrapParams,
): Record<string, string> {
	const { shell, baseEnv, dolphinHomeDir } = params;
	const shellName = getShellName(shell);
	const paths = getDolphinShellPaths(dolphinHomeDir);

	if (shellName === "zsh") {
		const zshrc = path.join(paths.ZSH_DIR, ".zshrc");
		if (existsSync(zshrc)) {
			return {
				DOLPHIN_ORIG_ZDOTDIR: baseEnv.ZDOTDIR || baseEnv.HOME || homedir(),
				ZDOTDIR: paths.ZSH_DIR,
			};
		}
	}

	return {};
}

export interface ShellLaunchParams {
	shell: string;
	dolphinHomeDir: string;
}

/**
 * Whether this exact launch configuration installs Dolphin's prompt marker.
 *
 * Shell name alone is not enough: stale or missing wrapper files mean zsh and
 * bash never emit OSC 133;A. Callers use this capability check to decide
 * whether automation can safely wait for the first prompt without risking an
 * indefinite stall on an unwrapped shell.
 */
export function shellLaunchExpectsReadyMarker(
	params: ShellLaunchParams,
): boolean {
	const { shell, dolphinHomeDir } = params;
	const shellName = getShellName(shell);
	const paths = getDolphinShellPaths(dolphinHomeDir);

	if (shellName === "zsh") {
		return (
			existsSync(path.join(paths.ZSH_DIR, ".zshrc")) &&
			fileContainsShellReadyMarker(path.join(paths.ZSH_DIR, ".zlogin"))
		);
	}

	if (shellName === "bash") {
		return fileContainsShellReadyMarker(path.join(paths.BASH_DIR, "rcfile"));
	}

	// Fish receives the marker hook directly in --init-command, so it does not
	// depend on wrapper files on disk.
	return shellName === "fish";
}

export function getShellLaunchArgs(params: ShellLaunchParams): string[] {
	const { shell, dolphinHomeDir } = params;
	const shellName = getShellName(shell);
	const paths = getDolphinShellPaths(dolphinHomeDir);

	if (shellName === "zsh") {
		return ["-l"];
	}

	if (shellName === "bash") {
		const rcfile = path.join(paths.BASH_DIR, "rcfile");
		if (existsSync(rcfile)) {
			return ["--rcfile", rcfile];
		}
		return ["-l"];
	}

	if (shellName === "fish") {
		return ["-l", "--init-command", buildFishInitCommand(paths.BIN_DIR)];
	}

	if (shellName === "sh" || shellName === "ksh") {
		return ["-l"];
	}

	return [];
}
