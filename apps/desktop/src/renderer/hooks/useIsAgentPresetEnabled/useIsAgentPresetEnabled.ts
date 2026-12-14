import { FEATURE_FLAGS } from "@dolphin/shared/constants";
import { isAgentPresetEnabled } from "@dolphin/shared/host-agent-presets";
import { useFeatureFlagEnabled } from "posthog-js/react";
import { useCallback } from "react";

export function useIsAgentPresetEnabled(): (presetId: string) => boolean {
	const dolphinAgentAgent =
		useFeatureFlagEnabled(FEATURE_FLAGS.DOLPHIN_AGENT_AGENT) === true;
	return useCallback(
		(presetId: string) =>
			isAgentPresetEnabled(
				presetId,
				dolphinAgentAgent ? [FEATURE_FLAGS.DOLPHIN_AGENT_AGENT] : [],
			),
		[dolphinAgentAgent],
	);
}
