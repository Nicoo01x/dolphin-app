import type { ReactNode } from "react";
import { AgentIcon } from "renderer/components/AgentIcon";

const BADGE_CUTOUT =
	"radial-gradient(circle at calc(100% - 2.5px) calc(100% - 2.5px), transparent 5px, #000 5.5px)";

interface DashboardSidebarAgentLogoProps {
	presetId: string;
	/** Status glyph set into the logo's lower-right corner. */
	badge?: ReactNode;
}

export function DashboardSidebarAgentLogo({
	presetId,
	badge,
}: DashboardSidebarAgentLogoProps) {
	return (
		<span className="relative flex size-4 items-center justify-center">
			<span
				className="flex size-3.5"
				style={
					badge
						? { maskImage: BADGE_CUTOUT, WebkitMaskImage: BADGE_CUTOUT }
						: undefined
				}
			>
				<AgentIcon presetId={presetId} className="size-3.5" />
			</span>
			{badge && (
				<span className="absolute right-0 bottom-0 flex size-[7px] items-center justify-center">
					{badge}
				</span>
			)}
		</span>
	);
}
