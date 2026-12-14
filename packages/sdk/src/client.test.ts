import { afterEach, beforeEach, expect, test } from "bun:test";
import Default, { Dolphin, DolphinError } from "./index";

const KEYS = [
	"DOLPHIN_API_KEY",
	"DOLPHIN_LOG",
] as const;
let saved: Record<string, string | undefined>;

beforeEach(() => {
	saved = Object.fromEntries(KEYS.map((key) => [key, process.env[key]]));
	for (const key of KEYS) delete process.env[key];
});

afterEach(() => {
	for (const key of KEYS) {
		if (saved[key] === undefined) delete process.env[key];
		else process.env[key] = saved[key];
	}
});

test("the default export is the Dolphin constructor", () => {
	expect(Default).toBe(Dolphin);
	expect(new Dolphin({ apiKey: "k" })).toBeInstanceOf(Dolphin);
});

test("DOLPHIN_API_KEY sets the key", () => {
	process.env.DOLPHIN_API_KEY = "dolphin-key";
	expect(new Dolphin().apiKey).toBe("dolphin-key");
});

test("a missing key names DOLPHIN_API_KEY", () => {
	expect(() => new Dolphin()).toThrow(DolphinError);
	expect(() => new Dolphin()).toThrow("DOLPHIN_API_KEY");
});

test("an invalid log level names the variable that was read", () => {
	process.env.DOLPHIN_LOG = "loud";
	const warnings: string[] = [];
	const logger = { ...console, warn: (message: string) => warnings.push(message) };
	new Dolphin({ apiKey: "k", logger });
	expect(warnings).toHaveLength(1);
	expect(warnings[0]).toContain("process.env['DOLPHIN_LOG']");
});

test("the User-Agent does not follow the constructor name", async () => {
	let userAgent: string | null = null;
	class Custom extends Dolphin {}
	const client = new Custom({
		apiKey: "k",
		organizationId: "org",
		baseURL: "https://api.invalid",
		maxRetries: 0,
		fetch: async (_url, init) => {
			userAgent ??= new Headers(init?.headers).get("user-agent");
			return Response.json({ result: { data: { json: [] } } });
		},
	});
	await client.tasks.list();
	expect(userAgent).toStartWith("Dolphin/JS ");
});
