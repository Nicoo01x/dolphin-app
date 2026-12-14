#!/usr/bin/env bun
/**
 * Signs in with the seeded local dev account and prints only status codes and
 * whether the session has an active organization. Local API only.
 */
import {
	DEV_EMAIL,
	DEV_PASSWORD,
} from "../../packages/shared/src/dev-credentials";

const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? "";
if (!/^http:\/\/(localhost|127\.0\.0\.1):\d+$/.test(apiUrl)) {
	throw new Error(`Refusing non-local API URL: ${apiUrl}`);
}

const signIn = await fetch(`${apiUrl}/api/auth/sign-in/email`, {
	method: "POST",
	headers: { "content-type": "application/json", origin: apiUrl },
	body: JSON.stringify({ email: DEV_EMAIL, password: DEV_PASSWORD }),
});
const cookie = signIn.headers
	.getSetCookie()
	.map((c) => c.split(";")[0])
	.join("; ");

const sessionResponse = await fetch(`${apiUrl}/api/auth/get-session`, {
	headers: { cookie, origin: apiUrl },
});
const body = (await sessionResponse.json().catch(() => null)) as {
	session?: { activeOrganizationId?: string | null };
} | null;

const result = {
	signIn: signIn.status,
	getSession: sessionResponse.status,
	hasSession: Boolean(body?.session),
	activeOrganization: Boolean(body?.session?.activeOrganizationId),
};
console.log(JSON.stringify(result));
process.exit(result.hasSession && result.activeOrganization ? 0 : 1);
