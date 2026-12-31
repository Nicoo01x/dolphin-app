import { cn } from "@dolphin/ui/utils";
import type { CSSProperties, ReactNode, Ref } from "react";
import type { EffortGlowLevel } from "../../utils/effortGlowLevel";
import "./effort-glow.css";

export function EffortGlow({
	children,
	className,
	level,
	radius,
	ref,
}: {
	children: ReactNode;
	className?: string;
	level: EffortGlowLevel;
	radius: number;
	ref?: Ref<HTMLDivElement>;
}) {
	return (
		<div
			ref={ref}
			className={cn("effort-glow", className)}
			data-level={level}
			style={{ "--glow-radius": `${radius}px` } as CSSProperties}
		>
			<div aria-hidden className="effort-glow-halo">
				<div className="effort-glow-breathe">
					<span className="effort-glow-spin" />
				</div>
			</div>
			{children}
			<div aria-hidden className="effort-glow-ring">
				<span className="effort-glow-spin" />
			</div>
		</div>
	);
}
