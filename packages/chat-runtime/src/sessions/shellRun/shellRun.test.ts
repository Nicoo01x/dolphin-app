import { describe, expect, test } from "bun:test";
import { tmpdir } from "node:os";
import { spawnShell } from "./shellRun";

function run(command: string, timeoutMs = 5_000) {
	const out: string[] = [];
	return spawnShell({
		command,
		cwd: tmpdir(),
		timeoutMs,
		signal: new AbortController().signal,
		onOutput: (stream, text) => out.push(`${stream}:${text}`),
	}).then((exit) => ({ exit, out }));
}

describe("spawnShell", () => {
	test("streams stdout and stderr and reports the exit code", async () => {
		const { exit, out } = await run("echo hi; echo oops >&2; exit 3");
		expect(exit).toEqual({ exitCode: 3, timedOut: false });
		expect(out.sort()).toEqual(["stderr:oops\n", "stdout:hi\n"]);
	});

	test("stops a command that runs past its timeout", async () => {
		const { exit } = await run("sleep 30", 50);
		expect(exit.timedOut).toBe(true);
	});
});
