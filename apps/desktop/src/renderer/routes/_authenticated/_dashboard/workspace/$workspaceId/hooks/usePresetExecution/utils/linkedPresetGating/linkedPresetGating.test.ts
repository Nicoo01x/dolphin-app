import { describe, expect, it } from "bun:test";
import {
	isLinkedPresetLaunchable,
	isLinkedPresetVisible,
} from "./linkedPresetGating";

const flagOff = (presetId: string) => presetId !== "dolphinagent";
const flagOn = () => true;
const agents = [
	{
		id: "uuid-dolphinagent",
		presetId: "dolphinagent",
		command: "dolphinagent",
		args: [],
	},
	{ id: "uuid-claude", presetId: "claude", command: "claude", args: [] },
];

describe("isLinkedPresetVisible", () => {
	it("keeps presets with no linked agent", () => {
		expect(isLinkedPresetVisible(undefined, undefined, flagOff)).toBe(true);
	});

	it("hides a preset linked to a gated agent by UUID or preset id", () => {
		expect(isLinkedPresetVisible("uuid-dolphinagent", agents, flagOff)).toBe(
			false,
		);
		expect(isLinkedPresetVisible("dolphinagent", undefined, flagOff)).toBe(
			false,
		);
		expect(isLinkedPresetVisible("uuid-dolphinagent", agents, flagOn)).toBe(
			true,
		);
	});

	it("keeps presets linked to ungated agents", () => {
		expect(isLinkedPresetVisible("uuid-claude", agents, flagOff)).toBe(true);
		expect(isLinkedPresetVisible("claude", undefined, flagOff)).toBe(true);
	});

	it("keeps a UUID link visible while the agent list is unresolved", () => {
		expect(isLinkedPresetVisible("uuid-claude", undefined, flagOff)).toBe(true);
	});
});

describe("isLinkedPresetLaunchable", () => {
	const dolphinAgentPreset = {
		agentId: "uuid-dolphinagent",
		commands: ["dolphinagent --model x"],
	};
	const claudePreset = { agentId: "uuid-claude", commands: ["claude"] };

	it("blocks an unresolved link whose stored command runs a gated agent", () => {
		expect(
			isLinkedPresetLaunchable(dolphinAgentPreset, undefined, flagOff),
		).toBe(false);
		expect(
			isLinkedPresetLaunchable(dolphinAgentPreset, undefined, flagOn),
		).toBe(true);
	});

	it("launches an unresolved link to an ungated agent", () => {
		expect(isLinkedPresetLaunchable(claudePreset, undefined, flagOff)).toBe(
			true,
		);
	});

	it("follows the resolved agent once the list loads", () => {
		expect(isLinkedPresetLaunchable(claudePreset, agents, flagOff)).toBe(true);
		expect(
			isLinkedPresetLaunchable(
				{ agentId: "uuid-dolphinagent", commands: ["claude"] },
				agents,
				flagOff,
			),
		).toBe(false);
		expect(
			isLinkedPresetLaunchable(
				{ agentId: "dolphinagent", commands: [] },
				undefined,
				flagOff,
			),
		).toBe(false);
	});

	it("checks the stored command of a link whose agent was deleted", () => {
		expect(
			isLinkedPresetLaunchable(
				{ agentId: "uuid-gone", commands: ["dolphinagent"] },
				agents,
				flagOff,
			),
		).toBe(false);
		expect(
			isLinkedPresetLaunchable(
				{ agentId: "uuid-gone", commands: ["claude"] },
				agents,
				flagOff,
			),
		).toBe(true);
	});
});
