import { errorMessage } from "@dolphin/i18n/errors";
import type { OrchestrationPlan } from "@dolphin/shared/orchestration";
import { toast } from "@dolphin/ui/sonner";
import { workspaceTrpc } from "@dolphin/workspace-client";
import { useLingui } from "@lingui/react/macro";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { languageName } from "renderer/utils/languageName";
import { OrchestrationCard } from "./components/OrchestrationCard";

const RUNNING_POLL_MS = 3000;

/** Closed without an answer: not shown again until the app restarts. */
const closedProjects = new Set<string>();

/** Asks for the project's plan when the mode wants one, and offers it. */
export function OrchestrationSuggestion({ projectId }: { projectId: string }) {
	const { t, i18n } = useLingui();
	const utils = workspaceTrpc.useUtils();
	const { data } = workspaceTrpc.settings.orchestration.project.useQuery(
		{ projectId },
		{
			// A host from before this feature answers "no such procedure".
			retry: false,
			refetchInterval: (query) =>
				query.state.data?.running ? RUNNING_POLL_MS : false,
		},
	);
	const analyze = workspaceTrpc.settings.orchestration.analyze.useMutation();
	const accept = workspaceTrpc.settings.orchestration.accept.useMutation();
	const decline = workspaceTrpc.settings.orchestration.dismiss.useMutation();
	const setMode = workspaceTrpc.settings.orchestration.setMode.useMutation();
	const [shown, setShown] = useState<OrchestrationPlan | null>(null);
	const requestedRef = useRef(false);
	const wasRunningRef = useRef(false);

	const refresh = () =>
		void utils.settings.orchestration.project.invalidate({ projectId });

	const wantsAnalysis = data?.wantsAnalysis ?? false;
	// biome-ignore lint/correctness/useExhaustiveDependencies: asks once per visit
	useEffect(() => {
		if (!wantsAnalysis || requestedRef.current) return;
		requestedRef.current = true;
		analyze.mutate(
			{ projectId, language: languageName(i18n.locale) },
			{ onSettled: refresh },
		);
	}, [wantsAnalysis]);

	const plan = data?.plan ?? null;
	const mode = data?.mode;
	const suggested = mode === "suggest" && plan?.status === "suggested";
	useEffect(() => {
		if (suggested && plan && !closedProjects.has(projectId)) setShown(plan);
	}, [suggested, plan, projectId]);

	const running = data?.running ?? false;
	const failure = data?.error ?? null;
	useEffect(() => {
		const finished = wasRunningRef.current && !running;
		wasRunningRef.current = running;
		if (!finished) return;
		if (failure) {
			toast.error(t({ message: "Could not analyze the project" }), {
				description: failure,
			});
		} else if (mode === "auto" && plan) {
			toast.success(
				t({ message: "Each task in this project now has its own model" }),
				{
					action: {
						label: t({ message: "See the split" }),
						onClick: () => setShown(plan),
					},
				},
			);
		}
	}, [running, failure, mode, plan, t]);

	if (!shown || !data) return null;
	const smartMode = data.mode === "auto";
	return createPortal(
		<OrchestrationCard
			plan={shown}
			rates={data.rates}
			codexInstalled={data.codexInstalled ?? false}
			smartMode={smartMode}
			onAccept={async (choice) => {
				try {
					await accept.mutateAsync({
						projectId,
						assignments: choice.assignments,
					});
					if (choice.smartMode !== smartMode) {
						await setMode.mutateAsync({
							mode: choice.smartMode ? "auto" : "suggest",
						});
					}
				} catch (error) {
					toast.error(
						errorMessage(error, t({ message: "Could not save the split" })),
					);
					throw error;
				}
			}}
			onDecline={() => decline.mutate({ projectId }, { onSettled: refresh })}
			onDismissed={() => {
				closedProjects.add(projectId);
				setShown(null);
				refresh();
			}}
		/>,
		document.body,
	);
}
