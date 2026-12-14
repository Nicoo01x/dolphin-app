import { SpinningIcon } from "@dolphin/ui/atoms/SpinningIcon";
import { toast } from "@dolphin/ui/sonner";
import { Tooltip, TooltipContent, TooltipTrigger } from "@dolphin/ui/tooltip";
import { workspaceTrpc } from "@dolphin/workspace-client";
import { Trans, useLingui } from "@lingui/react/macro";
import { CheckIcon, CopyIcon, PlusIcon } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { LuArrowUp, LuLoaderCircle } from "react-icons/lu";
import { useSendToTerminalAgent } from "renderer/hooks/host-service/useSendToTerminalAgent";
import { useTerminalAgentBindings } from "renderer/hooks/host-service/useTerminalAgentBindings";
import { useWorkspaceHostUrl } from "renderer/hooks/host-service/useWorkspaceHostUrl";
import { useAgentConfigs } from "renderer/hooks/useAgentConfigs";
import { useCopyToClipboard } from "renderer/hooks/useCopyToClipboard";
import {
	AgentSessionPicker,
	useAgentSessionTarget,
} from "renderer/routes/_authenticated/_dashboard/components/AgentSessionPicker";
import {
	chatComposerForTerminal,
	lastActiveChatTerminalId,
	useChatComposerStore,
} from "../../../../stores/chatComposerStore";
import {
	buildDesignModePrompt,
	formatDesignModeContextMarkdown,
} from "../../designModePrompt";
import type { DesignModeItem } from "../../designModeStore";
import {
	designModeScreenshotFile,
	writeDesignModeAttachments,
} from "../../writeDesignModeAttachments";
import { DesignModeItemChips } from "./components/DesignModeItemChips";

interface CreateNewAgentSessionInput {
	configId: string;
	placement: "split-pane" | "new-tab";
	prompt: string;
}

interface DesignModePopoverProps {
	workspaceId: string;
	/** Browser pane the elements were picked in, for the live-verify hints. */
	paneId: string;
	/** Picked elements in pick order; their numbers match the page outlines. */
	items: readonly DesignModeItem[];
	/** Clicks on the page still pick elements. */
	picking: boolean;
	/** Anchoring computed by the pane (under the element picked last). */
	style: React.CSSProperties;
	onStopPicking: () => void;
	onResumePicking: () => void;
	onRemoveItem: (pickId: number) => void;
	/** Leave design mode without sending. */
	onDismiss: () => void;
	/** Called after the prompt was delivered to an agent. */
	onSent: () => void;
	onCreateNewAgentSession?: (
		input: CreateNewAgentSessionInput,
	) => Promise<{ terminalId: string } | null>;
	/** Bring the pane hosting this agent terminal to the front. */
	onFocusAgentTerminal?: (terminalId: string) => void;
}

const TEXTAREA_MAX_HEIGHT = 120;

/**
 * Cursor-style prompt card anchored under the elements the user picked: a
 * numbered chip per element inline with the prompt text, and one footer row
 * with the picking toggle, the agent picker, copy, and a round send button.
 * A chat that is open in this workspace gets the elements in its draft (with
 * the screenshots as images) and is focused, so the user reviews and sends
 * from there. New-session sends reuse the last-remembered placement.
 */
export function DesignModePopover({
	workspaceId,
	paneId,
	items,
	picking,
	style,
	onStopPicking,
	onResumePicking,
	onRemoveItem,
	onDismiss,
	onSent,
	onCreateNewAgentSession,
	onFocusAgentTerminal,
}: DesignModePopoverProps) {
	const { t } = useLingui();
	const { send: sendToTerminalAgent } = useSendToTerminalAgent();
	const { copyToClipboard, copied } = useCopyToClipboard();
	const workspaceClient = workspaceTrpc.useUtils().client;

	const bindings = useTerminalAgentBindings(workspaceId);
	const sessions = useMemo(
		() =>
			Array.from(bindings.values()).sort(
				(a, b) => b.lastEventAt - a.lastEventAt,
			),
		[bindings],
	);
	const composers = useChatComposerStore((state) => state.composers);
	const hostUrl = useWorkspaceHostUrl(workspaceId);
	const { data: configs = [] } = useAgentConfigs(hostUrl);
	const { value, resolved, onValueChange } = useAgentSessionTarget({
		sessions,
		configs,
		preferredTerminalId:
			lastActiveChatTerminalId(composers, workspaceId) ?? undefined,
	});

	const [comment, setComment] = useState("");
	const [submitting, setSubmitting] = useState(false);
	const textareaRef = useRef<HTMLTextAreaElement>(null);

	useEffect(() => {
		textareaRef.current?.focus();
	}, []);

	const autoGrow = () => {
		const el = textareaRef.current;
		if (!el) return;
		el.style.height = "auto";
		el.style.height = `${Math.min(el.scrollHeight, TEXTAREA_MAX_HEIGHT)}px`;
	};

	const payloads = useMemo(() => items.map((item) => item.payload), [items]);
	const chatComposer =
		resolved?.kind === "existing" && resolved.chatSessionId !== undefined
			? chatComposerForTerminal(composers, workspaceId, resolved.terminalId)
			: null;
	const insertsIntoChat = Boolean(chatComposer?.insertPrompt);
	// Staged text waits for the user; anything sent right away needs a note.
	const stagesOnly =
		resolved?.kind === "existing" &&
		(resolved.chatSessionId === undefined || insertsIntoChat);
	const canSubmit =
		items.length > 0 &&
		!submitting &&
		resolved != null &&
		(stagesOnly || comment.trim().length > 0);

	const copyContext = async () => {
		try {
			await copyToClipboard(
				formatDesignModeContextMarkdown(payloads, comment.trim(), {
					workspaceId,
					paneId,
				}),
			);
		} catch {
			toast.error(t({ message: "Couldn't copy the design context" }));
		}
	};

	const handleSubmit = async () => {
		if (!canSubmit || !resolved) return;
		setSubmitting(true);
		try {
			let prompt: string;
			try {
				const { contextPath, screenshotPaths } =
					await writeDesignModeAttachments({
						client: workspaceClient,
						workspaceId,
						paneId,
						payloads,
						comment: comment.trim(),
						writeScreenshots: !insertsIntoChat,
					});
				prompt = buildDesignModePrompt({
					payloads,
					comment: comment.trim(),
					contextPath,
					screenshotPaths,
				});
			} catch (error) {
				toast.error(
					t({
						message: "Couldn't stage design feedback",
					}),
					{
						description: error instanceof Error ? error.message : undefined,
					},
				);
				return;
			}

			if (resolved.kind === "new") {
				if (!onCreateNewAgentSession) {
					toast.error(
						t({
							message: "Couldn't start a new agent session",
						}),
					);
					return;
				}
				const result = await onCreateNewAgentSession({
					configId: resolved.configId,
					placement: resolved.placement,
					prompt,
				});
				if (result) {
					onFocusAgentTerminal?.(result.terminalId);
					onSent();
				}
				return;
			}

			if (chatComposer?.insertPrompt) {
				chatComposer.insertPrompt(prompt);
				const files = items.flatMap((item, index) => {
					const dataUrl = item.payload.screenshot?.dataUrl;
					const file = dataUrl
						? designModeScreenshotFile(dataUrl, `element-${index + 1}.png`)
						: null;
					return file ? [file] : [];
				});
				if (files.length > 0) chatComposer.addFiles(files);
				onFocusAgentTerminal?.(resolved.terminalId);
				requestAnimationFrame(() => chatComposer.focus?.());
				toast.success(t({ message: "Added to chat" }));
				onSent();
				return;
			}

			const isChat = resolved.chatSessionId !== undefined;
			try {
				await sendToTerminalAgent({
					workspaceId,
					terminalId: resolved.terminalId,
					text: prompt,
					submit: isChat,
				});
				toast.success(
					isChat
						? t({ message: "Sent to agent" })
						: t({ message: "Added to agent input" }),
				);
				onFocusAgentTerminal?.(resolved.terminalId);
				onSent();
			} catch {
				// Toast surfaced by the hook; keep the popover open for retry.
			}
		} finally {
			setSubmitting(false);
		}
	};

	const pillClassName =
		"inline-flex h-6 shrink-0 items-center gap-1 rounded-full border border-border/60 px-2 text-[12px] text-muted-foreground transition-colors hover:bg-muted/50 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0d99ff]/50";

	return (
		<div className="pointer-events-auto absolute z-20" style={style}>
			<form
				className="overflow-hidden rounded-xl border border-border/80 bg-popover text-popover-foreground shadow-[0_4px_16px_-4px_rgba(0,0,0,0.25),0_2px_4px_-2px_rgba(0,0,0,0.12)]"
				onSubmit={(e) => {
					e.preventDefault();
					handleSubmit();
				}}
				onKeyDown={(e) => {
					if (e.key === "Escape") {
						e.stopPropagation();
						if (picking) onStopPicking();
						else onDismiss();
					}
					// isComposing: Enter that commits an IME candidate must not send.
					if (
						e.key === "Enter" &&
						!e.shiftKey &&
						!e.nativeEvent.isComposing &&
						canSubmit
					) {
						e.preventDefault();
						handleSubmit();
					}
				}}
			>
				<div className="flex flex-wrap items-start gap-x-1.5 gap-y-1 px-3 pt-2.5 pb-1">
					<DesignModeItemChips items={items} onRemove={onRemoveItem} />
					<textarea
						ref={textareaRef}
						value={comment}
						onChange={(e) => {
							setComment(e.target.value);
							autoGrow();
						}}
						placeholder={t({
							message: "Describe the change…",
						})}
						rows={1}
						className="block min-w-[140px] flex-1 resize-none bg-transparent pt-0.5 text-[13px] leading-snug text-foreground placeholder:text-muted-foreground/60 focus:outline-none"
					/>
				</div>

				<div className="flex items-center gap-1.5 px-2.5 pb-2 pt-1">
					{picking ? (
						<Tooltip disableHoverableContent>
							<TooltipTrigger asChild>
								<button
									type="button"
									onClick={onStopPicking}
									className={pillClassName}
								>
									<CheckIcon className="size-3" />
									<Trans>Done</Trans>
								</button>
							</TooltipTrigger>
							<TooltipContent side="bottom">
								<Trans>Stop picking elements (esc)</Trans>
							</TooltipContent>
						</Tooltip>
					) : (
						<button
							type="button"
							onClick={onResumePicking}
							className={pillClassName}
						>
							<PlusIcon className="size-3" />
							<Trans>Add more</Trans>
						</button>
					)}
					<AgentSessionPicker
						workspaceId={workspaceId}
						value={value}
						onValueChange={onValueChange}
						sessions={sessions}
						configs={configs}
					/>
					<Tooltip disableHoverableContent>
						<TooltipTrigger asChild>
							<button
								type="button"
								onClick={copyContext}
								disabled={items.length === 0}
								aria-label={t({ message: "Copy design context" })}
								className="ml-auto grid size-6 shrink-0 place-items-center rounded-full text-muted-foreground transition-colors hover:bg-muted/50 hover:text-foreground disabled:opacity-35"
							>
								{copied ? (
									<CheckIcon className="size-3.5" />
								) : (
									<CopyIcon className="size-3.5" />
								)}
							</button>
						</TooltipTrigger>
						<TooltipContent side="bottom">
							<Trans>Copy the context of the picked elements</Trans>
						</TooltipContent>
					</Tooltip>
					<button
						type="submit"
						disabled={!canSubmit}
						aria-label={
							insertsIntoChat
								? t({ message: "Add to chat" })
								: t({
										message: "Send to agent",
									})
						}
						className="grid size-6 shrink-0 place-items-center rounded-full bg-foreground text-background transition-opacity hover:opacity-90 disabled:opacity-35"
					>
						{submitting ? (
							<SpinningIcon
								icon={LuLoaderCircle}
								className="size-3.5 animate-spin"
							/>
						) : (
							<LuArrowUp className="size-3.5" strokeWidth={2.5} />
						)}
					</button>
				</div>
			</form>
		</div>
	);
}
