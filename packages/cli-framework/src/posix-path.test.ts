import { expect, test } from "bun:test";
import { toPosixPath } from "./posix-path";

test("a path scanned on Windows splits into its command words", () => {
	expect(toPosixPath("auth\\login\\command.ts").split("/")).toEqual([
		"auth",
		"login",
		"command.ts",
	]);
	expect(toPosixPath("auth/login/command.ts")).toBe("auth/login/command.ts");
});
