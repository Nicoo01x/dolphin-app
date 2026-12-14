import { describe, expect, test } from "bun:test";

const ROOT_DOMAIN_VARS = [
	"NEXT_PUBLIC_ROOT_DOMAIN",
	"EXPO_PUBLIC_ROOT_DOMAIN",
	"NEXT_PUBLIC_MARKETING_URL",
];

function loadConstants(overrides: Record<string, string> = {}) {
	const env: Record<string, string | undefined> = { ...process.env };
	for (const key of ROOT_DOMAIN_VARS) delete env[key];
	const script = `
		const { CANONICAL_URLS, COMPANY } = await import("./constants.ts");
		console.log(JSON.stringify({ CANONICAL_URLS, COMPANY }));
	`;
	const result = Bun.spawnSync(["bun", "-e", script], {
		cwd: import.meta.dir,
		env: { ...env, ...overrides },
	});
	if (result.exitCode !== 0) throw new Error(result.stderr.toString());
	return JSON.parse(result.stdout.toString());
}

describe("root-domain constants", () => {
	test("equal the production literals when no env var is set", () => {
		const { CANONICAL_URLS, COMPANY } = loadConstants();
		expect(CANONICAL_URLS).toEqual({
			MARKETING: "https://odolphin.tech",
			API: "https://api.odolphin.tech",
			APP: "https://app.odolphin.tech",
			MCP: "https://api.odolphin.tech/mcp",
		});
		expect(COMPANY).toMatchObject({
			NAME: "Dolphin",
			DOMAIN: "odolphin.tech",
			EMAIL_DOMAIN: "@odolphin.tech",
			MARKETING_URL: "https://odolphin.tech",
			TERMS_URL: "https://odolphin.tech/terminos",
			PRIVACY_URL: "https://odolphin.tech/privacidad",
			SUPPORT_EMAIL: "support@odolphin.tech",
			MAIL_TO: "mailto:support@odolphin.tech",
			TEAM_EMAIL: "team@odolphin.tech",
			STATUS_URL: "https://status.odolphin.tech",
			TRUST_URL: "https://trust.odolphin.tech",
		});
	});

	test("an empty env var keeps the default", () => {
		const { CANONICAL_URLS } = loadConstants({
			NEXT_PUBLIC_ROOT_DOMAIN: "",
			EXPO_PUBLIC_ROOT_DOMAIN: "",
		});
		expect(CANONICAL_URLS.API).toBe("https://api.odolphin.tech");
	});

	test("follow NEXT_PUBLIC_ROOT_DOMAIN, or EXPO_PUBLIC_ROOT_DOMAIN on mobile", () => {
		for (const key of ["NEXT_PUBLIC_ROOT_DOMAIN", "EXPO_PUBLIC_ROOT_DOMAIN"]) {
			const { CANONICAL_URLS, COMPANY } = loadConstants({
				[key]: "example.org",
			});
			expect(CANONICAL_URLS.API).toBe("https://api.odolphin.tech");
			expect(CANONICAL_URLS.APP).toBe("https://app.example.org");
			expect(CANONICAL_URLS.MARKETING).toBe("https://example.org");
			expect(COMPANY.MAIL_TO).toBe("mailto:support@example.org");
		}
	});

	test("canonical URLs ignore per-deployment URL overrides", () => {
		const { CANONICAL_URLS, COMPANY } = loadConstants({
			NEXT_PUBLIC_MARKETING_URL: "http://localhost:3002",
		});
		expect(COMPANY.MARKETING_URL).toBe("http://localhost:3002");
		expect(CANONICAL_URLS.MARKETING).toBe("https://odolphin.tech");
	});
});
