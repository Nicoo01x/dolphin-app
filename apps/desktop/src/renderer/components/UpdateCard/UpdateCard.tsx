import { Button } from "@dolphin/ui/button";
import { Trans } from "@lingui/react/macro";
import { useId, useRef } from "react";
import { createPortal } from "react-dom";
import { LuArrowUp } from "react-icons/lu";
import {
	DragDismissCard,
	type DragDismissCardHandle,
} from "renderer/components/DragDismissCard";
import { PreUpdateConfirmPopover } from "renderer/components/PreUpdateConfirmPopover";
import {
	formatUpdateVersion,
	useUpdateControl,
} from "renderer/hooks/useUpdateControl";
import { create } from "zustand";

/** "Later" holds until the next launch or a newer version. The title bar button stays. */
const usePostponedVersionStore = create<{
	postponedVersion: string | null;
	postpone: (version: string) => void;
}>((set) => ({
	postponedVersion: null,
	postpone: (postponedVersion) => set({ postponedVersion }),
}));

/** Floating notice, under the title bar's update button, that a version is ready to install. */
export function UpdateCard() {
	const titleId = useId();
	const cardRef = useRef<DragDismissCardHandle>(null);
	const { phase, version, stopsSessions, activate, preUpdateConfirm } =
		useUpdateControl();
	const { postponedVersion, postpone } = usePostponedVersionStore();

	const isInstalling = phase === "installing";
	if (phase !== "ready" && !isInstalling) return null;
	if (!version || version === postponedVersion) return null;

	return createPortal(
		<DragDismissCard
			key={version}
			ref={cardRef}
			aria-labelledby={titleId}
			onDismissed={() => postpone(version)}
			className="fixed top-13 left-14 z-40 w-[360px] max-w-[calc(100vw-72px)] rounded-[20px] bg-popover p-3 text-popover-foreground shadow-[0_0_0_1px_rgb(0_0_0/0.06),0_4px_12px_rgb(0_0_0/0.06),0_24px_56px_-12px_rgb(0_0_0/0.22)] dark:shadow-[0_0_0_1px_rgb(255_255_255/0.08),0_24px_56px_-12px_rgb(0_0_0/0.7)]"
		>
			<div className="px-2 pt-1">
				<h2 id={titleId} className="text-balance font-semibold text-base">
					<Trans>There is a new version of Dolphin</Trans>
				</h2>
				<p className="mt-1 text-pretty text-muted-foreground text-xs leading-relaxed">
					{stopsSessions ? (
						<Trans>
							Version {formatUpdateVersion(version)} is ready. Dolphin closes,
							installs it and opens again in about a minute. Running terminals
							and chats will stop.
						</Trans>
					) : (
						<Trans>
							Version {formatUpdateVersion(version)} is ready. Dolphin closes,
							installs it and opens again. Sessions keep running.
						</Trans>
					)}
				</p>
			</div>
			<div className="mt-3 flex justify-end gap-1">
				<Button
					type="button"
					variant="ghost"
					size="sm"
					className="rounded-full"
					disabled={isInstalling}
					onClick={() => cardRef.current?.dismiss()}
				>
					<Trans>Later</Trans>
				</Button>
				<PreUpdateConfirmPopover {...preUpdateConfirm} side="bottom">
					<Button
						type="button"
						size="sm"
						className="min-w-28 rounded-full bg-highlight text-highlight-foreground hover:bg-highlight/90 active:scale-[0.97] disabled:opacity-100"
						aria-busy={isInstalling}
						disabled={isInstalling}
						onClick={activate}
					>
						{isInstalling ? (
							<Trans>Updating…</Trans>
						) : (
							<>
								<LuArrowUp strokeWidth={2} />
								<Trans>Update</Trans>
							</>
						)}
					</Button>
				</PreUpdateConfirmPopover>
			</div>
		</DragDismissCard>,
		document.body,
	);
}
