import type { RouterDolphinAgentUsage } from "renderer/hooks/host-service/useHostAgentRouter";
import type { UsageAccount } from "renderer/hooks/host-service/useHostUsageQuota";

export type DolphinAgentUsageAccount = Pick<
	UsageAccount,
	"accountKey" | "email" | "label" | "plan"
> & {
	agent: "dolphinagent";
	windows: (UsageAccount["windows"][number] & {
		spentUsd: number;
		limitUsd: number;
	})[];
};

/** dolphinagent's limits in the shape the Claude and Codex usage views read. */
export function dolphinAgentUsageAccount(
	usage: RouterDolphinAgentUsage,
): DolphinAgentUsageAccount {
	return {
		agent: "dolphinagent",
		accountKey: "dolphinagent",
		email: null,
		label: null,
		plan: null,
		windows: usage.windows.map((window) => ({
			...window,
			resetsAt: window.resetsAt ? new Date(window.resetsAt) : null,
		})),
	};
}
