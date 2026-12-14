import { useAccountUsage } from "../../../../../../hooks/useAccountUsage";
import { DolphinAgentUsageContent } from "./components/DolphinAgentUsageContent";

export function DolphinAgentUsage({
	workspaceId,
	terminalId,
}: {
	workspaceId: string;
	terminalId: string;
}) {
	const { account, now, dolphinAgentSession } = useAccountUsage(
		workspaceId,
		terminalId,
	);
	if (account?.agent !== "dolphinagent") return null;
	return (
		<DolphinAgentUsageContent
			costUsd={dolphinAgentSession?.costUsd ?? null}
			now={now}
			windows={account.windows}
		/>
	);
}
