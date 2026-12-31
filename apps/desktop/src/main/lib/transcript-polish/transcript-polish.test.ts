import { describe, expect, test } from "bun:test";
import { spawn } from "node:child_process";
import { acceptPolished, polishTranscript } from "./transcript-polish";

/** Stands in for the agent's CLI, so the tests never spend anyone's quota. */
function fakeAgent(script: string) {
	const calls: { command: string; args: string[]; env: NodeJS.ProcessEnv }[] =
		[];
	return {
		calls,
		launch: (command: string, args: string[], env: NodeJS.ProcessEnv) => {
			calls.push({ command, args, env });
			return spawn(process.execPath, ["-e", script], {
				stdio: ["pipe", "pipe", "pipe"],
			});
		},
	};
}

const base = {
	agent: "claude" as const,
	text: "abrí el uno, no, el dos",
	words: ["Dolphin"],
	env: { ANTHROPIC_API_KEY: "secret", HOME: "/home" },
	signal: new AbortController().signal,
};

describe("polishTranscript", () => {
	test("sends the text by standard input, without tools or keys", async () => {
		const agent = fakeAgent(
			"const t = await Bun.stdin.text(); if (t.includes('<transcript>') && t.includes('Dolphin')) console.log('Abrí el dos.')",
		);
		expect(await polishTranscript({ ...base, launch: agent.launch })).toBe(
			"Abrí el dos.",
		);
		const [call] = agent.calls;
		expect(call?.args.join(" ")).not.toContain(base.text);
		expect(call?.args[call.args.indexOf("--tools") + 1]).toBe("");
		expect(call?.env.ANTHROPIC_API_KEY).toBeUndefined();
	});

	test("keeps what was heard when the agent fails or is slow", async () => {
		expect(
			await polishTranscript({
				...base,
				launch: fakeAgent("console.log('x'); process.exit(1)").launch,
			}),
		).toBeNull();
		expect(
			await polishTranscript({
				...base,
				timeoutMs: 50,
				launch: fakeAgent("await Bun.sleep(5000)").launch,
			}),
		).toBeNull();
	});
});

test("a reply that is not the same text tidied is thrown away", () => {
	expect(acceptPolished("hola", "")).toBeNull();
	expect(acceptPolished("borrá el archivo", "Claro. ".repeat(20))).toBeNull();
	expect(acceptPolished("palabra ".repeat(30), "Listo.")).toBeNull();
	expect(acceptPolished("eh hola", "<transcript>Hola</transcript>")).toBe(
		"Hola",
	);
});
