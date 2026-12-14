export function isGuestUser(user: unknown): boolean {
	return (
		typeof user === "object" &&
		user !== null &&
		(user as { isAnonymous?: unknown }).isAnonymous === true
	);
}

export class GuestSignInError extends Error {}

/** Creates a guest account on the API and returns its bearer session token. */
export async function signInAsGuest({
	apiUrl,
	name,
	fetchImpl = fetch,
}: {
	apiUrl: string;
	name: string;
	fetchImpl?: typeof fetch;
}): Promise<string> {
	const response = await fetchImpl(`${apiUrl}/api/auth/sign-in/anonymous`, {
		method: "POST",
		headers: { "Content-Type": "application/json" },
		credentials: "omit",
		body: JSON.stringify({ name }),
	});
	const data = (await response.json().catch(() => ({}))) as {
		token?: unknown;
		message?: unknown;
	};
	if (!response.ok || typeof data.token !== "string" || !data.token) {
		throw new GuestSignInError(
			typeof data.message === "string" && data.message
				? data.message
				: `Guest sign-in failed (${response.status})`,
		);
	}
	return data.token;
}
