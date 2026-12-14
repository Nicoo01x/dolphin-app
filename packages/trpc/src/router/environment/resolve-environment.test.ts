import { describe, expect, test } from "bun:test";
import { environmentEnvs } from "./resolve-environment";

describe("environmentEnvs", () => {
	test("passes saved variables except the platform's reserved DOLPHIN_ names", () => {
		const rows = [
			{ key: "VERCEL_TOKEN", value: "tok" },
			{ key: "DOLPHIN_API_KEY", value: "sk_live_customer" },
			{ key: "DOLPHIN_WORKSPACE_ID", value: "spoofed" },
		];
		expect(environmentEnvs(rows, (row) => row.value)).toEqual({
			VERCEL_TOKEN: "tok",
		});
	});
});
