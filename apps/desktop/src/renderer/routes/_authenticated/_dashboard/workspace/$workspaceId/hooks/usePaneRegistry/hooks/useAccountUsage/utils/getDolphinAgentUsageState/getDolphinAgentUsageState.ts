import type { DolphinAgentUsageAccount } from "renderer/utils/usage/dolphinAgentUsageAccount";

export function getDolphinAgentUsageState({
	account,
	loading,
	failed,
}: {
	account: DolphinAgentUsageAccount | undefined;
	loading: boolean;
	failed: boolean;
}) {
	const tightest = account?.windows.reduce<
		DolphinAgentUsageAccount["windows"][number] | undefined
	>((a, b) => (!a || b.usedPercent > a.usedPercent ? b : a), undefined);
	const state: "loading" | "unavailable" | "stale" | "ready" = loading
		? "loading"
		: !tightest
			? "unavailable"
			: failed
				? "stale"
				: "ready";
	return { account, tightest, state };
}
