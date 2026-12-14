import { useLingui } from "@lingui/react/macro";
import { XIcon } from "lucide-react";
import { shortDesignModeElementLabel } from "../../../../designModePrompt";
import type { DesignModeItem } from "../../../../designModeStore";

interface DesignModeItemChipsProps {
	items: readonly DesignModeItem[];
	onRemove: (pickId: number) => void;
}

/** One chip per picked element, numbered like its outline on the page. */
export function DesignModeItemChips({
	items,
	onRemove,
}: DesignModeItemChipsProps) {
	const { t } = useLingui();
	return (
		<>
			{items.map((item, index) => {
				const label = shortDesignModeElementLabel(item.payload);
				return (
					<span
						key={item.pickId}
						className="inline-flex h-6 max-w-56 shrink-0 items-center gap-1 rounded-md bg-[#0d99ff]/10 pr-0.5 pl-1 text-[12px] font-medium text-[#0d99ff]"
					>
						<span className="grid size-4 shrink-0 place-items-center rounded-full bg-[#0d99ff] text-[10px] font-semibold text-white tabular-nums">
							{index + 1}
						</span>
						<span className="truncate">{label}</span>
						<button
							type="button"
							onClick={() => onRemove(item.pickId)}
							aria-label={t({
								message: `Remove ${label}`,
								context: "Picked page element",
							})}
							className="grid size-4 shrink-0 place-items-center rounded text-[#0d99ff]/70 transition-colors hover:bg-[#0d99ff]/15 hover:text-[#0d99ff] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0d99ff]/50"
						>
							<XIcon className="size-3" />
						</button>
					</span>
				);
			})}
		</>
	);
}
