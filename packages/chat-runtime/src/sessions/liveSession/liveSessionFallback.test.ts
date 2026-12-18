import { describe, expect, test } from "bun:test";
import { randomUUID } from "node:crypto";
import { CONTINUE_PROMPT, emptySnapshot, reduceMany } from "@dolphin/chat/core";
import type {
	Notice,
	SessionConfigOption,
	TurnFailureKind,
	UserMessage,
} from "@dolphin/chat/protocol";
import type { FakeHarnessScript } from "../../harness/fake";
import { FakeHarness } from "../../harness/fake";
import type { ChatRuntime } from "../../index";
import { agentMessage, turn } from "../../testing/fixtures";
import { createTestRuntime } from "../../testing/testRuntime";
import {
	FAKE_HARNESS,
	journalEnvelopes,
	waitFor,
} from "../../testing/testUtils";
import type { HarnessRegistry } from "../registry";
import type { ModelFallback } from "./modelFallback";

const MODEL_OPTION: SessionConfigOption = {
	id: "model",
	label: "Model",
	category: "model",
	currentValue: "opus",
	options: [
		{ id: "opus", label: "Opus" },
		{ id: "sonnet", label: "Sonnet" },
		{ id: "haiku", label: "Haiku" },
	],
};

const START: FakeHarnessScript["start"] = [
	{
		kind: "session",
		session: { status: "idle", configOptions: [MODEL_OPTION] },
	},
];

function failing(
	kind: TurnFailureKind,
	id = "t1",
): FakeHarnessScript["turns"][number] {
	return [
		{ kind: "turn", turn: turn(id) },
		{
			kind: "turn",
			turn: turn(id, {
				status: "failed",
				error: { message: "the model failed", kind },
				completedAtMs: 2,
			}),
		},
		{ kind: "session", session: { status: "idle" } },
	];
}

const COMPLETED: FakeHarnessScript["turns"][number] = [
	{ kind: "turn", turn: turn("t2") },
	{ kind: "item", item: agentMessage("a2", "done"), turnId: "t2" },
	{ kind: "turn", turn: turn("t2", { status: "completed", completedAtMs: 4 }) },
	{ kind: "session", session: { status: "idle" } },
];

/** A fake agent whose model picker refuses the models in `refuse`. */
class SwitchingHarness extends FakeHarness {
	readonly switches: string[] = [];

	constructor(
		script: FakeHarnessScript,
		private readonly refuse: ReadonlySet<string>,
	) {
		super(script);
	}

	async setConfigOption(configId: string, value: string): Promise<boolean> {
		if (configId !== "model") return true;
		if (this.refuse.has(value)) return false;
		this.switches.push(value);
		return true;
	}
}

function chainFallback(chain: string[]): {
	fallback: ModelFallback;
	marked: [string, string][];
} {
	const marked: [string, string][] = [];
	return {
		marked,
		fallback: {
			movesOn: (kind) =>
				["usage_limit", "auth", "network", "rate_limit"].includes(kind ?? ""),
			next: ({ failedModel, tried }) =>
				chain
					.map((model) => ({ model }))
					.find(
						(step) => step.model !== failedModel && !tried.has(step.model),
					) ?? null,
			markFailed: (model, kind) => {
				marked.push([model, kind]);
			},
			isPricier: (_from, to) => to === "haiku",
		},
	};
}

function startSession(input: {
	turns: FakeHarnessScript["turns"];
	chain: string[];
	refuse?: string[];
}): {
	runtime: ChatRuntime;
	sessionId: string;
	adapter: () => SwitchingHarness;
	marked: [string, string][];
} {
	const adapters: SwitchingHarness[] = [];
	const harnesses: HarnessRegistry = new Map([
		[
			FAKE_HARNESS,
			() => {
				const adapter = new SwitchingHarness(
					{ start: START, turns: input.turns },
					new Set(input.refuse ?? []),
				);
				adapters.push(adapter);
				return adapter;
			},
		],
	]);
	const { fallback, marked } = chainFallback(input.chain);
	const runtime = createTestRuntime({
		harnesses,
		fallbackFor: () => fallback,
	});
	const { sessionId } = runtime.commands.createSession({
		commandId: randomUUID(),
		scopeId: "workspace-1",
		harness: FAKE_HARNESS,
		cwd: "/tmp/workspace",
	});
	return {
		runtime,
		sessionId,
		marked,
		adapter: () => {
			const adapter = adapters[0];
			if (!adapter) throw new Error("no adapter yet");
			return adapter;
		},
	};
}

function sendPrompt(runtime: ChatRuntime, sessionId: string, text: string) {
	return runtime.commands.prompt({
		commandId: randomUUID(),
		sessionId,
		clientId: `client-${text}`,
		content: [{ type: "text", text }],
	});
}

function notices(runtime: ChatRuntime, sessionId: string): Notice[] {
	const snapshot = reduceMany(
		emptySnapshot(),
		journalEnvelopes(runtime, sessionId),
	);
	return [...snapshot.items.values()]
		.map((entry) => entry.item)
		.filter(
			(item): item is Notice =>
				item.kind === "notice" && (item as Notice).modelSwitch !== undefined,
		);
}

function deliveredTexts(runtime: ChatRuntime, sessionId: string): string[] {
	const seen = new Map<string, UserMessage>();
	for (const envelope of journalEnvelopes(runtime, sessionId)) {
		const event = envelope.event;
		if (event.type === "item" && event.item.kind === "user_message") {
			seen.set(event.item.id, event.item as UserMessage);
		}
	}
	return [...seen.values()]
		.filter((item) => !item.queued && !item.discarded)
		.map((item) =>
			item.content.map((c) => (c.type === "text" ? c.text : "")).join(""),
		);
}

describe("LiveSession model fallback", () => {
	test("a usage limit moves to the next model and continues the conversation", async () => {
		const { runtime, sessionId, adapter, marked } = startSession({
			turns: [failing("usage_limit"), COMPLETED],
			chain: ["opus", "sonnet", "haiku"],
		});
		sendPrompt(runtime, sessionId, "first");
		await waitFor(() => deliveredTexts(runtime, sessionId).length === 2);

		expect(adapter().switches).toEqual(["sonnet"]);
		expect(marked).toContainEqual(["opus", "usage_limit"]);
		expect(deliveredTexts(runtime, sessionId)).toEqual([
			"first",
			CONTINUE_PROMPT,
		]);
		const [notice] = notices(runtime, sessionId);
		expect(notice?.modelSwitch).toEqual({
			fromModel: "Opus",
			toModel: "Sonnet",
			reason: "usage_limit",
		});
		expect(notice?.text).toContain("usage limit");
	});

	test("failures another model would repeat never move on", async () => {
		const { runtime, sessionId, adapter } = startSession({
			turns: [failing("context_too_long")],
			chain: ["opus", "sonnet"],
		});
		sendPrompt(runtime, sessionId, "first");
		await waitFor(
			() =>
				reduceMany(
					emptySnapshot(),
					journalEnvelopes(runtime, sessionId),
				).turns.get("t1")?.status === "failed",
		);
		await Bun.sleep(20);
		expect(adapter().switches).toEqual([]);
		expect(notices(runtime, sessionId)).toEqual([]);
		expect(deliveredTexts(runtime, sessionId)).toEqual(["first"]);
	});

	test("a model the agent refuses is skipped for the next one", async () => {
		const { runtime, sessionId, adapter, marked } = startSession({
			turns: [failing("network"), COMPLETED],
			chain: ["opus", "sonnet", "haiku"],
			refuse: ["sonnet"],
		});
		sendPrompt(runtime, sessionId, "first");
		await waitFor(() => deliveredTexts(runtime, sessionId).length === 2);
		expect(adapter().switches).toEqual(["haiku"]);
		expect(marked).toContainEqual(["sonnet", "network"]);
		expect(notices(runtime, sessionId)[0]?.modelSwitch?.pricier).toBe(true);
	});

	test("a sign-in failure tries one other model, not the whole chain", async () => {
		const { runtime, sessionId, adapter, marked } = startSession({
			turns: [failing("auth"), failing("auth", "t2")],
			chain: ["opus", "sonnet", "haiku"],
		});
		sendPrompt(runtime, sessionId, "first");
		await waitFor(
			() =>
				reduceMany(
					emptySnapshot(),
					journalEnvelopes(runtime, sessionId),
				).turns.get("t2")?.status === "failed",
		);
		await Bun.sleep(20);
		expect(adapter().switches).toEqual(["sonnet"]);
		expect(marked).toEqual([["opus", "auth"]]);
		expect(deliveredTexts(runtime, sessionId)).toEqual([
			"first",
			CONTINUE_PROMPT,
		]);
	});

	test("a spent chain leaves the failure to the usual handling", async () => {
		const { runtime, sessionId, adapter } = startSession({
			turns: [failing("auth")],
			chain: ["opus"],
		});
		sendPrompt(runtime, sessionId, "first");
		await waitFor(
			() =>
				reduceMany(
					emptySnapshot(),
					journalEnvelopes(runtime, sessionId),
				).turns.get("t1")?.status === "failed",
		);
		await Bun.sleep(20);
		expect(adapter().switches).toEqual([]);
		expect(deliveredTexts(runtime, sessionId)).toEqual(["first"]);
	});
});
