import { describe, expect, it } from "bun:test";
import path from "node:path";
import {
	agentBinaryOf,
	installedAgents,
	isAgentInstalled,
} from "./installedAgents";

const noManaged = () => false;

describe("agentBinaryOf", () => {
	it("takes the program of a launch command", () => {
		expect(agentBinaryOf("claude --dangerously-skip-permissions")).toBe(
			"claude",
		);
		expect(agentBinaryOf("FOO=1 BAR=x  polygraph session start")).toBe(
			"polygraph",
		);
		expect(agentBinaryOf('"C:/Tools/agy.exe" --x')).toBe("C:/Tools/agy.exe");
		expect(agentBinaryOf('"C:\\Program Files\\nodejs\\codex.cmd" --yolo')).toBe(
			"C:\\Program Files\\nodejs\\codex.cmd",
		);
		expect(agentBinaryOf('NAME="a b" codex --yolo')).toBe("codex");
		expect(agentBinaryOf("C:\\Users\\O'Brien\\bin\\codex.cmd --yolo")).toBe(
			"C:\\Users\\O'Brien\\bin\\codex.cmd",
		);
		expect(agentBinaryOf('"C:\\Users\\O\'Brien\\codex.cmd" --yolo')).toBe(
			"C:\\Users\\O'Brien\\codex.cmd",
		);
		expect(agentBinaryOf('C:\\"Program Files"\\nodejs\\codex.cmd --yolo')).toBe(
			"C:\\Program Files\\nodejs\\codex.cmd",
		);
		expect(agentBinaryOf("\"C:/a\"'b'/codex")).toBe("C:/ab/codex");
		expect(agentBinaryOf('"codex --yolo')).toBe("codex");
		expect(agentBinaryOf("   ")).toBeNull();
	});
});

describe("isAgentInstalled", () => {
	it("finds a Windows launcher of any runnable extension on PATH", () => {
		const files = new Set([path.join("C:/npm", "codex.cmd")]);
		const probe = {
			pathValue: "C:/bin;C:/npm",
			platform: "win32" as const,
			isExecutable: (file: string) => files.has(file),
			resolveManaged: noManaged,
		};
		expect(isAgentInstalled("codex", probe)).toBe(true);
		expect(isAgentInstalled("gemini", probe)).toBe(false);
	});

	it("checks a path command where it points", () => {
		const probe = {
			pathValue: "",
			platform: "linux" as const,
			isExecutable: (file: string) => file === "/opt/agy/agy",
			resolveManaged: noManaged,
		};
		expect(isAgentInstalled("/opt/agy/agy", probe)).toBe(true);
		expect(isAgentInstalled("./missing", probe)).toBe(false);
	});

	it("counts a copy the app installed when PATH has none", () => {
		const states = installedAgents(
			[
				{ id: "a", command: "claude --x" },
				{ id: "b", command: "amp" },
			],
			{
				pathValue: "/usr/bin",
				platform: "linux",
				isExecutable: () => false,
				resolveManaged: (binary) => binary === "claude",
			},
		);
		expect(states).toEqual([
			{ configId: "a", installed: true },
			{ configId: "b", installed: false },
		]);
	});
});
