import { describe, expect, test } from "bun:test";
import { sortForTower, towerBucketFor } from "./towerBuckets";

describe("towerBucketFor", () => {
	test("a blocked or failed agent needs you", () => {
		expect(towerBucketFor("permission")).toBe("needs-you");
		expect(towerBucketFor("failed")).toBe("needs-you");
	});

	test("the other statuses keep their own group", () => {
		expect(towerBucketFor("working")).toBe("working");
		expect(towerBucketFor("review")).toBe("finished");
		expect(towerBucketFor("idle")).toBe("idle");
	});
});

describe("sortForTower", () => {
	test("puts who needs you first and the newest first inside a group", () => {
		const sorted = sortForTower([
			{ id: "a", status: "working" as const, lastEventAt: 5 },
			{ id: "b", status: "idle" as const, lastEventAt: 9 },
			{ id: "c", status: "permission" as const, lastEventAt: 1 },
			{ id: "d", status: "working" as const, lastEventAt: 8 },
		]);
		expect(sorted.map((session) => session.id)).toEqual(["c", "d", "a", "b"]);
	});
});
