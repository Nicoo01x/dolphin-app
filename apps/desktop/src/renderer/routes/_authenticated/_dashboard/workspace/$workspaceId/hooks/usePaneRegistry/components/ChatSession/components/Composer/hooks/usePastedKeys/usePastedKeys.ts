import type { ComposerChip } from "@dolphin/chat-ui/PromptInput";
import { errorMessage } from "@dolphin/i18n/errors";
import { toast } from "@dolphin/ui/sonner";
import { workspaceTrpc } from "@dolphin/workspace-client";
import { useLingui } from "@lingui/react/macro";
import { useCallback } from "react";
import {
	keyChip,
	keyIdOf,
	keyReference,
	splitPastedKeys,
} from "../../../../utils/pastedKey";

/**
 * Keys pasted in this session, by chip. Memory only: a draft survives a
 * restart, the key in it does not, and sending then asks to paste it again.
 */
const pastedKeys = new Map<string, string>();
const MAX_PASTED_KEYS = 200;

function remember(value: string): string {
	const id = crypto.randomUUID();
	pastedKeys.set(id, value);
	const oldest = pastedKeys.keys().next().value;
	if (pastedKeys.size > MAX_PASTED_KEYS && oldest) pastedKeys.delete(oldest);
	return id;
}

/** Turns pasted API keys into chips, and the chips into private files on send. */
export function usePastedKeys() {
	const { t } = useLingui();
	const { client } = workspaceTrpc.useUtils();

	const chipsForPaste = useCallback(
		(text: string): (ComposerChip | string)[] | null => {
			const parts = splitPastedKeys(text);
			if (!parts) return null;
			const description = t({
				message: "Protected key: the agent reads it from a private file",
			});
			return parts.map((part) =>
				typeof part === "string"
					? part
					: keyChip(part.name, remember(part.value), description),
			);
		},
		[t],
	);

	/** The message with each key as a reference to its file; null if it can't go. */
	const store = useCallback(
		async (
			text: string,
			chips: ComposerChip[],
		): Promise<{ text: string; chips: ComposerChip[] } | null> => {
			const names = new Set<string>();
			for (const chip of chips) {
				const id = keyIdOf(chip);
				if (id && !pastedKeys.has(id)) names.add(chip.label);
			}
			if (names.size > 0) {
				const list = [...names].join(", ");
				toast.error(t({ message: `Paste ${list} again` }), {
					description: t({
						message: "Drafts don't keep keys.",
					}),
				});
				return null;
			}
			try {
				let stored = text;
				const sent: ComposerChip[] = [];
				for (const chip of chips) {
					const value = pastedKeys.get(keyIdOf(chip) ?? "");
					if (value === undefined) {
						sent.push(chip);
						continue;
					}
					const { path } = await client.pastedKeys.store.mutate({ value });
					const serialized = keyReference(chip.label, path);
					stored = stored.replace(chip.serialized, () => serialized);
					sent.push({ ...chip, serialized });
				}
				return { text: stored, chips: sent };
			} catch (error) {
				toast.error(t({ message: "Couldn't protect the pasted key" }), {
					description: errorMessage(error, t({ message: "Unknown error" })),
				});
				return null;
			}
		},
		[client, t],
	);

	return { chipsForPaste, store };
}
