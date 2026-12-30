import { describe, expect, mock, test } from "bun:test";
import type { ComposerActionContext } from "@dolphin/chat-ui/PromptInput";
import { APP_COMMANDS, type AppCommandContext } from "./appCommands";

const NOOP = () => {};

function availableNames(context: AppCommandContext): string[] {
	return APP_COMMANDS.filter((command) => command.available(context)).map(
		(command) => command.name,
	);
}

function listedNames(context: AppCommandContext): string[] {
	return APP_COMMANDS.filter(
		(command) =>
			command.available(context) && (command.listed?.(context) ?? true),
	).map((command) => command.name);
}

function command(name: string) {
	const found = APP_COMMANDS.find((entry) => entry.name === name);
	if (!found) throw new Error(`no /${name}`);
	return found;
}

const COMPOSER: ComposerActionContext = {
	insertChip: NOOP,
	attachFiles: NOOP,
	openPanel: NOOP,
	query: "",
};

describe("APP_COMMANDS", () => {
	test("offers a command only when the chat can carry it out", () => {
		expect(availableNames({})).toEqual(["attach"]);
		expect(
			listedNames({
				newChat: NOOP,
				clearChat: NOOP,
				openModelPicker: NOOP,
				fast: { on: false, set: NOOP },
				plan: { active: false, enter: NOOP, leave: NOOP },
				fork: { targets: ["workspace"], run: NOOP },
				openHistory: NOOP,
				openMcp: NOOP,
				openStatus: NOOP,
				openFind: NOOP,
				createAutomation: NOOP,
			}),
		).toEqual([
			"new",
			"clear",
			"model",
			"fast",
			"plan",
			"fork",
			"resume",
			"mcp",
			"status",
			"find",
			"attach",
			"automation",
		]);
		const inPlan = { plan: { active: true, enter: NOOP, leave: NOOP } };
		expect(availableNames(inPlan)).toEqual(["plan", "default", "attach"]);
		expect(listedNames(inPlan)).toEqual(["default", "attach"]);
	});

	test("runs with parsed arguments and refuses ones it does not take", () => {
		const set = mock((_on: boolean) => {});
		const run = mock((_target: string) => {});
		const createAutomation = mock((_prompt: string) => {});
		const context: AppCommandContext = {
			newChat: NOOP,
			fast: { on: true, set },
			fork: { targets: ["workspace", "worktree"], run },
			createAutomation,
		};
		expect(command("fast").run(context, "", COMPOSER)).toBe("done");
		expect(set).toHaveBeenLastCalledWith(false);
		expect(command("fork").run(context, "worktree", COMPOSER)).toBe("done");
		expect(run).toHaveBeenLastCalledWith("worktree");
		expect(command("automation").run(context, "check CI", COMPOSER)).toBe(
			"done",
		);
		expect(createAutomation).toHaveBeenLastCalledWith("check CI");
		expect(command("new").run(context, "please", COMPOSER)).toBe("bad-args");
		expect(command("automation").run(context, "", COMPOSER)).toBe("bad-args");
		expect(command("fast").run(context, "faster", COMPOSER)).toBe("bad-args");
	});

	test("/clear and /reset empty this chat instead of opening another", () => {
		const clearChat = mock(() => {});
		const newChat = mock(() => {});
		const context: AppCommandContext = { clearChat, newChat };
		expect(command("clear").aliases).toEqual(["reset"]);
		expect(command("new").aliases).toBeUndefined();
		expect(command("clear").run(context, "", COMPOSER)).toBe("done");
		expect(clearChat).toHaveBeenCalledTimes(1);
		expect(newChat).not.toHaveBeenCalled();
		expect(command("clear").run(context, "all", COMPOSER)).toBe("bad-args");
		expect(availableNames({ newChat })).not.toContain("clear");
	});

	test("explains an unavailable fast mode instead of passing /fast to the agent", () => {
		const explainUnavailable = mock(() => {});
		const context: AppCommandContext = { fast: { explainUnavailable } };
		expect(availableNames(context)).toContain("fast");
		expect(listedNames(context)).not.toContain("fast");
		expect(command("fast").run(context, "on", COMPOSER)).toBe("done");
		expect(explainUnavailable).toHaveBeenCalledTimes(1);
	});

	test("asks on the side with or without a question", () => {
		const askAside = mock((_question: string) => {});
		const btw = command("btw");
		expect(btw.aliases).toContain("side");
		expect(btw.available({})).toBe(false);
		expect(btw.run({ askAside }, "why Zod?", COMPOSER)).toBe("done");
		expect(askAside).toHaveBeenLastCalledWith("why Zod?");
		expect(btw.run({ askAside }, "", COMPOSER)).toBe("done");
		expect(askAside).toHaveBeenLastCalledWith("");
	});

	test("exports to a file unless told to copy", () => {
		const exportChat = mock((_target: string) => {});
		const run = (args: string) =>
			command("export").run({ exportChat }, args, COMPOSER);
		expect(run("")).toBe("done");
		expect(exportChat).toHaveBeenLastCalledWith("file");
		expect(run("copy")).toBe("done");
		expect(exportChat).toHaveBeenLastCalledWith("clipboard");
		expect(run("pdf")).toBe("bad-args");
		expect(exportChat).toHaveBeenCalledTimes(2);
	});

	test("opens the saved drafts and takes no arguments", () => {
		const openDrafts = mock(() => {});
		expect(command("drafts").run({ openDrafts }, "", COMPOSER)).toBe("done");
		expect(openDrafts).toHaveBeenCalledTimes(1);
		expect(command("drafts").run({ openDrafts }, "x", COMPOSER)).toBe(
			"bad-args",
		);
	});
});
