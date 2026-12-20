import { Label } from "@dolphin/ui/label";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@dolphin/ui/select";
import { Trans, useLingui } from "@lingui/react/macro";
import { HighlightText } from "renderer/routes/_authenticated/settings/components/HighlightText";
import { type TerminalStartIn, useSettings } from "renderer/stores/settings";
import { useSettingsSearchQuery } from "renderer/stores/settings-state";

export function StartFolderSetting() {
	const { t } = useLingui();
	const searchQuery = useSettingsSearchQuery();
	const startIn = useSettings((state) => state.terminalStartIn);
	const update = useSettings((state) => state.update);

	return (
		<div className="flex items-center justify-between gap-10">
			<div className="space-y-1">
				<Label htmlFor="terminal-start-folder" className="text-sm font-medium">
					<HighlightText
						text={t({ message: "Open new terminals in" })}
						query={searchQuery}
					/>
				</Label>
				<p className="text-xs text-muted-foreground max-w-md leading-relaxed">
					<Trans>
						The project folder is shared by every workspace. The + menu always
						offers the other one.
					</Trans>
				</p>
			</div>
			<Select
				value={startIn}
				onValueChange={(value) =>
					update("terminalStartIn", value as TerminalStartIn)
				}
			>
				<SelectTrigger id="terminal-start-folder" className="w-56 shrink-0">
					<SelectValue />
				</SelectTrigger>
				<SelectContent>
					<SelectItem value="workspace">
						<Trans>Workspace branch</Trans>
					</SelectItem>
					<SelectItem value="project">
						<Trans>Project folder</Trans>
					</SelectItem>
				</SelectContent>
			</Select>
		</div>
	);
}
