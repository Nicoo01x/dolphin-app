import { DropdownMenuItem } from "@dolphin/ui/dropdown-menu";
import { Trans } from "@lingui/react/macro";
import { LuFolder, LuGitBranch } from "react-icons/lu";
import type { TerminalStartIn } from "renderer/stores/settings";

/** Opens one terminal in the folder the default does not use. */
export function OtherFolderTerminalItem({
	startIn,
	onSelect,
}: {
	startIn: TerminalStartIn | null;
	onSelect: (startIn: TerminalStartIn) => void;
}) {
	if (!startIn) return null;
	return (
		<DropdownMenuItem className="gap-2" onSelect={() => onSelect(startIn)}>
			{startIn === "project" ? (
				<LuFolder className="size-4" />
			) : (
				<LuGitBranch className="size-4" />
			)}
			<span>
				{startIn === "project" ? (
					<Trans>Terminal in the project folder</Trans>
				) : (
					<Trans>Terminal in the workspace branch</Trans>
				)}
			</span>
		</DropdownMenuItem>
	);
}
