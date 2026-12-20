import { describe, expect, it } from "bun:test";
import {
	parseNetstatListeners,
	parseWindowsProcessTable,
	WindowsProcessTable,
} from "./windows.ts";

describe("parseWindowsProcessTable", () => {
	it("reads pid, parent and a name that may contain spaces", () => {
		expect(
			parseWindowsProcessTable(
				"0 0 System Idle Process\r\n4242 100 node.exe\r\n\r\nnoise\r\n",
			),
		).toEqual([
			{ pid: 0, ppid: 0, name: "System Idle Process" },
			{ pid: 4242, ppid: 100, name: "node" },
		]);
	});
});

describe("parseNetstatListeners", () => {
	it("keeps only listeners, whatever the language of the state column", () => {
		const output = [
			"  Proto  Local Address          Foreign Address        State           PID",
			"  TCP    0.0.0.0:3000           0.0.0.0:0              LISTENING       10",
			"  TCP    [::1]:5173             [::]:0                 ABHÖREN         11",
			"  TCP    127.0.0.1:3000         127.0.0.1:50000        ESTABLISHED     12",
			"  UDP    0.0.0.0:5353           *:*                                    13",
		].join("\r\n");
		expect(parseNetstatListeners(output)).toEqual([
			{ address: "0.0.0.0", port: 3000, pid: 10 },
			{ address: "::1", port: 5173, pid: 11 },
		]);
	});
});

describe("WindowsProcessTable", () => {
	function setup() {
		const state = { reads: 0, now: 0, pids: [1, 2], listening: [2] };
		const table = new WindowsProcessTable({
			query: async () => {
				state.reads++;
				return state.pids.map((pid) => ({ pid, ppid: 0, name: `p${pid}` }));
			},
			listeners: async () => state.listening.map((pid) => ({ pid })),
			now: () => state.now,
		});
		return { state, table };
	}

	it("reuses the table while no unknown process listens", async () => {
		const { state, table } = setup();
		await table.read([1]);
		await table.read([1]);
		expect(state.reads).toBe(1);
	});

	it("reads again when a new process listens or a terminal appears", async () => {
		const { state, table } = setup();
		await table.read([1]);
		state.pids = [1, 2, 3];
		state.listening = [2, 3];
		expect((await table.read([1])).map(({ pid }) => pid)).toContain(3);
		expect(state.reads).toBe(2);
		state.pids = [1, 2, 3, 4];
		await table.read([1, 4]);
		expect(state.reads).toBe(3);
	});

	it("does not keep reading for a pid that is already gone", async () => {
		const { state, table } = setup();
		await table.read([1, 99]);
		await table.read([1, 99]);
		expect(state.reads).toBe(1);
	});

	it("reads again once the table is old, and always when not reusing", async () => {
		const { state, table } = setup();
		await table.read([1]);
		state.now = 30_000;
		await table.read([1]);
		expect(state.reads).toBe(2);
		await table.read();
		expect(state.reads).toBe(3);
	});
});
