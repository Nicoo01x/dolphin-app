import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { getBinDir } from "@dolphin/agent-setup/paths";

/** The first line is the desktop app's own marker, so the app may replace this file. */
const HEADER = `#!/bin/sh
# Dolphin bundled CLI shim v1
# standalone CLI
`;

/**
 * The agent wrappers get their token from `<app home>/bin/dolphin`. The desktop
 * app writes it; on a machine with only the CLI (`<root>/lib/node`,
 * `<root>/bin/dolphin`) the host does.
 */
export function installStandaloneCliShim(
	execPath = process.execPath,
	binDir = getBinDir(),
): void {
	const installedBin = join(dirname(dirname(execPath)), "bin");
	const cli = join(installedBin, "dolphin");
	if (!existsSync(cli) || !existsSync(join(installedBin, "dolphin-host")))
		return;
	const shim = join(binDir, "dolphin");
	const contents = `${HEADER}exec '${cli.replaceAll("'", `'\\''`)}' "$@"\n`;
	if (existsSync(shim)) {
		const current = readFileSync(shim, "utf8");
		if (current === contents || !current.startsWith(HEADER)) return;
	}
	mkdirSync(binDir, { recursive: true });
	writeFileSync(shim, contents, { mode: 0o755 });
}
