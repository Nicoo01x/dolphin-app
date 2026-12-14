const KEY_LINE = /^([A-Za-z_][A-Za-z0-9_]*)=/;

export function setEnvVars(
	text: string,
	values: Record<string, string>,
	sectionTitle: string,
): string {
	const pending = new Map(Object.entries(values));
	const lines = text.split(/\r?\n/).map((line) => {
		const key = KEY_LINE.exec(line)?.[1];
		if (!key || !pending.has(key)) return line;
		const value = pending.get(key) as string;
		pending.delete(key);
		return `${key}=${value}`;
	});
	if (pending.size === 0) return lines.join("\n");
	while (lines.length > 0 && lines[lines.length - 1] === "") lines.pop();
	lines.push("", `# ${sectionTitle}`);
	for (const [key, value] of pending) lines.push(`${key}=${value}`);
	return `${lines.join("\n")}\n`;
}

export function readEnvVar(text: string, key: string): string | undefined {
	let found: string | undefined;
	for (const line of text.split(/\r?\n/)) {
		const match = KEY_LINE.exec(line);
		if (match?.[1] === key) found = line.slice(match[0].length);
	}
	return found;
}

const LOCAL_HOSTS = new Set(["localhost", "127.0.0.1", "[::1]"]);

/** Dolphin writes plans and settings straight into Postgres: never a shared one. */
export function assertLocalDatabaseUrl(url: string): void {
	let host = "";
	try {
		host = new URL(url).hostname;
	} catch {
		throw new Error("DATABASE_URL_UNPOOLED is not a valid URL");
	}
	if (!LOCAL_HOSTS.has(host)) {
		throw new Error(`Refusing non-local database host: ${host}`);
	}
}

export interface LocalPorts {
	base: number;
	web: number;
	api: number;
	marketing: number;
	admin: number;
	docs: number;
	desktopVite: number;
	desktopNotifications: number;
	streams: number;
	streamsInternal: number;
	dbProxy: number;
	codeInspector: number;
	relay: number;
	usercontent: number;
	sandboxGate: number;
	realtime: number;
	agents: number;
}

export function allocatePorts(base: number): LocalPorts {
	return {
		base,
		web: base,
		api: base + 1,
		marketing: base + 2,
		admin: base + 3,
		docs: base + 4,
		desktopVite: base + 5,
		desktopNotifications: base + 6,
		streams: base + 7,
		streamsInternal: base + 8,
		dbProxy: base + 10,
		codeInspector: base + 11,
		relay: base + 13,
		usercontent: base + 14,
		sandboxGate: base + 15,
		realtime: base + 18,
		agents: base + 19,
	};
}

export interface LocalEnvInput {
	ports: LocalPorts;
	rootDir: string;
	database: string;
	pgPort: number;
}

export function localEnvValues({
	ports,
	rootDir,
	database,
	pgPort,
}: LocalEnvInput): Record<string, string> {
	const url = (port: number) => `http://localhost:${port}`;
	const homeDir = `${rootDir.replaceAll("\\", "/")}/dolphin-dev-data`;
	return {
		DOLPHIN_WORKSPACE_NAME: "dolphin",
		DESKTOP_DISPLAY_NAME: "Dolphin",
		SKIP_ENV_VALIDATION: "",
		DOLPHIN_HOME_DIR: homeDir,
		DOLPHIN_PORT_BASE: String(ports.base),
		LOCAL_PG_PORT: String(pgPort),
		LOCAL_NEON_PROXY_PORT: String(ports.dbProxy),
		DATABASE_URL: `postgres://postgres:postgres@db.localtest.me:${ports.dbProxy}/${database}`,
		DATABASE_URL_UNPOOLED: `postgres://postgres:postgres@localhost:${pgPort}/${database}`,
		WEB_PORT: String(ports.web),
		API_PORT: String(ports.api),
		MARKETING_PORT: String(ports.marketing),
		ADMIN_PORT: String(ports.admin),
		DOCS_PORT: String(ports.docs),
		DESKTOP_VITE_PORT: String(ports.desktopVite),
		DESKTOP_NOTIFICATIONS_PORT: String(ports.desktopNotifications),
		STREAMS_PORT: String(ports.streams),
		STREAMS_INTERNAL_PORT: String(ports.streamsInternal),
		CODE_INSPECTOR_PORT: String(ports.codeInspector),
		RELAY_PORT: String(ports.relay),
		USERCONTENT_DEV_PORT: String(ports.usercontent),
		SANDBOX_GATE_DEV_PORT: String(ports.sandboxGate),
		REALTIME_PORT: String(ports.realtime),
		AGENTS_PORT: String(ports.agents),
		NEXT_PUBLIC_API_URL: url(ports.api),
		WORKFLOW_LOCAL_BASE_URL: url(ports.api),
		NEXT_PUBLIC_WEB_URL: url(ports.web),
		NEXT_PUBLIC_MARKETING_URL: url(ports.marketing),
		NEXT_PUBLIC_ADMIN_URL: url(ports.admin),
		NEXT_PUBLIC_DESKTOP_URL: url(ports.desktopVite),
		EXPO_PUBLIC_API_URL: url(ports.api),
		RELAY_URL: url(ports.relay),
		NEXT_PUBLIC_RELAY_URL: url(ports.relay),
		EXPO_PUBLIC_RELAY_URL: url(ports.relay),
		REALTIME_URL: url(ports.realtime),
		NEXT_PUBLIC_REALTIME_URL: url(ports.realtime),
		EXPO_PUBLIC_REALTIME_URL: url(ports.realtime),
		DOLPHIN_WEB_URL: url(ports.web),
		USERCONTENT_URL: `http://frame.usercontent.localhost:${ports.usercontent}`,
		MEDIA_URL: `http://media.usercontent.localhost:${ports.usercontent}`,
		SANDBOX_GATE_ORIGIN: `http://127.0.0.1:${ports.sandboxGate}`,
		AGENTS_URL: url(ports.agents),
		STREAMS_URL: url(ports.streams),
		NEXT_PUBLIC_STREAMS_URL: url(ports.streams),
		EXPO_PUBLIC_STREAMS_URL: url(ports.streams),
		STREAMS_INTERNAL_URL: `http://127.0.0.1:${ports.streamsInternal}`,
	};
}
