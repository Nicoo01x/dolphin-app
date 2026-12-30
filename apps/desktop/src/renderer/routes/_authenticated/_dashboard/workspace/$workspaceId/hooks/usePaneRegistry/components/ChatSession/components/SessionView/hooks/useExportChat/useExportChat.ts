import type { SessionClient } from "@dolphin/chat/client";
import {
	deriveTimeline,
	emptySnapshot,
	reduceMany,
	type SessionSnapshot,
} from "@dolphin/chat/core";
import { toast } from "@dolphin/ui/sonner";
import { useLingui } from "@lingui/react/macro";
import { type RefObject, useCallback } from "react";
import { useCopyToClipboard } from "renderer/hooks/useCopyToClipboard";
import type { ChatExportTarget } from "../../../../types";
import { chatFileName, chatMarkdown } from "../../../../utils/chatMarkdown";

const PAGE_SIZE = 500;

type ItemsPage = Extract<
	Awaited<ReturnType<SessionClient["getItems"]>>,
	{ ok: true }
>;

/** The pane pages the chat in from the end, so an export asks for all of it. */
async function wholeChat(client: SessionClient): Promise<SessionSnapshot> {
	let snapshot = emptySnapshot();
	let before: ItemsPage["nextBefore"] | undefined;
	do {
		const page = await client.getItems({
			limit: PAGE_SIZE,
			...(before ? { before } : {}),
		});
		if (!page.ok) throw new Error("the host did not return the chat");
		const older = reduceMany(emptySnapshot(), page.envelopes);
		snapshot = {
			...snapshot,
			turns: new Map([...older.turns, ...snapshot.turns]),
			items: new Map([...older.items, ...snapshot.items]),
		};
		before = page.nextBefore;
	} while (before);
	return snapshot;
}

function saveFile(name: string, text: string) {
	const url = URL.createObjectURL(new Blob([text], { type: "text/markdown" }));
	const link = document.createElement("a");
	link.href = url;
	link.download = name;
	link.click();
	// The download reads the address after this returns.
	setTimeout(() => URL.revokeObjectURL(url), 60_000);
}

export function useExportChat(
	client: SessionClient,
	liveRef: RefObject<SessionSnapshot>,
	agentLabel: string | undefined,
): (target: ChatExportTarget) => void {
	const { t } = useLingui();
	const { copyToClipboard } = useCopyToClipboard();
	return useCallback(
		(target) => {
			const run = async () => {
				const snapshot = {
					...(await wholeChat(client)),
					// The host's journal lacks the text still being written.
					liveStreams: liveRef.current.liveStreams,
				};
				const session = liveRef.current.session;
				const title = session?.title?.trim() || t({ message: "Chat" });
				const groups = deriveTimeline(snapshot, {
					nestChildItems: true,
					harness: session?.harness,
				});
				const text = chatMarkdown(groups, snapshot, {
					title,
					user: t({ message: "You" }),
					agent: agentLabel ?? t({ message: "Agent" }),
				});
				if (target === "file") {
					// The app saves every download there without asking.
					saveFile(chatFileName(title), text);
					toast.success(t({ message: "Chat saved to Downloads" }), {
						position: "top-center",
					});
					return;
				}
				await copyToClipboard(text);
				toast.success(t({ message: "Chat copied as Markdown" }), {
					position: "top-center",
				});
			};
			void run().catch((error: unknown) => {
				console.error("[chat] export failed", error);
				toast.error(t({ message: "Couldn't export this chat" }));
			});
		},
		[client, liveRef, agentLabel, copyToClipboard, t],
	);
}
