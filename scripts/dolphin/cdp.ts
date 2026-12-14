#!/usr/bin/env bun
/**
 * Drives the running dev desktop renderer over CDP.
 *
 *   bun scripts/dolphin/cdp.ts shot <out.png>        screenshot + route
 *   bun scripts/dolphin/cdp.ts eval "<expression>"   evaluate in the renderer
 *   bun scripts/dolphin/cdp.ts console [seconds]       reload, print errors and warnings
 *   bun scripts/dolphin/cdp.ts click "<text>"         mouse click on the control with that text
 *   bun scripts/dolphin/cdp.ts type "<text>"          type into the focused field
 *   bun scripts/dolphin/cdp.ts key <Enter|Escape|Tab|Arrow*|Home|End>   press a key in the focused field
 *
 * Env: RENDERER_REMOTE_DEBUG_PORT (default 9333), DESKTOP_VITE_PORT.
 */
import { writeFileSync } from "node:fs";

interface CdpTarget {
	type: string;
	url: string;
	webSocketDebuggerUrl: string;
}

const debugPort = process.env.RENDERER_REMOTE_DEBUG_PORT ?? "9333";
const vitePort = process.env.DESKTOP_VITE_PORT ?? "47105";

export async function connectRenderer() {
	const targets = (await (
		await fetch(`http://127.0.0.1:${debugPort}/json/list`)
	).json()) as CdpTarget[];
	const page = targets.find(
		(target) => target.type === "page" && target.url.includes(`:${vitePort}`),
	);
	if (!page) {
		throw new Error(
			`No renderer page on :${vitePort}. Targets: ${targets.map((t) => `${t.type} ${t.url}`).join(", ")}`,
		);
	}
	const ws = new WebSocket(page.webSocketDebuggerUrl);
	await new Promise((resolve, reject) => {
		ws.onopen = resolve;
		ws.onerror = reject;
	});
	let nextId = 1;
	const pending = new Map<number, (value: Record<string, unknown>) => void>();
	const listeners = new Set<(method: string, params: unknown) => void>();
	ws.onmessage = (event) => {
		const message = JSON.parse(String(event.data));
		if (message.id && pending.has(message.id)) {
			pending.get(message.id)?.(message);
			pending.delete(message.id);
		} else if (message.method) {
			for (const listener of listeners)
				listener(message.method, message.params);
		}
	};
	const send = (method: string, params: Record<string, unknown> = {}) =>
		new Promise<Record<string, unknown>>((resolve) => {
			const id = nextId++;
			pending.set(id, resolve);
			ws.send(JSON.stringify({ id, method, params }));
		});
	const evaluate = async (expression: string): Promise<unknown> => {
		const reply = (await send("Runtime.evaluate", {
			expression,
			awaitPromise: true,
			returnByValue: true,
		})) as {
			result?: { result?: { value?: unknown }; exceptionDetails?: unknown };
		};
		if (reply.result?.exceptionDetails) {
			throw new Error(JSON.stringify(reply.result.exceptionDetails));
		}
		return reply.result?.result?.value;
	};
	const onEvent = (listener: (method: string, params: unknown) => void) =>
		listeners.add(listener);
	return { page, send, evaluate, onEvent, close: () => ws.close() };
}

if (import.meta.main) {
	const [command, arg] = process.argv.slice(2);
	const cdp = await connectRenderer();
	try {
		if (command === "shot") {
			const reply = (await cdp.send("Page.captureScreenshot", {
				format: "png",
			})) as { result: { data: string } };
			writeFileSync(
				arg ?? "shot.png",
				Buffer.from(reply.result.data, "base64"),
			);
			const state = await cdp.evaluate(
				"JSON.stringify({ href: location.href, title: document.title, w: innerWidth, h: innerHeight })",
			);
			console.log(state);
		} else if (command === "eval") {
			console.log(JSON.stringify(await cdp.evaluate(arg ?? "1")));
		} else if (command === "type") {
			await cdp.send("Input.insertText", { text: arg ?? "" });
			console.log(
				await cdp.evaluate(
					"document.activeElement?.value ?? document.activeElement?.textContent",
				),
			);
		} else if (command === "key") {
			await pressKey(cdp, arg ?? "Enter");
		} else if (command === "click") {
			console.log(await clickByText(cdp, arg ?? ""));
		} else if (command === "console") {
			const problems = await collectConsoleProblems(cdp, Number(arg ?? 20));
			console.log(
				problems.length ? problems.join("\n") : "sin errores ni avisos",
			);
		} else {
			throw new Error(
				"usage: cdp.ts shot <out.png> | eval <expression> | console [seconds] | click <text> | type <text>",
			);
		}
	} finally {
		cdp.close();
	}
	process.exit(0);
}

type Renderer = Awaited<ReturnType<typeof connectRenderer>>;

async function collectConsoleProblems(
	cdp: Renderer,
	seconds: number,
): Promise<string[]> {
	const problems: string[] = [];
	cdp.onEvent((method, params) => {
		if (method === "Runtime.consoleAPICalled") {
			const { type, args } = params as {
				type: string;
				args: { value?: unknown; description?: string }[];
			};
			if (type !== "error" && type !== "warning") return;
			const text = args
				.map((a) => a.description ?? String(a.value ?? ""))
				.join(" ");
			problems.push(`[${type}] ${text.slice(0, 400)}`);
		} else if (method === "Runtime.exceptionThrown") {
			const { exceptionDetails } = params as {
				exceptionDetails: {
					text: string;
					exception?: { description?: string };
				};
			};
			const text =
				exceptionDetails.exception?.description ?? exceptionDetails.text;
			problems.push(`[exception] ${text.slice(0, 400)}`);
		}
	});
	await cdp.send("Runtime.enable");
	await cdp.send("Page.enable");
	await cdp.send("Page.reload");
	await Bun.sleep(seconds * 1000);
	return problems;
}

export async function clickByText(
	cdp: Renderer,
	text: string,
): Promise<string> {
	const box = (await cdp.evaluate(`(() => {
		const wanted = ${JSON.stringify(text)}.toLowerCase();
		const controls = [...document.querySelectorAll('button, a, [role=button], [role=menuitem], [role=menuitemradio], [role=option], [role=tab], [role=combobox], [aria-haspopup], input, textarea')];
		const label = (el) => (el.getAttribute('aria-label') || el.textContent || el.getAttribute('placeholder') || '').trim().toLowerCase();
		const leaf = () => [...document.querySelectorAll('body *')].find((e) => e.childElementCount === 0 && label(e) === wanted && getComputedStyle(e).cursor === 'pointer');
		const el = controls.find((c) => label(c) === wanted) ?? controls.find((c) => label(c).includes(wanted)) ?? leaf();
		if (!el) return null;
		el.scrollIntoView({ block: 'center', inline: 'center' });
		const r = el.getBoundingClientRect();
		return { x: r.x + r.width / 2, y: r.y + r.height / 2, label: label(el).slice(0, 60) };
	})()`)) as { x: number; y: number; label: string } | null;
	if (!box) throw new Error(`No control with text "${text}"`);
	for (const type of ["mouseMoved", "mousePressed", "mouseReleased"]) {
		await cdp.send("Input.dispatchMouseEvent", {
			type,
			x: box.x,
			y: box.y,
			button: "left",
			clickCount: 1,
		});
	}
	return `clic en "${box.label}" (${Math.round(box.x)}, ${Math.round(box.y)})`;
}

export async function pressKey(cdp: Renderer, key: string): Promise<void> {
	const KEYS: Record<string, { code: string; keyCode: number; text?: string }> =
		{
			Enter: { code: "Enter", keyCode: 13, text: "\r" },
			Escape: { code: "Escape", keyCode: 27 },
			Tab: { code: "Tab", keyCode: 9, text: "\t" },
			ArrowLeft: { code: "ArrowLeft", keyCode: 37 },
			ArrowUp: { code: "ArrowUp", keyCode: 38 },
			ArrowRight: { code: "ArrowRight", keyCode: 39 },
			ArrowDown: { code: "ArrowDown", keyCode: 40 },
			Home: { code: "Home", keyCode: 36 },
			End: { code: "End", keyCode: 35 },
			Backspace: { code: "Backspace", keyCode: 8 },
		};
	const spec = KEYS[key];
	if (!spec) throw new Error(`Unknown key "${key}"`);
	const base = { key, code: spec.code, windowsVirtualKeyCode: spec.keyCode };
	await cdp.send("Input.dispatchKeyEvent", {
		type: "keyDown",
		...base,
		...(spec.text ? { text: spec.text } : {}),
	});
	await cdp.send("Input.dispatchKeyEvent", { type: "keyUp", ...base });
}
