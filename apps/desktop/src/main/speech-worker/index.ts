// Runs speech recognition in its own process: a crash in the native engine or
// a driver takes this down, never the app, and killing it frees the model.
import type { TranscribeModel } from "transcribe-cpp";
import type { SpeechWorkerReply, SpeechWorkerRequest } from "./protocol";
import { SPEECH_SAMPLE_RATE, splitAtPauses } from "./split-at-pauses";

// Speech recognition stops scaling early, and the agents need the rest.
const THREADS = Math.max(
	2,
	Math.min(6, Math.floor(navigator.hardwareConcurrency / 2)),
);

// These models were trained on short clips and lose words in longer ones, well
// before the limit they declare.
const MAX_PIECE_SECONDS = 40;

let model: TranscribeModel | undefined;

function reply(message: SpeechWorkerReply) {
	process.send?.(message);
}

async function load(request: SpeechWorkerRequest & { kind: "load" }) {
	const { TranscribeModel: Model } = await import("transcribe-cpp");
	model?.dispose();
	model = undefined;
	model = await Model.load(request.path, { backend: request.backend });
	// The first run on a graphics card builds its programs, for seconds the very
	// first time. A moment of silence does it before the user finishes speaking.
	const session = model.createSession({ nThreads: THREADS });
	try {
		await session.run(new Float32Array(SPEECH_SAMPLE_RATE), {
			timestamps: "none",
			...(request.language ? { language: request.language } : {}),
		});
	} finally {
		session.dispose();
	}
	reply({ id: request.id, ok: true, backend: model.backend });
}

async function transcribe(
	request: SpeechWorkerRequest & { kind: "transcribe" },
) {
	if (!model) throw new Error("No speech model is loaded");
	const { maxAudioMs } = model.capabilities;
	const maxSeconds = model.supports("long_form")
		? Number.POSITIVE_INFINITY
		: Math.min(MAX_PIECE_SECONDS, (maxAudioMs || Infinity) / 1000);
	const maxSamples = Math.floor(maxSeconds * SPEECH_SAMPLE_RATE);
	const session = model.createSession({ nThreads: THREADS });
	try {
		const texts: string[] = [];
		for (const piece of splitAtPauses(request.pcm, maxSamples)) {
			const { text } = await session.run(piece, {
				timestamps: "none",
				...(request.language ? { language: request.language } : {}),
				...(request.vocabulary.length > 0 && model.supports("vocabulary")
					? { vocabulary: request.vocabulary }
					: {}),
			});
			if (text.trim()) texts.push(text.trim());
		}
		reply({ id: request.id, ok: true, text: texts.join(" ") });
	} finally {
		session.dispose();
	}
}

process.on("message", (request: SpeechWorkerRequest) => {
	void (request.kind === "load" ? load(request) : transcribe(request)).catch(
		(error: unknown) =>
			reply({
				id: request.id,
				ok: false,
				message: error instanceof Error ? error.message : String(error),
			}),
	);
});

// An ordinary exit unloads the native library, which crashes while it still works.
process.on("disconnect", () => process.kill(process.pid, "SIGKILL"));
