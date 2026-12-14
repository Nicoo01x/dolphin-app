import { describe, expect, test } from "bun:test";
import type { Tool } from "@modelcontextprotocol/sdk/types.js";
import { at } from "../../../../test/at";
import {
	accountArgName,
	accountInstructions,
	accountLabel,
	chooseAccount,
	withAccountArgument,
	withoutStaleAccountArgument,
} from "./account-argument";

const work = { connectionId: "id-work", userLabel: "work" };
const personal = { connectionId: "id-personal", userLabel: "sara@gmail.com" };
const accounts = [work, personal];

function everywhere(
	tools: readonly Tool[],
	refs: readonly { connectionId: string }[] = accounts,
): Map<string, typeof accounts> {
	return new Map(tools.map((t) => [t.name, refs as typeof accounts]));
}

function tool(overrides: Partial<Tool> = {}): Tool {
	return {
		name: "send_email",
		description: "Sends a new email immediately",
		inputSchema: {
			type: "object",
			properties: { body: { type: "string" } },
			required: ["body"],
		},
		...overrides,
	} as Tool;
}

describe("accountLabel", () => {
	test("is the provider's label, or the id when there is none", () => {
		expect(accountLabel(personal)).toBe("sara@gmail.com");
		expect(accountLabel({ connectionId: "id-bare" })).toBe("id-bare");
	});

	test("joins both labels, so two accounts of one person stay distinct", () => {
		const first = accountLabel({
			connectionId: "a",
			userLabel: "Hugo",
			accountLabel: "hugo@tegon.ai",
		});
		const second = accountLabel({
			connectionId: "b",
			userLabel: "Hugo",
			accountLabel: "hugo@odolphin.tech",
		});

		expect(first).toBe("Hugo · hugo@tegon.ai");
		expect(second).toBe("Hugo · hugo@odolphin.tech");
		expect(first).not.toBe(second);
	});

	test("does not say the same word twice when a provider repeats it", () => {
		expect(
			accountLabel({
				connectionId: "a",
				userLabel: "me@gmail.com",
				accountLabel: "me@gmail.com",
			}),
		).toBe("me@gmail.com");
	});
});

describe("accountArgName", () => {
	test("is dolphin_account when nothing upstream claims it", () => {
		expect(accountArgName([tool()])).toBe("dolphin_account");
	});

	test("falls back when a vendor tool already has that property", () => {
		const colliding = tool({
			inputSchema: {
				type: "object",
				properties: { dolphin_account: { type: "string" } },
			},
		});
		expect(accountArgName([colliding])).toBe("dolphin_account_id");
	});

	test("picks a numbered name when a vendor owns both", () => {
		const both: Tool = {
			name: "both",
			inputSchema: {
				type: "object",
				properties: {
					dolphin_account: { type: "string" },
					dolphin_account_id: { type: "string" },
				},
			},
		};
		expect(accountArgName([both])).toBe("dolphin_account_2");
	});

	test("is chosen once for the whole server, not per tool", () => {
		const colliding = tool({
			name: "other",
			inputSchema: {
				type: "object",
				properties: { dolphin_account: { type: "string" } },
			},
		});
		expect(accountArgName([tool(), colliding])).toBe("dolphin_account_id");
	});
});

describe("withAccountArgument", () => {
	test("adds a required enum of the account ids and keeps the rest", () => {
		const injected = at(
			withAccountArgument([tool()], everywhere([tool()]), "dolphin_account"),
		);
		const properties = injected.inputSchema.properties as Record<
			string,
			Record<string, unknown>
		>;

		expect(properties.dolphin_account?.enum).toEqual([
			"id-work",
			"id-personal",
		]);
		expect(properties.body).toEqual({ type: "string" });
		expect(injected.inputSchema.required).toEqual(["body", "dolphin_account"]);
	});

	test("names each account in the description so its label can be matched", () => {
		const injected = at(
			withAccountArgument([tool()], everywhere([tool()]), "dolphin_account"),
		);
		const description = (
			injected.inputSchema.properties as Record<string, { description: string }>
		).dolphin_account?.description;

		expect(description).toContain("id-work (work)");
		expect(description).toContain("id-personal (sara@gmail.com)");
	});

	test("gives a tool with no properties block one", () => {
		const bare = tool({ inputSchema: { type: "object" } });
		const injected = at(
			withAccountArgument([bare], everywhere([bare]), "dolphin_account"),
		);

		expect(injected.inputSchema.properties).toHaveProperty("dolphin_account");
		expect(injected.inputSchema.required).toEqual(["dolphin_account"]);
	});

	test("preserves additionalProperties: false", () => {
		const strict = tool({
			inputSchema: {
				type: "object",
				properties: {},
				additionalProperties: false,
			},
		});
		const injected = at(
			withAccountArgument([strict], everywhere([strict]), "dolphin_account"),
		);

		expect(injected.inputSchema.additionalProperties).toBe(false);
		expect(injected.inputSchema.properties).toHaveProperty("dolphin_account");
	});

	test("offers a tool only to the accounts that have it", () => {
		const shared = tool();
		const exclusive = tool({ name: "admin_only" });
		const byTool = new Map([
			[shared.name, accounts],
			[exclusive.name, [personal]],
		]);

		const tools = withAccountArgument(
			[shared, exclusive],
			byTool,
			"dolphin_account",
		);
		const first = at(tools, 0);
		const second = at(tools, 1);
		const enumOf = (t: Tool) =>
			(t.inputSchema.properties as Record<string, { enum: string[] }>)
				.dolphin_account?.enum;

		expect(enumOf(first)).toEqual(["id-work", "id-personal"]);
		expect(enumOf(second)).toEqual(["id-personal"]);
	});

	test("leaves a tool alone when no account claims it", () => {
		const orphan = tool({ name: "orphan" });

		const injected = at(
			withAccountArgument([orphan], new Map(), "dolphin_account"),
		);

		expect(injected.inputSchema.properties).not.toHaveProperty(
			"dolphin_account",
		);
		expect(injected.inputSchema.required).toEqual(["body"]);
	});

	test("does not add the argument twice when required already lists it", () => {
		const once = withAccountArgument(
			[tool()],
			everywhere([tool()]),
			"dolphin_account",
		);
		const twice = withAccountArgument(
			once,
			everywhere(once),
			"dolphin_account",
		);

		expect(at(twice).inputSchema.required).toEqual(["body", "dolphin_account"]);
	});
});

describe("accountInstructions", () => {
	test("counts the accounts and lists their ids", () => {
		const text = accountInstructions("google", accounts);

		expect(text).toContain("google is connected to 2 accounts");
		expect(text).not.toContain("dolphin_account");
		expect(text).toContain("work — id-work");
	});
});

describe("chooseAccount", () => {
	test("accepts an id and strips the argument from what is forwarded", () => {
		const choice = chooseAccount(
			"google",
			accounts,
			{
				dolphin_account: "id-personal",
				body: "hello",
			},
			"dolphin_account",
		);

		expect(choice).toEqual({
			ok: true,
			connectionId: "id-personal",
			rest: { body: "hello" },
		});
	});

	test('accepts the label, so a model writing "work" does not burn a turn', () => {
		const choice = chooseAccount(
			"google",
			accounts,
			{
				dolphin_account: "work",
			},
			"dolphin_account",
		);

		expect(choice).toMatchObject({ ok: true, connectionId: "id-work" });
	});

	test("accepts the provider label too", () => {
		const choice = chooseAccount(
			"google",
			accounts,
			{
				dolphin_account: "sara@gmail.com",
			},
			"dolphin_account",
		);

		expect(choice).toMatchObject({ ok: true, connectionId: "id-personal" });
	});

	test("reads the fallback name when that is the one advertised", () => {
		const choice = chooseAccount(
			"google",
			accounts,
			{ dolphin_account_id: "id-work", to: "a@example.com" },
			"dolphin_account_id",
		);

		expect(choice).toEqual({
			ok: true,
			connectionId: "id-work",
			rest: { to: "a@example.com" },
		});
	});

	test("a missing argument lists the choices", () => {
		const choice = chooseAccount(
			"google",
			accounts,
			{ body: "hello" },
			"dolphin_account",
		);

		expect(choice.ok).toBe(false);
		if (choice.ok) return;
		expect(choice.message).toContain("2 connected accounts");
		expect(choice.message).toContain("id-work (work)");
		expect(choice.message).toContain("pass dolphin_account");
	});

	test("an unknown id lists the choices rather than guessing", () => {
		const choice = chooseAccount(
			"google",
			accounts,
			{
				dolphin_account: "id-nope",
			},
			"dolphin_account",
		);

		expect(choice.ok).toBe(false);
		if (choice.ok) return;
		expect(choice.message).toContain("is not a connected google account");
		expect(choice.message).toContain("id-personal");
	});

	test("an empty string is a missing argument, not an unknown account", () => {
		const choice = chooseAccount(
			"google",
			accounts,
			{
				dolphin_account: "",
			},
			"dolphin_account",
		);

		expect(choice.ok).toBe(false);
		if (choice.ok) return;
		expect(choice.message).toContain("pass dolphin_account");
	});
});

describe("chooseAccount with a vendor-owned dolphin_account", () => {
	test("only the advertised name is read and the vendor's argument is forwarded", () => {
		const choice = chooseAccount(
			"google",
			accounts,
			{
				dolphin_account: "ACC-123",
				dolphin_account_id: "id-work",
				body: "hi",
			},
			"dolphin_account_id",
		);

		expect(choice).toEqual({
			ok: true,
			connectionId: "id-work",
			rest: { dolphin_account: "ACC-123", body: "hi" },
		});
	});
});

describe("chooseAccount with two accounts sharing a label", () => {
	const twins = [
		{ connectionId: "id-a", userLabel: "Hugo" },
		{ connectionId: "id-b", userLabel: "Hugo" },
	];

	test("an ambiguous label is refused rather than bound to either", () => {
		const choice = chooseAccount(
			"slack",
			twins,
			{
				dolphin_account: "hugo",
			},
			"dolphin_account",
		);

		expect(choice.ok).toBe(false);
		if (choice.ok) return;
		expect(choice.message).toContain("matches 2 slack accounts");
		expect(choice.message).toContain("id-a");
		expect(choice.message).toContain("id-b");
	});

	test("the id still resolves exactly one of them", () => {
		expect(
			chooseAccount(
				"slack",
				twins,
				{ dolphin_account: "id-b" },
				"dolphin_account",
			),
		).toEqual({ ok: true, connectionId: "id-b", rest: {} });
	});
});

describe("withoutStaleAccountArgument", () => {
	test("strips the argument when it names the only account", () => {
		expect(
			withoutStaleAccountArgument(
				{
					dolphin_account: "9fc31e2d-a7f0-4c0a-88e7-4af0dbf3f079",
					body: "hi",
				},
				["9fc31e2d-a7f0-4c0a-88e7-4af0dbf3f079"],
				new Set(),
			),
		).toEqual({ ok: true, args: { body: "hi" } });
	});

	test("refuses an id that is no longer connected", () => {
		const checked = withoutStaleAccountArgument(
			{ dolphin_account: "11111111-2222-4333-8444-555555555555" },
			["9fc31e2d-a7f0-4c0a-88e7-4af0dbf3f079"],
			new Set(),
		);

		expect(checked.ok).toBe(false);
		if (checked.ok) return;
		expect(checked.message).toContain("retry without dolphin_account");
	});

	test("refuses a stale label instead of running under the remaining account", () => {
		const checked = withoutStaleAccountArgument(
			{ dolphin_account: "work", body: "hi" },
			["9fc31e2d-a7f0-4c0a-88e7-4af0dbf3f079"],
			new Set(),
		);

		expect(checked.ok).toBe(false);
	});

	test("accepts the remaining account's own label", () => {
		expect(
			withoutStaleAccountArgument(
				{ dolphin_account: "Work", body: "hi" },
				["9fc31e2d-a7f0-4c0a-88e7-4af0dbf3f079", "work"],
				new Set(),
			),
		).toEqual({ ok: true, args: { body: "hi" } });
	});

	test("leaves a value alone when the called tool declares that property", () => {
		expect(
			withoutStaleAccountArgument(
				{ dolphin_account: "ACC-123", body: "hi" },
				["9fc31e2d-a7f0-4c0a-88e7-4af0dbf3f079"],
				new Set(["dolphin_account"]),
			),
		).toEqual({
			ok: true,
			args: { dolphin_account: "ACC-123", body: "hi" },
		});
	});
});
