import { afterEach, describe, expect, it } from "bun:test";
import {
	existsSync,
	mkdirSync,
	mkdtempSync,
	rmSync,
	writeFileSync,
} from "node:fs";
import { homedir, tmpdir } from "node:os";
import path from "node:path";
import {
	browserLocations,
	getInstalledChromiumBrowsers,
	listProfilesWithHistory,
} from "./chromium-profiles";

// Derive Chrome's user-data path from the implementation so these tests pass on
// whichever platform CI runs (macOS locally, Linux in CI), not just darwin.
const CHROME_REL = browserLocations(process.platform).find(
	(location) => location.key === "chrome",
)?.relativePath as string;

const tempHomes: string[] = [];

function makeHome(): string {
	const home = mkdtempSync(path.join(tmpdir(), "chromium-profiles-test-"));
	tempHomes.push(home);
	return home;
}

function writeHistory(profileDir: string): void {
	mkdirSync(profileDir, { recursive: true });
	writeFileSync(path.join(profileDir, "History"), "");
}

afterEach(() => {
	while (tempHomes.length > 0) {
		rmSync(tempHomes.pop() as string, { recursive: true, force: true });
	}
});

describe("getInstalledChromiumBrowsers", () => {
	it("detects a browser only when its user-data dir exists", () => {
		const home = makeHome();
		mkdirSync(path.join(home, CHROME_REL), { recursive: true });

		const browsers = getInstalledChromiumBrowsers(home);

		expect(browsers.map((browser) => browser.key)).toEqual(["chrome"]);
		expect(browsers[0]?.name).toBe("Google Chrome");
	});

	it("detects Aside, Helium, and Opera by their macOS user-data dirs", () => {
		const home = makeHome();
		for (const dir of [
			"Aside",
			"net.imput.helium",
			"com.operasoftware.Opera",
		]) {
			mkdirSync(path.join(home, "Library/Application Support", dir), {
				recursive: true,
			});
		}

		const keys = browserLocations("darwin")
			.filter((location) => existsSync(path.join(home, location.relativePath)))
			.map((location) => location.key);

		expect(keys).toEqual(["aside", "helium", "opera"]);
	});

	it("gives every macOS browser a unique key and a Keychain service", () => {
		const locations = browserLocations("darwin");
		expect(new Set(locations.map((location) => location.key)).size).toBe(
			locations.length,
		);
		for (const location of locations) {
			expect(location.safeStorageService).toBeTruthy();
		}
	});

	it("returns nothing when no Chromium browser is installed", () => {
		expect(getInstalledChromiumBrowsers(makeHome())).toEqual([]);
	});
});

describe("listProfilesWithHistory", () => {
	it("lists only directories that contain a History file", () => {
		const home = makeHome();
		const userDataDir = path.join(home, CHROME_REL);
		writeHistory(path.join(userDataDir, "Default"));
		writeHistory(path.join(userDataDir, "Profile 1"));
		// A directory with no History file must be ignored.
		mkdirSync(path.join(userDataDir, "System Profile"), { recursive: true });

		const browser = getInstalledChromiumBrowsers(home)[0];
		expect(browser).toBeDefined();

		const profiles = listProfilesWithHistory(browser as never);

		expect(profiles.map((profile) => profile.directoryName).sort()).toEqual([
			"Default",
			"Profile 1",
		]);
	});

	it("uses display names from Local State when present", () => {
		const home = makeHome();
		const userDataDir = path.join(home, CHROME_REL);
		writeHistory(path.join(userDataDir, "Profile 1"));
		writeFileSync(
			path.join(userDataDir, "Local State"),
			JSON.stringify({
				profile: { info_cache: { "Profile 1": { name: "Work" } } },
			}),
		);

		const browser = getInstalledChromiumBrowsers(home)[0];
		const profiles = listProfilesWithHistory(browser as never);

		expect(profiles[0]?.displayName).toBe("Work");
	});

	it("excludes Chrome's built-in System and Guest profiles", () => {
		const home = makeHome();
		const userDataDir = path.join(home, CHROME_REL);
		writeHistory(path.join(userDataDir, "Default"));
		writeHistory(path.join(userDataDir, "System Profile"));
		writeHistory(path.join(userDataDir, "Guest Profile"));

		const browser = getInstalledChromiumBrowsers(home)[0];
		const profiles = listProfilesWithHistory(browser as never);

		expect(profiles.map((profile) => profile.directoryName)).toEqual([
			"Default",
		]);
	});

	it("excludes internal profiles marked with a __ display name", () => {
		const home = makeHome();
		const userDataDir = path.join(home, CHROME_REL);
		writeHistory(path.join(userDataDir, "Default"));
		writeHistory(path.join(userDataDir, "Profile 1"));
		writeFileSync(
			path.join(userDataDir, "Local State"),
			JSON.stringify({
				profile: {
					info_cache: { "Profile 1": { name: "__ARC_SYSTEM_PROFILE" } },
				},
			}),
		);

		const browser = getInstalledChromiumBrowsers(home)[0];
		const profiles = listProfilesWithHistory(browser as never);

		expect(profiles.map((profile) => profile.directoryName)).toEqual([
			"Default",
		]);
	});

	it("lists a profile stored in the user-data dir itself, as Opera does", () => {
		const userDataDir = path.join(makeHome(), "com.operasoftware.Opera");
		writeHistory(userDataDir);
		mkdirSync(path.join(userDataDir, "Extensions"), { recursive: true });

		const profiles = listProfilesWithHistory({
			key: "opera",
			name: "Opera",
			userDataDir,
		});

		expect(profiles).toHaveLength(1);
		expect(profiles[0]?.profileDir).toBe(userDataDir);
		expect(profiles[0]?.displayName).toBe("Default");
	});

	it("falls back to the directory name without Local State", () => {
		const home = makeHome();
		writeHistory(path.join(home, CHROME_REL, "Default"));

		const browser = getInstalledChromiumBrowsers(home)[0];
		const profiles = listProfilesWithHistory(browser as never);

		expect(profiles[0]?.displayName).toBe("Default");
	});
});

describe("browserLocations on Windows", () => {
	it("anchors Chrome, Edge and Brave to LOCALAPPDATA", () => {
		const previous = process.env.LOCALAPPDATA;
		const localAppData = path.join(homedir(), "AppData", "Local");
		process.env.LOCALAPPDATA = localAppData;
		try {
			const dirs = Object.fromEntries(
				browserLocations("win32").map((location) => [
					location.key,
					path.join(homedir(), location.relativePath),
				]),
			);
			expect(dirs.chrome).toBe(
				path.join(localAppData, "Google/Chrome/User Data"),
			);
			expect(dirs.edge).toBe(
				path.join(localAppData, "Microsoft/Edge/User Data"),
			);
			expect(dirs.brave).toBe(
				path.join(localAppData, "BraveSoftware/Brave-Browser/User Data"),
			);
		} finally {
			if (previous === undefined) delete process.env.LOCALAPPDATA;
			else process.env.LOCALAPPDATA = previous;
		}
	});

	it("lists Windows profiles, whose cookies live under Network/", () => {
		const userDataDir = path.join(makeHome(), "User Data");
		writeHistory(path.join(userDataDir, "Default"));
		writeHistory(path.join(userDataDir, "Profile 2"));
		mkdirSync(path.join(userDataDir, "Profile 2", "Network"));
		writeFileSync(
			path.join(userDataDir, "Local State"),
			JSON.stringify({
				os_crypt: { encrypted_key: "RFBBUEl4" },
				profile: { info_cache: { "Profile 2": { name: "Trabajo" } } },
			}),
		);

		const profiles = listProfilesWithHistory({
			key: "edge",
			name: "Microsoft Edge",
			userDataDir,
		});

		expect(
			profiles
				.map((profile) => [profile.directoryName, profile.displayName])
				.sort(),
		).toEqual([
			["Default", "Default"],
			["Profile 2", "Trabajo"],
		]);
	});
});
