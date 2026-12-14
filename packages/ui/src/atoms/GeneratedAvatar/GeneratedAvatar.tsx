import { generateAvatar } from "@dolphin/shared/generated-avatar";
import { useMemo } from "react";
import { cn } from "../../lib/utils";

interface GeneratedAvatarProps {
	seed: string;
	className?: string;
}

function GeneratedAvatar({ seed, className }: GeneratedAvatarProps) {
	const { gridSize, cells } = useMemo(() => generateAvatar(seed), [seed]);

	return (
		<svg
			viewBox={`0 0 ${gridSize} ${gridSize}`}
			shapeRendering="crispEdges"
			aria-hidden="true"
			focusable="false"
			className={cn("size-full rounded-full", className)}
		>
			{cells.map((cell) => (
				<rect
					key={`${cell.x}-${cell.y}`}
					x={cell.x}
					y={cell.y}
					width={1.02}
					height={1.02}
					fill={cell.fill}
				/>
			))}
		</svg>
	);
}

export { GeneratedAvatar };
export type { GeneratedAvatarProps };
