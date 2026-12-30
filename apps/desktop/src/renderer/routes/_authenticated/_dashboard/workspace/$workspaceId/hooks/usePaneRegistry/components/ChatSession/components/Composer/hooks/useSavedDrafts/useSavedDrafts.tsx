import type {
	ComposerDraft,
	PromptInputHandle,
} from "@dolphin/chat-ui/PromptInput";
import { toast } from "@dolphin/ui/sonner";
import { useLingui } from "@lingui/react/macro";
import { type RefObject, useCallback } from "react";
import { useHotkeyDisplay } from "renderer/hotkeys";
import {
	saveDraft,
	takeSavedDraft,
	useSavedDraftsStore,
} from "renderer/stores/saved-drafts";
import { SavedDraftsPicker } from "../../components/SavedDraftsPicker";

type UseSavedDraftsOptions = {
	inputRef: RefObject<PromptInputHandle | null>;
	/** Empties the composer and hands over what it held. */
	takeDraft: () => ComposerDraft | null;
	/** Puts a draft back where it was when it could not be saved. */
	restoreDraft: (draft: ComposerDraft) => void;
};

/**
 * One shortcut parks what is written and, on an empty composer, brings it
 * back: straight away when a single draft waits, from a list when several do.
 */
export function useSavedDrafts({
	inputRef,
	takeDraft,
	restoreDraft,
}: UseSavedDraftsOptions): {
	toggle: () => void;
	openList: () => void;
	hasDrafts: boolean;
} {
	const { t } = useLingui();
	const shortcut = useHotkeyDisplay("CHAT_SAVE_DRAFT").text;
	const hasDrafts = useSavedDraftsStore((state) => state.drafts.length > 0);

	const restore = useCallback(
		(id: string) => {
			const taken = takeSavedDraft(id);
			if (!taken) return;
			inputRef.current?.restoreDraft(taken.draft);
			if (taken.missingFiles > 0) {
				toast(
					t({
						message: "The draft is back without its files. Attach them again.",
					}),
				);
			}
		},
		[inputRef, t],
	);

	const openList = useCallback(() => {
		inputRef.current?.openPanel({
			title: t({ message: "Saved drafts" }),
			bare: true,
			render: ({ close }) => (
				<SavedDraftsPicker
					onPick={(id) => {
						close();
						restore(id);
					}}
					onClose={() => {
						close();
						inputRef.current?.focus();
					}}
				/>
			),
		});
	}, [inputRef, restore, t]);

	const save = useCallback(() => {
		const draft = takeDraft();
		if (!draft) return;
		const outcome = saveDraft(draft);
		if (outcome === "saved") {
			toast(
				t({
					message: `Draft saved. Press ${shortcut} in an empty message to bring it back.`,
				}),
				// The usual corner covers the composer the user is still in.
				{ id: "draft-saved", position: "top-center" },
			);
			return;
		}
		restoreDraft(draft);
		toast.error(
			outcome === "full"
				? t({ message: "No room for more drafts. Delete one and try again." })
				: t({ message: "Could not save the draft" }),
		);
	}, [restoreDraft, shortcut, t, takeDraft]);

	const toggle = useCallback(() => {
		const input = inputRef.current;
		if (!input) return;
		if (!input.isEmpty()) {
			save();
			return;
		}
		const { drafts } = useSavedDraftsStore.getState();
		const only = drafts[0];
		if (!only) {
			toast(t({ message: "No saved drafts" }));
		} else if (drafts.length === 1) {
			restore(only.id);
		} else {
			openList();
		}
	}, [inputRef, openList, restore, save, t]);

	return { toggle, openList, hasDrafts };
}
