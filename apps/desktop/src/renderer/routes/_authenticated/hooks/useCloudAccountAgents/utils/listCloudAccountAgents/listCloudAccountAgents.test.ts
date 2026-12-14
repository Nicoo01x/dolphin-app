import { describe, expect, test } from "bun:test";
import { listCloudAccountAgents } from "./listCloudAccountAgents";

describe("listCloudAccountAgents", () => {
	test("lists dolphinagent as built in, and only when its flag is on", () => {
		const builtIn = (flagOn: boolean) =>
			Object.fromEntries(
				listCloudAccountAgents((id) => flagOn || id !== "dolphinagent").map(
					(agent) => [agent.id, agent.builtIn],
				),
			);
		expect(builtIn(true)).toEqual({
			claude: false,
			codex: false,
			agy: false,
			dolphinagent: true,
		});
		expect(builtIn(false)).toEqual({ claude: false, codex: false, agy: false });
	});
});
