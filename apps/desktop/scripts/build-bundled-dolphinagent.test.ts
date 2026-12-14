import { afterEach, beforeEach, describe, expect, it } from "bun:test";
import { createHash } from "node:crypto";
import {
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
	DOLPHIN_AGENT_VERSION,
	dolphinAgentAssetName,
	extractDolphinAgentTarball,
	isBundled,
	main,
} from "./build-bundled-dolphinagent";

const offline = (async () => {
	throw new Error("offline");
}) as unknown as typeof fetch;

describe("build-bundled-dolphinagent", () => {
	let tempDir: string;
	let sourceDir: string;
	let destDir: string;

	beforeEach(() => {
		tempDir = mkdtempSync(path.join(tmpdir(), "dolphin-dolphinagent-bundle-"));
		sourceDir = path.join(tempDir, "src", "dolphinagent");
		destDir = path.join(tempDir, "dist", "resources", "bin", "dolphinagent");
		mkdirSync(path.join(sourceDir, "assets"), { recursive: true });
		writeFileSync(
			path.join(sourceDir, "dolphinagent"),
			"#!/bin/sh\necho 0.1.0\n",
		);
		writeFileSync(path.join(sourceDir, "assets", "theme.json"), "{}");
		writeFileSync(path.join(sourceDir, "._dolphinagent"), "macOS metadata");
	});

	afterEach(() => {
		rmSync(tempDir, { recursive: true, force: true });
	});

	it("maps release targets and skips Windows", () => {
		expect(dolphinAgentAssetName("darwin", "arm64", "0.1.0")).toBe(
			"dolphinagent-0.1.0-darwin-arm64.tar.gz",
		);
		expect(dolphinAgentAssetName("linux", "x64", "0.1.0")).toBe(
			"dolphinagent-0.1.0-linux-x64.tar.gz",
		);
		expect(dolphinAgentAssetName("win32", "x64")).toBeNull();
		expect(dolphinAgentAssetName("linux", "ia32")).toBeNull();
	});

	function packSource(): string {
		const tarball = path.join(tempDir, "dolphinagent.tar.gz");
		const proc = Bun.spawnSync([
			"tar",
			"-czf",
			tarball,
			"-C",
			path.dirname(sourceDir),
			"dolphinagent",
		]);
		expect(proc.exitCode).toBe(0);
		return tarball;
	}

	it("extracts the dolphinagent folder from a release tarball", async () => {
		const tarball = packSource();

		await extractDolphinAgentTarball(
			tarball,
			destDir,
			"dolphinagent-0.1.0-darwin-arm64.tar.gz",
		);

		expect(statSync(path.join(destDir, "dolphinagent")).mode & 0o111).not.toBe(
			0,
		);
		expect(existsSync(path.join(destDir, "assets", "theme.json"))).toBe(true);
		expect(isBundled(destDir, "dolphinagent-0.1.0-darwin-arm64.tar.gz")).toBe(
			true,
		);
		expect(isBundled(destDir, "dolphinagent-0.1.0-darwin-x64.tar.gz")).toBe(
			false,
		);
	});

	it("copies a local dolphinagent folder when DOLPHIN_AGENT_BUNDLE_DIR is set", async () => {
		await main({ DOLPHIN_AGENT_BUNDLE_DIR: sourceDir }, destDir);

		expect(readFileSync(path.join(destDir, "dolphinagent"), "utf-8")).toContain(
			"0.1.0",
		);
		expect(existsSync(path.join(destDir, "assets", "theme.json"))).toBe(true);
		expect(existsSync(path.join(destDir, "._dolphinagent"))).toBe(false);
	});

	it("downloads the release archive and checks its SHA-256", async () => {
		const bytes = readFileSync(packSource());
		const assetName = `dolphinagent-${DOLPHIN_AGENT_VERSION}-linux-x64.tar.gz`;
		const sha256 = createHash("sha256").update(bytes).digest("hex");
		const requested: string[] = [];
		const fetcher = (async (url: string) => {
			requested.push(url);
			return new Response(bytes);
		}) as unknown as typeof fetch;

		await main(
			{ TARGET_PLATFORM: "linux", TARGET_ARCH: "x64" },
			destDir,
			fetcher,
			{
				[assetName]: sha256,
			},
		);

		expect(requested).toEqual([
			`https://github.com/Nicoo01x/dolphin-agent/releases/download/v${DOLPHIN_AGENT_VERSION}/${assetName}`,
		]);
		expect(isBundled(destDir, `${assetName} sha256:${sha256}`)).toBe(true);
	});

	it("downloads again when a cached bundle was not verified with the pinned SHA-256", async () => {
		const assetName = `dolphinagent-${DOLPHIN_AGENT_VERSION}-linux-x64.tar.gz`;
		const bytes = readFileSync(packSource());
		const sha256 = createHash("sha256").update(bytes).digest("hex");
		await extractDolphinAgentTarball(packSource(), destDir, assetName);
		let downloads = 0;
		const fetcher = (async () => {
			downloads++;
			return new Response(bytes);
		}) as unknown as typeof fetch;
		const env = { TARGET_PLATFORM: "linux", TARGET_ARCH: "x64" };

		await main(env, destDir, fetcher, { [assetName]: sha256 });
		await main(env, destDir, fetcher, { [assetName]: sha256 });

		expect(downloads).toBe(1);
	});

	it("refuses an archive whose SHA-256 does not match", async () => {
		const env = { TARGET_PLATFORM: "linux", TARGET_ARCH: "x64" };
		const fetcher = (async () =>
			new Response("tampered")) as unknown as typeof fetch;
		const checksums = {
			[`dolphinagent-${DOLPHIN_AGENT_VERSION}-linux-x64.tar.gz`]: "0".repeat(
				64,
			),
		};

		await main(env, destDir, fetcher, checksums);
		expect(existsSync(destDir)).toBe(false);

		await expect(
			main(
				{ ...env, DOLPHIN_AGENT_BUNDLE_REQUIRED: "1" },
				destDir,
				fetcher,
				checksums,
			),
		).rejects.toThrow("SHA-256");
	});

	it("removes a bundle for another target when it cannot download", async () => {
		await main({ DOLPHIN_AGENT_BUNDLE_DIR: sourceDir }, destDir);

		await main(
			{ TARGET_PLATFORM: "linux", TARGET_ARCH: "x64" },
			destDir,
			offline,
		);

		expect(existsSync(destDir)).toBe(false);
	});

	it("removes a stale bundle for a target dolphinagent does not ship", async () => {
		await main({ DOLPHIN_AGENT_BUNDLE_DIR: sourceDir }, destDir);

		await main({ TARGET_PLATFORM: "win32", TARGET_ARCH: "x64" }, destDir);

		expect(existsSync(destDir)).toBe(false);
	});

	it("fails a required bundle for a target dolphinagent does not ship", async () => {
		await expect(
			main(
				{
					TARGET_PLATFORM: "win32",
					TARGET_ARCH: "x64",
					DOLPHIN_AGENT_BUNDLE_REQUIRED: "1",
				},
				destDir,
			),
		).rejects.toThrow("not shipped for win32/x64");
	});
});
