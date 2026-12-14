import {
	AGENT_IDENTITY_IDS,
	AGENT_IDENTITY_LABELS,
	type AgentIdentityId,
} from "@dolphin/shared/agent-catalog";
import { useLingui } from "@lingui/react/macro";
import { AgentIcon } from "renderer/components/AgentIcon";

interface WorkspaceAgentMarkProps {
	presetId: string;
}

function isAgentIdentityId(id: string): id is AgentIdentityId {
	return (AGENT_IDENTITY_IDS as readonly string[]).includes(id);
}

export function WorkspaceAgentMark({ presetId }: WorkspaceAgentMarkProps) {
	const { t } = useLingui();
	const agentName = isAgentIdentityId(presetId)
		? AGENT_IDENTITY_LABELS[presetId]
		: presetId;
	const label = t({ message: `Made by ${agentName}` });

	return (
		<span title={label} className="flex size-4 shrink-0 items-center">
			<AgentIcon presetId={presetId} className="size-3.5" />
			<span className="sr-only">{label}</span>
		</span>
	);
}
