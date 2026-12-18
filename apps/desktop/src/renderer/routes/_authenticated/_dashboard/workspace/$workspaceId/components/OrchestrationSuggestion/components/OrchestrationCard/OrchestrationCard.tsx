import type {
	OrchestrationAssignments,
	OrchestrationPlan,
} from "@dolphin/shared/orchestration";
import { Button } from "@dolphin/ui/button";
import { Label } from "@dolphin/ui/label";
import { Switch } from "@dolphin/ui/switch";
import { Trans, useLingui } from "@lingui/react/macro";
import { useId, useRef, useState } from "react";
import { HiCheck, HiXMark } from "react-icons/hi2";
import {
	DragDismissCard,
	type DragDismissCardHandle,
} from "renderer/components/DragDismissCard";
import { OrchestrationPlanRows } from "renderer/components/OrchestrationPlanRows";

/** Long enough to see the tick before the card leaves. */
const DONE_MS = 650;

export interface OrchestrationCardProps {
	plan: OrchestrationPlan;
	rates: Readonly<Record<string, number>>;
	smartMode: boolean;
	/** Rejects when the host could not save it; the card stays open. */
	onAccept: (input: {
		assignments: OrchestrationAssignments;
		smartMode: boolean;
	}) => Promise<void>;
	/** "Not now": the project is not suggested again. */
	onDecline: () => void;
	/** The card left the screen, in any way. */
	onDismissed: () => void;
}

export function OrchestrationCard({
	plan,
	rates,
	smartMode: initialSmartMode,
	onAccept,
	onDecline,
	onDismissed,
}: OrchestrationCardProps) {
	const { t } = useLingui();
	const titleId = useId();
	const smartId = useId();
	const cardRef = useRef<DragDismissCardHandle>(null);
	const [assignments, setAssignments] = useState(plan.assignments);
	const [smartMode, setSmartMode] = useState(initialSmartMode);
	const [phase, setPhase] = useState<"idle" | "saving" | "done">("idle");
	const busy = phase !== "idle";

	const accept = async () => {
		if (busy) return;
		setPhase("saving");
		try {
			await onAccept({ assignments, smartMode });
		} catch {
			setPhase("idle");
			return;
		}
		setPhase("done");
		setTimeout(() => cardRef.current?.dismiss(), DONE_MS);
	};

	return (
		<DragDismissCard
			ref={cardRef}
			aria-labelledby={titleId}
			onDismissed={onDismissed}
			className="fixed top-14 right-4 z-40 flex max-h-[calc(100dvh-72px)] w-[420px] max-w-[calc(100vw-32px)] flex-col rounded-[20px] bg-popover text-popover-foreground shadow-[0_0_0_1px_rgb(0_0_0/0.06),0_4px_12px_rgb(0_0_0/0.06),0_24px_56px_-12px_rgb(0_0_0/0.22)] dark:shadow-[0_0_0_1px_rgb(255_255_255/0.08),0_24px_56px_-12px_rgb(0_0_0/0.7)]"
		>
			<header className="flex items-start gap-2 px-5 pt-4">
				<div className="min-w-0 flex-1">
					<h2 id={titleId} className="text-balance font-semibold text-base">
						<Trans>I recommend splitting the work like this</Trans>
					</h2>
					<p className="mt-1 text-pretty text-muted-foreground text-xs">
						{plan.summary}
					</p>
				</div>
				<Button
					type="button"
					variant="ghost"
					size="icon-xs"
					className="-mr-2 rounded-full text-muted-foreground"
					aria-label={t({ message: "Close" })}
					onClick={() => cardRef.current?.dismiss()}
				>
					<HiXMark />
				</Button>
			</header>

			<div className="min-h-0 flex-1 overflow-y-auto px-5 pt-5 pb-4">
				<OrchestrationPlanRows
					assignments={assignments}
					rates={rates}
					disabled={busy}
					onChange={setAssignments}
				/>
			</div>

			<footer className="flex items-center gap-1 px-3 pt-1 pb-3">
				<div className="flex min-w-0 flex-1 items-center gap-2 pl-2">
					<Switch
						id={smartId}
						checked={smartMode}
						disabled={busy}
						onCheckedChange={setSmartMode}
					/>
					<Label htmlFor={smartId} className="truncate font-normal text-xs">
						<Trans>Smart mode</Trans>
					</Label>
				</div>
				<Button
					type="button"
					variant="ghost"
					size="sm"
					className="rounded-full"
					disabled={busy}
					onClick={() => {
						onDecline();
						cardRef.current?.dismiss();
					}}
				>
					<Trans>Not now</Trans>
				</Button>
				<Button
					type="button"
					size="sm"
					className="min-w-24 rounded-full active:scale-[0.97]"
					aria-busy={phase === "saving"}
					onClick={() => void accept()}
				>
					{phase === "done" ? (
						<>
							<HiCheck className="zoom-in-50 fade-in animate-in duration-200" />
							<Trans>Done</Trans>
						</>
					) : (
						<Trans>Use this</Trans>
					)}
				</Button>
			</footer>
		</DragDismissCard>
	);
}
