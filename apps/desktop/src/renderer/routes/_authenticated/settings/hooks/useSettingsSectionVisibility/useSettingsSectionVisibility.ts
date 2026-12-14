import { FEATURE_FLAGS } from "@dolphin/shared/constants";
import { useQuery } from "@tanstack/react-query";
import { useFeatureFlagEnabled } from "posthog-js/react";
import { useMemo } from "react";
import { env } from "renderer/env.renderer";
import { useCloudUsageEnabled } from "renderer/hooks/useCloudUsageEnabled";
import { useIsOrganizationAdmin } from "renderer/hooks/useIsOrganizationAdmin";
import { authClient } from "renderer/lib/auth-client";
import { electronTrpc } from "renderer/lib/electron-trpc";
import { getOfferedSections } from "../../utils/settings-search";
import type { SettingsSectionVisibility } from "../../utils/settingsSections";

function useSignedInWithGithub(): boolean {
	const accounts = useQuery({
		queryKey: ["auth", "linked-accounts"],
		queryFn: async () => {
			const { data, error } = await authClient.listAccounts();
			if (error) throw new Error(error.message ?? "listAccounts failed");
			return data ?? [];
		},
		staleTime: Number.POSITIVE_INFINITY,
	});
	return (
		accounts.data?.some((account) => account.providerId === "github") ?? false
	);
}

export function useSettingsSectionVisibility(): SettingsSectionVisibility {
	const pluginsFlag = useFeatureFlagEnabled(FEATURE_FLAGS.PLUGINS);
	const pluginsEnabled = env.NODE_ENV === "development" || pluginsFlag === true;
	const isAdmin = useIsOrganizationAdmin() === true;
	const { data: platform } = electronTrpc.window.getPlatform.useQuery();
	const isMac = platform === "darwin";
	const cloudUsageEnabled = useCloudUsageEnabled();
	const cloudWorkspacesEnabled =
		useFeatureFlagEnabled(FEATURE_FLAGS.CLOUD_WORKSPACES) === true;
	const signedInWithGithub = useSignedInWithGithub();
	const allowedSections = useMemo(() => {
		const sections = getOfferedSections(cloudWorkspacesEnabled);
		// The sign-in already connects GitHub.
		if (signedInWithGithub) sections.delete("connections");
		return sections;
	}, [cloudWorkspacesEnabled, signedInWithGithub]);
	return useMemo(
		() => ({
			isMac,
			isAdmin,
			pluginsEnabled,
			cloudUsageEnabled,
			allowedSections,
		}),
		[isMac, isAdmin, pluginsEnabled, cloudUsageEnabled, allowedSections],
	);
}
