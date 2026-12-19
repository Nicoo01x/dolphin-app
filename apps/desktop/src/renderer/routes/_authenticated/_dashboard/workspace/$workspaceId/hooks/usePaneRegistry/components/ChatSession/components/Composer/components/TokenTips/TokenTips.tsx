import type { SessionUsage } from "@dolphin/chat/protocol";
import { errorMessage } from "@dolphin/i18n/errors";
import { toast } from "@dolphin/ui/sonner";
import { workspaceTrpc } from "@dolphin/workspace-client";
import { Trans, useLingui } from "@lingui/react/macro";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import type { DragDismissCardHandle } from "renderer/components/DragDismissCard";
import { type TokenTip, useTokenTipsStore } from "renderer/stores/token-tips";
import { languageName } from "renderer/utils/languageName";
import { ChatWeight } from "./components/ChatWeight";
import { SplitExample } from "./components/SplitExample";
import { TokenTipCard } from "./components/TokenTipCard";
import { nextTip } from "./utils/nextTip";

interface TokenTipsProps {
	presetId: string | undefined;
	projectId: string | null | undefined;
	isActive: boolean;
	turnRunning: boolean;
	usage: SessionUsage | null;
	/** Absent when the agent has no /compact. */
	onCompact?: () => void;
	compactDisabled: boolean;
}

/** Offers a way to spend fewer tokens when this chat has one to use. */
export function TokenTips({
	presetId,
	projectId,
	isActive,
	turnRunning,
	usage,
	onCompact,
	compactDisabled,
}: TokenTipsProps) {
	const { t, i18n } = useLingui();
	const { enabled, shownAt, setEnabled, markShown } = useTokenTipsStore();
	const [shown, setShown] = useState<TokenTip | null>(null);
	const cardRef = useRef<DragDismissCardHandle>(null);
	const utils = workspaceTrpc.useUtils();
	const splits = presetId === "claude" && Boolean(projectId);
	const { data } = workspaceTrpc.settings.orchestration.project.useQuery(
		{ projectId: projectId ?? "" },
		// A host from before this feature answers "no such procedure".
		{ retry: false, enabled: enabled && isActive && splits },
	);
	const setMode = workspaceTrpc.settings.orchestration.setMode.useMutation();
	const analyze = workspaceTrpc.settings.orchestration.analyze.useMutation();

	const tip =
		enabled && isActive && !shown
			? nextTip({
					now: Date.now(),
					shownAt,
					turnRunning,
					canCompact: onCompact !== undefined,
					usage,
					split:
						splits && data
							? {
									mode: data.mode,
									running: data.running,
									planStatus: data.plan?.status ?? null,
								}
							: null,
				})
			: null;
	useEffect(() => {
		if (!tip) return;
		setShown(tip);
		markShown(tip, Date.now());
	}, [tip, markShown]);

	// It talks about this chat, so it leaves with it.
	useEffect(() => {
		if (!isActive) cardRef.current?.dismiss();
	}, [isActive]);

	const seeSplit = async () => {
		if (!projectId) return;
		try {
			await setMode.mutateAsync({ mode: "suggest" });
			// Without a plan the mode alone starts the analysis.
			if (data?.plan?.status === "dismissed") {
				await analyze.mutateAsync({
					projectId,
					language: languageName(i18n.locale),
				});
			}
			await utils.settings.orchestration.invalidate();
			if (data?.plan?.status !== "suggested") {
				toast.info(t({ message: "Claude is reading the project" }), {
					description: t({
						message: "The recommended split will show up here when it's ready.",
					}),
				});
			}
		} catch (error) {
			toast.error(
				errorMessage(error, t({ message: "Could not analyze the project" })),
			);
		}
	};

	if (!shown) return null;
	const card = {
		ref: cardRef,
		tipsEnabled: enabled,
		onTipsEnabledChange: setEnabled,
		onDismissed: () => setShown(null),
	};
	return createPortal(
		shown === "split" ? (
			<TokenTipCard
				{...card}
				description={
					<Trans>
						Claude can write the code with one model and leave the rest to
						cheaper ones.
					</Trans>
				}
				action={t({ message: "See my split" })}
				onAction={() => void seeSplit()}
			>
				<SplitExample rates={data?.rates ?? {}} />
			</TokenTipCard>
		) : (
			<TokenTipCard
				{...card}
				description={
					<Trans>
						This chat got long, and all of it is read again with each message.
						Compact it to continue from a summary.
					</Trans>
				}
				action={t({ message: "Compact" })}
				actionDisabled={compactDisabled}
				onAction={() => onCompact?.()}
			>
				{usage && <ChatWeight usage={usage} />}
			</TokenTipCard>
		),
		document.body,
	);
}
