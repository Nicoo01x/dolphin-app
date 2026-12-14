import type { Subprocess } from "bun";

export async function waitForHttp(
	url: string,
	timeoutMs: number,
	intervalMs = 250,
): Promise<void> {
	const deadline = Date.now() + timeoutMs;
	let lastError: unknown;
	while (Date.now() < deadline) {
		try {
			const response = await fetch(url);
			if (response.status < 500) return;
			lastError = new Error(`HTTP ${response.status}`);
		} catch (error) {
			lastError = error;
		}
		await Bun.sleep(intervalMs);
	}
	throw new Error(
		`${url} no respondió en ${timeoutMs} ms: ${String(lastError)}`,
	);
}

export async function startDbProxy(
	rootDir: string,
	port: number,
	pgPort: number,
): Promise<Subprocess> {
	const proc = Bun.spawn(["bun", "packages/db/scripts/local-neon-proxy.ts"], {
		cwd: rootDir,
		stdout: "inherit",
		stderr: "inherit",
		env: {
			...process.env,
			LOCAL_DB_PROXY_PORT: String(port),
			LOCAL_PG_PORT: String(pgPort),
		},
	});
	await waitForHttp(`http://127.0.0.1:${port}/health`, 15_000);
	return proc;
}

export function stopProcess(proc: Subprocess): void {
	if (proc.exitCode !== null) return;
	if (process.platform === "win32") {
		Bun.spawnSync(["taskkill", "/PID", String(proc.pid), "/T", "/F"], {
			stdout: "ignore",
			stderr: "ignore",
		});
		return;
	}
	proc.kill("SIGTERM");
}
