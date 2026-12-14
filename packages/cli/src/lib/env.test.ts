import { describe, expect, test } from "bun:test";

function apiUrlWith(extra: Record<string, string>): string {
	const env = Object.fromEntries(
		Object.entries(process.env).filter(
			([key]) => !/^DOLPHIN_(API_URL|SANDBOX_WORKSPACE_ID)$/.test(key),
		),
	);
	const result = Bun.spawnSync({
		cmd: [
			process.execPath,
			"-e",
			'console.log((await import("./src/lib/env.ts")).env.DOLPHIN_API_URL)',
		],
		cwd: `${import.meta.dir}/../..`,
		env: { ...env, ...extra },
	});
	return result.stdout.toString().trim();
}

describe("env.DOLPHIN_API_URL", () => {
	test("defaults to api.odolphin.tech", () => {
		expect(apiUrlWith({})).toBe("https://api.odolphin.tech");
	});

	test("stays on api.odolphin.tech in a cloud workspace", () => {
		expect(apiUrlWith({ DOLPHIN_SANDBOX_WORKSPACE_ID: "ws-1" })).toBe(
			"https://api.odolphin.tech",
		);
	});
});
