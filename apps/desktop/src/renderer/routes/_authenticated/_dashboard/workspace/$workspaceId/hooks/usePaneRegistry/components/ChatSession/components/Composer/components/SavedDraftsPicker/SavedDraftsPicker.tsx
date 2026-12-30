import { formatRelativeTime } from "@dolphin/i18n/format";
import {
	Command,
	CommandInput,
	CommandItem,
	CommandList,
} from "@dolphin/ui/command";
import { toast } from "@dolphin/ui/sonner";
import { Trans, useLingui } from "@lingui/react/macro";
import { PaperclipIcon, XIcon } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import {
	removeSavedDraft,
	savedDraftTitle,
	useSavedDraftsStore,
} from "renderer/stores/saved-drafts";

type SavedDraftsPickerProps = {
	onPick: (id: string) => void;
	onClose: () => void;
};

export function SavedDraftsPicker({ onPick, onClose }: SavedDraftsPickerProps) {
	const { t } = useLingui();
	const drafts = useSavedDraftsStore((state) => state.drafts);
	const [query, setQuery] = useState("");
	const searchRef = useRef<HTMLInputElement>(null);
	// The editor's own update runs after this mounts and keeps focus there.
	useEffect(() => {
		const frame = requestAnimationFrame(() => searchRef.current?.focus());
		return () => cancelAnimationFrame(frame);
	}, []);
	const needle = query.trim().toLowerCase();
	const rows = drafts
		.map((draft) => ({ draft, title: savedDraftTitle(draft) }))
		.filter(({ title }) => title.toLowerCase().includes(needle));

	return (
		<Command
			shouldFilter={false}
			loop
			label={t({ message: "Saved drafts" })}
			className="h-auto rounded-2xl bg-popover/95 shadow-xl ring-1 ring-border backdrop-blur-sm"
			onKeyDown={(event) => {
				if (event.key !== "Escape" || event.nativeEvent.isComposing) return;
				event.preventDefault();
				event.stopPropagation();
				onClose();
			}}
		>
			<div className="[&>[data-slot=command-input-wrapper]]:border-b-0">
				<CommandInput
					ref={searchRef}
					value={query}
					onValueChange={setQuery}
					placeholder={t({ message: "Search saved drafts…" })}
				/>
			</div>
			<CommandList
				aria-label={t({ message: "Saved drafts" })}
				className="max-h-[min(264px,45vh)] p-1"
			>
				{rows.length === 0 && (
					<p className="px-2 py-2 text-muted-foreground text-xs">
						{needle ? (
							<Trans>No matching drafts</Trans>
						) : (
							<Trans>No saved drafts</Trans>
						)}
					</p>
				)}
				{rows.map(({ draft, title }) => (
					<CommandItem
						key={draft.id}
						value={draft.id}
						onSelect={() => onPick(draft.id)}
						className="group/draft h-9 cursor-pointer gap-2.5 rounded-[10px] px-2"
					>
						<span className="min-w-0 flex-1 truncate text-[13px] text-foreground">
							{title}
						</span>
						{draft.attachmentNames.length > 0 && (
							<PaperclipIcon
								aria-label={t({ message: "Has attachments" })}
								className="size-3.5 shrink-0 text-muted-foreground"
							/>
						)}
						<span className="shrink-0 text-[11px] text-muted-foreground tabular-nums">
							{formatRelativeTime(draft.savedAt)}
						</span>
						<button
							type="button"
							aria-label={t({ message: "Delete draft" })}
							// The list takes Enter for its highlighted row otherwise.
							onKeyDown={(event) => {
								if (event.key === "Enter" || event.key === " ")
									event.stopPropagation();
							}}
							onClick={(event) => {
								event.stopPropagation();
								const undo = removeSavedDraft(draft.id);
								toast(t({ message: "Draft deleted" }), {
									action: { label: t({ message: "Undo" }), onClick: undo },
									position: "top-center",
								});
								searchRef.current?.focus();
							}}
							className="flex size-6 shrink-0 cursor-pointer items-center justify-center rounded-full text-muted-foreground opacity-0 transition-[opacity,background-color,color] hover:bg-secondary hover:text-foreground focus-visible:opacity-100 group-hover/draft:opacity-100 group-data-[selected=true]/draft:opacity-100"
						>
							<XIcon className="size-3.5" />
						</button>
					</CommandItem>
				))}
			</CommandList>
		</Command>
	);
}
