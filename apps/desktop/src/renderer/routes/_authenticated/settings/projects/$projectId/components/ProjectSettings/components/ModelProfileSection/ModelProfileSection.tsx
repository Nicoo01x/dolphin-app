import { errorMessage } from "@dolphin/i18n/errors";
import { getAgentModelSupport } from "@dolphin/shared/agent-models";
import {
	MODEL_PROFILE_ROLES,
	type ModelProfileRole,
	type ModelStep,
} from "@dolphin/shared/model-profiles";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@dolphin/ui/select";
import { toast } from "@dolphin/ui/sonner";
import { Trans, useLingui } from "@lingui/react/macro";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { useMemo } from "react";
import { useAgentConfigs } from "renderer/hooks/useAgentConfigs";
import { getHostServiceClientByUrl } from "renderer/lib/host-service-client";
import { SettingsRow } from "../../../../../../components/SettingsRow";

/** Radix Select can't hold an empty value; this stands for "no pin". */
const INHERIT = "__inherit";

interface ModelProfileSectionProps {
	projectId: string;
	hostUrl: string;
}

function modelLabel(presetId: string, step: ModelStep | undefined) {
	if (!step) return null;
	const label =
		getAgentModelSupport(presetId)?.models.find(
			(option) => option.id === step.model,
		)?.label ?? step.model;
	return step.effort ? `${label} · ${step.effort}` : label;
}

/**
 * Pins a model profile to the project and shows the routing its chats get:
 * which model each role uses and where that choice comes from.
 */
export function ModelProfileSection({
	projectId,
	hostUrl,
}: ModelProfileSectionProps) {
	const { t } = useLingui();
	const queryClient = useQueryClient();
	const client = getHostServiceClientByUrl(hostUrl).settings.modelProfiles;
	const listKey = ["host-model-profiles", hostUrl] as const;
	const resolveKey = [
		"host-model-profile-resolve",
		hostUrl,
		projectId,
	] as const;

	const listQuery = useQuery({
		queryKey: listKey,
		queryFn: () => client.list.query(),
	});
	const resolveQuery = useQuery({
		queryKey: resolveKey,
		queryFn: () => client.resolve.query({ projectId }),
	});
	const agentsQuery = useAgentConfigs(hostUrl);

	const setPin = useMutation({
		mutationFn: (profileId: string | null) =>
			client.setProjectPin.mutate({ projectId, profileId }),
		onSuccess: () => {
			void queryClient.invalidateQueries({ queryKey: resolveKey });
		},
		onError: (err) =>
			toast.error(
				errorMessage(err, t({ message: "Could not change the model profile" })),
			),
	});

	const profiles = listQuery.data?.profiles ?? [];
	const activeName =
		profiles.find((profile) => profile.id === listQuery.data?.activeProfileId)
			?.name ?? null;
	const resolved = resolveQuery.data;

	const roleNames: Record<ModelProfileRole, string> = {
		main: t({ message: "Main" }),
		subagents: t({ message: "Subagents" }),
		explore: t({ message: "Explorer" }),
		verify: t({ message: "Verifier" }),
	};

	const rows = useMemo(() => {
		const profile = resolved?.profile;
		if (!profile) return [];
		const seen = new Set<string>();
		return (agentsQuery.data ?? []).flatMap((agent) => {
			if (seen.has(agent.presetId)) return [];
			seen.add(agent.presetId);
			const routing = profile.config.agents[agent.presetId];
			if (!routing) return [];
			const roles = MODEL_PROFILE_ROLES.flatMap((role) => {
				const label = modelLabel(agent.presetId, routing[role]);
				return label ? [{ role, label }] : [];
			});
			const fallbacks = routing.fallbacks
				.map((step) => modelLabel(agent.presetId, step))
				.filter((label): label is string => Boolean(label));
			if (roles.length === 0 && fallbacks.length === 0) return [];
			return [
				{ presetId: agent.presetId, label: agent.label, roles, fallbacks },
			];
		});
	}, [agentsQuery.data, resolved?.profile]);

	const source = (() => {
		if (!resolved) return null;
		if (resolved.source === "project")
			return t({ message: "From this project's pin." });
		if (resolved.source === "active")
			return t({ message: "From the default profile." });
		return t({
			message: "No profile applies, so every agent uses its own default model.",
		});
	})();

	return (
		<div>
			<SettingsRow
				label={t({ message: "Model profile" })}
				hint={
					<Trans>
						Which models this project's chats use.{" "}
						<Link to="/settings/model-profiles" className="underline">
							Edit profiles
						</Link>
					</Trans>
				}
				htmlFor="project-model-profile"
			>
				<Select
					value={resolved?.projectPinId ?? INHERIT}
					disabled={setPin.isPending || listQuery.isLoading}
					onValueChange={(next) =>
						setPin.mutate(next === INHERIT ? null : next)
					}
				>
					<SelectTrigger id="project-model-profile" size="sm" className="w-56">
						<SelectValue />
					</SelectTrigger>
					<SelectContent>
						<SelectItem value={INHERIT}>
							{activeName
								? t({ message: `Default (${activeName})` })
								: t({ message: "Default" })}
						</SelectItem>
						{profiles.map((profile) => (
							<SelectItem key={profile.id} value={profile.id}>
								{profile.name}
							</SelectItem>
						))}
					</SelectContent>
				</Select>
			</SettingsRow>

			{resolved && (
				<div className="mt-1 rounded-lg bg-muted/30 px-4 py-3">
					<p className="text-xs text-muted-foreground">
						{resolved.profile && (
							<span className="font-medium text-foreground">
								{resolved.profile.name}.{" "}
							</span>
						)}
						{source}
					</p>
					{rows.length > 0 && (
						<dl className="mt-2 space-y-2.5">
							{rows.map((row) => (
								<div key={row.presetId}>
									<dt className="text-xs font-medium">{row.label}</dt>
									<dd className="mt-1 grid grid-cols-[7rem_1fr] gap-x-3 gap-y-0.5 text-xs">
										{row.roles.map(({ role, label }) => (
											<RoutingLine
												key={role}
												name={roleNames[role]}
												value={label}
											/>
										))}
										{row.fallbacks.length > 0 && (
											<RoutingLine
												name={t({ message: "Fallbacks" })}
												value={row.fallbacks.join(", ")}
											/>
										)}
									</dd>
								</div>
							))}
						</dl>
					)}
				</div>
			)}
		</div>
	);
}

function RoutingLine({ name, value }: { name: string; value: string }) {
	return (
		<>
			<span className="text-muted-foreground">{name}</span>
			<span className="min-w-0 truncate tabular-nums">{value}</span>
		</>
	);
}
