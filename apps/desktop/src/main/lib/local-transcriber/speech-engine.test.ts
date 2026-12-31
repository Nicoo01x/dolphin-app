import { describe, expect, test } from "bun:test";
import type { ChildProcess } from "node:child_process";
import { EventEmitter } from "node:events";
import type {
	SpeechWorkerReply,
	SpeechWorkerRequest,
} from "../../speech-worker/protocol";
import { createSpeechEngine } from "./speech-engine";

class FakeWorker extends EventEmitter {
	requests: SpeechWorkerRequest[] = [];
	killed = false;
	constructor(
		readonly answer: (request: SpeechWorkerRequest) => SpeechWorkerReply | null,
	) {
		super();
	}
	send(request: SpeechWorkerRequest) {
		this.requests.push(request);
		queueMicrotask(() => {
			const reply = this.answer(request);
			if (reply) this.emit("message", reply);
		});
		return true;
	}
	kill() {
		if (this.killed) return true;
		this.killed = true;
		queueMicrotask(() => this.emit("exit", null, "SIGKILL"));
		return true;
	}
}

const working = (request: SpeechWorkerRequest): SpeechWorkerReply => ({
	id: request.id,
	ok: true,
	text: "hola",
});

function engineWith(
	answers: ((request: SpeechWorkerRequest) => SpeechWorkerReply | null)[],
	idleMs?: number,
) {
	const workers: FakeWorker[] = [];
	const engine = createSpeechEngine({
		idleMs,
		launch: () => {
			const worker = new FakeWorker(
				answers[Math.min(workers.length, answers.length - 1)] ?? working,
			);
			workers.push(worker);
			return worker as unknown as ChildProcess;
		},
	});
	const transcribe = (
		path = "nano.gguf",
		signal = new AbortController().signal,
	) =>
		engine.transcribe({
			path,
			pcm: new Float32Array(4),
			vocabulary: [],
			signal,
		});
	return { engine, workers, transcribe };
}

describe("speech engine", () => {
	test("one process serves every recording made with the same model", async () => {
		const { engine, workers, transcribe } = engineWith([working]);
		await engine.warm("nano.gguf");
		expect(await transcribe()).toBe("hola");
		expect(await transcribe()).toBe("hola");
		expect(workers).toHaveLength(1);
		expect(workers[0]?.requests.map((request) => request.kind)).toEqual([
			"load",
			"transcribe",
			"transcribe",
		]);
		await transcribe("canary.gguf");
		expect(workers).toHaveLength(2);
		expect(workers[0]?.killed).toBe(true);
		engine.unload();
	});

	test("falls back to the processor when the graphics card fails", async () => {
		const { engine, workers, transcribe } = engineWith([
			(request) => ({ id: request.id, ok: false, message: "no device" }),
			working,
		]);
		expect(await transcribe()).toBe("hola");
		expect(workers[1]?.requests[0]).toMatchObject({
			kind: "load",
			backend: "cpu",
		});
		engine.unload();
	});

	test("a model that did not load is loaded again next time", async () => {
		const failing = (request: SpeechWorkerRequest): SpeechWorkerReply => ({
			id: request.id,
			ok: false,
			message: "out of memory",
		});
		const { engine, workers, transcribe } = engineWith([
			failing,
			failing,
			working,
		]);
		expect(await transcribe().catch((error: Error) => error.message)).toBe(
			"out of memory",
		);
		await Bun.sleep(5);
		expect(await transcribe()).toBe("hola");
		expect(workers).toHaveLength(3);
		expect(workers[2]?.requests[0]).toMatchObject({ backend: "auto" });
		engine.unload();
	});

	test("a process that dies fails the recording instead of hanging", async () => {
		const { engine, workers, transcribe } = engineWith([
			(request) => (request.kind === "load" ? working(request) : null),
		]);
		const outcome = transcribe().catch((error: Error) => error.message);
		await Bun.sleep(5);
		workers[0]?.emit("exit", 1, null);
		await Bun.sleep(5);
		workers[1]?.emit("exit", 1, null);
		expect(await outcome).toContain("The speech process stopped");
		engine.unload();
	});

	test("canceling ends the process without a retry", async () => {
		const { workers, transcribe } = engineWith([
			(request) => (request.kind === "load" ? working(request) : null),
		]);
		const controller = new AbortController();
		const outcome = transcribe("nano.gguf", controller.signal).then(
			() => "text",
			() => "stopped",
		);
		await Bun.sleep(5);
		controller.abort();
		expect(await outcome).toBe("stopped");
		expect(workers).toHaveLength(1);
		expect(workers[0]?.killed).toBe(true);
	});

	test("frees the model after a while without dictation", async () => {
		const { workers, transcribe } = engineWith([working], 10);
		await transcribe();
		expect(workers[0]?.killed).toBe(false);
		await Bun.sleep(40);
		expect(workers[0]?.killed).toBe(true);
	});
});
