import { expect, test } from "bun:test";
import { waitUntilOnline } from "./waitUntilOnline";

const signal = new AbortController().signal;

test("keeps checking past a miss and an error until the computer shows up", async () => {
	let checks = 0;
	const online = await waitUntilOnline({
		isOnline: async () => {
			checks += 1;
			if (checks === 1) throw new Error("offline");
			return checks === 3;
		},
		signal,
		intervalMs: 1,
	});
	expect(online).toBe(true);
	expect(checks).toBe(3);
});

test("gives up at the deadline", async () => {
	expect(
		await waitUntilOnline({
			isOnline: async () => false,
			signal,
			timeoutMs: 5,
			intervalMs: 1,
		}),
	).toBe(false);
});
