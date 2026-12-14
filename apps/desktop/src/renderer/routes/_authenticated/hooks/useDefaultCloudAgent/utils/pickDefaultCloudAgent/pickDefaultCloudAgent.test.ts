import { describe, expect, test } from "bun:test";
import { pickDefaultCloudAgent } from "./pickDefaultCloudAgent";

const WITH_DOLPHIN_AGENT = ["claude", "codex", "dolphinagent"];

describe("pickDefaultCloudAgent", () => {
	test("starts a person with no account on dolphinagent, when it is offered", () => {
		const person = { saved: null, withAccount: [] };
		expect(
			pickDefaultCloudAgent({ ...person, agentIds: WITH_DOLPHIN_AGENT }),
		).toBe("dolphinagent");
		expect(
			pickDefaultCloudAgent({ ...person, agentIds: ["claude", "codex"] }),
		).toBe("claude");
	});

	test("starts on an agent the person has an account for, and on the first while accounts load", () => {
		const pick = (withAccount: string[] | undefined) =>
			pickDefaultCloudAgent({
				agentIds: WITH_DOLPHIN_AGENT,
				saved: null,
				withAccount,
			});
		expect(pick(["codex"])).toBe("codex");
		expect(pick(["codex", "claude"])).toBe("claude");
		expect(pick(undefined)).toBe("claude");
	});

	test("keeps the last agent chosen when it is set up", () => {
		const person = {
			agentIds: WITH_DOLPHIN_AGENT,
			withAccount: ["claude", "codex"],
		};
		expect(pickDefaultCloudAgent({ ...person, saved: "codex" })).toBe("codex");
		expect(pickDefaultCloudAgent({ ...person, saved: "dolphinagent" })).toBe(
			"dolphinagent",
		);
	});

	test("leaves a last agent that is not set up, or not offered, for one that is", () => {
		const pick = (saved: string, withAccount: string[]) =>
			pickDefaultCloudAgent({
				agentIds: WITH_DOLPHIN_AGENT,
				saved,
				withAccount,
			});
		expect(pick("claude", [])).toBe("dolphinagent");
		expect(pick("claude", ["codex"])).toBe("codex");
		expect(pick("host-agent", [])).toBe("dolphinagent");
	});

	test("keeps the last agent chosen when nothing is set up", () => {
		expect(
			pickDefaultCloudAgent({
				agentIds: ["claude", "codex"],
				saved: "codex",
				withAccount: [],
			}),
		).toBe("codex");
	});
});
