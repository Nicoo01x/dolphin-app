#!/usr/bin/env bun
/**
 * Starts the local Dolphin stack: Neon proxy → API → relay → desktop app.
 * The relay is optional: if it stops, the rest keeps running.
 * Stop it with Ctrl+C or `bun run dolphin:stop` from another terminal.
 *
 * Env (from .env): LOCAL_NEON_PROXY_PORT, LOCAL_PG_PORT, API_PORT,
 * DATABASE_URL_UNPOOLED (direct Postgres, to give every organization Enterprise).
 * DOLPHIN_CDP_PORT opens the renderer to CDP (default 9333, "off" disables).
 */
import { existsSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import type { Subprocess } from "bun";
import { defaultToChat } from "./default-chat";
import { assertLocalDatabaseUrl } from "./env-file";
import { startDbProxy, stopProcess, waitForHttp } from "./processes";
import { unlockAllPlans } from "./unlock-plans";

const ROOT = resolve(import.meta.dir, "..", "..");
const DATA_DIR = join(ROOT, "dolphin-dev-data");
const PID_FILE = join(DATA_DIR, "dolphin-dev.json");
const GIT_USR_BIN = "C:\\Program Files\\Git\\usr\\bin";

function childEnv(
	extra: Record<string, string> = {},
): Record<string, string | undefined> {
	const env: Record<string, string | undefined> = { ...process.env, ...extra };
	if (
		process.platform === "win32" &&
		!Bun.which("sh") &&
		existsSync(GIT_USR_BIN)
	) {
		const pathKey =
			Object.keys(env).find((key) => key.toUpperCase() === "PATH") ?? "PATH";
		env[pathKey] = `${env[pathKey] ?? ""};${GIT_USR_BIN}`;
	}
	return env;
}

function spawnApp(
	name: string,
	cwd: string,
	extra: Record<string, string> = {},
): Subprocess {
	console.log(`[dolphin] arrancando ${name}…`);
	return Bun.spawn(["bun", "run", "dev"], {
		cwd,
		stdout: "inherit",
		stderr: "inherit",
		env: childEnv(extra),
	});
}

const proxyPort = Number(process.env.LOCAL_NEON_PROXY_PORT ?? 47110);
const pgPort = Number(process.env.LOCAL_PG_PORT ?? 5432);
const apiPort = Number(process.env.API_PORT ?? 47101);
const cdpPort = process.env.DOLPHIN_CDP_PORT ?? "9333";

async function prepareAccounts(): Promise<void> {
	const url = process.env.DATABASE_URL_UNPOOLED;
	if (!url) throw new Error("falta DATABASE_URL_UNPOOLED en .env");
	assertLocalDatabaseUrl(url);
	const db = new Bun.SQL(url);
	try {
		const changed = await unlockAllPlans(db);
		if (changed > 0)
			console.log(`[dolphin] plan Enterprise en ${changed} organización(es)`);
		const chatUsers = await defaultToChat(db);
		if (chatUsers > 0)
			console.log(
				`[dolphin] chat como modo inicial para ${chatUsers} persona(s)`,
			);
	} finally {
		await db.close();
	}
}

const children: Subprocess[] = [];
let stopping = false;

function shutdown(code: number): never {
	if (!stopping) {
		stopping = true;
		console.log("[dolphin] frenando…");
		for (const child of [...children].reverse()) stopProcess(child);
		rmSync(PID_FILE, { force: true });
	}
	process.exit(code);
}

process.on("SIGINT", () => shutdown(0));
process.on("SIGTERM", () => shutdown(0));

mkdirSync(DATA_DIR, { recursive: true });
const recordPids = () =>
	writeFileSync(
		PID_FILE,
		JSON.stringify({
			orchestrator: process.pid,
			children: children.map((c) => c.pid),
		}),
	);

try {
	children.push(await startDbProxy(ROOT, proxyPort, pgPort));
	recordPids();
	console.log(
		`[dolphin] base lista (proxy :${proxyPort} → Postgres :${pgPort})`,
	);
	await prepareAccounts();

	children.push(spawnApp("la API", join(ROOT, "apps", "api")));
	recordPids();
	await waitForHttp(
		`http://localhost:${apiPort}/api/auth/get-session`,
		180_000,
		1_000,
	);
	console.log(`[dolphin] API lista en :${apiPort}`);

	const relay = spawnApp("el relay", join(ROOT, "apps", "relay"));
	children.push(relay);
	recordPids();
	void relay.exited.then((code) => {
		if (!stopping)
			console.warn(
				`[dolphin] el relay terminó (código ${code}); sin él, Acceso remoto y las automatizaciones no llegan a esta máquina`,
			);
	});

	children.push(
		spawnApp(
			"la app de escritorio",
			join(ROOT, "apps", "desktop"),
			cdpPort === "off" ? {} : { RENDERER_REMOTE_DEBUG_PORT: cdpPort },
		),
	);
	recordPids();
} catch (error) {
	console.error(
		`[dolphin] no arrancó: ${error instanceof Error ? error.message : error}`,
	);
	shutdown(1);
}

const CHILD_NAMES = [
	"el proxy de la base",
	"la API",
	"el relay",
	"la app de escritorio",
];
const RELAY_INDEX = CHILD_NAMES.indexOf("el relay");
const exited = await Promise.race(
	children
		.map((child, index) => ({ child, index }))
		.filter(({ index }) => index !== RELAY_INDEX)
		.map(({ child, index }) => child.exited.then((code) => ({ index, code }))),
);
console.log(
	`[dolphin] terminó ${CHILD_NAMES[exited.index] ?? `el proceso #${exited.index}`} (código ${exited.code})`,
);
shutdown(exited.code ?? 0);
