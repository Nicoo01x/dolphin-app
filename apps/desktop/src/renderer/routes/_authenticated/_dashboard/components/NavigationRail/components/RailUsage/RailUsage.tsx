import { useNavigate } from "@tanstack/react-router";
import { useHostDolphinAgentUsage } from "renderer/hooks/host-service/useHostAgentRouter";
import { useIsAgentPresetEnabled } from "renderer/hooks/useIsAgentPresetEnabled";
import { useAgentAccountRows } from "renderer/routes/_authenticated/components/AgentAccounts/hooks/useAgentAccountRows";
import { useLocalHostService } from "renderer/routes/_authenticated/providers/LocalHostServiceProvider/LocalHostServiceProvider";
import { useSettings } from "renderer/stores/settings";
import { dolphinAgentUsageAccount } from "renderer/utils/usage/dolphinAgentUsageAccount";
import { RailUsageRing } from "./components/RailUsageRing";
import { selectRailUsage } from "./utils/selectRailUsage";

export function RailUsage() {
	const navigate = useNavigate();
	const { activeHostUrl } = useLocalHostService();
	const isShown = useSettings((s) => s.showRailUsage);
	const { accounts } = useAgentAccountRows(isShown ? activeHostUrl : null);
	const showsDolphinAgent = useIsAgentPresetEnabled()("dolphinagent");
	const dolphinagent = useHostDolphinAgentUsage(
		isShown && showsDolphinAgent ? activeHostUrl : null,
	);
	if (!isShown) return null;
	const entries = selectRailUsage(
		accounts,
		showsDolphinAgent && dolphinagent.data
			? dolphinAgentUsageAccount(dolphinagent.data)
			: null,
	);

	return entries.map((entry) => (
		<RailUsageRing
			key={entry.account.accountKey}
			entry={entry}
			onOpen={() =>
				navigate({
					to: "/settings/usage",
					search:
						entry.account.agent === "dolphinagent"
							? {}
							: {
									agent: entry.account.agent,
									accountKey: entry.account.accountKey,
								},
				})
			}
		/>
	));
}
