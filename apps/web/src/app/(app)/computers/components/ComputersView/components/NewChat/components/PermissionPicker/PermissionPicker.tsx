import type { AcpStartMode } from "@dolphin/chat/core";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@dolphin/ui/select";
import type { MessageDescriptor } from "@lingui/core";
import { msg } from "@lingui/core/macro";
import { Trans, useLingui } from "@lingui/react/macro";
import { useId } from "react";

/** The words the desktop app uses for the same modes. */
const MODE_TITLES: Record<string, MessageDescriptor> = {
	default: msg({ message: "Ask for approval" }),
	acceptEdits: msg({ message: "Approve edits" }),
	"accept-edits": msg({ message: "Approve edits" }),
	auto: msg({ message: "Approve for me" }),
	agent: msg({ message: "Approve for me" }),
	plan: msg({ message: "Plan" }),
	bypassPermissions: msg({ message: "Full access" }),
	"agent-full-access": msg({ message: "Full access" }),
	"read-only": msg({ message: "Read-only" }),
	"workspace-write": msg({ message: "Workspace access" }),
};

export function PermissionPicker({
	modes,
	onPick,
	value,
}: {
	modes: readonly AcpStartMode[];
	onPick: (modeId: string) => void;
	value: string;
}) {
	const { i18n } = useLingui();
	const fieldId = useId();
	return (
		<div className="flex flex-col gap-2">
			<label className="font-medium text-sm" htmlFor={fieldId}>
				<Trans>Permissions</Trans>
			</label>
			<Select onValueChange={onPick} value={value}>
				<SelectTrigger
					className="w-full rounded-2xl border-0 bg-muted px-4 shadow-none data-[size=default]:h-11 dark:bg-muted"
					id={fieldId}
				>
					<SelectValue />
				</SelectTrigger>
				<SelectContent className="rounded-2xl">
					{modes.map((mode) => {
						const title = MODE_TITLES[mode.id];
						return (
							<SelectItem
								className="min-h-11 rounded-xl"
								key={mode.id}
								value={mode.id}
							>
								{title ? i18n._(title) : mode.label}
							</SelectItem>
						);
					})}
				</SelectContent>
			</Select>
		</div>
	);
}
