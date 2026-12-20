import { execFile } from "node:child_process";
import { join } from "node:path";
import { promisify } from "node:util";
import { EXEC_TIMEOUT_MS } from "./exec.ts";
import type { PortInfo, ProcessTableEntry } from "./scanner.ts";

const execFileAsync = promisify(execFile);

/** Starting PowerShell takes about a second, and longer on a busy machine. */
const PROCESS_TABLE_TIMEOUT_MS = 15_000;

/** A reused table is refreshed at least this often. */
const PROCESS_TABLE_MAX_AGE_MS = 30_000;

const systemRoot = () => process.env.SystemRoot ?? "C:\\Windows";

const netstatCommand = () => join(systemRoot(), "System32", "netstat.exe");

const powershellCommand = () =>
	join(systemRoot(), "System32", "WindowsPowerShell", "v1.0", "powershell.exe");

interface WindowsProcess extends ProcessTableEntry {
	name: string;
}

export interface WindowsListener {
	address: string;
	port: number;
	pid: number;
}

/** Parses the `pid ppid name` lines printed by the process-table query. */
export function parseWindowsProcessTable(output: string): WindowsProcess[] {
	const table: WindowsProcess[] = [];
	for (const line of output.split("\n")) {
		const match = line.trim().match(/^(\d+) (\d+)(?: (.+))?$/);
		if (!match) continue;
		table.push({
			pid: Number(match[1]),
			ppid: Number(match[2]),
			name: (match[3] ?? "").replace(/\.exe$/i, ""),
		});
	}
	return table;
}

/**
 * Parses `netstat -ano`. Listeners are recognised by their empty remote
 * address, because Windows translates the state column ("LISTENING").
 */
export function parseNetstatListeners(output: string): WindowsListener[] {
	const listeners: WindowsListener[] = [];
	for (const line of output.split("\n")) {
		const columns = line.trim().split(/\s+/);
		const [protocol, local, remote] = columns;
		const pid = Number(columns.at(-1));
		if (protocol !== "TCP" || columns.length < 5 || !Number.isInteger(pid))
			continue;
		if (remote !== "0.0.0.0:0" && remote !== "[::]:0") continue;

		// IPv4: 0.0.0.0:3000, IPv6: [::]:3000
		const match = local?.match(/^(?:\[([^\]]+)\]|([^:]+)):(\d+)$/);
		if (!match) continue;
		const port = Number(match[3]);
		if (port < 1 || port > 65535) continue;
		listeners.push({ address: match[1] || match[2] || "0.0.0.0", port, pid });
	}
	return listeners;
}

async function readListeners(signal?: AbortSignal): Promise<WindowsListener[]> {
	const { stdout } = await execFileAsync(netstatCommand(), ["-ano"], {
		maxBuffer: 10 * 1024 * 1024,
		timeout: EXEC_TIMEOUT_MS,
		windowsHide: true,
		signal,
	});
	return parseNetstatListeners(stdout);
}

async function queryProcessTable(): Promise<WindowsProcess[]> {
	// `wmic` used to answer this, but Windows 11 no longer ships it.
	const { stdout } = await execFileAsync(
		powershellCommand(),
		[
			"-NoProfile",
			"-NonInteractive",
			"-Command",
			'Get-CimInstance Win32_Process -Property ProcessId,ParentProcessId,Name | ForEach-Object { "$($_.ProcessId) $($_.ParentProcessId) $($_.Name)" }',
		],
		{
			maxBuffer: 10 * 1024 * 1024,
			timeout: PROCESS_TABLE_TIMEOUT_MS,
			windowsHide: true,
		},
	);
	const table = parseWindowsProcessTable(stdout);
	if (table.length === 0) throw new Error("Could not read the process table");
	return table;
}

/**
 * Reads the Windows process table, reusing the last one when nothing that
 * matters to a port scan has changed. Scans run every few seconds and a read
 * costs about a second of CPU, while netstat takes milliseconds: a table is
 * only stale for a scan once a process it has never seen starts listening or
 * a new terminal appears.
 */
export class WindowsProcessTable {
	private table: WindowsProcess[] = [];
	private readAt = Number.NEGATIVE_INFINITY;
	private seenPids = new Set<number>();

	constructor(
		private readonly deps: {
			query: () => Promise<WindowsProcess[]>;
			listeners: () => Promise<{ pid: number }[]>;
			now: () => number;
		} = {
			query: queryProcessTable,
			listeners: () => readListeners(),
			now: Date.now,
		},
	) {}

	/** Omit `reuseFor` for a fresh read, required before killing anything. */
	async read(reuseFor?: number[]): Promise<ProcessTableEntry[]> {
		const relevantPids = reuseFor
			? [...reuseFor, ...(await this.deps.listeners()).map(({ pid }) => pid)]
			: [];
		const isFresh =
			this.deps.now() - this.readAt < PROCESS_TABLE_MAX_AGE_MS &&
			relevantPids.every((pid) => this.seenPids.has(pid));
		if (!reuseFor || !isFresh) {
			this.table = await this.deps.query();
			this.readAt = this.deps.now();
			// A pid that exited before the read must not force one on every scan.
			this.seenPids = new Set([
				...this.table.map(({ pid }) => pid),
				...relevantPids,
			]);
		}
		return this.table.map(({ pid, ppid }) => ({ pid, ppid }));
	}

	nameOf(pid: number): string | undefined {
		return this.table.find((entry) => entry.pid === pid)?.name || undefined;
	}
}

export const windowsProcessTable = new WindowsProcessTable();

export async function getListeningPortsWindows(
	pids: number[],
	signal?: AbortSignal,
): Promise<PortInfo[]> {
	try {
		const pidSet = new Set(pids);
		const listeners = (await readListeners(signal)).filter(({ pid }) =>
			pidSet.has(pid),
		);
		return listeners.map(({ port, pid, address }) => ({
			port,
			pid,
			address,
			processName: windowsProcessTable.nameOf(pid) ?? "unknown",
		}));
	} catch {
		return [];
	}
}
