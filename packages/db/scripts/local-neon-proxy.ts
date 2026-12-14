#!/usr/bin/env bun
/**
 * Local stand-in for the `local-neon-http-proxy` Docker image, for machines
 * without Docker. It serves the two endpoints the Neon serverless driver
 * reaches when `packages/db` runs against `db.localtest.me`:
 *
 *   POST /sql  the Neon HTTP query protocol (single query or batch transaction)
 *   WS   /v2   a raw Postgres wire tunnel to a local Postgres server
 *
 * Postgres must accept trust auth on localhost. The driver pipelines a
 * cleartext password after the startup message; the tunnel drops it when the
 * server answers AuthenticationOk without asking for one.
 */
import { neonConfig, Pool, type PoolClient } from "@neondatabase/serverless";
import type { ServerWebSocket } from "bun";

export interface LocalDbProxyOptions {
	port?: number;
	hostname?: string;
	pgHost?: string;
	pgPort?: number;
}

export interface LocalDbProxy {
	port: number;
	stop: () => Promise<void>;
}

interface TunnelState {
	pg: Bun.Socket<undefined> | null;
	phase: "startup" | "auth" | "pipe";
	clientBuf: Buffer;
	serverBuf: Buffer;
	firstAuthCode: number | null;
	pendingToPg: Buffer[];
	writeBacklog: Buffer | null;
	closed: boolean;
}

const SSL_REQUEST_CODE = 80877103;
const GSSENC_REQUEST_CODE = 80877104;
const PASSWORD_MESSAGE = "p".charCodeAt(0);
const AUTH_MESSAGE = "R".charCodeAt(0);
const READY_FOR_QUERY = "Z".charCodeAt(0);

const ERROR_FIELDS = [
	"severity",
	"code",
	"detail",
	"hint",
	"position",
	"internalPosition",
	"internalQuery",
	"where",
	"schema",
	"table",
	"column",
	"dataType",
	"constraint",
	"file",
	"line",
	"routine",
] as const;

const ISOLATION_LEVELS: Record<string, string> = {
	ReadUncommitted: "READ UNCOMMITTED",
	ReadCommitted: "READ COMMITTED",
	RepeatableRead: "REPEATABLE READ",
	Serializable: "SERIALIZABLE",
};

const RAW_TEXT_TYPES = { getTypeParser: () => (value: string) => value };

interface SqlQuery {
	query: string;
	params?: unknown[];
}

function writeToPg(state: TunnelState, data: Buffer): void {
	if (state.closed) return;
	if (!state.pg) {
		state.pendingToPg.push(data);
		return;
	}
	if (state.writeBacklog) {
		state.writeBacklog = Buffer.concat([state.writeBacklog, data]);
		return;
	}
	const written = state.pg.write(data);
	if (written < data.length) state.writeBacklog = data.subarray(written);
}

function flushBacklog(state: TunnelState): void {
	if (!state.pg || !state.writeBacklog) return;
	const backlog = state.writeBacklog;
	state.writeBacklog = null;
	const written = state.pg.write(backlog);
	if (written < backlog.length) state.writeBacklog = backlog.subarray(written);
}

function processClient(state: TunnelState): void {
	while (state.phase !== "pipe") {
		const buf = state.clientBuf;
		if (state.phase === "startup") {
			if (buf.length < 8) return;
			const length = buf.readInt32BE(0);
			if (buf.length < length) return;
			const code = buf.readInt32BE(4);
			writeToPg(state, buf.subarray(0, length));
			state.clientBuf = buf.subarray(length);
			if (code !== SSL_REQUEST_CODE && code !== GSSENC_REQUEST_CODE) {
				state.phase = "auth";
			}
			continue;
		}
		if (buf.length < 5) return;
		const total = 1 + buf.readInt32BE(1);
		if (buf.length < total) return;
		const type = buf[0];
		if (type === PASSWORD_MESSAGE) {
			if (state.firstAuthCode === null) return;
			if (state.firstAuthCode !== 0) writeToPg(state, buf.subarray(0, total));
		} else {
			writeToPg(state, buf.subarray(0, total));
		}
		state.clientBuf = buf.subarray(total);
	}
	if (state.clientBuf.length > 0) {
		writeToPg(state, state.clientBuf);
		state.clientBuf = Buffer.alloc(0);
	}
}

function inspectServer(state: TunnelState, chunk: Buffer): void {
	state.serverBuf = Buffer.concat([state.serverBuf, chunk]);
	while (state.phase !== "pipe") {
		const buf = state.serverBuf;
		if (state.phase === "startup") {
			if (buf.length < 1) return;
			state.serverBuf = buf.subarray(1);
			continue;
		}
		if (buf.length < 5) return;
		const total = 1 + buf.readInt32BE(1);
		if (buf.length < total) return;
		if (buf[0] === AUTH_MESSAGE && state.firstAuthCode === null) {
			state.firstAuthCode = buf.readInt32BE(5);
			processClient(state);
		}
		if (buf[0] === READY_FOR_QUERY) {
			state.phase = "pipe";
			state.serverBuf = Buffer.alloc(0);
			processClient(state);
			return;
		}
		state.serverBuf = buf.subarray(total);
	}
}

function closeTunnel(ws: ServerWebSocket<TunnelState>): void {
	const state = ws.data;
	if (state.closed) return;
	state.closed = true;
	state.pg?.end();
	ws.close();
}

function toFieldDescription(field: Record<string, unknown>) {
	return {
		name: field.name,
		tableID: field.tableID,
		columnID: field.columnID,
		dataTypeID: field.dataTypeID,
		dataTypeSize: field.dataTypeSize,
		dataTypeModifier: field.dataTypeModifier,
		format: field.format ?? "text",
	};
}

async function runQuery(client: PoolClient | Pool, item: SqlQuery) {
	const result = await client.query({
		text: item.query,
		values: item.params ?? [],
		rowMode: "array",
		types: RAW_TEXT_TYPES,
	});
	return {
		command: result.command,
		rowCount: result.rowCount,
		rows: result.rows,
		fields: result.fields.map((field) =>
			toFieldDescription(field as unknown as Record<string, unknown>),
		),
		rowAsArray: true,
	};
}

function errorResponse(error: unknown): Response {
	const source = (error ?? {}) as Record<string, unknown>;
	const body: Record<string, unknown> = {
		message: error instanceof Error ? error.message : String(error),
	};
	for (const field of ERROR_FIELDS) {
		if (source[field] !== undefined) body[field] = source[field];
	}
	return Response.json(body, { status: 400 });
}

function beginStatement(headers: Headers): string {
	const parts = ["BEGIN"];
	const isolation = headers.get("Neon-Batch-Isolation-Level");
	if (isolation && ISOLATION_LEVELS[isolation]) {
		parts.push(`ISOLATION LEVEL ${ISOLATION_LEVELS[isolation]}`);
	}
	if (headers.get("Neon-Batch-Read-Only") === "true") parts.push("READ ONLY");
	if (headers.get("Neon-Batch-Deferrable") === "true") parts.push("DEFERRABLE");
	return parts.join(" ");
}

export function startLocalDbProxy(
	options: LocalDbProxyOptions = {},
): LocalDbProxy {
	const pgHost = options.pgHost ?? "127.0.0.1";
	const pgPort = options.pgPort ?? 5432;
	const pools = new Map<string, Pool>();
	let selfPort = 0;

	neonConfig.wsProxy = () => `127.0.0.1:${selfPort}/v2`;
	neonConfig.useSecureWebSocket = false;
	neonConfig.pipelineConnect = false;

	const poolFor = (connectionString: string): Pool => {
		const url = new URL(connectionString);
		url.search = "";
		const key = url.toString();
		let pool = pools.get(key);
		if (!pool) {
			pool = new Pool({ connectionString: key, max: 10 });
			pool.on("error", () => {});
			pools.set(key, pool);
		}
		return pool;
	};

	const handleSql = async (req: Request): Promise<Response> => {
		const connectionString = req.headers.get("Neon-Connection-String");
		if (!connectionString) {
			return Response.json(
				{ message: "Missing Neon-Connection-String header" },
				{ status: 400 },
			);
		}
		const pool = poolFor(connectionString);
		const body = (await req.json()) as SqlQuery | { queries: SqlQuery[] };
		if (!("queries" in body)) {
			try {
				return Response.json(await runQuery(pool, body));
			} catch (error) {
				return errorResponse(error);
			}
		}
		const client = await pool.connect();
		try {
			await client.query(beginStatement(req.headers));
			const results = [];
			for (const item of body.queries)
				results.push(await runQuery(client, item));
			await client.query("COMMIT");
			return Response.json({ results });
		} catch (error) {
			await client.query("ROLLBACK").catch(() => {});
			return errorResponse(error);
		} finally {
			client.release();
		}
	};

	const server = Bun.serve<TunnelState>({
		hostname: options.hostname ?? "127.0.0.1",
		port: options.port ?? 4444,
		async fetch(req, srv) {
			const url = new URL(req.url);
			if (url.pathname.startsWith("/v2")) {
				const upgraded = srv.upgrade(req, {
					data: {
						pg: null,
						phase: "startup",
						clientBuf: Buffer.alloc(0),
						serverBuf: Buffer.alloc(0),
						firstAuthCode: null,
						pendingToPg: [],
						writeBacklog: null,
						closed: false,
					},
				});
				return upgraded
					? undefined
					: new Response("WebSocket upgrade failed", { status: 400 });
			}
			if (url.pathname === "/sql" && req.method === "POST") {
				return handleSql(req);
			}
			if (url.pathname === "/health") return new Response("ok");
			return new Response("Not found", { status: 404 });
		},
		websocket: {
			async open(ws) {
				try {
					ws.data.pg = await Bun.connect({
						hostname: pgHost,
						port: pgPort,
						socket: {
							data(_socket, chunk) {
								const data = Buffer.from(chunk);
								if (ws.data.phase !== "pipe") inspectServer(ws.data, data);
								ws.send(data);
							},
							drain() {
								flushBacklog(ws.data);
							},
							close() {
								closeTunnel(ws);
							},
							error() {
								closeTunnel(ws);
							},
						},
					});
					for (const data of ws.data.pendingToPg.splice(0))
						writeToPg(ws.data, data);
				} catch {
					closeTunnel(ws);
				}
			},
			message(ws, message) {
				const data =
					typeof message === "string"
						? Buffer.from(message)
						: Buffer.from(message);
				if (ws.data.phase === "pipe") {
					writeToPg(ws.data, data);
					return;
				}
				ws.data.clientBuf = Buffer.concat([ws.data.clientBuf, data]);
				processClient(ws.data);
			},
			close(ws) {
				closeTunnel(ws);
			},
		},
	});

	selfPort = server.port ?? 0;

	return {
		port: selfPort,
		stop: async () => {
			await Promise.all([...pools.values()].map((pool) => pool.end()));
			pools.clear();
			server.stop(true);
		},
	};
}

if (import.meta.main) {
	const proxy = startLocalDbProxy({
		port: Number(process.env.LOCAL_DB_PROXY_PORT ?? 4444),
		pgHost: process.env.LOCAL_PG_HOST ?? "127.0.0.1",
		pgPort: Number(process.env.LOCAL_PG_PORT ?? 5432),
	});
	console.log(`[local-db-proxy] listening on 127.0.0.1:${proxy.port}`);
	const shutdown = () => {
		void proxy.stop().finally(() => process.exit(0));
	};
	process.on("SIGINT", shutdown);
	process.on("SIGTERM", shutdown);
}
