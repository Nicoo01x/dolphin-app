import { expect, test } from "bun:test";
import { detectDesktopPlatform } from "./desktopDownload";

test("picks the installer for the visitor's system", () => {
	expect(
		detectDesktopPlatform(
			"Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
		),
	).toBe("windows");
	expect(
		detectDesktopPlatform(
			"Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15",
		),
	).toBe("mac");
	expect(detectDesktopPlatform("Mozilla/5.0 (X11; Linux x86_64)")).toBe(
		"linux",
	);
	expect(detectDesktopPlatform(null)).toBe("windows");
});
