import { ToggleGroup, ToggleGroupItem } from "@dolphin/ui/toggle-group";
import { Trans, useLingui } from "@lingui/react/macro";

interface OpenClosedFilterProps {
	includeClosed: boolean;
	onChange: (includeClosed: boolean) => void;
}

export function OpenClosedFilter({
	includeClosed,
	onChange,
}: OpenClosedFilterProps) {
	const { t } = useLingui();
	return (
		<div className="flex shrink-0 items-center gap-2">
			<span className="text-xs text-muted-foreground">
				<Trans>State</Trans>
			</span>
			<ToggleGroup
				type="single"
				value={includeClosed ? "all" : "open"}
				onValueChange={(value) => {
					if (value) onChange(value === "all");
				}}
				variant="outline"
				size="sm"
				aria-label={t({
					message: "Filter by state",
				})}
				className="h-8 shrink-0 rounded-md border-0 bg-muted/50 p-0.5"
			>
				<ToggleGroupItem
					value="open"
					aria-label={t({
						message: "Show open items",
					})}
					className="h-7 shrink-0 whitespace-nowrap border-0 px-2 text-xs data-[state=on]:bg-background data-[state=on]:text-foreground"
				>
					<Trans context="status">Open</Trans>
				</ToggleGroupItem>
				<ToggleGroupItem
					value="all"
					aria-label={t({
						message: "Show items in all states",
					})}
					className="h-7 shrink-0 whitespace-nowrap border-0 px-2 text-xs data-[state=on]:bg-background data-[state=on]:text-foreground"
				>
					<Trans>All</Trans>
				</ToggleGroupItem>
			</ToggleGroup>
		</div>
	);
}
