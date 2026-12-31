import { createHash } from "node:crypto";
import { createReadStream, createWriteStream } from "node:fs";
import { mkdir, rename, rm, stat, statfs } from "node:fs/promises";
import { join } from "node:path";
import { Readable, Transform } from "node:stream";
import { pipeline } from "node:stream/promises";
import {
	findSpeechModel,
	SPEECH_MODELS,
	type SpeechModel,
	speechModelUrl,
} from "./catalog";

export type SpeechModelFailure = "network" | "disk-full" | "corrupt" | "failed";

export type SpeechModelState =
	| { status: "missing" }
	| { status: "downloading"; received: number }
	| { status: "verifying" }
	| { status: "installed" }
	| { status: "failed"; reason: SpeechModelFailure };

export interface SpeechModelStore {
	list(): Promise<
		(Pick<SpeechModel, "id" | "name" | "size" | "languages"> & {
			state: SpeechModelState;
		})[]
	>;
	/** The model's file, or null until it is downloaded and checked. */
	pathOf(id: string): Promise<string | null>;
	/** Resolves once the download ends either way; its outcome is in `list`. */
	download(id: string): Promise<void>;
	cancel(id: string): Promise<void>;
	remove(id: string): Promise<void>;
}

// Left free beside the model, so a download never fills the system disk.
const DISK_MARGIN_BYTES = 512 * 1024 * 1024;

class ModelError extends Error {
	constructor(readonly reason: SpeechModelFailure) {
		super(reason);
	}
}

async function sizeOf(path: string): Promise<number> {
	return stat(path).then(
		(entry) => entry.size,
		() => 0,
	);
}

async function sha256Of(path: string, signal: AbortSignal): Promise<string> {
	const hash = createHash("sha256");
	await pipeline(createReadStream(path), hash, { signal });
	return hash.digest("hex");
}

export function createSpeechModelStore({
	directory,
	fetchImpl,
	models = SPEECH_MODELS,
	freeBytes = async (path) => {
		const disk = await statfs(path);
		return disk.bavail * disk.bsize;
	},
}: {
	directory: string;
	fetchImpl: (url: string, init: RequestInit) => Promise<Response>;
	models?: readonly SpeechModel[];
	freeBytes?: (path: string) => Promise<number>;
}): SpeechModelStore {
	const running = new Map<
		string,
		{ controller: AbortController; done: Promise<void> }
	>();
	const states = new Map<string, SpeechModelState>();
	const find = (id: string) =>
		models.find((model) => model.id === id) ?? findSpeechModel(id);
	const fileOf = (model: SpeechModel) => join(directory, model.filename);
	// The revision keeps a half-finished download from being completed with
	// the bytes of a newer file.
	const partOf = (model: SpeechModel) =>
		`${fileOf(model)}.${model.revision.slice(0, 8)}.part`;

	const fetchInto = async (model: SpeechModel, signal: AbortSignal) => {
		const part = partOf(model);
		let start = await sizeOf(part);
		if (start > model.size) {
			await rm(part, { force: true });
			start = 0;
		}
		if ((await freeBytes(directory)) < model.size - start + DISK_MARGIN_BYTES)
			throw new ModelError("disk-full");
		if (start < model.size) {
			const response = await fetchImpl(speechModelUrl(model), {
				signal,
				headers: start > 0 ? { Range: `bytes=${start}-` } : {},
			}).catch(() => {
				throw new ModelError("network");
			});
			if (!response.ok || !response.body) throw new ModelError("network");
			// A server that ignores the range sends the file from the start.
			const resumed = response.status === 206;
			let received = resumed ? start : 0;
			states.set(model.id, { status: "downloading", received });
			await pipeline(
				Readable.fromWeb(
					// The DOM and Node declare the same stream apart.
					response.body as unknown as Parameters<typeof Readable.fromWeb>[0],
				),
				new Transform({
					transform(chunk: Buffer, _encoding, done) {
						received += chunk.length;
						states.set(model.id, { status: "downloading", received });
						done(null, chunk);
					},
				}),
				createWriteStream(part, { flags: resumed ? "a" : "w" }),
				{ signal },
			).catch((error: NodeJS.ErrnoException) => {
				throw new ModelError(error.code === "ENOSPC" ? "disk-full" : "network");
			});
		}
		states.set(model.id, { status: "verifying" });
		if (
			(await sizeOf(part)) !== model.size ||
			(await sha256Of(part, signal)) !== model.sha256
		) {
			await rm(part, { force: true });
			throw new ModelError("corrupt");
		}
		await rename(part, fileOf(model));
	};

	const stateOf = async (model: SpeechModel): Promise<SpeechModelState> => {
		const state = states.get(model.id);
		if (running.has(model.id) && state) return state;
		if ((await sizeOf(fileOf(model))) === model.size)
			return { status: "installed" };
		return state?.status === "failed" ? state : { status: "missing" };
	};

	const stop = async (id: string) => {
		const job = running.get(id);
		job?.controller.abort();
		await job?.done;
	};

	return {
		list: () =>
			Promise.all(
				models.map(async (model) => ({
					id: model.id,
					name: model.name,
					size: model.size,
					languages: model.languages,
					state: await stateOf(model),
				})),
			),
		async pathOf(id) {
			const model = find(id);
			if (!model) return null;
			return (await stateOf(model)).status === "installed"
				? fileOf(model)
				: null;
		},
		download(id) {
			const model = find(id);
			if (!model) return Promise.resolve();
			const existing = running.get(id);
			if (existing) return existing.done;
			const controller = new AbortController();
			states.set(id, { status: "downloading", received: 0 });
			const done = (async () => {
				try {
					await mkdir(directory, { recursive: true });
					if ((await sizeOf(fileOf(model))) !== model.size)
						await fetchInto(model, controller.signal);
					states.delete(id);
				} catch (error) {
					if (controller.signal.aborted) states.delete(id);
					else {
						const reason =
							error instanceof ModelError ? error.reason : "failed";
						console.warn("[dictation] model download failed", id, error);
						states.set(id, { status: "failed", reason });
					}
				} finally {
					running.delete(id);
				}
			})();
			running.set(id, { controller, done });
			return done;
		},
		async cancel(id) {
			await stop(id);
			const model = find(id);
			if (model) await rm(partOf(model), { force: true });
			states.delete(id);
		},
		async remove(id) {
			await stop(id);
			const model = find(id);
			if (!model) return;
			await rm(fileOf(model), { force: true });
			await rm(partOf(model), { force: true });
			states.delete(id);
		},
	};
}
