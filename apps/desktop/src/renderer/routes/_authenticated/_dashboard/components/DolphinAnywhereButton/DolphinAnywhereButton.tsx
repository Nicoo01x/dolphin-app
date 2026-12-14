import {
	Popover,
	PopoverAnchor,
	PopoverContent,
	PopoverTrigger,
} from "@dolphin/ui/popover";
import { toast } from "@dolphin/ui/sonner";
import { Tooltip, TooltipContent, TooltipTrigger } from "@dolphin/ui/tooltip";
import { cn } from "@dolphin/ui/utils";
import { useLingui } from "@lingui/react/macro";
import { type ComponentProps, type RefObject, useState } from "react";
import { track } from "renderer/lib/analytics";
import {
	RAIL_ICON_CLASS,
	RAIL_ICON_STROKE_WIDTH,
	railButtonClass,
} from "renderer/routes/_authenticated/_dashboard/components/RailButton";
import { useSettings } from "renderer/stores/settings";
import { DevicesIcon } from "./components/DevicesIcon";
import { DolphinAnywherePanel } from "./components/DolphinAnywherePanel";

type AnchorRef = NonNullable<
	ComponentProps<typeof PopoverAnchor>["virtualRef"]
>;

interface DolphinAnywhereButtonProps {
	variant: "footer" | "rail";
	side?: "top" | "right";
	anchorRef?: RefObject<HTMLElement | null>;
}

export function DolphinAnywhereButton({
	variant,
	side = variant === "rail" ? "right" : "top",
	anchorRef,
}: DolphinAnywhereButtonProps) {
	const { t } = useLingui();
	const [isOpen, setIsOpen] = useState(false);
	const isShown = useSettings((s) => s.showDolphinAnywhereButton);
	const updateSetting = useSettings((s) => s.update);
	const label = t({ message: "Use Dolphin anywhere" });

	const handleOpenChange = (open: boolean) => {
		if (open) track("dolphin_anywhere_opened", { variant });
		setIsOpen(open);
	};

	const hide = () => {
		track("dolphin_anywhere_hidden", { variant });
		setIsOpen(false);
		updateSetting("showDolphinAnywhereButton", false);
		toast(t({ message: "Hidden from the sidebar" }), {
			description: t({ message: "Turn it back on in Settings → General." }),
			action: {
				label: t({ message: "Undo" }),
				onClick: () => updateSetting("showDolphinAnywhereButton", true),
			},
		});
	};

	if (!isShown) return null;

	return (
		<Popover open={isOpen} onOpenChange={handleOpenChange}>
			<Tooltip delayDuration={300}>
				<TooltipTrigger asChild>
					<PopoverTrigger asChild>
						<button
							type="button"
							aria-label={label}
							className={
								variant === "rail"
									? railButtonClass(isOpen)
									: cn(
											"flex size-8 shrink-0 items-center justify-center rounded-md transition-colors",
											isOpen
												? "bg-fill-selected text-muted-foreground"
												: "text-muted-foreground hover:bg-fill-hover",
										)
							}
						>
							<DevicesIcon
								className={variant === "rail" ? RAIL_ICON_CLASS : "size-3.5"}
								strokeWidth={RAIL_ICON_STROKE_WIDTH}
							/>
						</button>
					</PopoverTrigger>
				</TooltipTrigger>
				<TooltipContent side={side}>{label}</TooltipContent>
			</Tooltip>
			{/* After the trigger: it also registers as the anchor on mount, and the last one wins. */}
			{anchorRef && <PopoverAnchor virtualRef={anchorRef as AnchorRef} />}
			<PopoverContent
				side={side}
				align={side === "top" ? "start" : "end"}
				alignOffset={anchorRef ? 8 : 0}
				sideOffset={8}
				collisionPadding={8}
				onCloseAutoFocus={(event) => event.preventDefault()}
				className="@container max-h-[var(--radix-popover-content-available-height)] w-[332px] max-w-[calc(100vw-1rem)] overflow-y-auto rounded-xl p-3.5 shadow-lg"
			>
				<DolphinAnywherePanel onClose={() => setIsOpen(false)} onHide={hide} />
			</PopoverContent>
		</Popover>
	);
}
