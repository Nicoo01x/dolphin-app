import { BRAND } from "@dolphin/shared/brand";
import { cn } from "@dolphin/ui/utils";
import { useId } from "react";
import { DOLPHIN_MARK_PATH } from "renderer/components/DolphinMark";

interface DolphinLogoProps {
	className?: string;
	gradient?: boolean;
}

const MARK_SCALE = 50 / 370;

export function DolphinLogo({ className, gradient = false }: DolphinLogoProps) {
	const reactId = useId();
	const gradientId = `dolphin-logo-gradient-${reactId}`;
	const fill = gradient ? `url(#${gradientId})` : "currentColor";

	return (
		<svg
			width="250"
			height="50"
			viewBox="0 0 250 50"
			fill="none"
			xmlns="http://www.w3.org/2000/svg"
			className={cn("text-foreground", className)}
			role="img"
			aria-label={BRAND.NAME}
		>
			<title>{BRAND.NAME}</title>
			{gradient && (
				<defs>
					<linearGradient id={gradientId} x1="0%" y1="0%" x2="100%" y2="0%">
						<stop offset="0%" stopColor="currentColor" stopOpacity="0.35" />
						<stop offset="45%" stopColor="currentColor" stopOpacity="0.45" />
						<stop offset="50%" stopColor="currentColor" stopOpacity="1" />
						<stop offset="55%" stopColor="currentColor" stopOpacity="0.45" />
						<stop offset="100%" stopColor="currentColor" stopOpacity="0.35" />
						<animate
							attributeName="x1"
							values="-100%;100%;100%"
							keyTimes="0;0.55;1"
							dur="1.6s"
							repeatCount="indefinite"
						/>
						<animate
							attributeName="x2"
							values="0%;200%;200%"
							keyTimes="0;0.55;1"
							dur="1.6s"
							repeatCount="indefinite"
						/>
					</linearGradient>
				</defs>
			)}
			<path
				transform={`scale(${MARK_SCALE})`}
				fillRule="evenodd"
				d={DOLPHIN_MARK_PATH}
				fill={fill}
			/>
			<text
				x="76"
				y="39"
				fontSize="40"
				fontWeight="600"
				letterSpacing="-1"
				fill={fill}
			>
				{BRAND.NAME}
			</text>
		</svg>
	);
}
