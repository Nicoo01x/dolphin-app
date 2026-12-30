"use client";

import type { ToolCall, ToolContent, ToolKind } from "@dolphin/chat/protocol";
import { Spinner } from "@dolphin/ui/spinner";
import { Trans } from "@lingui/react/macro";
import {
	Brain,
	FileText,
	Globe,
	type LucideIcon,
	MoveRight,
	Pencil,
	Search,
	SquareTerminal,
	Trash2,
	Wrench,
	X,
} from "lucide-react";
import { useState } from "react";

const KIND_ICONS: Record<ToolKind, LucideIcon> = {
	read: FileText,
	edit: Pencil,
	delete: Trash2,
	move: MoveRight,
	search: Search,
	execute: SquareTerminal,
	think: Brain,
	fetch: Globe,
	other: Wrench,
};

const MAX_BODY_CHARS = 12_000;

function bodyOf(part: ToolContent): string {
	switch (part.type) {
		case "text":
			return part.text;
		case "terminal":
			return `$ ${part.command}\n${part.output}`;
		case "diff": {
			const lines = (text: string, mark: string) =>
				text ? text.split("\n").map((line) => `${mark} ${line}`) : [];
			return [
				part.path,
				...lines(part.oldText ?? "", "-"),
				...lines(part.deleted ? "" : part.newText, "+"),
			].join("\n");
		}
	}
}

export function ToolStep({
	item,
	onRequestBodies,
}: {
	item: ToolCall;
	onRequestBodies: (itemIds: readonly string[]) => void;
}) {
	const [open, setOpen] = useState(false);
	const Icon = KIND_ICONS[item.toolKind];
	const body = item.content.map(bodyOf).join("\n\n").trim();

	const toggle = () => {
		if (!open && item.bodyOmitted) onRequestBodies([item.id]);
		setOpen(!open);
	};

	return (
		<>
			<button
				aria-expanded={open}
				className="flex min-h-11 w-full items-center gap-2 rounded-xl text-left outline-none hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50 md:min-h-8"
				onClick={toggle}
				type="button"
			>
				{item.status === "running" ? (
					<Spinner className="size-4 shrink-0" />
				) : item.status === "failed" ? (
					<X className="size-4 shrink-0 text-destructive" />
				) : (
					<Icon className="size-4 shrink-0" />
				)}
				<span className="min-w-0 truncate">{item.title}</span>
			</button>
			{open && (
				<div className="mt-1 mb-2 max-h-80 overflow-auto rounded-2xl bg-muted p-4">
					{body ? (
						<pre className="whitespace-pre-wrap break-words font-mono text-foreground text-xs leading-relaxed">
							{body.slice(0, MAX_BODY_CHARS)}
						</pre>
					) : item.bodyOmitted ? (
						<Spinner className="size-4" />
					) : (
						<p className="text-xs">
							<Trans>This step left no output.</Trans>
						</p>
					)}
					{body.length > MAX_BODY_CHARS && (
						<p className="mt-3 text-xs">
							<Trans>The rest is on your computer.</Trans>
						</p>
					)}
				</div>
			)}
		</>
	);
}
