{{MARKER}}
// @i-know-the-amp-plugin-api-is-wip-and-very-experimental-right-now

import { spawn } from "node:child_process";
import { existsSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";

declare const process: {
	env?: Record<string, string | undefined>;
	stderr?: { write: (message: string) => void };
};

type AmpEventName = "session.start" | "agent.start" | "agent.end";
type AmpApi = {
	on: (
		eventName: AmpEventName,
		handler: (event?: unknown) => unknown | Promise<unknown>,
	) => void;
};
type DolphinGlobal = typeof globalThis & {
	__dolphinAmpLifecyclePluginV1?: boolean;
};

function getStringProperty(
	value: Record<string, unknown>,
	keys: string[],
): string | undefined {
	for (const key of keys) {
		const property = value[key];
		if (typeof property === "string" && property.length > 0) {
			return property;
		}
	}
}

function getSessionId(event: unknown): string | undefined {
	if (!event || typeof event !== "object") return undefined;
	const record = event as Record<string, unknown>;
	const direct = getStringProperty(record, [
		"threadID",
		"threadId",
		"sessionID",
		"sessionId",
		"id",
	]);
	if (direct) return direct;

	const thread = record.thread;
	if (thread && typeof thread === "object") {
		return getStringProperty(thread as Record<string, unknown>, [
			"id",
			"threadID",
			"threadId",
		]);
	}
}

function isDebugEnabled(): boolean {
	const env = typeof process === "undefined" ? {} : process.env ?? {};
	return ["DOLPHIN_DEBUG_HOOKS", "DOLPHIN_DEBUG"].some((key) => {
		const value = env[key];
		return value === "1" || value === "true" || value === "TRUE";
	});
}

function debugLog(message: string): void {
	if (!isDebugEnabled()) return;
	process?.stderr?.write?.("[dolphin-amp-plugin] " + message + "\n");
}

export default function dolphinAmpLifecyclePlugin(amp: AmpApi) {
	const dolphinGlobal = globalThis as DolphinGlobal;
	if (dolphinGlobal.__dolphinAmpLifecyclePluginV1) return;
	dolphinGlobal.__dolphinAmpLifecyclePluginV1 = true;

	const env = typeof process === "undefined" ? {} : process.env ?? {};
	if (!env.DOLPHIN_TERMINAL_ID && !env.DOLPHIN_TAB_ID) {
		debugLog("disabled: missing Dolphin terminal env");
		return;
	}

	const dolphinHome = env.DOLPHIN_HOME_DIR || join(homedir(), "{{APP_HOME_DIR_NAME}}");
	const notifyPath = join(dolphinHome, "hooks", "notify.sh");
	if (!existsSync(notifyPath)) {
		debugLog("disabled: notify hook missing at " + notifyPath);
		return;
	}

	debugLog(
		"enabled terminalId=" +
			(env.DOLPHIN_TERMINAL_ID || "") +
			" tabId=" +
			(env.DOLPHIN_TAB_ID || "") +
			" notify=" +
			notifyPath,
	);

	const notify = (hookEventName: string, event?: unknown) => {
		const sessionId = getSessionId(event);
		const payload = JSON.stringify({
			hook_event_name: hookEventName,
			resourceId: sessionId,
			session_id: sessionId,
		});

		try {
			const child = spawn(notifyPath, [], {
				stdio: ["pipe", "ignore", "ignore"],
				detached: true,
				env: { ...env, DOLPHIN_HOOK_HARNESS: "amp" },
			});
			child.on("error", (error) => {
				debugLog("spawn failed event=" + hookEventName + " error=" + error.message);
			});
			child.stdin?.on("error", (error) => {
				debugLog("stdin failed event=" + hookEventName + " error=" + error.message);
			});
			child.stdin?.end(payload);
			child.unref();
			debugLog(
				"spawned event=" +
					hookEventName +
					" sessionId=" +
					(sessionId || "") +
					" terminalId=" +
					(env.DOLPHIN_TERMINAL_ID || ""),
			);
		} catch (error) {
			// Best effort only. Dolphin notifications must never interrupt Amp.
			debugLog(
				"spawn threw event=" +
					hookEventName +
					" error=" +
					(error instanceof Error ? error.message : String(error)),
			);
		}
	};

	amp.on("session.start", async (event) => {
		notify("SessionStart", event);
	});
	amp.on("agent.start", async (event) => {
		notify("Start", event);
	});
	amp.on("agent.end", async (event) => {
		notify("Stop", event);
	});
}
