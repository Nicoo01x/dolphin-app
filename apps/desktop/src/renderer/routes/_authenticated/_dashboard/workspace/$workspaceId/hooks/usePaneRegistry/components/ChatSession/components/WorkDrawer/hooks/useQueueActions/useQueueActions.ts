import { userMessageText, withQuotedReplies } from "@dolphin/chat/core";
import { isPromptNotQueued, type UserMessage } from "@dolphin/chat/protocol";
import { errorMessage, rawErrorMessage } from "@dolphin/i18n/errors";
import { toast } from "@dolphin/ui/sonner";
import { useLingui } from "@lingui/react/macro";
import { useCallback } from "react";
import {
	formatAttachmentTag,
	parseAttachmentTags,
} from "../../../../utils/attachmentTags";
import type { DrawerQueue } from "../../types";

const isPromptGone = (error: unknown) =>
	isPromptNotQueued(rawErrorMessage(error));

export function useQueueActions(promptQueue: DrawerQueue | undefined) {
	const { t } = useLingui();

	const runQueueAction = useCallback(
		async (action: () => Promise<void>) => {
			try {
				await action();
			} catch (error) {
				if (isPromptGone(error)) {
					toast(t({ message: "That message was already sent." }));
					return;
				}
				toast.error(t({ message: "Couldn't update the queue" }), {
					description: errorMessage(error, t({ message: "Unknown error" })),
				});
			}
		},
		[t],
	);

	const updateQueued = useCallback(
		async (prompt: UserMessage, text: string) => {
			if (!promptQueue) return;
			const { attachments, quotes } = parseAttachmentTags(
				userMessageText(prompt),
			);
			const content = [
				withQuotedReplies(quotes, text.trim()),
				...attachments.map((attachment) => formatAttachmentTag(attachment)),
			]
				.filter(Boolean)
				.join("\n");
			await runQueueAction(() =>
				promptQueue
					.update(prompt.id, [
						{ type: "text", text: content },
						...prompt.content.filter((part) => part.type !== "text"),
					])
					.catch((error) => {
						if (!isPromptGone(error)) throw error;
						toast(t({ message: "That message was already sent." }), {
							action: {
								label: t({ message: "Copy message" }),
								onClick: () => void navigator.clipboard.writeText(text),
							},
						});
					}),
			);
		},
		[promptQueue, runQueueAction, t],
	);

	const clearQueued = useCallback(async () => {
		if (!promptQueue) return;
		await runQueueAction(async () => {
			const results = await Promise.allSettled(
				promptQueue.prompts.map((prompt) => promptQueue.remove(prompt.id)),
			);
			const failed = results.find(
				(result): result is PromiseRejectedResult =>
					result.status === "rejected" && !isPromptGone(result.reason),
			);
			if (failed) throw failed.reason;
		});
	}, [promptQueue, runQueueAction]);

	return {
		onClear: () => void clearQueued(),
		onUpdate: (prompt: UserMessage, text: string) =>
			void updateQueued(prompt, text),
		onRemove: (id: string) => {
			if (promptQueue) void runQueueAction(() => promptQueue.remove(id));
		},
		onResume: () => {
			if (promptQueue) void runQueueAction(promptQueue.resume);
		},
		onSteer: (id: string) => {
			if (promptQueue)
				void runQueueAction(() =>
					promptQueue.steer(id).catch((error) => {
						if (!isPromptGone(error)) throw error;
					}),
				);
		},
	};
}
