import { afterEach, expect, test } from "bun:test";
import {
	type ComposerChip,
	PromptInput,
	type PromptInputHandle,
} from "@dolphin/chat-ui/PromptInput";
import type { AppRouter } from "@dolphin/host-service/trpc";
import { workspaceTrpc } from "@dolphin/workspace-client";
import { QueryClient } from "@tanstack/react-query";
import { act, cleanup, render } from "@testing-library/react";
import type { TRPCLink } from "@trpc/client";
import { observable } from "@trpc/server/observable";
import { usePastedKeys } from "./usePastedKeys";

afterEach(cleanup);

// Built at run time so secret scanners don't flag a made-up key.
const KEY = `ghp_${"aB3dEFgh1JkLmN0pQrStUvWxYz".repeat(2).slice(0, 36)}`;

function setup() {
	const stored: unknown[] = [];
	const link: TRPCLink<AppRouter> =
		() =>
		({ op }) =>
			observable((observer) => {
				stored.push(op.input);
				observer.next({ result: { data: { path: "/keys/1" } } });
				observer.complete();
			});
	const keys: { current: ReturnType<typeof usePastedKeys> | null } = {
		current: null,
	};
	const input: { current: PromptInputHandle | null } = { current: null };
	function Composer() {
		keys.current = usePastedKeys();
		return (
			<PromptInput
				chipForPaste={keys.current.chipsForPaste}
				commands={[]}
				mentionProviders={[]}
				ref={(instance) => {
					input.current = instance;
				}}
			/>
		);
	}
	const view = render(
		<workspaceTrpc.Provider
			client={workspaceTrpc.createClient({ links: [link] })}
			queryClient={new QueryClient()}
		>
			<Composer />
		</workspaceTrpc.Provider>,
	);
	return { view, keys, stored };
}

test("a pasted .env shows its keys as chips and the rest as text", async () => {
	const { view } = setup();
	const editable = view.container.querySelector(
		"[contenteditable]",
	) as HTMLElement;
	const data = new DataTransfer();
	data.setData("text/plain", `PORT=3000\nDEPLOY_TOKEN=${KEY}\nDEBUG=1`);
	await act(async () => {
		editable.focus();
		editable.dispatchEvent(
			new ClipboardEvent("paste", {
				clipboardData: data,
				bubbles: true,
				cancelable: true,
			}),
		);
	});
	const chips = [...view.container.querySelectorAll("[data-mention-chip]")];
	expect(chips.map((chip) => chip.textContent)).toEqual(["DEPLOY_TOKEN"]);
	expect(view.container.textContent).toContain("PORT=3000");
	expect(view.container.textContent).toContain("DEBUG=1");
	expect(view.container.innerHTML).not.toContain(KEY);
});

test("sending stores the key and leaves its file in the message", async () => {
	const { keys, stored } = setup();
	const [chip] = keys.current?.chipsForPaste(KEY) as ComposerChip[];
	if (!chip) throw new Error("no chip");
	const sent = await keys.current?.store(`Use ${chip.serialized} now`, [chip]);
	expect(stored).toEqual([{ value: KEY }]);
	expect(sent?.text).toBe(
		"Use GITHUB_TOKEN (saved in `/keys/1`; read it inside commands and never print it) now",
	);
	expect(sent?.text).toContain(sent?.chips[0]?.serialized ?? "missing");
});

test("a key from before a restart stops the message instead of leaking its marker", async () => {
	const { keys, stored } = setup();
	const chip = {
		label: "GITHUB_TOKEN",
		serialized: "{{GITHUB_TOKEN:gone}}",
		data: { keyId: "gone" },
	};
	expect(await keys.current?.store(chip.serialized, [chip])).toBeNull();
	expect(stored).toEqual([]);
});

test("a message without keys goes as it was", async () => {
	const { keys, stored } = setup();
	const link = { label: "acme", serialized: "https://acme.test" };
	expect(await keys.current?.store("Read https://acme.test", [link])).toEqual({
		text: "Read https://acme.test",
		chips: [link],
	});
	expect(stored).toEqual([]);
});
