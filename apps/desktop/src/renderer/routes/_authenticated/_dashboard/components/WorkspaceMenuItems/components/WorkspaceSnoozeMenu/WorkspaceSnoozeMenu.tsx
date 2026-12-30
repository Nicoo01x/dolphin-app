import { formatDateTime } from "@dolphin/i18n/format";
import { toast } from "@dolphin/ui/sonner";
import { cn } from "@dolphin/ui/utils";
import { Trans, useLingui } from "@lingui/react/macro";
import { LuAlarmClock, LuAlarmClockOff } from "react-icons/lu";
import type { MenuParts } from "renderer/lib/menuParts";
import {
	formatSnoozeUntil,
	getSnoozePresets,
	type SnoozePreset,
} from "renderer/routes/_authenticated/_dashboard/utils/workspaceSnooze";

interface WorkspaceSnoozeMenuProps {
	parts: MenuParts;
	isSnoozed: boolean;
	/** Null = until it is woken up. */
	onSnooze: (until: number | null) => void;
	onWake: () => void;
}

/** Puts a workspace off until later; a snoozed one can change its time or come back. */
export function WorkspaceSnoozeMenu({
	parts,
	isSnoozed,
	onSnooze,
	onWake,
}: WorkspaceSnoozeMenuProps) {
	const { Item, Separator, Sub, SubTrigger, SubContent, Shortcut } = parts;
	const { t } = useLingui();
	const icon = cn("size-4", parts.iconClassName);

	const snooze = (until: number | null) => {
		onSnooze(until);
		const when = until === null ? null : formatSnoozeUntil(until);
		const title = when
			? t({ message: `Snoozed until ${when}` })
			: t({ message: "Snoozed until you wake it up" });
		toast(title, {
			description: t({
				message: "It comes back by itself if an agent needs you.",
			}),
			// Waking it would not undo a change of time.
			action: isSnoozed
				? undefined
				: { label: t({ message: "Undo" }), onClick: onWake },
		});
	};
	const presetLabel = ({ id, until }: SnoozePreset) => {
		if (id === "later") return t({ message: "In 3 hours" });
		if (id === "tomorrow") return t({ message: "Tomorrow" });
		return formatDateTime(until, { weekday: "long" });
	};

	return (
		<>
			{isSnoozed && (
				<Item onSelect={onWake}>
					<LuAlarmClockOff className={icon} />
					<Trans>Wake up</Trans>
				</Item>
			)}
			<Sub>
				<SubTrigger>
					<LuAlarmClock className={icon} />
					<Trans>Snooze</Trans>
				</SubTrigger>
				<SubContent className="min-w-52">
					{getSnoozePresets().map((preset) => (
						<Item key={preset.id} onSelect={() => snooze(preset.until)}>
							<span className="first-letter:uppercase">
								{presetLabel(preset)}
							</span>
							<Shortcut>
								{formatDateTime(preset.until, {
									hour: "numeric",
									minute: "2-digit",
								})}
							</Shortcut>
						</Item>
					))}
					<Separator />
					<Item onSelect={() => snooze(null)}>
						<Trans>Until I wake it up</Trans>
					</Item>
				</SubContent>
			</Sub>
		</>
	);
}
