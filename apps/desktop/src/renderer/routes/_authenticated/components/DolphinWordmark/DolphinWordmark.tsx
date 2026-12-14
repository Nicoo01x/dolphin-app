import { BRAND } from "@dolphin/shared/brand";
import { cn } from "@dolphin/ui/utils";
import { useId } from "react";
import {
	DOLPHIN_MARK_PATH,
	DOLPHIN_MARK_VIEWBOX,
	DolphinMark,
} from "renderer/components/DolphinMark";
import type { EffortGlowLevel } from "renderer/routes/_authenticated/components/AgentComposer/utils/effortGlowLevel";
import "./dolphin-wordmark.css";

interface DolphinWordmarkProps {
	className?: string;
	/** Follows the composer's effort glow: 0 is the resting wordmark. */
	level?: EffortGlowLevel;
}

function Lockup({ spectrum = false }: { spectrum?: boolean }) {
	const gradientId = useId();
	if (!spectrum) {
		return (
			<span className="dolphin-wordmark-lockup">
				<DolphinMark className="h-[1.15em] w-auto text-current" />
				<span>{BRAND.NAME}</span>
			</span>
		);
	}
	return (
		<span className="dolphin-wordmark-lockup">
			<svg
				viewBox={DOLPHIN_MARK_VIEWBOX}
				className="h-[1.15em] w-auto"
				aria-hidden="true"
			>
				<defs>
					<linearGradient id={gradientId} x1="0" x2="1" y1="0" y2="0">
						<stop offset="0" style={{ stopColor: "var(--wm-1)" }} />
						<stop offset="1" style={{ stopColor: "var(--wm-3)" }} />
					</linearGradient>
				</defs>
				<path
					fill={`url(#${CSS.escape(gradientId)})`}
					fillRule="evenodd"
					d={DOLPHIN_MARK_PATH}
				/>
			</svg>
			<span className="dolphin-wordmark-spectrum-text">{BRAND.NAME}</span>
		</span>
	);
}

export function DolphinWordmark({
	className,
	level = 0,
}: DolphinWordmarkProps) {
	return (
		<div
			className={cn("dolphin-wordmark", className)}
			data-level={level}
			role="img"
			aria-label={BRAND.NAME}
		>
			<span aria-hidden className="dolphin-wordmark-base">
				<Lockup />
			</span>
			<span aria-hidden className="dolphin-wordmark-shine">
				<span className="dolphin-wordmark-shine-copy">
					<span className="dolphin-wordmark-shine-silver">
						<Lockup />
					</span>
					<span className="dolphin-wordmark-shine-spectrum">
						<Lockup spectrum />
					</span>
				</span>
			</span>
		</div>
	);
}
