import { describe, expect, it } from "bun:test";
import { isNamedPipePath } from "./socket-path.ts";

describe("isNamedPipePath", () => {
	it("knows a Windows named pipe from a socket file", () => {
		expect(isNamedPipePath("\\\\.\\pipe\\dolphin-ptyd-abc")).toBe(true);
		expect(isNamedPipePath("\\\\?\\pipe\\dolphin-ptyd-abc")).toBe(true);
		expect(isNamedPipePath("/tmp/dolphin-ptyd-abc.sock")).toBe(false);
		expect(isNamedPipePath("C:\\Temp\\dolphin-ptyd-abc.sock")).toBe(false);
	});
});
