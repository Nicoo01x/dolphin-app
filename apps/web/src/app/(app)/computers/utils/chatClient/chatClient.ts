import type { SessionClient, StreamSocket } from "@dolphin/chat/client";
import {
	chatTransportFromTrpc,
	createSessionClient,
} from "@dolphin/chat/client";
import type { ChatRouter, ChatRouterOutputs } from "@dolphin/chat-runtime";
import { createTRPCClient, httpLink, type TRPCClient } from "@trpc/client";
import { getAuthToken } from "@/trpc/auth-token";
import { deadlineFetch, hostAuthHeaders } from "../hostClient";

export type ComputerChat = ChatRouterOutputs["listSessions"][number];

const clients = new Map<string, TRPCClient<ChatRouter>>();

export function getChatRouterClient(hostUrl: string): TRPCClient<ChatRouter> {
	const cached = clients.get(hostUrl);
	if (cached) return cached;
	const client = createTRPCClient<ChatRouter>({
		links: [
			httpLink({
				url: `${hostUrl}/chat-v3/trpc`,
				fetch: deadlineFetch,
				headers: hostAuthHeaders,
			}),
		],
	});
	clients.set(hostUrl, client);
	return client;
}

/**
 * The shared client dials synchronously, but the relay token is fetched and
 * must be fresh on every redial. This socket stands in until the signed URL
 * exists, then forwards to the real one.
 */
function createSignedSocket(url: string): StreamSocket {
	let inner: WebSocket | null = null;
	let closed = false;
	const socket: StreamSocket = {
		onopen: null,
		onmessage: null,
		onclose: null,
		onerror: null,
		close() {
			closed = true;
			inner?.close();
		},
	};
	const emit = (handler: StreamSocket["onopen"], event?: { data: unknown }) =>
		(handler as ((event?: { data: unknown }) => void) | null)?.(event);

	getAuthToken().then(
		(token) => {
			if (closed) return;
			const separator = url.includes("?") ? "&" : "?";
			const ws = new WebSocket(
				`${url.replace(/^http/, "ws")}${separator}token=${encodeURIComponent(token)}`,
			);
			inner = ws;
			ws.onopen = () => emit(socket.onopen);
			ws.onmessage = (event) => emit(socket.onmessage, { data: event.data });
			ws.onerror = () => emit(socket.onerror);
			ws.onclose = () => emit(socket.onclose);
		},
		() => {
			if (!closed) emit(socket.onclose);
		},
	);
	return socket;
}

export function createChatClient(
	hostUrl: string,
	sessionId: string,
): SessionClient {
	return createSessionClient({
		sessionId,
		transport: chatTransportFromTrpc(getChatRouterClient(hostUrl)),
		streamBaseUrl: `${hostUrl}/chat-v3`,
		createSocket: createSignedSocket,
	});
}
