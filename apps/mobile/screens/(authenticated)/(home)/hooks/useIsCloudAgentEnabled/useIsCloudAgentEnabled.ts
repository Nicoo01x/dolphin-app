import { isCloudAgentId } from "@dolphin/shared/cloud-agent-launch";
import { FEATURE_FLAGS } from "@dolphin/shared/constants";
import { isAgentPresetEnabled } from "@dolphin/shared/host-agent-presets";
import { useFeatureFlag } from "posthog-react-native";
import { useCallback } from "react";

/** Whether a cloud workspace can launch this agent for this person: installed in the box and not behind an off flag. */
export function useIsCloudAgentEnabled(): (agentId: string) => boolean {
	const dolphinAgentAgent = Boolean(
		useFeatureFlag(FEATURE_FLAGS.DOLPHIN_AGENT_AGENT),
	);
	return useCallback(
		(agentId: string) =>
			isCloudAgentId(agentId) &&
			isAgentPresetEnabled(
				agentId,
				dolphinAgentAgent ? [FEATURE_FLAGS.DOLPHIN_AGENT_AGENT] : [],
			),
		[dolphinAgentAgent],
	);
}
