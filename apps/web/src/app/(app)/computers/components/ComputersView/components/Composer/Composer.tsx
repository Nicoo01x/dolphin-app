"use client";

import { Button } from "@dolphin/ui/button";
import { Spinner } from "@dolphin/ui/spinner";
import { useLingui } from "@lingui/react/macro";
import { ArrowUp, Square } from "lucide-react";
import { type KeyboardEvent, type ReactNode, useState } from "react";
import { readDraft, saveDraft } from "../../../../utils/drafts";

/** A phone keyboard has no Shift+Enter, so there Enter writes a new line. */
function entersNewLine(): boolean {
	return window.matchMedia("(pointer: coarse)").matches;
}

export function Composer({
	busy = false,
	children,
	disabled = false,
	draftKey,
	onSend,
	onStop,
	placeholder,
}: {
	busy?: boolean;
	children?: ReactNode;
	disabled?: boolean;
	/** What is typed under this key survives leaving and coming back. */
	draftKey: string;
	/** Resolves to false when the text was not taken, and it goes back in the box. */
	onSend: (text: string) => Promise<boolean> | boolean;
	onStop?: (() => void) | undefined;
	placeholder: string;
}) {
	const { t } = useLingui();
	const [text, setText] = useState(() => readDraft(draftKey));
	const update = (next: string) => {
		setText(next);
		saveDraft(draftKey, next);
	};
	const ready = text.trim() !== "" && !busy && !disabled;

	const send = async () => {
		if (!ready) return;
		const sent = text;
		update("");
		const taken = await onSend(sent.trim());
		if (!taken && !readDraft(draftKey)) update(sent);
	};

	const onKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
		if (
			event.key !== "Enter" ||
			event.shiftKey ||
			event.nativeEvent.isComposing ||
			entersNewLine()
		) {
			return;
		}
		event.preventDefault();
		void send();
	};

	return (
		<form
			className="flex flex-col gap-1 rounded-3xl bg-muted p-2 transition-shadow focus-within:ring-[3px] focus-within:ring-ring/50"
			onSubmit={(event) => {
				event.preventDefault();
				void send();
			}}
		>
			<div className="flex items-end gap-2">
				{/* 16px keeps iOS from zooming into the field. */}
				<textarea
					aria-label={placeholder}
					className="field-sizing-content max-h-48 min-h-11 min-w-0 flex-1 resize-none bg-transparent px-3 py-2.5 text-base leading-6 outline-none placeholder:text-muted-foreground md:text-sm"
					disabled={disabled}
					enterKeyHint="enter"
					onChange={(event) => update(event.target.value)}
					onKeyDown={onKeyDown}
					placeholder={placeholder}
					rows={1}
					value={text}
				/>
				{onStop && text.trim() === "" ? (
					<Button
						aria-label={t({ message: "Stop the agent" })}
						className="size-11 rounded-full transition active:scale-[0.94]"
						onClick={onStop}
						size="icon"
						type="button"
					>
						<Square className="size-3.5 fill-current" />
					</Button>
				) : (
					<Button
						aria-label={t({ message: "Send" })}
						className="size-11 rounded-full transition active:scale-[0.94]"
						disabled={!ready}
						size="icon"
						type="submit"
					>
						{busy ? (
							<Spinner className="size-4" />
						) : (
							<ArrowUp className="size-5" />
						)}
					</Button>
				)}
			</div>
			{children}
		</form>
	);
}
