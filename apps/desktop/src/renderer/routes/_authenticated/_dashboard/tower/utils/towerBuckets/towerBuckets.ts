import type { PaneStatus } from "shared/tabs-types";

/** Order the Tower shows its groups in: whoever is waiting on you goes first. */
export const TOWER_BUCKETS = [
	"needs-you",
	"working",
	"finished",
	"idle",
] as const;

export type TowerBucket = (typeof TOWER_BUCKETS)[number];

export function towerBucketFor(status: PaneStatus): TowerBucket {
	switch (status) {
		case "permission":
		case "failed":
			return "needs-you";
		case "working":
			return "working";
		case "review":
			return "finished";
		default:
			return "idle";
	}
}

/** Groups first by bucket, then the most recent activity on top. */
export function sortForTower<
	T extends { status: PaneStatus; lastEventAt: number },
>(sessions: readonly T[]): T[] {
	return [...sessions].sort((a, b) => {
		const byBucket =
			TOWER_BUCKETS.indexOf(towerBucketFor(a.status)) -
			TOWER_BUCKETS.indexOf(towerBucketFor(b.status));
		return byBucket !== 0 ? byBucket : b.lastEventAt - a.lastEventAt;
	});
}
