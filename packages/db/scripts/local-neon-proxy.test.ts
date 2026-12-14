import { afterAll, beforeAll, describe, expect, it } from "bun:test";
import { neon, neonConfig, Pool } from "@neondatabase/serverless";
import { type LocalDbProxy, startLocalDbProxy } from "./local-neon-proxy";

async function isListening(port: number): Promise<boolean> {
	try {
		const socket = await Bun.connect({
			hostname: "127.0.0.1",
			port,
			socket: { data() {} },
		});
		socket.end();
		return true;
	} catch {
		return false;
	}
}

const hasPostgres = await isListening(
	Number(process.env.LOCAL_PG_PORT ?? 5432),
);

let proxy: LocalDbProxy;
let connectionString: string;
const savedNeonConfig = {
	fetchEndpoint: neonConfig.fetchEndpoint,
	wsProxy: neonConfig.wsProxy,
	useSecureWebSocket: neonConfig.useSecureWebSocket,
	pipelineConnect: neonConfig.pipelineConnect,
};

describe.skipIf(!hasPostgres)("local-db-proxy against Postgres", () => {
	beforeAll(() => {
		proxy = startLocalDbProxy({ port: 0 });
		connectionString = `postgres://postgres:postgres@db.localtest.me:${proxy.port}/postgres`;
		neonConfig.fetchEndpoint = (_host, port) => `http://127.0.0.1:${port}/sql`;
		neonConfig.wsProxy = (_host, port) => `127.0.0.1:${port}/v2`;
		neonConfig.useSecureWebSocket = false;
		neonConfig.pipelineConnect = "password";
	});

	afterAll(async () => {
		await proxy.stop();
		Object.assign(neonConfig, savedNeonConfig);
	});

	describe("local-db-proxy over HTTP", () => {
		it("returns typed rows for a parameterized query", async () => {
			const sql = neon(connectionString);
			const rows =
				await sql`select ${41}::int + 1 as n, 'hola'::text as t, null::int as z, '{1,2}'::int[] as a`;
			expect(rows).toEqual([{ n: 42, t: "hola", z: null, a: [1, 2] }]);
		});

		it("reports Postgres errors with their SQLSTATE", async () => {
			const sql = neon(connectionString);
			const failure = await sql`select * from tabla_que_no_existe`.catch(
				(error: unknown) => error as { code?: string },
			);
			expect(failure).toMatchObject({ code: "42P01" });
		});

		it("runs a batch inside one transaction", async () => {
			const sql = neon(connectionString);
			const [first, second] = await sql.transaction(
				[sql`select txid_current() as id`, sql`select txid_current() as id`],
				{ isolationLevel: "Serializable" },
			);
			expect(first).toEqual(second);
		});
	});

	describe("local-db-proxy over WebSocket", () => {
		it("tunnels the wire protocol even with a pipelined password", async () => {
			const pool = new Pool({ connectionString });
			try {
				const client = await pool.connect();
				try {
					await client.query("begin");
					const { rows } = await client.query<{ db: string; n: number }>(
						"select current_database() as db, $1::int as n",
						[7],
					);
					await client.query("commit");
					expect(rows).toEqual([{ db: "postgres", n: 7 }]);
				} finally {
					client.release();
				}
			} finally {
				await pool.end();
			}
		});
	});
});
