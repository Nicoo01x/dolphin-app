import { chatBackdrop } from "renderer/assets/chat-backdrops/chat-backdrops";
import {
	useChatBackdropId,
	useChatBackdropVeil,
} from "renderer/stores/chat-backdrop";

export function ChatBackdrop() {
	const backdrop = chatBackdrop(useChatBackdropId());
	const veil = useChatBackdropVeil();
	if (!backdrop) return null;
	return (
		<div
			aria-hidden="true"
			className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"
			data-chat-backdrop={backdrop.id}
		>
			<img
				alt=""
				className="size-full select-none object-cover object-[center_58%]"
				decoding="async"
				draggable={false}
				src={backdrop.url}
			/>
			<div
				className="absolute inset-0 bg-background"
				style={{ opacity: veil }}
			/>
		</div>
	);
}
