export interface SpeechModel {
	id: string;
	name: string;
	/** Hugging Face repository and the commit the checksum was taken from. */
	repository: string;
	revision: string;
	filename: string;
	size: number;
	sha256: string;
	license: string;
	languages: readonly string[];
	/** False: the model must be told which language it will hear. */
	detectsLanguage: boolean;
}

/** GGUF conversions published by the authors of transcribe.cpp, pinned by commit and checksum. */
export const SPEECH_MODELS = [
	{
		id: "cohere-nano",
		name: "Cohere Transcribe 2 Nano",
		repository: "handy-computer/cohere-transcribe-2.0-nano-gguf",
		revision: "e964315c3683c5c767418452ccce0819f455ac11",
		filename: "cohere-transcribe-2.0-nano-Q8_0.gguf",
		size: 527_797_280,
		sha256: "2afb16bce03e75f2c25aefc3dbc0eaba8734a98a6ddb3bba50147d6b6fcbcd89",
		license: "Apache-2.0",
		languages: "en fr de it es pt el nl pl zh ja ko vi ar".split(" "),
		detectsLanguage: true,
	},
	{
		id: "canary-flash",
		name: "Canary 180M Flash",
		repository: "handy-computer/canary-180m-flash-gguf",
		revision: "46b86384d1db59108d6e060a0fc00924cb58499f",
		filename: "canary-180m-flash-Q8_0.gguf",
		size: 218_447_648,
		sha256: "f942ab746040b531a29ab78ca3afc8dc9564efd8e4c942b5541e53644be9c408",
		license: "CC-BY-4.0",
		languages: ["en", "de", "es", "fr"],
		detectsLanguage: false,
	},
	{
		id: "whisper-turbo",
		name: "Whisper Large v3 Turbo",
		repository: "handy-computer/whisper-large-v3-turbo-gguf",
		revision: "18ada752005f5fddef499256f9a458d0b37a203a",
		filename: "whisper-large-v3-turbo-Q8_0.gguf",
		size: 886_381_728,
		sha256: "257aa7ec9121c22c167d5e2c49e3e76b4ba0e6e27ebc13074eba0a80f8190220",
		license: "MIT",
		languages:
			"en es pt it fr de nl pl cs sv tr vi ru uk zh ja ko ar hi el he ro hu fi da no id th".split(
				" ",
			),
		detectsLanguage: true,
	},
] as const satisfies readonly SpeechModel[];

export type SpeechModelId = (typeof SPEECH_MODELS)[number]["id"];

export function findSpeechModel(id: string): SpeechModel | undefined {
	return SPEECH_MODELS.find((model) => model.id === id);
}

export function speechModelUrl(model: SpeechModel): string {
	return `https://huggingface.co/${model.repository}/resolve/${model.revision}/${model.filename}`;
}

/**
 * The language to tell the model, or undefined to let it listen for one. A
 * model that cannot detect falls back to the app's language, then English.
 */
export function speechLanguage(
	model: SpeechModel,
	requested: string | undefined,
	appLocale: string,
): string | undefined {
	const known = (locale: string | undefined) => {
		const language = locale?.toLowerCase().split(/[-_]/)[0];
		return language && model.languages.includes(language)
			? language
			: undefined;
	};
	const asked = known(requested);
	if (asked) return asked;
	if (model.detectsLanguage) return undefined;
	return known(appLocale) ?? "en";
}
