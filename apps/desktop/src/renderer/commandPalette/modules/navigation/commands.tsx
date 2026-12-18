import { msg } from "@lingui/core/macro";
import { HistoryIcon, SettingsIcon } from "lucide-react";
import { TbBroadcast, TbGitCompare, TbStack2 } from "react-icons/tb";
import { type SwitcherOpenedVia, useFrameStackStore } from "../../core/frames";
import type { Command, CommandProvider } from "../../core/types";
import { RecentlyViewedFrame } from "../../ui/RecentlyViewed/RecentlyViewedFrame";
import { settingsTabCommands } from "../settings/commands";

export const WORKSPACES_COMMAND_ID = "nav.workspaces";

export function openWorkspaceList(
	options: { via?: SwitcherOpenedVia; holdsModifier?: boolean } = {},
): void {
	useFrameStackStore.getState().openSwitcher({
		via: options.via ?? "command",
		holdsModifier: options.holdsModifier ?? false,
	});
}

export function toggleWorkspaceList(): void {
	const { open, root, setOpen } = useFrameStackStore.getState();
	if (open && root === "switcher") setOpen(false);
	else openWorkspaceList({ via: "pill" });
}

export const navigationProvider: CommandProvider = {
	id: "navigation",
	provide: () => {
		const commands: Command[] = [
			{
				id: "nav.settings",
				title: msg({ message: "Settings" }),
				section: "navigation",
				icon: SettingsIcon,
				hotkeyId: "OPEN_SETTINGS",
				children: settingsTabCommands,
				run: (ctx) => ctx.navigate("/settings/account"),
			},
			{
				id: "nav.recentlyViewed",
				title: msg({
					message: "Recently Viewed",
				}),
				section: "navigation",
				icon: HistoryIcon,
				keywords: ["history", "recent", "back"],
				renderFrame: () => <RecentlyViewedFrame />,
			},
			{
				id: WORKSPACES_COMMAND_ID,
				title: msg({
					message: "Workspaces",
				}),
				section: "navigation",
				icon: TbStack2,
				hotkeyId: "OPEN_WORKSPACE_LIST",
				keywords: ["workspace", "project", "repo", "repository", "switch"],
				run: () => openWorkspaceList({ via: "command" }),
			},
			{
				id: "nav.changes",
				title: msg({ message: "Uncommitted changes" }),
				section: "navigation",
				icon: TbGitCompare,
				keywords: ["changes", "diff", "uncommitted", "git", "worktree"],
				run: (ctx) => ctx.navigate("/changes"),
			},
			{
				id: "nav.tower",
				title: msg({ message: "Tower" }),
				section: "navigation",
				icon: TbBroadcast,
				keywords: ["sessions", "agents", "attention", "overview", "control"],
				run: (ctx) => ctx.navigate("/tower"),
			},
		];

		return commands;
	},
};
