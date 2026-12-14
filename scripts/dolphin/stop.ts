#!/usr/bin/env bun
/**
 * Stops the stack started by `bun run dolphin:dev`. Only the process trees
 * recorded in dolphin-dev-data/dolphin-dev.json are touched.
 */
import { existsSync, readFileSync, rmSync } from "node:fs";
import { join, resolve } from "node:path";

const PID_FILE = join(
	resolve(import.meta.dir, "..", ".."),
	"dolphin-dev-data",
	"dolphin-dev.json",
);

if (!existsSync(PID_FILE)) {
	console.log("[dolphin] no hay nada corriendo");
	process.exit(0);
}

const { orchestrator, children } = JSON.parse(
	readFileSync(PID_FILE, "utf8"),
) as {
	orchestrator: number;
	children: number[];
};

for (const pid of [...children].reverse().concat(orchestrator)) {
	const kill =
		process.platform === "win32"
			? Bun.spawnSync(["taskkill", "/PID", String(pid), "/T", "/F"], {
					stdout: "ignore",
					stderr: "ignore",
				})
			: Bun.spawnSync(["kill", "-TERM", String(pid)], {
					stdout: "ignore",
					stderr: "ignore",
				});
	console.log(
		`[dolphin] ${pid}: ${kill.exitCode === 0 ? "frenado" : "ya no estaba"}`,
	);
}
rmSync(PID_FILE, { force: true });
