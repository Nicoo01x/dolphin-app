"use client";

import type { ApprovalRequest, Decision } from "@dolphin/chat/protocol";
import { Button } from "@dolphin/ui/button";
import { cn } from "@dolphin/ui/utils";
import { Trans } from "@lingui/react/macro";
import { ExternalLink, ShieldQuestion } from "lucide-react";
import { type ReactNode, useState } from "react";
import { ApprovalOutcome } from "./components/ApprovalOutcome";
import { OptionLabel } from "./components/OptionLabel";
import { QuestionCard } from "./components/QuestionCard";
import { optionRole } from "./utils/optionRole";

type Choice = {
	key: string;
	label: ReactNode;
	decision: Decision;
	primary?: boolean;
};

/** Deny first and quiet; the narrowest grant is the one that looks like the default. */
function choicesOf(item: ApprovalRequest): Choice[] {
	if (item.link) {
		return [
			{ key: "no", label: <Trans>Skip</Trans>, decision: { type: "decline" } },
			{
				key: "yes",
				label: <Trans>Done</Trans>,
				decision: { type: "accept" },
				primary: true,
			},
		];
	}
	if (item.options?.length) {
		const ranked = item.options.map((option) => ({
			option,
			role: optionRole(option),
		}));
		const primary = ranked.find(({ role }) => role === "allow_once")?.option;
		return [
			...ranked.filter(({ role }) => role === "reject"),
			...ranked.filter(({ role }) => role !== "reject"),
		].map(({ option }) => ({
			key: option.optionId,
			label: <OptionLabel label={option.label} />,
			decision: { type: "option", optionId: option.optionId },
			primary: option === primary,
		}));
	}
	return [
		{ key: "no", label: <Trans>Deny</Trans>, decision: { type: "decline" } },
		{
			key: "session",
			label: <Trans>Allow for session</Trans>,
			decision: { type: "accept_for_session" },
		},
		{
			key: "yes",
			label: <Trans>Allow</Trans>,
			decision: { type: "accept" },
			primary: true,
		},
	];
}

export function ApprovalCard({
	item,
	onRespond,
	sessionId,
}: {
	item: ApprovalRequest;
	onRespond: (approvalId: string, decision: Decision) => Promise<boolean>;
	sessionId: string;
}) {
	const [sending, setSending] = useState(false);

	const respond = async (decision: Decision) => {
		setSending(true);
		// The card leaves once the answer comes back in the stream, so it only
		// unlocks when the answer never got out.
		if (!(await onRespond(item.id, decision))) setSending(false);
	};

	if (item.status !== "pending") {
		return (
			<p className="flex min-w-0 items-center gap-2 text-muted-foreground text-sm">
				<ShieldQuestion className="size-4 shrink-0" />
				<span className="min-w-0 flex-1 truncate">
					{item.form?.message ?? item.title}
				</span>
				<span className="max-w-[45%] shrink-0 truncate">
					<ApprovalOutcome item={item} />
				</span>
			</p>
		);
	}

	if (item.form) {
		return (
			<QuestionCard
				form={item.form}
				itemId={item.id}
				onRespond={respond}
				sending={sending}
				sessionId={sessionId}
			/>
		);
	}

	const detail = item.detail
		?.map((part) =>
			part.type === "text"
				? part.text
				: part.type === "terminal"
					? part.command
					: part.path,
		)
		.join("\n")
		.trim();

	return (
		<section className="flex flex-col gap-4 rounded-3xl bg-muted p-4">
			<h3 className="flex items-center gap-2 font-medium text-sm">
				<ShieldQuestion className="size-4 shrink-0" />
				<Trans>The agent needs your permission</Trans>
			</h3>
			<div className="max-h-60 overflow-auto rounded-2xl bg-background p-4">
				<pre className="whitespace-pre-wrap break-words font-mono text-xs leading-relaxed">
					{detail && detail !== item.title
						? `${item.title}\n\n${detail}`
						: item.title}
				</pre>
			</div>
			{item.reason && (
				<p className="break-words text-muted-foreground text-sm">
					{item.reason}
				</p>
			)}
			{item.link && /^https?:\/\//i.test(item.link.url) && (
				<Button
					asChild
					className="h-11 rounded-full bg-background"
					variant="ghost"
				>
					<a href={item.link.url} rel="noopener noreferrer" target="_blank">
						<ExternalLink className="size-4" />
						<Trans>Open the page</Trans>
					</a>
				</Button>
			)}
			<div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:justify-end">
				{choicesOf(item).map((choice) => (
					<Button
						className={cn(
							"h-auto min-h-11 min-w-0 max-w-full whitespace-normal rounded-3xl px-5 py-2.5 transition active:scale-[0.98]",
							!choice.primary && "bg-background dark:hover:bg-background/60",
						)}
						disabled={sending}
						key={choice.key}
						onClick={() => void respond(choice.decision)}
						variant={choice.primary ? "default" : "ghost"}
					>
						<span className="wrap-anywhere min-w-0">{choice.label}</span>
					</Button>
				))}
			</div>
		</section>
	);
}
