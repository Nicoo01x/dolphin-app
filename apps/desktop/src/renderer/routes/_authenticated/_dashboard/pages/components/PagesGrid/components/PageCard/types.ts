import type { RouterOutputs } from "@dolphin/trpc";

export type PageCardCommentPreview = NonNullable<
	RouterOutputs["page"]["listPaginated"]["items"][number]["commentPreview"]
>;
