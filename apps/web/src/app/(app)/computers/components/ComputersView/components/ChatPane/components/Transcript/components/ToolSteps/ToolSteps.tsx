"use client";

import type { ToolCall } from "@dolphin/chat/protocol";
import { Spinner } from "@dolphin/ui/spinner";
import { cn } from "@dolphin/ui/utils";
import { Plural } from "@lingui/react/macro";
import { ChevronRight } from "lucide-react";
import { useState } from "react";
import { ToolStep } from "./components/ToolStep";

/** One line while closed, so a phone shows what the agent says and not every file it read. */
export function ToolSteps({
	items,
	onRequestBodies,
}: {
	items: ToolCall[];
	onRequestBodies: (itemIds: readonly string[]) => void;
}) {
	const [open, setOpen] = useState(false);
	const last = items.at(-1);
	if (!last) return null;
	const running = items.some((item) => item.status === "running");
	const single = items.length === 1;

	return (
		<div className="min-w-0 text-muted-foreground text-sm">
			{!single && (
				<button
					aria-expanded={open}
					className="flex min-h-11 w-full items-center gap-2 rounded-xl text-left outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 md:min-h-8"
					onClick={() => setOpen(!open)}
					type="button"
				>
					{running ? (
						<Spinner className="size-4 shrink-0" />
					) : (
						<ChevronRight
							className={cn(
								"size-4 shrink-0 transition-transform motion-reduce:transition-none",
								open && "rotate-90",
							)}
						/>
					)}
					<span className="shrink-0">
						<Plural one="# step" other="# steps" value={items.length} />
					</span>
					{!open && (
						<span className="min-w-0 truncate opacity-80">{last.title}</span>
					)}
				</button>
			)}
			{(open || single) && (
				<ul className={cn(!single && "pl-6")}>
					{items.map((item) => (
						<li key={item.id}>
							<ToolStep item={item} onRequestBodies={onRequestBodies} />
						</li>
					))}
				</ul>
			)}
		</div>
	);
}
