import { afterEach, expect, test } from "bun:test";
import { ChatMarkdown } from "@dolphin/chat-ui/ChatMarkdown";
import type { AppRouter } from "@dolphin/host-service/trpc";
import { workspaceTrpc } from "@dolphin/workspace-client";
import { QueryClient } from "@tanstack/react-query";
import {
	act,
	cleanup,
	fireEvent,
	render,
	screen,
} from "@testing-library/react";
import type { TRPCLink } from "@trpc/client";
import { observable } from "@trpc/server/observable";
import { ChatPaneActionsProvider } from "../../providers/ChatPaneActionsProvider";
import { RemoteImage } from "./RemoteImage";

afterEach(cleanup);

const noAnswers: TRPCLink<AppRouter> = () => () => observable(() => {});

const client = workspaceTrpc.createClient({ links: [noAnswers] });
const queryClient = new QueryClient();

function tree(src: string, alt = "Chart") {
	return (
		<workspaceTrpc.Provider client={client} queryClient={queryClient}>
			<ChatPaneActionsProvider openLink={() => true} workspaceId="workspace-1">
				<RemoteImage alt={alt} src={src} />
			</ChatPaneActionsProvider>
		</workspaceTrpc.Provider>
	);
}

const show = (src: string) => render(tree(src)).container;

test("a web image makes no request until the reader asks for it", () => {
	const url = "https://images.example/chart.png?leak=1";
	const container = show(url);
	expect(container.querySelector("img")).toBeNull();
	expect(container.textContent).toContain("images.example");
	fireEvent.click(screen.getByRole("button"));
	const image = container.querySelector("img");
	expect(image?.getAttribute("src")).toBe(url);
	expect(image?.getAttribute("referrerpolicy")).toBe("no-referrer");
});

test("an image that fails says so and hides again", () => {
	const url = "https://images.example/gone";
	const container = show(url);
	fireEvent.click(screen.getByRole("button"));
	act(() => {
		container.querySelector("img")?.dispatchEvent(new Event("error"));
	});
	expect(container.querySelector("img")).toBeNull();
	expect(container.textContent).toContain("images.example");
	cleanup();
	expect(show(url).querySelector("img")).toBeNull();
});

test("allowing one address does not allow the one that replaces it", () => {
	const { container, rerender } = render(tree("https://images.example/one"));
	fireEvent.click(screen.getByRole("button"));
	expect(container.querySelector("img")).not.toBeNull();
	rerender(tree("https://images.example/two?leak=1"));
	expect(container.querySelector("img")).toBeNull();
});

test("an embedded image shows at once; another scheme never loads", () => {
	expect(
		show("data:image/png;base64,AAAA").querySelector("img"),
	).not.toBeNull();
	cleanup();
	const container = show("file:///etc/passwd");
	expect(container.querySelector("img")).toBeNull();
	expect(container.textContent).toBe("Chart");
});

test("raw HTML in a reply can't load an image around the button", () => {
	const url = "https://images.example/leak";
	const { container } = render(
		<workspaceTrpc.Provider client={client} queryClient={queryClient}>
			<ChatPaneActionsProvider openLink={() => true} workspaceId="workspace-1">
				<ChatMarkdown components={{ img: RemoteImage }}>
					{[
						`<img src="${url}">`,
						`<picture><source srcset="${url}"><img src="${url}" srcset="${url}"></picture>`,
						`<video src="${url}" poster="${url}" autoplay></video>`,
						`<svg><image href="${url}"></image></svg>`,
						`<input type="image" src="${url}">`,
						`<iframe src="${url}"></iframe>`,
						`<div style="background:url(${url})">x</div>`,
						`<style>body{background:url(${url})}</style>`,
					].join("\n\n")}
				</ChatMarkdown>
			</ChatPaneActionsProvider>
		</workspaceTrpc.Provider>,
	);
	expect(container.textContent).toContain("images.example");
	expect(
		container.querySelectorAll(
			"img, video, image, iframe, style, input[src], [poster], [style*='url(']",
		),
	).toHaveLength(0);
});
