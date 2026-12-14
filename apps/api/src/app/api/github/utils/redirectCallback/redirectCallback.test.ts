import { expect, test } from "bun:test";
import { createSignedState } from "@/lib/oauth-state";
import { redirectCallback } from "./redirectCallback";

const api = "https://api.odolphin.tech";
const identity = { organizationId: "org-1", userId: "user-1" };

function callback(state: string, origin = api) {
	const url = new URL("/api/github/callback", origin);
	url.searchParams.set("state", state);
	url.searchParams.set("installation_id", "123");
	return new Request(url);
}

test("leaves a signed callback on its own origin to the route", () => {
	const state = createSignedState({ ...identity, callbackOrigin: api });
	expect(redirectCallback(callback(state), api)).toBeNull();
});

test.each([
	"https://evil.test",
	"https://api.odolphin.tech.evil.test",
	"https://api.odolphin.tech@evil.test",
	"https://api.odolphin.tech/path",
	"http://api.odolphin.tech",
	"https://api.odolphin.tech:444",
])("does not redirect even signed state to an untrusted origin: %s", (origin) => {
	const state = createSignedState({ ...identity, callbackOrigin: origin });
	expect(redirectCallback(callback(state), api)).toBeNull();
});

test("does not route tampered state", () => {
	const state = createSignedState({ ...identity, callbackOrigin: api });
	const [payload] = state.split(".");
	expect(redirectCallback(callback(`${payload}.invalid`), api)).toBeNull();
});

test("leaves in-flight state without an origin to normal callback validation", () => {
	expect(
		redirectCallback(callback(createSignedState(identity)), api),
	).toBeNull();
});
