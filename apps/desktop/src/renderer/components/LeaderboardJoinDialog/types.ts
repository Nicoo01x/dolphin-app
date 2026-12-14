import type { RouterOutputs } from "@dolphin/trpc";

export type LeaderboardPreview = Pick<
	RouterOutputs["leaderboard"]["previewRank"],
	"rank" | "total"
> & {
	tokens: number;
	providers: string[];
};
