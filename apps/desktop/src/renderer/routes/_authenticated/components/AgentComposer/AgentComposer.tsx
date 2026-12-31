import type {
	ComposerMentionProvider,
	PromptInputCommand,
	PromptInputHandle,
	PromptInputLocalFiles,
	PromptInputProps,
} from "@dolphin/chat-ui/PromptInput";
import { PromptInput } from "@dolphin/chat-ui/PromptInput";
import { useCallback, useMemo, useRef } from "react";
import { track } from "renderer/lib/analytics";
import { electronTrpcClient } from "renderer/lib/trpc-client";
import { EffortGlow } from "./components/EffortGlow";
import { useAttachmentPreview } from "./hooks/useAttachmentPreview";
import { useComposerDictation } from "./hooks/useComposerDictation";
import { useDictationHotkey } from "./hooks/useDictationHotkey";
import { usePageMentionProvider } from "./hooks/usePageMentionProvider";
import { usePluginMentionProvider } from "./hooks/usePluginMentionProvider";
import { useTrackerMentionProvider } from "./hooks/useTrackerMentionProvider";
import type { EffortGlowLevel } from "./utils/effortGlowLevel";

const NO_COMMANDS: PromptInputCommand[] = [];
const GLOW_RADIUS: Record<NonNullable<PromptInputProps["layout"]>, number> = {
	stacked: 16,
	inline: 22,
	field: 6,
};
const NO_PROVIDERS: ComposerMentionProvider[] = [];
const LOCAL_FILES: PromptInputLocalFiles = {
	pathOf: (file) => {
		try {
			return window.webUtils.getPathForFile(file) || undefined;
		} catch {
			return undefined;
		}
	},
	reveal: (path) => {
		void electronTrpcClient.external.openInFinder.mutate(path);
	},
};

export type AgentComposerProps = Omit<
	PromptInputProps,
	"mentionProviders" | "commands" | "onAttachmentClick" | "localFiles"
> & {
	mentionProviders?: ComposerMentionProvider[];
	commands?: PromptInputCommand[];
	/** How strongly the composer glows: rises with the model's effort. */
	effortGlow?: EffortGlowLevel;
};

export function AgentComposer({
	className,
	commands = NO_COMMANDS,
	effortGlow = 0,
	mentionProviders = NO_PROVIDERS,
	dictation: ownDictation,
	onSubmit,
	ref,
	...props
}: AgentComposerProps) {
	const pluginProvider = usePluginMentionProvider();
	const pageProvider = usePageMentionProvider();
	const trackerProvider = useTrackerMentionProvider();
	const composerDictation = useComposerDictation();
	const dictation = ownDictation ?? composerDictation;
	const root = useRef<HTMLDivElement>(null);
	const input = useRef<PromptInputHandle>(null);
	const setInput = useCallback(
		(handle: PromptInputHandle | null) => {
			input.current = handle;
			if (typeof ref === "function") ref(handle);
			else if (ref) ref.current = handle;
		},
		[ref],
	);
	useDictationHotkey({
		root,
		input,
		enabled: dictation !== undefined && !props.disabled,
	});
	const attachmentPreview = useAttachmentPreview();
	const providers = useMemo(
		() => [
			pluginProvider,
			pageProvider,
			...(trackerProvider ? [trackerProvider] : []),
			...mentionProviders,
		],
		[pluginProvider, pageProvider, trackerProvider, mentionProviders],
	);
	const submit = useCallback<NonNullable<PromptInputProps["onSubmit"]>>(
		(payload) => {
			const result = onSubmit?.(payload);
			if (result !== false)
				track("composer_submitted", {
					used_dictation: payload.draft.usedDictation === true,
					attachments: payload.files.length,
					mentions: payload.mentions.length,
					quotes: payload.quotes.length,
				});
			return result;
		},
		[onSubmit],
	);
	return (
		<>
			<EffortGlow
				ref={root}
				className={className}
				level={effortGlow}
				radius={GLOW_RADIUS[props.layout ?? "stacked"]}
			>
				<PromptInput
					{...props}
					onSubmit={submit}
					commands={commands}
					ref={setInput}
					dictation={dictation}
					mentionProviders={providers}
					onAttachmentClick={attachmentPreview.onAttachmentClick}
					localFiles={LOCAL_FILES}
				/>
			</EffortGlow>
			{attachmentPreview.overlay}
		</>
	);
}
