"use client";

import { acpHarnessForPreset, acpStartModes } from "@dolphin/chat/core";
import { Button } from "@dolphin/ui/button";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@dolphin/ui/select";
import { Skeleton } from "@dolphin/ui/skeleton";
import { cn } from "@dolphin/ui/utils";
import { Trans, useLingui } from "@lingui/react/macro";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft } from "lucide-react";
import { useId, useMemo, useState } from "react";
import { chatsQueryKey } from "../../../../hooks/useComputerChats";
import type { Computer } from "../../../../hooks/useComputers";
import { useMounted } from "../../../../hooks/useMounted";
import { createCommandIds } from "../../../../utils/commandIds";
import {
	getHostClient,
	type HostWorkspace,
} from "../../../../utils/hostClient";
import { AgentLogo } from "../AgentLogo";
import { Composer } from "../Composer";
import { PermissionPicker } from "./components/PermissionPicker";

export function NewChat({
	computer,
	onBack,
	onCreated,
	workspaces,
}: {
	computer: Computer;
	onBack: () => void;
	onCreated: (sessionId: string) => void;
	workspaces: HostWorkspace[] | null;
}) {
	const { t } = useLingui();
	const queryClient = useQueryClient();
	const workspaceFieldId = useId();
	const [pickedWorkspace, setPickedWorkspace] = useState<string | null>(null);
	const [pickedAgent, setPickedAgent] = useState<string | null>(null);
	const [pickedMode, setPickedMode] = useState<string | null>(null);
	const mounted = useMounted();
	const [commands] = useState(createCommandIds);
	const [sending, setSending] = useState(false);
	const [error, setError] = useState<string | null>(null);

	const agents = useQuery({
		queryKey: ["computer", computer.url, "agents"],
		enabled: computer.online,
		staleTime: 60_000,
		queryFn: async () => {
			const host = getHostClient(computer.url);
			const [configs, states] = await Promise.all([
				host.settings.agentConfigs.list.query(),
				host.agents.installed.query(),
			]);
			const installed = new Set(
				states
					.filter((state) => state.installed)
					.map((state) => state.configId),
			);
			// A config carries env and launch arguments; only its name is kept.
			return configs
				.filter(
					(config) =>
						installed.has(config.id) &&
						acpHarnessForPreset(config.presetId) !== undefined,
				)
				.map(({ id, label, presetId }) => ({ id, label, presetId }));
		},
	});

	const places = useMemo(
		() =>
			workspaces
				?.filter((row) => row.worktreeExists)
				.sort((a, b) => (b.lastActivityAt ?? 0) - (a.lastActivityAt ?? 0)) ??
			null,
		[workspaces],
	);
	const workspaceId = pickedWorkspace ?? places?.[0]?.id ?? null;
	const agent =
		agents.data?.find((entry) => entry.id === pickedAgent) ?? agents.data?.[0];
	const agentId = agent?.id ?? null;
	const permissions = acpStartModes(agent?.presetId);

	const start = async (prompt: string) => {
		if (!workspaceId || !agentId) return false;
		setSending(true);
		setError(null);
		try {
			const created = await getHostClient(computer.url).sessions.create.mutate({
				workspaceId,
				agent: agentId,
				prompt,
				commandId: commands.idFor(workspaceId, agentId, pickedMode, prompt),
				...(pickedMode ? { mode: pickedMode } : {}),
			});
			commands.done();
			await queryClient.invalidateQueries({
				queryKey: chatsQueryKey(computer.url),
			});
			if (mounted.current) onCreated(created.sessionId);
			return true;
		} catch (cause) {
			setError(cause instanceof Error ? cause.message : String(cause));
			return false;
		} finally {
			setSending(false);
		}
	};

	return (
		<div className="flex min-h-0 flex-1 flex-col overflow-y-auto">
			<div className="p-2 md:hidden">
				<Button
					aria-label={t({ message: "Back to chats" })}
					className="size-11 rounded-full"
					onClick={onBack}
					size="icon"
					variant="ghost"
				>
					<ArrowLeft className="size-5" />
				</Button>
			</div>
			<div className="mx-auto flex w-full max-w-2xl flex-1 flex-col justify-end gap-6 px-4 pb-4 md:justify-center md:pb-10">
				<h1 className="text-balance font-medium text-2xl tracking-tight">
					<Trans>New chat on {computer.name}</Trans>
				</h1>

				{places?.length === 0 ? (
					<p className="text-muted-foreground">
						<Trans>
							Open a project in Dolphin on that computer first. Then you can
							start chats in it from here.
						</Trans>
					</p>
				) : agents.data?.length === 0 ? (
					<p className="text-muted-foreground">
						<Trans>
							That computer has no agent that can chat. Install Claude Code,
							Codex or another one on it first.
						</Trans>
					</p>
				) : (
					<>
						<div className="flex flex-col gap-2">
							<label className="font-medium text-sm" htmlFor={workspaceFieldId}>
								<Trans>Workspace</Trans>
							</label>
							{places === null ? (
								<Skeleton className="h-11 rounded-2xl" />
							) : (
								<Select
									onValueChange={setPickedWorkspace}
									value={workspaceId ?? ""}
								>
									<SelectTrigger
										className="w-full rounded-2xl border-0 bg-muted px-4 shadow-none data-[size=default]:h-11 dark:bg-muted"
										id={workspaceFieldId}
									>
										<SelectValue />
									</SelectTrigger>
									<SelectContent className="rounded-2xl">
										{places.map((row) => (
											<SelectItem
												className="min-h-11 rounded-xl"
												key={row.id}
												value={row.id}
											>
												{[row.projectName, row.name]
													.filter(Boolean)
													.join(" / ")}
											</SelectItem>
										))}
									</SelectContent>
								</Select>
							)}
						</div>
						<fieldset className="flex flex-col gap-2">
							<legend className="mb-2 font-medium text-sm">
								<Trans>Agent</Trans>
							</legend>
							<div className="flex flex-wrap gap-2">
								{agents.isPending && (
									<Skeleton className="h-11 w-40 rounded-full" />
								)}
								{agents.data?.map((option) => (
									<button
										aria-pressed={option.id === agentId}
										className={cn(
											"flex h-11 items-center gap-2.5 rounded-full px-4 text-sm outline-none transition focus-visible:ring-[3px] focus-visible:ring-ring/50 active:scale-[0.98]",
											option.id === agentId
												? "bg-accent font-medium"
												: "text-muted-foreground hover:bg-muted hover:text-foreground",
										)}
										key={option.id}
										onClick={() => {
											setPickedAgent(option.id);
											setPickedMode(null);
										}}
										type="button"
									>
										<AgentLogo preset={option.presetId} />
										{option.label}
									</button>
								))}
							</div>
						</fieldset>
						{permissions && (
							<PermissionPicker
								modes={permissions.modes}
								onPick={setPickedMode}
								value={pickedMode ?? permissions.defaultModeId}
							/>
						)}
						<div className="flex flex-col gap-2">
							<Composer
								busy={sending}
								disabled={!workspaceId || !agentId || !computer.online}
								draftKey={`new:${computer.id}`}
								onSend={start}
								placeholder={t({ message: "What should the agent do?" })}
							/>
							{(error || agents.isError) && (
								<p className="px-3 text-destructive text-sm" role="alert">
									{error ?? (
										<Trans>Couldn't load the agents on that computer.</Trans>
									)}
								</p>
							)}
						</div>
					</>
				)}
			</div>
		</div>
	);
}
