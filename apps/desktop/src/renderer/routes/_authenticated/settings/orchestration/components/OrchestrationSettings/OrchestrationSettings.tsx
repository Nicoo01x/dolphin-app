import { errorMessage } from "@dolphin/i18n/errors";
import type { OrchestrationMode } from "@dolphin/shared/orchestration";
import { Button } from "@dolphin/ui/button";
import { Skeleton } from "@dolphin/ui/skeleton";
import { toast } from "@dolphin/ui/sonner";
import { Trans, useLingui } from "@lingui/react/macro";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { getHostServiceClientByUrl } from "renderer/lib/host-service-client";
import { useLocalHostService } from "renderer/routes/_authenticated/providers/LocalHostServiceProvider";
import { languageName } from "renderer/utils/languageName";
import { OrchestrationModePicker } from "./components/OrchestrationModePicker";
import { ProjectPlanItem } from "./components/ProjectPlanItem";

const RUNNING_POLL_MS = 3000;

export function OrchestrationSettings() {
	const { t, i18n } = useLingui();
	const { activeHostUrl } = useLocalHostService();
	const queryClient = useQueryClient();
	const queryKey = ["host-orchestration", activeHostUrl] as const;
	const getClient = () => {
		if (!activeHostUrl) throw new Error("Host service unavailable");
		return getHostServiceClientByUrl(activeHostUrl).settings.orchestration;
	};

	const { data, isError, refetch } = useQuery({
		queryKey,
		enabled: !!activeHostUrl,
		queryFn: () => getClient().get.query(),
		refetchInterval: (query) =>
			query.state.data?.projects.some((project) => project.running)
				? RUNNING_POLL_MS
				: false,
	});

	const feedback = {
		onError: (error: unknown) =>
			toast.error(
				errorMessage(error, t({ message: "Could not save the change" })),
			),
		onSettled: () => queryClient.invalidateQueries({ queryKey }),
	};
	const setMode = useMutation({
		mutationFn: (mode: OrchestrationMode) =>
			getClient().setMode.mutate({ mode }),
		...feedback,
	});
	const analyze = useMutation({
		mutationFn: (projectId: string) =>
			getClient().analyze.mutate({
				projectId,
				language: languageName(i18n.locale),
			}),
		...feedback,
	});
	const accept = useMutation({
		mutationFn: (
			input: Parameters<ReturnType<typeof getClient>["accept"]["mutate"]>[0],
		) => getClient().accept.mutate(input),
		...feedback,
	});
	const dismiss = useMutation({
		mutationFn: (projectId: string) =>
			getClient().dismiss.mutate({ projectId }),
		...feedback,
	});

	const mode =
		(setMode.isPending ? setMode.variables : undefined) ?? data?.mode ?? "off";

	return (
		<div className="w-full max-w-4xl p-6">
			<h2 className="font-semibold text-xl">
				<Trans>Auto orchestration</Trans>
			</h2>
			<p className="mt-1 max-w-[65ch] text-pretty text-muted-foreground text-sm">
				<Trans>
					Claude reads each project once and gives tests, searches and
					repetitive work to cheaper models. It applies to new Claude chats.
				</Trans>
			</p>

			{!activeHostUrl ? (
				<p className="mt-8 text-muted-foreground text-sm">
					<Trans>The local host service isn't running yet.</Trans>
				</p>
			) : isError ? (
				<div className="mt-8 flex items-center gap-3 text-sm">
					<span className="text-destructive">
						<Trans>Couldn't load this setting.</Trans>
					</span>
					<Button size="sm" variant="outline" onClick={() => void refetch()}>
						<Trans>Try again</Trans>
					</Button>
				</div>
			) : !data ? (
				<div className="mt-8 space-y-10">
					<Skeleton className="h-28 w-full rounded-xl" />
					<Skeleton className="h-16 w-full rounded-xl" />
				</div>
			) : (
				<>
					<div className="mt-8">
						<OrchestrationModePicker value={mode} onChange={setMode.mutate} />
					</div>
					{mode !== "off" && (
						<>
							<h3 className="mt-10 mb-3 font-semibold text-sm">
								<Trans>Projects</Trans>
							</h3>
							{data.projects.length === 0 ? (
								<p className="text-muted-foreground text-sm">
									<Trans>Add a project to see its recommendation here.</Trans>
								</p>
							) : (
								<ul className="flex flex-col gap-2">
									{data.projects.map(({ projectId, ...project }) => (
										<ProjectPlanItem
											key={projectId}
											{...project}
											rates={data.rates}
											onAnalyze={() => analyze.mutate(projectId)}
											onAccept={(assignments) =>
												accept.mutate({ projectId, assignments })
											}
											onTurnOff={() => dismiss.mutate(projectId)}
										/>
									))}
								</ul>
							)}
						</>
					)}
				</>
			)}
		</div>
	);
}
