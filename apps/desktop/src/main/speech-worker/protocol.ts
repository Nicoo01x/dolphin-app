export type SpeechWorkerRequest =
	| {
			kind: "load";
			id: number;
			path: string;
			backend: "auto" | "cpu";
			language?: string;
	  }
	| {
			kind: "transcribe";
			id: number;
			pcm: Float32Array;
			language?: string;
			vocabulary: string[];
	  };

export type SpeechWorkerReply =
	| { id: number; ok: true; text?: string; backend?: string }
	| { id: number; ok: false; message: string };
