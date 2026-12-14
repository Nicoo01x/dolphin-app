import { describe, expect, test } from "bun:test";
import { dolphinAgentUsageAccount } from "renderer/utils/usage/dolphinAgentUsageAccount";
import { getDolphinAgentUsageState } from "./getDolphinAgentUsageState";

const window = (id: string, usedPercent: number) => ({
	id,
	label: id,
	usedPercent,
	resetsAt: "2027-01-01T00:00:00.000Z",
	spentUsd: usedPercent / 5,
	limitUsd: 20,
});
const account = (...windows: ReturnType<typeof window>[]) =>
	dolphinAgentUsageAccount({ linked: true, windows, session: null });
const settled = { loading: false, failed: false };

describe("getDolphinAgentUsageState", () => {
	test("warns about the limit closest to full", () => {
		const usage = getDolphinAgentUsageState({
			...settled,
			account: account(window("monthly", 30), window("organization_limit", 85)),
		});
		expect(usage.state).toBe("ready");
		expect(usage.tightest?.id).toBe("organization_limit");
		expect(usage.tightest?.resetsAt).toEqual(
			new Date("2027-01-01T00:00:00.000Z"),
		);
	});

	test("says nothing is known without a limit, and keeps the last numbers when a refresh fails", () => {
		expect(
			getDolphinAgentUsageState({ ...settled, account: account() }).state,
		).toBe("unavailable");
		expect(
			getDolphinAgentUsageState({
				loading: false,
				failed: true,
				account: account(window("monthly", 30)),
			}).state,
		).toBe("stale");
	});
});
