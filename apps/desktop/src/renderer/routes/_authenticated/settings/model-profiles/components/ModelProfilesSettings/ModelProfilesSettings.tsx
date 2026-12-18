import { errorMessage } from "@dolphin/i18n/errors";
import { getAgentModelSupport } from "@dolphin/shared/agent-models";
import type {
	AgentRouting,
	ModelProfile,
	ModelProfileConfig,
} from "@dolphin/shared/model-profiles";
import {
	AlertDialog,
	AlertDialogAction,
	AlertDialogCancel,
	AlertDialogContent,
	AlertDialogDescription,
	AlertDialogFooter,
	AlertDialogHeader,
	AlertDialogTitle,
} from "@dolphin/ui/alert-dialog";
import { Button } from "@dolphin/ui/button";
import { Input } from "@dolphin/ui/input";
import { Label } from "@dolphin/ui/label";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@dolphin/ui/select";
import { Skeleton } from "@dolphin/ui/skeleton";
import { toast } from "@dolphin/ui/sonner";
import { Switch } from "@dolphin/ui/switch";
import { Trans, useLingui } from "@lingui/react/macro";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useMemo, useState } from "react";
import {
	HiOutlineDocumentDuplicate,
	HiOutlinePencil,
	HiOutlineTrash,
	HiPlus,
} from "react-icons/hi2";
import { useAgentConfigs } from "renderer/hooks/useAgentConfigs";
import { getHostServiceClientByUrl } from "renderer/lib/host-service-client";
import { useLocalHostService } from "renderer/routes/_authenticated/providers/LocalHostServiceProvider";
import { AgentRoutingEditor } from "./components/AgentRoutingEditor";

export const MODEL_PROFILES_QUERY_KEY = ["host-model-profiles"] as const;

interface ProfilesData {
	profiles: ModelProfile[];
	activeProfileId: string | null;
}

type NameDraft = { mode: "create" | "duplicate" | "rename"; value: string };

export function ModelProfilesSettings() {
	const { t } = useLingui();
	const { activeHostUrl } = useLocalHostService();
	const queryClient = useQueryClient();
	const queryKey = [...MODEL_PROFILES_QUERY_KEY, activeHostUrl] as const;
	const client = activeHostUrl
		? getHostServiceClientByUrl(activeHostUrl).settings.modelProfiles
		: null;

	const profilesQuery = useQuery({
		queryKey,
		enabled: !!client,
		queryFn: (): Promise<ProfilesData> => {
			if (!client) throw new Error("Host service unavailable");
			return client.list.query();
		},
	});
	const agentsQuery = useAgentConfigs(activeHostUrl);

	const [selectedId, setSelectedId] = useState<string | null>(null);
	const [nameDraft, setNameDraft] = useState<NameDraft | null>(null);
	const [confirmDelete, setConfirmDelete] = useState(false);

	const profiles = profilesQuery.data?.profiles ?? [];
	const activeProfileId = profilesQuery.data?.activeProfileId ?? null;
	const selected =
		profiles.find((profile) => profile.id === selectedId) ??
		profiles.find((profile) => profile.id === activeProfileId) ??
		profiles[0] ??
		null;

	useEffect(() => {
		if (selected && selected.id !== selectedId) setSelectedId(selected.id);
	}, [selected, selectedId]);

	// One editor per agent kind the user has set up that can pick a model.
	const agents = useMemo(() => {
		const seen = new Set<string>();
		return (agentsQuery.data ?? []).filter((agent) => {
			if (seen.has(agent.presetId)) return false;
			if (!getAgentModelSupport(agent.presetId)?.models.length) return false;
			seen.add(agent.presetId);
			return true;
		});
	}, [agentsQuery.data]);

	const refresh = () => queryClient.invalidateQueries({ queryKey });
	const onError = (fallback: string) => (err: unknown) =>
		toast.error(errorMessage(err, fallback));

	const saveConfig = useMutation({
		mutationFn: (input: { id: string; config: ModelProfileConfig }) => {
			if (!client) throw new Error("Host service unavailable");
			return client.update.mutate(input);
		},
		onMutate: async ({ id, config }) => {
			await queryClient.cancelQueries({ queryKey });
			const previous = queryClient.getQueryData<ProfilesData>(queryKey);
			queryClient.setQueryData<ProfilesData>(queryKey, (data) =>
				data
					? {
							...data,
							profiles: data.profiles.map((profile) =>
								profile.id === id ? { ...profile, config } : profile,
							),
						}
					: data,
			);
			return { previous };
		},
		onError: (err, _vars, context) => {
			if (context?.previous)
				queryClient.setQueryData(queryKey, context.previous);
			onError(t({ message: "Could not save the profile" }))(err);
		},
		// The host normalizes what it stores (it drops repeated models), so the
		// screen reads it back instead of trusting the optimistic copy.
		onSettled: () => refresh(),
	});

	const createProfile = useMutation({
		mutationFn: (input: { name: string; copyFromId?: string }) => {
			if (!client) throw new Error("Host service unavailable");
			return client.create.mutate(input);
		},
		onSuccess: ({ id }) => {
			setSelectedId(id);
			setNameDraft(null);
			void refresh();
		},
		onError: onError(t({ message: "Could not create the profile" })),
	});

	const renameProfile = useMutation({
		mutationFn: (input: { id: string; name: string }) => {
			if (!client) throw new Error("Host service unavailable");
			return client.update.mutate(input);
		},
		onSuccess: () => {
			setNameDraft(null);
			void refresh();
		},
		onError: onError(t({ message: "Could not rename the profile" })),
	});

	const deleteProfile = useMutation({
		mutationFn: (id: string) => {
			if (!client) throw new Error("Host service unavailable");
			return client.delete.mutate({ id });
		},
		onSuccess: () => {
			setSelectedId(null);
			void refresh();
		},
		onError: onError(t({ message: "Could not delete the profile" })),
	});

	const setActive = useMutation({
		mutationFn: (id: string | null) => {
			if (!client) throw new Error("Host service unavailable");
			return client.setActive.mutate({ id });
		},
		onSuccess: () => void refresh(),
		onError: onError(t({ message: "Could not change the default profile" })),
	});

	const submitName = () => {
		if (!nameDraft) return;
		const name = nameDraft.value.trim();
		if (!name) return;
		if (nameDraft.mode === "rename" && selected) {
			renameProfile.mutate({ id: selected.id, name });
		} else {
			createProfile.mutate({
				name,
				...(nameDraft.mode === "duplicate" && selected
					? { copyFromId: selected.id }
					: {}),
			});
		}
	};

	const updateAgent = (presetId: string, routing: AgentRouting) => {
		if (!selected) return;
		saveConfig.mutate({
			id: selected.id,
			config: {
				...selected.config,
				agents: { ...selected.config.agents, [presetId]: routing },
			},
		});
	};

	const nextDefaultName = t({ message: `Profile ${profiles.length + 1}` });
	const isLoading = profilesQuery.isLoading || agentsQuery.isLoading;
	const isSavingName = createProfile.isPending || renameProfile.isPending;

	return (
		<div className="p-6 max-w-4xl w-full">
			<div className="mb-8">
				<h2 className="text-xl font-semibold">
					<Trans>Model profiles</Trans>
				</h2>
				<p className="text-sm text-muted-foreground mt-1 max-w-[65ch]">
					<Trans>
						Pick which model each agent uses for each kind of work, and which
						models take over when one runs out. A project can pin its own
						profile in its settings.
					</Trans>
				</p>
			</div>

			{!activeHostUrl ? (
				<p className="text-sm text-muted-foreground">
					<Trans>The local host service isn't running yet.</Trans>
				</p>
			) : isLoading ? (
				<div className="space-y-3">
					<Skeleton className="h-9 w-80" />
					<Skeleton className="h-48 w-full" />
				</div>
			) : profilesQuery.isError ? (
				<div className="flex items-center gap-3 text-sm">
					<span className="text-destructive">
						<Trans>Couldn't load the profiles.</Trans>
					</span>
					<Button size="sm" variant="outline" onClick={() => void refresh()}>
						<Trans>Try again</Trans>
					</Button>
				</div>
			) : (
				<div className="space-y-6">
					{nameDraft ? (
						<form
							className="flex items-center gap-2"
							onSubmit={(event) => {
								event.preventDefault();
								submitName();
							}}
						>
							<Input
								autoFocus
								value={nameDraft.value}
								maxLength={60}
								onChange={(event) =>
									setNameDraft({ ...nameDraft, value: event.target.value })
								}
								onKeyDown={(event) => {
									if (event.key === "Escape") setNameDraft(null);
								}}
								aria-label={t({ message: "Profile name" })}
								className="h-8 w-64"
							/>
							<Button
								type="submit"
								size="sm"
								disabled={!nameDraft.value.trim() || isSavingName}
							>
								{nameDraft.mode === "rename" ? (
									<Trans>Rename</Trans>
								) : (
									<Trans>Create</Trans>
								)}
							</Button>
							<Button
								type="button"
								size="sm"
								variant="ghost"
								onClick={() => setNameDraft(null)}
							>
								<Trans>Cancel</Trans>
							</Button>
						</form>
					) : profiles.length === 0 ? (
						<div className="rounded-lg bg-muted/30 px-4 py-5">
							<p className="text-sm">
								<Trans>No profiles yet.</Trans>
							</p>
							<p className="mt-1 text-xs text-muted-foreground max-w-[60ch]">
								<Trans>
									Without one, every agent starts with its own default model and
									a usage limit stops the chat.
								</Trans>
							</p>
							<Button
								className="mt-3"
								size="sm"
								onClick={() =>
									setNameDraft({ mode: "create", value: nextDefaultName })
								}
							>
								<HiPlus className="mr-1.5 h-3.5 w-3.5" />
								<Trans>Create profile</Trans>
							</Button>
						</div>
					) : (
						<div className="flex flex-wrap items-center gap-x-6 gap-y-3">
							<Select
								value={selected?.id ?? ""}
								onValueChange={(id) => setSelectedId(id)}
							>
								<SelectTrigger
									size="sm"
									className="w-64"
									aria-label={t({ message: "Profile" })}
								>
									<SelectValue />
								</SelectTrigger>
								<SelectContent>
									{profiles.map((profile) => (
										<SelectItem key={profile.id} value={profile.id}>
											{profile.name}
										</SelectItem>
									))}
								</SelectContent>
							</Select>

							{selected && (
								<div className="flex items-center gap-2">
									<Switch
										id="model-profile-default"
										checked={selected.id === activeProfileId}
										disabled={setActive.isPending}
										onCheckedChange={(checked) =>
											setActive.mutate(checked ? selected.id : null)
										}
									/>
									<Label
										htmlFor="model-profile-default"
										className="text-sm font-normal"
									>
										<Trans>Use by default</Trans>
									</Label>
								</div>
							)}

							<div className="ml-auto flex items-center gap-1">
								<Button
									size="sm"
									variant="ghost"
									onClick={() =>
										setNameDraft({ mode: "create", value: nextDefaultName })
									}
								>
									<HiPlus className="mr-1.5 h-3.5 w-3.5" />
									<Trans>New</Trans>
								</Button>
								<Button
									size="icon"
									variant="ghost"
									className="h-8 w-8"
									disabled={!selected}
									aria-label={t({ message: "Duplicate profile" })}
									onClick={() =>
										selected &&
										setNameDraft({
											mode: "duplicate",
											value: t({ message: `${selected.name} copy` }),
										})
									}
								>
									<HiOutlineDocumentDuplicate className="h-4 w-4" />
								</Button>
								<Button
									size="icon"
									variant="ghost"
									className="h-8 w-8"
									disabled={!selected}
									aria-label={t({ message: "Rename profile" })}
									onClick={() =>
										selected &&
										setNameDraft({ mode: "rename", value: selected.name })
									}
								>
									<HiOutlinePencil className="h-4 w-4" />
								</Button>
								<Button
									size="icon"
									variant="ghost"
									className="h-8 w-8 hover:text-destructive"
									disabled={!selected}
									aria-label={t({ message: "Delete profile" })}
									onClick={() => setConfirmDelete(true)}
								>
									<HiOutlineTrash className="h-4 w-4" />
								</Button>
							</div>
						</div>
					)}

					{selected &&
						(agents.length === 0 ? (
							<p className="text-sm text-muted-foreground">
								<Trans>
									None of your agents lets Dolphin pick its model. Add Claude,
									Codex or another one in Settings, Agents.
								</Trans>
							</p>
						) : (
							<div className="space-y-3">
								{agents.map((agent) => (
									<AgentRoutingEditor
										key={agent.presetId}
										presetId={agent.presetId}
										label={agent.label}
										routing={selected.config.agents[agent.presetId]}
										onChange={(routing) => updateAgent(agent.presetId, routing)}
									/>
								))}
							</div>
						))}
				</div>
			)}

			<AlertDialog open={confirmDelete} onOpenChange={setConfirmDelete}>
				<AlertDialogContent>
					<AlertDialogHeader>
						<AlertDialogTitle>
							<Trans>Delete {selected?.name ?? ""}?</Trans>
						</AlertDialogTitle>
						<AlertDialogDescription>
							<Trans>
								Projects pinned to it go back to the default profile. Chats
								already open keep the model they have.
							</Trans>
						</AlertDialogDescription>
					</AlertDialogHeader>
					<AlertDialogFooter>
						<AlertDialogCancel>
							<Trans>Cancel</Trans>
						</AlertDialogCancel>
						<AlertDialogAction
							onClick={() => selected && deleteProfile.mutate(selected.id)}
						>
							<Trans>Delete</Trans>
						</AlertDialogAction>
					</AlertDialogFooter>
				</AlertDialogContent>
			</AlertDialog>
		</div>
	);
}
