import { type ChildProcess, spawn } from "node:child_process";
import type {
	SpeechWorkerReply,
	SpeechWorkerRequest,
} from "../../speech-worker/protocol";

const IDLE_UNLOAD_MS = 5 * 60_000;

export interface SpeechEngine {
	/** Loads the model ahead of time, so the first words do not wait for it. */
	warm(path: string, language?: string): Promise<void>;
	transcribe(input: {
		path: string;
		pcm: Float32Array;
		language?: string;
		vocabulary: string[];
		signal: AbortSignal;
	}): Promise<string>;
	/** Frees the model's memory now, and its file on Windows. */
	unload(): void;
}

/** This side ended the process: a cancel, or a switch to another model. */
class EngineStopped extends Error {}

type RequestBody<Request = SpeechWorkerRequest> = Request extends { id: number }
	? Omit<Request, "id">
	: never;

interface Worker {
	path: string;
	ready: Promise<void>;
	request(body: RequestBody): Promise<SpeechWorkerReply & { ok: true }>;
	kill(): void;
}

export function createSpeechEngine({
	launch,
	idleMs = IDLE_UNLOAD_MS,
}: {
	launch: () => ChildProcess;
	idleMs?: number;
}): SpeechEngine {
	let worker: Worker | null = null;
	let idleTimer: ReturnType<typeof setTimeout> | undefined;
	let active = 0;
	// A graphics driver that failed once is not asked again until a restart.
	let backend: "auto" | "cpu" = "auto";

	const unload = () => {
		clearTimeout(idleTimer);
		worker?.kill();
		worker = null;
	};
	const scheduleUnload = () => {
		clearTimeout(idleTimer);
		if (active > 0) return;
		idleTimer = setTimeout(unload, idleMs);
		idleTimer.unref?.();
	};

	const start = (path: string, language?: string): Worker => {
		const child = launch();
		const pending = new Map<
			number,
			{
				resolve: (reply: SpeechWorkerReply & { ok: true }) => void;
				reject: (error: Error) => void;
			}
		>();
		let nextId = 0;
		let failure: Error | null = null;
		const fail = (error: Error) => {
			failure ??= error;
			for (const { reject } of pending.values()) reject(failure);
			pending.clear();
			if (worker === self) worker = null;
		};
		child.on("message", (reply: SpeechWorkerReply) => {
			const waiting = pending.get(reply.id);
			pending.delete(reply.id);
			if (reply.ok) waiting?.resolve(reply);
			else waiting?.reject(new Error(reply.message));
		});
		child.on("error", (error) => fail(error));
		child.on("exit", (code, signal) =>
			fail(new Error(`The speech process stopped (${signal ?? code})`)),
		);
		const request: Worker["request"] = (body) =>
			new Promise((resolve, reject) => {
				if (failure) return reject(failure);
				nextId += 1;
				pending.set(nextId, { resolve, reject });
				child.send({ ...body, id: nextId } as SpeechWorkerRequest, (error) => {
					if (error) fail(error);
				});
			});
		const self: Worker = {
			path,
			request,
			ready: request({ kind: "load", path, backend, language }).then(() => {}),
			kill: () => {
				fail(new EngineStopped("Dictation stopped"));
				child.kill("SIGKILL");
			},
		};
		// A model that did not load is not kept: the next recording tries again.
		self.ready.catch(() => {
			if (worker === self) self.kill();
		});
		return self;
	};

	const use = (path: string, language?: string): Worker => {
		if (worker?.path === path) return worker;
		unload();
		worker = start(path, language);
		return worker;
	};

	const withFallback = async <T>(
		{ path, language }: { path: string; language?: string },
		signal: AbortSignal | undefined,
		run: (current: Worker) => Promise<T>,
	): Promise<T> => {
		const attempt = async () => {
			const current = use(path, language);
			await current.ready;
			return run(current);
		};
		try {
			return await attempt();
		} catch (error) {
			if (signal?.aborted) throw error;
			if (error instanceof EngineStopped) return await attempt();
			if (backend === "cpu") throw error;
			console.warn("[dictation] retrying speech on the processor", error);
			backend = "cpu";
			unload();
			try {
				return await attempt();
			} catch (again) {
				// It was not the graphics card's fault.
				if (!(again instanceof EngineStopped)) backend = "auto";
				throw again;
			}
		}
	};

	const track = async <T>(run: () => Promise<T>): Promise<T> => {
		active += 1;
		clearTimeout(idleTimer);
		try {
			return await run();
		} finally {
			active -= 1;
			scheduleUnload();
		}
	};

	return {
		warm: (path, language) =>
			track(() =>
				withFallback({ path, language }, undefined, async () => undefined),
			),
		transcribe: ({ path, pcm, language, vocabulary, signal }) =>
			track(async () => {
				signal.throwIfAborted();
				// The engine cannot be interrupted mid-piece, so stopping is ending it.
				signal.addEventListener("abort", unload, { once: true });
				try {
					const reply = await withFallback(
						{ path, language },
						signal,
						(current) =>
							current.request({
								kind: "transcribe",
								pcm,
								language,
								vocabulary,
							}),
					);
					return reply.text ?? "";
				} finally {
					signal.removeEventListener("abort", unload);
				}
			}),
		unload,
	};
}

export function launchSpeechWorker({
	script,
	libraryPath,
}: {
	script: string;
	libraryPath: string | null;
}): ChildProcess {
	const child = spawn(process.execPath, [script], {
		stdio: ["ignore", "ignore", "pipe", "ipc"],
		// Sends the recording as bytes instead of JSON numbers.
		serialization: "advanced",
		windowsHide: true,
		env: {
			...process.env,
			ELECTRON_RUN_AS_NODE: "1",
			...(libraryPath ? { TRANSCRIBE_LIBRARY: libraryPath } : {}),
		},
	});
	let tail = "";
	child.stderr?.on("data", (chunk: Buffer) => {
		tail = (tail + chunk.toString()).slice(-2000);
	});
	child.on("exit", (code) => {
		if (code) console.warn("[dictation] speech process output", tail.trim());
	});
	return child;
}
