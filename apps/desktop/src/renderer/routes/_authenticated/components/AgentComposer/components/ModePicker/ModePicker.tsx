import { Popover, PopoverContent, PopoverTrigger } from "@dolphin/ui/popover";
import { ToggleGroup, ToggleGroupItem } from "@dolphin/ui/toggle-group";
import { cn } from "@dolphin/ui/utils";
import { useLingui } from "@lingui/react/macro";
import { type LucideIcon, SlidersHorizontal } from "lucide-react";
import { type CSSProperties, Fragment, useId, useState } from "react";
import { LuCheck, LuChevronDown } from "react-icons/lu";
import { isUnrestrictedMode } from "renderer/routes/_authenticated/utils/isUnrestrictedMode";
import {
	MENU_PANEL_CLASS,
	PILL_CHEVRON_CLASS,
	PILL_TRIGGER_CLASS,
} from "../../constants";
import { useOptimisticSelections } from "../../hooks/useOptimisticSelections";
import { KNOWN_MODES } from "../../utils/modeCopy";

export type SessionMode = { id: string; label: string };

type ModeCopy = {
	title: string;
	description: string;
	icon: LucideIcon;
	unrestricted?: boolean;
};

const HIDDEN_MODE_IDS = new Set([
	"plan",
	"acceptEdits",
	"accept-edits",
	"workspace-write",
]);
const UNRESTRICTED_TINT = "text-highlight";
const TILE_STAGGER_MS = 40;

const TILE_CLASS =
	"relative h-auto min-w-0 flex-col items-center justify-start gap-2 rounded-[0.625rem] px-2 pt-3 pb-2.5 font-medium text-[12px] text-foreground/70 leading-tight shadow-none outline-none transition-[background-color,color,box-shadow,scale] duration-150 ease-out animate-in fade-in-0 slide-in-from-bottom-1 fill-mode-both hover:bg-foreground/[0.06] hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/40 active:scale-[0.97] data-[state=on]:bg-primary/[0.08] data-[state=on]:text-foreground data-[state=on]:shadow-[inset_0_0_0_1px_color-mix(in_oklab,var(--primary)_35%,transparent)] data-[state=on]:hover:bg-primary/[0.12] motion-reduce:animate-none";

export function ModePicker({
	currentModeId,
	hiddenModeIds = HIDDEN_MODE_IDS,
	iconOnly,
	modes,
	onSelect,
}: {
	modes: readonly SessionMode[];
	currentModeId: string | undefined;
	hiddenModeIds?: ReadonlySet<string>;
	iconOnly?: boolean;
	onSelect: (modeId: string) => void;
}) {
	const { i18n, t } = useLingui();
	const { shown, select } = useOptimisticSelections({ mode: currentModeId });
	const [open, setOpen] = useState(false);
	const [previewId, setPreviewId] = useState<string | null>(null);
	const descriptionId = useId();
	const shownModeId = shown("mode");
	const offeredModes = modes.filter((mode) => !hiddenModeIds.has(mode.id));
	if (offeredModes.length < 2) return null;

	const copyFor = (mode: SessionMode): ModeCopy => {
		const known = KNOWN_MODES[mode.id];
		return {
			...(known
				? {
						title: i18n._(known.title),
						description: i18n._(known.description),
						icon: known.icon,
					}
				: { title: mode.label, description: "", icon: SlidersHorizontal }),
			unrestricted: isUnrestrictedMode(mode.id),
		};
	};

	const current =
		modes.find((mode) => mode.id === shownModeId) ?? offeredModes[0];
	if (!current) return null;
	const currentCopy = copyFor(current);
	const CurrentIcon = currentCopy.icon;
	const preview = offeredModes.find((mode) => mode.id === previewId) ?? current;
	const previewCopy = copyFor(preview);

	const changeOpen = (next: boolean) => {
		setOpen(next);
		if (!next) setPreviewId(null);
	};

	const choose = (modeId: string) => {
		changeOpen(false);
		if (!modeId || modeId === shownModeId) return;
		select("mode", modeId, () => onSelect(modeId));
	};

	return (
		<Popover open={open} onOpenChange={changeOpen}>
			<PopoverTrigger asChild>
				<button
					className={cn(PILL_TRIGGER_CLASS, "group")}
					title={iconOnly ? currentCopy.title : undefined}
					type="button"
					data-footer-label
				>
					<CurrentIcon
						className={cn(
							"size-3.5 shrink-0",
							currentCopy.unrestricted && UNRESTRICTED_TINT,
						)}
					/>
					<span
						className={iconOnly ? "sr-only" : "truncate"}
						data-footer-label={iconOnly ? undefined : true}
					>
						{currentCopy.title}
					</span>
					<LuChevronDown className={PILL_CHEVRON_CLASS} />
				</button>
			</PopoverTrigger>
			<PopoverContent
				align="start"
				className={cn(MENU_PANEL_CLASS, "w-auto p-1.5")}
				onOpenAutoFocus={(event) => {
					event.preventDefault();
					const scope = event.currentTarget;
					if (scope instanceof HTMLElement)
						scope.querySelector<HTMLElement>('[data-state="on"]')?.focus();
				}}
				side="top"
				sideOffset={8}
			>
				<ToggleGroup
					aria-label={t({
						message: "How should the agent's actions be approved?",
					})}
					className="grid w-auto gap-1"
					loop
					spacing={1}
					onValueChange={choose}
					style={{
						gridTemplateColumns: `repeat(${offeredModes.length}, 7.5rem)`,
					}}
					type="single"
					value={current.id}
				>
					{offeredModes.map((mode, index) => {
						const copy = copyFor(mode);
						const Icon = copy.icon;
						return (
							<Fragment key={mode.id}>
								<ToggleGroupItem
									aria-describedby={
										copy.description ? `${descriptionId}-${index}` : undefined
									}
									className={TILE_CLASS}
									onFocus={() => setPreviewId(mode.id)}
									onPointerEnter={() => setPreviewId(mode.id)}
									style={
										{
											animationDelay: `${index * TILE_STAGGER_MS}ms`,
										} as CSSProperties
									}
									value={mode.id}
								>
									<Icon
										className={cn(
											"size-5 shrink-0",
											copy.unrestricted && UNRESTRICTED_TINT,
										)}
										strokeWidth={1.75}
									/>
									<span className="line-clamp-2 whitespace-normal text-balance text-center">
										{copy.title}
									</span>
									{mode.id === current.id ? (
										<LuCheck className="absolute top-1.5 right-1.5 size-3 text-primary" />
									) : null}
								</ToggleGroupItem>
								{copy.description ? (
									<span hidden id={`${descriptionId}-${index}`}>
										{copy.description}
									</span>
								) : null}
							</Fragment>
						);
					})}
				</ToggleGroup>
				{previewCopy.description ? (
					<p
						aria-hidden
						className="px-2 pt-2 pb-1 text-[12px] text-muted-foreground leading-snug"
					>
						{previewCopy.description}
					</p>
				) : null}
			</PopoverContent>
		</Popover>
	);
}
