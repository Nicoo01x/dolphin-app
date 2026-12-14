import { afterEach, beforeEach, describe, expect, it } from "bun:test";
import {
	chmodSync,
	existsSync,
	mkdirSync,
	mkdtempSync,
	readFileSync,
	rmSync,
	statSync,
	writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import {
	BUNDLED_CLI_SHIM_MARKER,
	buildBundledCliShim,
	buildBundledDolphinAgentShim,
	getBundledCliBinaryName,
	getBundledCliShimName,
	installBundledCliShim,
	installBundledDolphinAgentShim,
	resolveBundledDolphinAgentPath,
} from "./bundled-cli";

describe("bundled CLI", () => {
	let tempDir: string;
	let binDir: string;
	let bundledCliPath: string;

	beforeEach(() => {
		tempDir = mkdtempSync(path.join(tmpdir(), "dolphin-bundled-cli-"));
		binDir = path.join(tempDir, "bin");
		bundledCliPath = path.join(tempDir, "resources", "bin", "dolphin");
		mkdirSync(path.dirname(bundledCliPath), { recursive: true });
		writeFileSync(bundledCliPath, "#!/bin/sh\n", { mode: 0o755 });
	});

	afterEach(() => {
		rmSync(tempDir, { recursive: true, force: true });
	});

	it("uses the platform-specific binary and shim names", () => {
		expect(getBundledCliBinaryName("darwin")).toBe("dolphin");
		expect(getBundledCliShimName("darwin")).toBe("dolphin");
		expect(getBundledCliBinaryName("win32")).toBe("dolphin.exe");
		expect(getBundledCliShimName("win32")).toBe("dolphin.cmd");
	});

	it("builds a POSIX shim that execs the bundled binary safely", () => {
		const cliPath =
			"/Applications/Dolphin Test.app/Contents/Resources/bin/super'set";
		const shim = buildBundledCliShim(cliPath, "darwin");

		expect(shim).toContain(BUNDLED_CLI_SHIM_MARKER);
		expect(shim).toContain(
			`exec '/Applications/Dolphin Test.app/Contents/Resources/bin/super'"'"'set' "$@"`,
		);
	});

	it("installs an executable managed shim into the terminal bin directory", () => {
		const status = installBundledCliShim({
			binDir,
			bundledCliPath,
			platform: "darwin",
		});
		const shimPath = path.join(binDir, "dolphin");

		expect(status).toBe("installed");
		expect(existsSync(shimPath)).toBe(true);
		expect(readFileSync(shimPath, "utf-8")).toContain(BUNDLED_CLI_SHIM_MARKER);
		expect(statSync(shimPath).mode & 0o111).not.toBe(0);
		expect(readFileSync(path.join(binDir, "dolphin"), "utf-8")).toBe(
			readFileSync(shimPath, "utf-8"),
		);
	});

	it("updates an existing managed shim", () => {
		const shimPath = path.join(binDir, "dolphin");
		mkdirSync(binDir, { recursive: true });
		writeFileSync(shimPath, `${BUNDLED_CLI_SHIM_MARKER}\nold\n`, {
			mode: 0o755,
		});

		const status = installBundledCliShim({
			binDir,
			bundledCliPath,
			platform: "darwin",
		});

		expect(status).toBe("installed");
		expect(readFileSync(shimPath, "utf-8")).toContain(bundledCliPath);
	});

	it("does not overwrite an unmanaged dolphin executable", () => {
		const shimPath = path.join(binDir, "dolphin");
		mkdirSync(binDir, { recursive: true });
		writeFileSync(shimPath, "#!/bin/sh\necho custom\n", { mode: 0o755 });
		chmodSync(shimPath, 0o755);

		const status = installBundledCliShim({
			binDir,
			bundledCliPath,
			platform: "darwin",
		});

		expect(status).toBe("skipped");
		expect(readFileSync(shimPath, "utf-8")).toBe("#!/bin/sh\necho custom\n");
	});

	it("returns missing when the bundled binary is unavailable", () => {
		const status = installBundledCliShim({
			binDir,
			bundledCliPath: path.join(tempDir, "missing", "dolphin"),
			platform: "darwin",
		});

		expect(status).toBe("missing");
	});
});

describe("bundled dolphinagent", () => {
	let tempDir: string;
	let binDir: string;
	let bundledDolphinAgentPath: string;

	beforeEach(() => {
		tempDir = mkdtempSync(path.join(tmpdir(), "dolphin-bundled-dolphinagent-"));
		binDir = path.join(tempDir, "bin");
		bundledDolphinAgentPath = path.join(
			tempDir,
			"resources",
			"bin",
			"dolphinagent",
			"dolphinagent",
		);
		mkdirSync(path.dirname(bundledDolphinAgentPath), { recursive: true });
		writeFileSync(bundledDolphinAgentPath, "#!/bin/sh\n", { mode: 0o755 });
	});

	afterEach(() => {
		rmSync(tempDir, { recursive: true, force: true });
	});

	it("execs the bundled dolphinagent without setting its environment", () => {
		const shim = buildBundledDolphinAgentShim(
			bundledDolphinAgentPath,
			"darwin",
		);

		expect(shim).toContain(BUNDLED_CLI_SHIM_MARKER);
		expect(shim).toContain(`exec '${bundledDolphinAgentPath}' "$@"`);
		expect(shim).not.toContain("export ");
	});

	it("installs a managed dolphinagent shim next to the dolphin shim", () => {
		const status = installBundledDolphinAgentShim({
			binDir,
			bundledDolphinAgentPath,
			platform: "darwin",
		});
		const shimPath = path.join(binDir, "dolphinagent");

		expect(status).toBe("installed");
		expect(readFileSync(shimPath, "utf-8")).toContain(
			`exec '${bundledDolphinAgentPath}' "$@"`,
		);
		expect(statSync(shimPath).mode & 0o111).not.toBe(0);
	});

	it("does not overwrite a dolphinagent the user installed", () => {
		const shimPath = path.join(binDir, "dolphinagent");
		mkdirSync(binDir, { recursive: true });
		writeFileSync(shimPath, "#!/bin/sh\necho mine\n", { mode: 0o755 });

		const status = installBundledDolphinAgentShim({
			binDir,
			bundledDolphinAgentPath,
			platform: "darwin",
		});

		expect(status).toBe("skipped");
		expect(readFileSync(shimPath, "utf-8")).toBe("#!/bin/sh\necho mine\n");
	});

	it("installs nothing when dolphinagent is not bundled", () => {
		const status = installBundledDolphinAgentShim({
			binDir,
			bundledDolphinAgentPath: path.join(tempDir, "missing", "dolphinagent"),
			platform: "darwin",
		});

		expect(status).toBe("missing");
		expect(existsSync(path.join(binDir, "dolphinagent"))).toBe(false);
	});

	it("removes its own shim once dolphinagent is no longer bundled", () => {
		const shimPath = path.join(binDir, "dolphinagent");
		installBundledDolphinAgentShim({
			binDir,
			bundledDolphinAgentPath,
			platform: "darwin",
		});

		const status = installBundledDolphinAgentShim({
			binDir,
			bundledDolphinAgentPath: path.join(tempDir, "missing", "dolphinagent"),
			platform: "darwin",
		});

		expect(status).toBe("missing");
		expect(existsSync(shimPath)).toBe(false);
	});

	it("keeps a user's dolphinagent when dolphinagent is not bundled", () => {
		const shimPath = path.join(binDir, "dolphinagent");
		mkdirSync(binDir, { recursive: true });
		writeFileSync(shimPath, "#!/bin/sh\necho mine\n", { mode: 0o755 });

		installBundledDolphinAgentShim({
			binDir,
			bundledDolphinAgentPath: path.join(tempDir, "missing", "dolphinagent"),
			platform: "darwin",
		});

		expect(readFileSync(shimPath, "utf-8")).toBe("#!/bin/sh\necho mine\n");
	});

	it("is never bundled on Windows", () => {
		expect(resolveBundledDolphinAgentPath("win32")).toBeNull();
	});
});
