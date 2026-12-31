import { join } from "node:path";
import { DICTIONARY_MAX_ENTRIES } from "@dolphin/shared/voice";
import { app, net } from "electron";
import { DOLPHIN_HOME_DIR } from "main/lib/app-environment";
import {
	createCodexTranscriber,
	readCodexChatGptToken,
} from "main/lib/codex-transcriber";
import {
	createSpeechEngine,
	createSpeechModelStore,
	findSpeechLibrary,
	findSpeechModel,
	launchSpeechWorker,
	speechLanguage,
	wavSamples,
} from "main/lib/local-transcriber";
import {
	findTranscriberBinary,
	type NativeTranscription,
	transcribeNatively,
} from "main/lib/native-transcriber";
import { polishTranscript } from "main/lib/transcript-polish";
import { z } from "zod";
import { publicProcedure, router } from "..";
import { getProcessEnvWithShellPath } from "./utils/shell-env";

export type DesktopTranscriptionResult = NativeTranscription & {
	engine?: "local" | "chatgpt" | "mac";
	// Why ChatGPT was not used when Codex is signed in to it.
	chatgptError?: string;
};

// Ten minutes of 16 kHz mono 16-bit WAV, base64-encoded, with headroom.
const MAX_WAV_BASE64_LENGTH = 32 * 1024 * 1024;
// For ChatGPT and the Mac together; past it the renderer uses the API.
const DESKTOP_DEADLINE_MS = 45_000;
// Ten minutes of speech on a slow processor, model load included.
const LOCAL_DEADLINE_MS = 3 * 60_000;
const MAX_TRANSCRIPT_LENGTH = 40_000;

const vocabularySchema = z
	.array(z.string().min(1).max(80))
	.max(DICTIONARY_MAX_ENTRIES);

const transcribeInput = z.object({
	wav: z.string().max(MAX_WAV_BASE64_LENGTH),
	id: z.string().max(64).optional(),
	engine: z.enum(["auto", "local", "chatgpt"]).default("auto"),
	/** The speech model to use when more than one is downloaded. */
	model: z.string().max(64).optional(),
	/** The language spoken; without it the model listens for one. */
	language: z.string().max(16).optional(),
	/** The app's language, for a model that cannot detect. */
	locale: z.string().max(16).default("en"),
	vocabulary: vocabularySchema.default([]),
});
type TranscribeInput = z.infer<typeof transcribeInput>;

function transcriberBinary() {
	return findTranscriberBinary({
		isPackaged: app.isPackaged,
		resourcesPath: process.resourcesPath,
		appPath: app.getAppPath(),
	});
}

export const createDictationRouter = () => {
	const codex = createCodexTranscriber({
		// Chromium's stack keeps the cookies chatgpt.com's Cloudflare sets.
		fetchImpl: (url, init) => net.fetch(url, init),
		readToken: async (refresh) =>
			readCodexChatGptToken({
				env: await getProcessEnvWithShellPath(),
				refresh,
			}),
	});

	const speechLibrary = findSpeechLibrary(app.getAppPath());
	const models = createSpeechModelStore({
		directory: join(DOLPHIN_HOME_DIR, "speech-models"),
		fetchImpl: (url, init) => net.fetch(url, init),
	});
	const speech = createSpeechEngine({
		launch: () =>
			launchSpeechWorker({
				script: join(__dirname, "speech-worker.js"),
				libraryPath: speechLibrary,
			}),
	});
	app.on("will-quit", () => speech.unload());

	/** The chosen model when it is downloaded, else any other that is. */
	const installedModel = async (preferred: string | undefined) => {
		if (!speechLibrary) return null;
		const installed = (await models.list()).filter(
			(model) => model.state.status === "installed",
		);
		const chosen =
			installed.find((model) => model.id === preferred) ?? installed[0];
		const model = chosen && findSpeechModel(chosen.id);
		const path = model && (await models.pathOf(model.id));
		return model && path ? { model, path } : null;
	};

	const inFlight = new Map<string, AbortController>();

	const transcribeLocally = async (
		{ model: preferred, language, locale, vocabulary }: TranscribeInput,
		wav: Uint8Array<ArrayBuffer>,
		signal: AbortSignal,
	): Promise<DesktopTranscriptionResult | null> => {
		const installed = await installedModel(preferred);
		if (!installed) return null;
		try {
			const text = await speech.transcribe({
				path: installed.path,
				pcm: wavSamples(wav),
				language: speechLanguage(installed.model, language, locale),
				vocabulary,
				signal: AbortSignal.any([
					signal,
					AbortSignal.timeout(LOCAL_DEADLINE_MS),
				]),
			});
			return { ok: true, text, engine: "local" };
		} catch (error) {
			const message = error instanceof Error ? error.message : String(error);
			if (!signal.aborted)
				console.warn("[dictation] local transcription failed", message);
			return { ok: false, error: "failed", message, engine: "local" };
		}
	};

	const transcribe = async (
		input: TranscribeInput,
		wav: Uint8Array<ArrayBuffer>,
		canceled: AbortSignal,
	): Promise<DesktopTranscriptionResult> => {
		if (input.engine !== "chatgpt") {
			const local = await transcribeLocally(input, wav, canceled);
			if (local?.ok) return local;
			if (canceled.aborted)
				return {
					ok: false,
					error: "aborted",
					message: "Transcription stopped",
				};
			if (input.engine === "local")
				return (
					local ?? {
						ok: false,
						error: "unavailable",
						message: "No speech model is downloaded",
					}
				);
		}
		const signal = AbortSignal.any([
			canceled,
			AbortSignal.timeout(DESKTOP_DEADLINE_MS),
		]);
		const viaCodex = await codex.transcribe(wav, signal);
		if (viaCodex?.ok) return { ...viaCodex, engine: "chatgpt" };
		if (signal.aborted)
			return { ok: false, error: "aborted", message: "Transcription stopped" };
		const chatgptError =
			viaCodex && !viaCodex.ok ? viaCodex.message : undefined;
		if (chatgptError)
			console.warn("[dictation] ChatGPT transcription failed", chatgptError);
		const binary = transcriberBinary();
		if (!binary) {
			return {
				...(viaCodex ?? {
					ok: false,
					error: "unavailable",
					message: "No desktop transcriber is available",
				}),
				chatgptError,
			};
		}
		const viaMac = await transcribeNatively({ binary, wav, signal });
		return { ...viaMac, engine: "mac", chatgptError };
	};

	/** Runs until it ends or the renderer cancels the same id. */
	const cancelable = async <T>(
		id: string | undefined,
		run: (signal: AbortSignal) => Promise<T>,
	): Promise<T> => {
		const controller = new AbortController();
		if (id) inFlight.set(id, controller);
		try {
			return await run(controller.signal);
		} finally {
			if (id) inFlight.delete(id);
		}
	};

	return router({
		/** What could transcribe right now, for the composer to check before it records. */
		engines: publicProcedure.query(async () => ({
			local: (await installedModel(undefined)) !== null,
			localSupported: speechLibrary !== null,
			chatgpt: await codex.signedIn(),
			mac: transcriberBinary() !== null,
		})),

		models: publicProcedure.query(async () => ({
			supported: speechLibrary !== null,
			models: speechLibrary ? await models.list() : [],
		})),

		// The outcome is read from `models`, which also has the progress.
		downloadModel: publicProcedure
			.input(z.object({ id: z.string().max(64) }))
			.mutation(({ input }) => {
				void models.download(input.id);
			}),

		cancelModelDownload: publicProcedure
			.input(z.object({ id: z.string().max(64) }))
			.mutation(({ input }) => models.cancel(input.id)),

		removeModel: publicProcedure
			.input(z.object({ id: z.string().max(64) }))
			.mutation(async ({ input }) => {
				// Windows does not delete a file the speech process has open.
				speech.unload();
				await models.remove(input.id);
			}),

		/** Loads the model while the user speaks, so the text comes sooner. */
		warm: publicProcedure
			.input(
				transcribeInput.pick({ model: true, language: true, locale: true }),
			)
			.mutation(async ({ input }) => {
				const installed = await installedModel(input.model);
				if (!installed) return;
				await speech
					.warm(
						installed.path,
						speechLanguage(installed.model, input.language, input.locale),
					)
					.catch((error: unknown) => {
						console.warn("[dictation] speech model did not load", error);
					});
			}),

		// The local model first, then a ChatGPT sign-in in Codex, then the Mac's
		// own transcriber. A failure here sends the renderer to the API, unless
		// the user chose an engine.
		transcribe: publicProcedure
			.input(transcribeInput)
			.mutation(({ input }) =>
				cancelable(input.id, (signal) =>
					transcribe(
						input,
						new Uint8Array(Buffer.from(input.wav, "base64")),
						signal,
					),
				),
			),

		/** The text tidied by an agent's small model, or null to keep it as heard. */
		polish: publicProcedure
			.input(
				z.object({
					text: z.string().min(1).max(MAX_TRANSCRIPT_LENGTH),
					agent: z.enum(["claude", "codex"]),
					vocabulary: vocabularySchema.default([]),
					id: z.string().max(64).optional(),
				}),
			)
			.mutation(({ input }) =>
				cancelable(input.id, async (signal) =>
					polishTranscript({
						agent: input.agent,
						text: input.text,
						words: input.vocabulary,
						env: await getProcessEnvWithShellPath(),
						signal,
					}),
				),
			),

		cancel: publicProcedure
			.input(z.object({ id: z.string().max(64) }))
			.mutation(({ input }) => {
				inFlight.get(input.id)?.abort();
			}),
	});
};
