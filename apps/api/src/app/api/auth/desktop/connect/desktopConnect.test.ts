import { expect, mock, test } from "bun:test";
import { desktopConnect } from "./desktopConnect";

const base = "https://api.odolphin.tech/api/auth/desktop/connect";
const options = () => ({
	webUrl: "https://app.odolphin.tech",
	signInSocial: mock(async (_input: unknown) =>
		Response.json(
			{ url: "https://accounts.example/oauth" },
			{ headers: { "set-cookie": "old-state=issued; Secure" } },
		),
	),
});

test("validation errors happen before OAuth", async () => {
	for (const [query, error] of [
		["", "Missing provider or state"],
		["?provider=github", "Missing provider or state"],
		["?provider=other&state=x", "Invalid provider"],
		["?provider=google&state=x", "Invalid provider"],
		["?provider=github&state=x&protocol=https", "Invalid protocol"],
	]) {
		const dependencies = options();
		const response = await desktopConnect(
			new Request(base + query),
			dependencies,
		);
		expect(response.status).toBe(400);
		expect(await response.text()).toBe(error);
		expect(dependencies.signInSocial).not.toHaveBeenCalled();
		expect(response.headers.get("set-cookie")).toBeNull();
	}
});

test("returns the OAuth response and keeps only loopback callbacks", async () => {
	for (const callback of [
		"http://localhost:3456/auth/callback",
		"https://evil.test/auth/callback",
		"garbage",
	]) {
		const dependencies = options();
		const response = await desktopConnect(
			new Request(
				`${base}?provider=github&state=test&local_callback=${encodeURIComponent(callback)}`,
			),
			dependencies,
		);
		expect(response.headers.get("location")).toBe(
			"https://accounts.example/oauth",
		);
		expect(response.headers.getSetCookie()).toEqual([
			"old-state=issued; Secure",
		]);
		const input = dependencies.signInSocial.mock.calls[0]?.[0] as {
			body: { callbackURL: string };
		};
		const target = new URL(input.body.callbackURL);
		expect(target.searchParams.get("desktop_state")).toBe("test");
		expect(target.searchParams.get("desktop_local_callback")).toBe(
			callback.startsWith("http://localhost") ? callback : null,
		);
	}
});
