// Where a create-on-attach shell opens: the worktree, or the project's checkout
// when the pane asks for it.
//
// Run:
//   cd packages/host-service && node --import tsx --test \
//     src/terminal/terminal.start-in.node-test.ts

import { strict as assert } from "node:assert";
import { randomUUID } from "node:crypto";
import * as fs from "node:fs";
import * as os from "node:os";
import * as path from "node:path";
import { after, before, test } from "node:test";
import { Server } from "@dolphin/pty-daemon";
import { createDb, type HostDb } from "../db/index.ts";
import { projects, workspaces } from "../db/schema.ts";
import { disposeDaemonClient } from "./daemon-client-singleton.ts";
import { initTerminalBaseEnv } from "./env.ts";
import {
	__resetSessionsForTesting,
	createTerminalSessionInternal,
	disposeSessionAndWait,
	type TerminalStartIn,
} from "./terminal.ts";

const TEST_HOME = fs.mkdtempSync(path.join(os.tmpdir(), "host-svc-startin-"));
const SOCK =
	process.platform === "win32"
		? `\\\\.\\pipe\\host-svc-startin-${process.pid}`
		: path.join(TEST_HOME, "daemon.sock");
const PROJECT_PATH = path.join(TEST_HOME, "project");
const WORKTREE_PATH = path.join(TEST_HOME, "worktree");

let server: Server;
let db: HostDb;

function addWorkspace(repoPath: string): string {
	const projectId = randomUUID();
	const workspaceId = randomUUID();
	db.insert(projects).values({ id: projectId, repoPath }).run();
	db.insert(workspaces)
		.values({
			id: workspaceId,
			projectId,
			worktreePath: WORKTREE_PATH,
			branch: "feature",
		})
		.run();
	return workspaceId;
}

/** The folder the shell really starts in, told by the file it writes there. */
async function openedIn(
	workspaceId: string,
	startIn?: TerminalStartIn,
): Promise<string> {
	const terminalId = `start-in-${randomUUID().slice(0, 8)}`;
	const marker = `${terminalId}.txt`;
	const result = await createTerminalSessionInternal({
		terminalId,
		workspaceId,
		db,
		startIn,
		initialCommand: `echo here > ${marker}`,
	});
	if ("error" in result) throw new Error(result.error);
	const deadline = Date.now() + 30_000;
	try {
		while (Date.now() < deadline) {
			for (const folder of [PROJECT_PATH, WORKTREE_PATH]) {
				if (fs.existsSync(path.join(folder, marker))) return folder;
			}
			await new Promise((resolve) => setTimeout(resolve, 100));
		}
		throw new Error("the shell never wrote its marker");
	} finally {
		await disposeSessionAndWait(terminalId, db);
	}
}

before(async () => {
	fs.mkdirSync(PROJECT_PATH);
	fs.mkdirSync(WORKTREE_PATH);
	server = new Server({
		socketPath: SOCK,
		daemonVersion: "0.0.0-startin-test",
	});
	await server.listen();
	process.env.DOLPHIN_PTY_DAEMON_SOCKET = SOCK;
	process.env.DOLPHIN_HOME_DIR = TEST_HOME;
	process.env.HOST_SERVICE_VERSION = "0.0.0-startin-test";
	process.env.NODE_ENV = "development";
	initTerminalBaseEnv(process.env as Record<string, string>);
	db = createDb(
		path.join(TEST_HOME, "host.db"),
		path.resolve(import.meta.dirname, "../../drizzle"),
	);
});

after(async () => {
	__resetSessionsForTesting();
	await disposeDaemonClient();
	await server.close();
	try {
		fs.rmSync(TEST_HOME, { recursive: true, force: true });
	} catch {
		// best-effort: Windows keeps the folder while a shell exits
	}
});

test("a shell opens in the worktree by default", async () => {
	assert.equal(await openedIn(addWorkspace(PROJECT_PATH)), WORKTREE_PATH);
});

test("a shell opens in the project folder when asked", async () => {
	assert.equal(
		await openedIn(addWorkspace(PROJECT_PATH), "project"),
		PROJECT_PATH,
	);
});

test("a project folder that is gone falls back to the worktree", async () => {
	const workspaceId = addWorkspace(path.join(TEST_HOME, "gone"));
	assert.equal(await openedIn(workspaceId, "project"), WORKTREE_PATH);
});
