import {
	DictationError,
	type PromptInputDictation,
} from "@dolphin/chat-ui/PromptInput";
import { i18n } from "@dolphin/i18n";
import {
	applyDictionary,
	DICTATION_AUDIO_BITS_PER_SECOND,
	DICTATION_MAX_AUDIO_BYTES,
	DICTATION_MAX_SECONDS,
	type DictionaryEntry,
	removeFillers,
} from "@dolphin/shared/voice";
import { toast } from "@dolphin/ui/sonner";
import { msg } from "@lingui/core/macro";
import { useNavigate } from "@tanstack/react-router";
import { TRPCClientError } from "@trpc/client";
import { useMemo } from "react";
import { apiTrpcClient } from "renderer/lib/api-trpc-client";
import { fileToBase64 } from "renderer/lib/file-to-base64";
import { electronTrpcClient } from "renderer/lib/trpc-client";
import { type DictationEngine, useSettings } from "renderer/stores/settings";
import { encodeWav } from "./utils/encodeWav";

type TranscribeRequest = (
	input: { audio: string; mimeType: string },
	signal: AbortSignal,
) => Promise<{ text: string }>;

export type DesktopTranscription = (
	| { ok: true; text: string }
	| { ok: false; error: string; message: string }
) & { engine?: "local" | "chatgpt" | "mac"; chatgptError?: string };

/** Which desktop engines could transcribe right now. */
export type DictationEngines = {
	local: boolean;
	/** The models run on this computer, downloaded or not. */
	localSupported: boolean;
	chatgpt: boolean;
	mac: boolean;
};

type SpokenTextOptions = {
	dictionary: readonly DictionaryEntry[];
	removeFillers: boolean;
	/** Tidies the text with an agent, or null to keep it as it was heard. */
	polish?: (text: string, signal: AbortSignal) => Promise<string | null>;
};

const WAV_SAMPLE_RATE = 16_000;

/** Decodes the recorder's webm/opus into the WAV both desktop transcribers read. */
async function blobToWav(blob: Blob): Promise<Uint8Array<ArrayBuffer>> {
	const context = new OfflineAudioContext(1, 1, WAV_SAMPLE_RATE);
	const decoded = await context.decodeAudioData(await blob.arrayBuffer());
	const mono = new Float32Array(decoded.length);
	for (let channel = 0; channel < decoded.numberOfChannels; channel += 1) {
		const data = decoded.getChannelData(channel);
		for (let index = 0; index < data.length; index += 1)
			mono[index] =
				(mono[index] ?? 0) + (data[index] ?? 0) / decoded.numberOfChannels;
	}
	return encodeWav(mono, WAV_SAMPLE_RATE);
}

/** Runs a main-process call that `dictation.cancel` stops when the signal aborts. */
async function cancelable<T>(
	signal: AbortSignal,
	run: (id: string) => Promise<T>,
): Promise<T> {
	// Canceled while the recording was being converted: it goes nowhere.
	signal.throwIfAborted();
	const id = crypto.randomUUID();
	const cancel = () => {
		void electronTrpcClient.dictation.cancel.mutate({ id });
	};
	signal.addEventListener("abort", cancel, { once: true });
	try {
		return await run(id);
	} finally {
		signal.removeEventListener("abort", cancel);
	}
}

export function toDictationError(error: unknown): DictationError {
	const code = error instanceof TRPCClientError ? error.data?.code : undefined;
	// No tRPC envelope: the request never reached the API, or a proxy in
	// front of it answered.
	if (error instanceof TRPCClientError && error.data == null)
		return new DictationError(
			i18n._(msg({ message: "Check your connection and try again" })),
			{ canRetry: true },
		);
	switch (code) {
		// NOT_FOUND: an API deployed before voice.transcribe existed.
		case "NOT_FOUND":
		case "PRECONDITION_FAILED":
		case "FORBIDDEN":
			return new DictationError(
				i18n._(msg({ message: "Dictation is not available right now" })),
				{ canRetry: false },
			);
		case "TOO_MANY_REQUESTS":
			return new DictationError(
				i18n._(msg({ message: "Too many dictations. Try again later." })),
				{ canRetry: true },
			);
		case "BAD_REQUEST":
			return new DictationError(
				i18n._(msg({ message: "Unable to transcribe this recording" })),
				{ canRetry: false },
			);
		case "UNAUTHORIZED":
			return new DictationError(
				i18n._(msg({ message: "Sign in again to use dictation" })),
				{ canRetry: false },
			);
		default:
			return new DictationError(
				i18n._(msg({ message: "Unable to transcribe audio" })),
				{ canRetry: true },
			);
	}
}

/** What the user meant to write, from what was heard. */
export async function writtenText(
	heard: string,
	{ dictionary, removeFillers: tidy, polish }: SpokenTextOptions,
	signal: AbortSignal,
): Promise<string> {
	const spoken = tidy ? removeFillers(heard) : heard;
	const text = applyDictionary(spoken, dictionary);
	if (!polish || !text.trim()) return text;
	const polished = await polish(text, signal).catch((error: unknown) => {
		console.warn("[dictation] the text was not tidied", error);
		return null;
	});
	signal.throwIfAborted();
	return polished ?? text;
}

/** Why nothing on this computer can take a recording now, or null when something can. */
export function missingEngine(
	engine: DictationEngine,
	available: DictationEngines,
): "model" | "chatgpt" | null {
	if (engine === "local") return available.local ? null : "model";
	if (engine === "chatgpt") return available.chatgpt ? null : "chatgpt";
	if (available.local || available.chatgpt || available.mac) return null;
	// Where no model can run, the API is still worth trying.
	return available.localSupported ? "model" : null;
}

export function createComposerDictation({
	request,
	notify,
	prepare,
	transcribeOnDesktop,
	engine = "auto",
	spokenText = { dictionary: [], removeFillers: false },
}: {
	request: TranscribeRequest;
	notify: (message: string) => void;
	prepare?: () => Promise<boolean>;
	/** This computer, ChatGPT via Codex or the Mac. On `auto`, any failure falls back to the API. */
	transcribeOnDesktop?: (
		audio: Blob,
		signal: AbortSignal,
	) => Promise<DesktopTranscription>;
	engine?: DictationEngine;
	spokenText?: SpokenTextOptions;
}): PromptInputDictation {
	const hear = async (audio: Blob, signal: AbortSignal): Promise<string> => {
		if (transcribeOnDesktop) {
			const desktop = await transcribeOnDesktop(audio, signal).catch(
				(error: unknown): DesktopTranscription => ({
					ok: false,
					error: "failed",
					message: error instanceof Error ? error.message : String(error),
				}),
			);
			if (desktop.chatgptError)
				console.warn("[dictation] ChatGPT was skipped", desktop.chatgptError);
			if (desktop.ok) return desktop.text;
			signal.throwIfAborted();
			console.warn("[dictation] desktop transcription failed", desktop);
		}
		// The user chose where their voice goes; it does not go elsewhere.
		if (engine !== "auto")
			throw new DictationError(
				i18n._(msg({ message: "Unable to transcribe audio" })),
				{ canRetry: true },
			);
		if (audio.size > DICTATION_MAX_AUDIO_BYTES)
			throw new DictationError(
				i18n._(msg({ message: "This recording is too long to transcribe" })),
				{ canRetry: false },
			);
		const encoded = await fileToBase64(audio);
		try {
			const { text } = await request(
				{ audio: encoded, mimeType: audio.type || "audio/webm" },
				signal,
			);
			return text;
		} catch (error) {
			throw toDictationError(error);
		}
	};
	return {
		maxSeconds: DICTATION_MAX_SECONDS,
		audioBitsPerSecond: DICTATION_AUDIO_BITS_PER_SECOND,
		prepare,
		async transcribe(audio, { signal }) {
			return writtenText(await hear(audio, signal), spokenText, signal);
		},
		// A retryable failure already shows its message beside the retry
		// button in the composer.
		onError(error) {
			if (!error.canRetry) notify(error.message);
		},
	};
}

export function useComposerDictation(): PromptInputDictation | undefined {
	const enabled = useSettings((state) => state.dictationEnabled);
	const engine = useSettings((state) => state.dictationEngine);
	const model = useSettings((state) => state.dictationModel);
	const spokenLanguage = useSettings((state) => state.dictationLanguage);
	const dictionary = useSettings((state) => state.dictationDictionary);
	const tidy = useSettings((state) => state.dictationRemoveFillers);
	const polishAgent = useSettings((state) => state.dictationPolish);
	const navigate = useNavigate();
	const dictation = useMemo(() => {
		const vocabulary = dictionary.map((entry) => entry.word);
		const speech = {
			model,
			language: spokenLanguage === "auto" ? undefined : spokenLanguage,
			locale: i18n.locale,
		};
		const openSettings = {
			label: i18n._(msg({ message: "Open settings" })),
			onClick: () => void navigate({ to: "/settings/behavior" }),
		};
		return createComposerDictation({
			engine,
			request: (input, signal) =>
				apiTrpcClient.voice.transcribe.mutate(input, { signal }),
			notify: (message) => toast.error(message),
			// Said before the microphone opens: finding out after speaking loses
			// what was said.
			prepare: async () => {
				const engines = await electronTrpcClient.dictation.engines.query();
				const missing = missingEngine(engine, engines);
				if (missing === "model")
					toast.info(
						i18n._(msg({ message: "Download a speech model to dictate" })),
						{ action: openSettings },
					);
				else if (missing === "chatgpt")
					toast.info(
						i18n._(msg({ message: "Sign in to ChatGPT in Codex to dictate" })),
						{ action: openSettings },
					);
				if (missing) return false;
				if (engine !== "chatgpt" && engines.local)
					void electronTrpcClient.dictation.warm.mutate(speech);
				return true;
			},
			transcribeOnDesktop: async (audio, signal) => {
				const wav = await fileToBase64(new Blob([await blobToWav(audio)]));
				return cancelable(signal, (id) =>
					electronTrpcClient.dictation.transcribe.mutate({
						...speech,
						engine,
						vocabulary,
						wav,
						id,
					}),
				);
			},
			spokenText: {
				dictionary,
				removeFillers: tidy,
				polish:
					polishAgent === "off"
						? undefined
						: (text, signal) =>
								cancelable(signal, (id) =>
									electronTrpcClient.dictation.polish.mutate({
										text,
										agent: polishAgent,
										vocabulary,
										id,
									}),
								),
			},
		});
	}, [engine, model, spokenLanguage, dictionary, tidy, polishAgent, navigate]);
	return enabled ? dictation : undefined;
}
