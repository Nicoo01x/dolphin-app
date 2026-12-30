import { mergeRegister } from "@lexical/utils";
import {
	$getRoot,
	COMMAND_PRIORITY_HIGH,
	HISTORY_PUSH_TAG,
	KEY_ARROW_RIGHT_COMMAND,
	KEY_ESCAPE_COMMAND,
	KEY_TAB_COMMAND,
	type LexicalEditor,
} from "lexical";
import { useCallback, useEffect } from "react";
import type { PromptInputSuggestion } from "../../../../types";

/**
 * Tab or Right takes the offered prompt into the editor unsent; Escape drops
 * it. Returns the same acceptance for a click.
 */
export function useSuggestionKeys(
	editor: LexicalEditor,
	suggestion: PromptInputSuggestion | undefined,
): () => void {
	const text = suggestion?.text;
	const onDismiss = suggestion?.onDismiss;
	const insert = useCallback(() => {
		if (!text) return;
		editor.update(() => $getRoot().selectEnd().insertRawText(text), {
			tag: HISTORY_PUSH_TAG,
		});
	}, [editor, text]);
	useEffect(() => {
		if (!text) return;
		const accept = (event: KeyboardEvent | null) => {
			if (
				event?.shiftKey ||
				event?.altKey ||
				event?.ctrlKey ||
				event?.metaKey ||
				$getRoot().getTextContent() !== ""
			)
				return false;
			event?.preventDefault();
			insert();
			return true;
		};
		return mergeRegister(
			editor.registerCommand(KEY_TAB_COMMAND, accept, COMMAND_PRIORITY_HIGH),
			editor.registerCommand(
				KEY_ARROW_RIGHT_COMMAND,
				accept,
				COMMAND_PRIORITY_HIGH,
			),
			editor.registerCommand(
				KEY_ESCAPE_COMMAND,
				(event) => {
					event.preventDefault();
					onDismiss?.();
					return true;
				},
				COMMAND_PRIORITY_HIGH,
			),
		);
	}, [editor, insert, text, onDismiss]);
	return useCallback(() => {
		insert();
		editor.focus();
	}, [editor, insert]);
}
