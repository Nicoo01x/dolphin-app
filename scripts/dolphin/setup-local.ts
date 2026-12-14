#!/usr/bin/env bun
/**
 * Windows-friendly replacement for `.dolphin/setup.local.sh`: no Docker, no
 * jq. Uses the machine's Postgres (trust auth) through the local Neon proxy.
 *
 *   bun scripts/dolphin/setup-local.ts [--base 47100] [--database dolphin] [--pg-port 5432]
 */
import { copyFileSync, existsSync, readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { parseArgs } from "node:util";
import { defaultToChat } from "./default-chat";
import { allocatePorts, localEnvValues, setEnvVars } from "./env-file";
import { startDbProxy, stopProcess } from "./processes";
import { unlockAllPlans } from "./unlock-plans";

const ROOT = resolve(import.meta.dir, "..", "..");

/** Statuses seeded before the Dolphin board names (packages/db/src/seed-default-statuses.ts). */
const UPSTREAM_STATUS_NAMES = [
	["Backlog", "Ideas"],
	["Todo", "Para hacer"],
	["In Progress", "Haciendo"],
	["In Review", "Para revisar"],
	["Done", "Hecho"],
	["Canceled", "Cancelada"],
] as const;

const { values: args } = parseArgs({
	options: {
		base: { type: "string", default: "47100" },
		database: { type: "string", default: "dolphin" },
		"pg-port": { type: "string", default: "5432" },
	},
});

const ports = allocatePorts(Number(args.base));
const pgPort = Number(args["pg-port"]);
const database = args.database as string;

if (!/^[a-z_][a-z0-9_]*$/.test(database)) {
	throw new Error(`Invalid database name: ${database}`);
}

const envPath = join(ROOT, ".env");
if (!existsSync(envPath)) {
	copyFileSync(join(ROOT, ".env.local.example"), envPath);
	console.log("[setup] .env creado desde .env.local.example");
}
const localValues = localEnvValues({ ports, rootDir: ROOT, database, pgPort });
const envText = readFileSync(envPath, "utf8");
writeFileSync(
	envPath,
	setEnvVars(
		envText,
		localValues,
		"Dolphin: stack local sin Docker (scripts/dolphin/setup-local.ts)",
	),
);
console.log(`[setup] .env con puertos desde ${ports.base}`);

writeFileSync(
	join(ROOT, ".dolphin", "ports.json"),
	`${JSON.stringify(
		{
			ports: [
				{ port: ports.web, label: "Web" },
				{ port: ports.api, label: "API" },
				{ port: ports.desktopVite, label: "Desktop Vite" },
				{ port: ports.desktopNotifications, label: "Notifications" },
				{ port: ports.dbProxy, label: "DB proxy" },
				{ port: ports.relay, label: "Relay" },
			],
		},
		null,
		2,
	)}\n`,
);

const admin = new Bun.SQL(`postgres://postgres@localhost:${pgPort}/postgres`);
const existing =
	await admin`select 1 from pg_database where datname = ${database}`;
if (existing.length === 0) {
	await admin.unsafe(`create database ${database}`);
	console.log(`[setup] base ${database} creada`);
}
await admin.unsafe(`alter database ${database} set timezone to 'UTC'`);
await admin.close();

const proxy = await startDbProxy(ROOT, ports.dbProxy, pgPort);
try {
	for (const [label, cmd] of [
		["migraciones", ["bun", "packages/db/scripts/migrate-local.ts"]],
		["cuenta de desarrollo", ["bun", "run", "db:seed-dev"]],
	] as const) {
		const run = Bun.spawnSync([...cmd], {
			cwd: ROOT,
			stdout: "inherit",
			stderr: "inherit",
			env: { ...process.env, ...localValues, NODE_ENV: "development" },
		});
		if (run.exitCode !== 0) throw new Error(`Falló: ${label}`);
		console.log(`[setup] ${label} listas`);
	}
} finally {
	stopProcess(proxy);
}

const appDb = new Bun.SQL(
	`postgres://postgres@localhost:${pgPort}/${database}`,
);
await appDb`update auth.organizations set name = 'Dolphin' where name = 'Local Admin''s Team'`;
for (const [upstream, dolphin] of UPSTREAM_STATUS_NAMES) {
	await appDb`update task_statuses set name = ${dolphin} where name = ${upstream} and external_provider is null`;
}
await unlockAllPlans(appDb);
await defaultToChat(appDb);
await appDb.close();
console.log("[setup] listo. Levantá todo con: bun run dolphin:dev");
