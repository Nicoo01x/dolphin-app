import { describe, expect, test } from "bun:test";
import { readPublicEnv } from "./public-env";

describe("readPublicEnv", () => {
	test("reads the DOLPHIN_ name", () => {
		expect(readPublicEnv("HOME_DIR", { DOLPHIN_HOME_DIR: "/new" })).toBe(
			"/new",
		);
	});

	test("treats an empty value as unset", () => {
		expect(readPublicEnv("HOME_DIR", { DOLPHIN_HOME_DIR: "" })).toBeUndefined();
	});
});
