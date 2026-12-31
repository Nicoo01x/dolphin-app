import { afterEach, beforeEach, describe, expect, test } from "bun:test";
import { createHash } from "node:crypto";
import {
	existsSync,
	mkdtempSync,
	readFileSync,
	rmSync,
	writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import type { SpeechModel } from "./catalog";
import { createSpeechModelStore } from "./model-store";

const BYTES = Buffer.from("a speech model, ten times over ".repeat(10));
const MODEL: SpeechModel = {
	id: "tiny",
	name: "Tiny",
	repository: "someone/tiny",
	revision: "0123456789abcdef0123456789abcdef01234567",
	filename: "tiny.gguf",
	size: BYTES.length,
	sha256: createHash("sha256").update(BYTES).digest("hex"),
	license: "MIT",
	languages: ["es"],
	detectsLanguage: false,
};
const PART = `tiny.gguf.${MODEL.revision.slice(0, 8)}.part`;

let directory: string;
beforeEach(() => {
	directory = mkdtempSync(join(tmpdir(), "speech-models-"));
});
afterEach(() => rmSync(directory, { recursive: true, force: true }));

function storeWith(
	fetchImpl: (url: string, init: RequestInit) => Promise<Response>,
	freeBytes = async () => Number.MAX_SAFE_INTEGER,
) {
	return createSpeechModelStore({
		directory,
		fetchImpl,
		models: [MODEL],
		freeBytes,
	});
}
const stateOf = async (store: ReturnType<typeof storeWith>) =>
	(await store.list())[0]?.state;

describe("speech model store", () => {
	test("downloads, checks and installs a model", async () => {
		const urls: string[] = [];
		const store = storeWith(async (url) => {
			urls.push(url);
			return new Response(BYTES);
		});
		expect(await store.pathOf("tiny")).toBeNull();
		await store.download("tiny");
		expect(urls).toEqual([
			`https://huggingface.co/someone/tiny/resolve/${MODEL.revision}/tiny.gguf`,
		]);
		expect(await stateOf(store)).toEqual({ status: "installed" });
		expect(await store.pathOf("tiny")).toBe(join(directory, "tiny.gguf"));
		expect(existsSync(join(directory, PART))).toBe(false);
	});

	test("continues a download that was cut", async () => {
		writeFileSync(join(directory, PART), BYTES.subarray(0, 100));
		let range: string | null = null;
		const store = storeWith(async (_url, init) => {
			range = new Headers(init.headers).get("range");
			return new Response(BYTES.subarray(100), { status: 206 });
		});
		await store.download("tiny");
		expect(range as string | null).toBe("bytes=100-");
		expect(readFileSync(join(directory, "tiny.gguf")).equals(BYTES)).toBe(true);
	});

	test("starts over when the server ignores the range", async () => {
		writeFileSync(join(directory, PART), "leftover");
		const store = storeWith(async () => new Response(BYTES));
		await store.download("tiny");
		expect(await stateOf(store)).toEqual({ status: "installed" });
	});

	test("never installs a file whose bytes are not the expected ones", async () => {
		const store = storeWith(
			async () => new Response(Buffer.alloc(BYTES.length, 1)),
		);
		await store.download("tiny");
		expect(await stateOf(store)).toEqual({
			status: "failed",
			reason: "corrupt",
		});
		expect(existsSync(join(directory, PART))).toBe(false);
	});

	test("says when the network or the disk is the problem", async () => {
		const offline = storeWith(async () => {
			throw new TypeError("fetch failed");
		});
		await offline.download("tiny");
		expect(await stateOf(offline)).toEqual({
			status: "failed",
			reason: "network",
		});
		const full = storeWith(
			async () => new Response(BYTES),
			async () => 1000,
		);
		await full.download("tiny");
		expect(await stateOf(full)).toEqual({
			status: "failed",
			reason: "disk-full",
		});
	});

	test("canceling stops the download and leaves nothing behind", async () => {
		const store = storeWith(
			async (_url, init) =>
				new Response(
					new ReadableStream({
						start(controller) {
							controller.enqueue(BYTES.subarray(0, 50));
							init.signal?.addEventListener("abort", () =>
								controller.error(new Error("aborted")),
							);
						},
					}),
				),
		);
		const done = store.download("tiny");
		await Bun.sleep(30);
		expect((await stateOf(store))?.status).toBe("downloading");
		await store.cancel("tiny");
		await done;
		expect(await stateOf(store)).toEqual({ status: "missing" });
		expect(existsSync(join(directory, PART))).toBe(false);
	});

	test("removes a model", async () => {
		const store = storeWith(async () => new Response(BYTES));
		await store.download("tiny");
		await store.remove("tiny");
		expect(await store.pathOf("tiny")).toBeNull();
	});
});
