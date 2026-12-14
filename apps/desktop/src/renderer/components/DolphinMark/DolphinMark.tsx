import { BRAND } from "@dolphin/shared/brand";
import { cn } from "@dolphin/ui/utils";
import { DOLPHIN_MARK_PATH, DOLPHIN_MARK_VIEWBOX } from "./dolphin-mark-path";

interface DolphinMarkProps {
	className?: string;
}

export function DolphinMark({ className }: DolphinMarkProps) {
	return (
		<svg
			viewBox={DOLPHIN_MARK_VIEWBOX}
			xmlns="http://www.w3.org/2000/svg"
			className={cn("text-foreground", className)}
			role="img"
			aria-label={BRAND.NAME}
		>
			<title>{BRAND.NAME}</title>
			<path fill="currentColor" fillRule="evenodd" d={DOLPHIN_MARK_PATH} />
		</svg>
	);
}
