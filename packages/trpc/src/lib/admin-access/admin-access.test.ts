import { expect, test } from "bun:test";
import { COMPANY } from "@dolphin/shared/constants";

import { hasAdminAccess } from "./admin-access";

test("hasAdminAccess needs a verified company email outside local development", () => {
	const staff = { email: `kian${COMPANY.EMAIL_DOMAIN}`, emailVerified: true };
	const unverified = {
		email: `anyone${COMPANY.EMAIL_DOMAIN}`,
		emailVerified: false,
	};
	expect(hasAdminAccess(staff, "production")).toBe(true);
	expect(hasAdminAccess(unverified, "production")).toBe(false);
	expect(hasAdminAccess(unverified, "development")).toBe(true);
	expect(
		hasAdminAccess(
			{ email: `x${COMPANY.EMAIL_DOMAIN}.evil.com`, emailVerified: true },
			"production",
		),
	).toBe(false);
});

test("hasAdminAccess keeps @odolphin.tech staff after the root domain changes", () => {
	const script = `
		const { hasAdminAccess } = await import("./admin-access.ts");
		console.log(JSON.stringify([
			hasAdminAccess({ email: "kian@odolphin.tech", emailVerified: true }, "production"),
			hasAdminAccess({ email: "kian@example.org", emailVerified: true }, "production"),
			hasAdminAccess({ email: "kian@other.com", emailVerified: true }, "production"),
		]));
	`;
	const result = Bun.spawnSync(["bun", "-e", script], {
		cwd: import.meta.dir,
		env: { ...process.env, NEXT_PUBLIC_ROOT_DOMAIN: "example.org" },
	});
	if (result.exitCode !== 0) throw new Error(result.stderr.toString());
	expect(JSON.parse(result.stdout.toString())).toEqual([true, true, false]);
});

test("hasAdminAccess accepts verified accounts named in ADMIN_EMAILS", () => {
	const owner = { email: "Owner@Gmail.com", emailVerified: true };
	expect(hasAdminAccess(owner, "production", " owner@gmail.com, b@x.io")).toBe(
		true,
	);
	expect(hasAdminAccess(owner, "production", "")).toBe(false);
	expect(hasAdminAccess(owner, "production", undefined)).toBe(false);
	expect(
		hasAdminAccess(
			{ email: "owner@gmail.com", emailVerified: false },
			"production",
			"owner@gmail.com",
		),
	).toBe(false);
});
