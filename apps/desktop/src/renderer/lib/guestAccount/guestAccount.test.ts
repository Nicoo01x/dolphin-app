import { describe, expect, test } from "bun:test";
import { GuestSignInError, isGuestUser, signInAsGuest } from "./guestAccount";

function respondWith(status: number, body: unknown): typeof fetch {
	return (async () =>
		new Response(JSON.stringify(body), { status })) as unknown as typeof fetch;
}

describe("signInAsGuest", () => {
	test("sends the name and returns the session token", async () => {
		let sentBody: unknown;
		const fetchImpl = (async (_url: string, init?: RequestInit) => {
			sentBody = JSON.parse(String(init?.body));
			return new Response(JSON.stringify({ token: "tok_1" }), { status: 200 });
		}) as unknown as typeof fetch;

		const token = await signInAsGuest({
			apiUrl: "http://api.test",
			name: "Ada",
			fetchImpl,
		});

		expect(token).toBe("tok_1");
		expect(sentBody).toEqual({ name: "Ada" });
	});

	test("reports the server message when the API refuses", async () => {
		await expect(
			signInAsGuest({
				apiUrl: "http://api.test",
				name: "",
				fetchImpl: respondWith(400, { message: "Enter a name" }),
			}),
		).rejects.toThrow(new GuestSignInError("Enter a name"));
	});
});

describe("isGuestUser", () => {
	test("is true only for an anonymous user", () => {
		expect(isGuestUser({ isAnonymous: true })).toBe(true);
		expect(isGuestUser({ isAnonymous: false })).toBe(false);
		expect(isGuestUser(null)).toBe(false);
	});
});
