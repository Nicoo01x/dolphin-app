import path from "node:path";
import {
	isExecutableFile,
	isWrapperBinDir,
	resolveAgentBinary,
} from "@dolphin/agent-setup";

const WINDOWS_EXTENSIONS = [".exe", ".cmd", ".bat", ".com"];

export interface AgentInstallProbe {
	pathValue: string;
	platform?: NodeJS.Platform;
	isExecutable?: (filePath: string) => boolean;
	resolveManaged?: (binary: string, pathValue: string) => boolean;
}

export interface AgentInstallState {
	configId: string;
	installed: boolean;
}

function closingQuote(
	command: string,
	index: number,
	wordStart: boolean,
): number {
	const quote = command[index];
	const close = command.indexOf(quote ?? "", index + 1);
	if (quote === '"' || wordStart) return close;
	return /\s/.test(command.slice(index + 1, close)) ? -1 : close;
}

/** Splits like a shell, except an apostrophe inside a word that does not close before the next space stays literal (`O'Brien`). */
function commandWords(command: string): string[] {
	const words: string[] = [];
	let word: string | null = null;
	for (let index = 0; index < command.length; index++) {
		const char = command[index] ?? "";
		if (/\s/.test(char)) {
			if (word !== null) words.push(word);
			word = null;
			continue;
		}
		const current: string = word ?? "";
		if (char !== '"' && char !== "'") {
			word = current + char;
			continue;
		}
		const wordStart = current === "" || current.endsWith("=");
		const close = closingQuote(command, index, wordStart);
		if (close !== -1) {
			word = current + command.slice(index + 1, close);
			index = close;
		} else if (!wordStart) {
			word = current + char;
		}
	}
	if (word !== null) words.push(word);
	return words;
}

/** The program a launch command runs: its first word after any VAR=value. */
export function agentBinaryOf(command: string): string | null {
	const binary = commandWords(command).find(
		(word) => !/^[A-Za-z_][A-Za-z0-9_]*=/.test(word),
	);
	return binary ? binary : null;
}

function namesFor(binary: string, platform: NodeJS.Platform): string[] {
	if (platform !== "win32" || path.extname(binary)) return [binary];
	return WINDOWS_EXTENSIONS.map((extension) => binary + extension);
}

/**
 * A terminal shell runs `.cmd` launchers too, so this looks wider than the
 * chat runtime does. Wrapper bin dirs hold a shim for every agent and prove
 * nothing.
 */
export function isAgentInstalled(
	binary: string,
	probe: AgentInstallProbe,
): boolean {
	const platform = probe.platform ?? process.platform;
	const isExecutable = probe.isExecutable ?? isExecutableFile;
	const names = namesFor(binary, platform);
	if (binary.includes("/") || binary.includes("\\")) {
		return names.some((name) => isExecutable(name));
	}
	const delimiter = platform === "win32" ? ";" : ":";
	for (const dir of probe.pathValue.split(delimiter)) {
		if (!dir || isWrapperBinDir(dir)) continue;
		if (names.some((name) => isExecutable(path.join(dir, name)))) return true;
	}
	const resolveManaged =
		probe.resolveManaged ??
		((name: string, pathValue: string) =>
			resolveAgentBinary(name, pathValue) !== null);
	return resolveManaged(binary, probe.pathValue);
}

export function installedAgents(
	configs: ReadonlyArray<{ id: string; command: string }>,
	probe: AgentInstallProbe,
): AgentInstallState[] {
	return configs.map((config) => {
		const binary = agentBinaryOf(config.command);
		return {
			configId: config.id,
			installed: binary !== null && isAgentInstalled(binary, probe),
		};
	});
}
