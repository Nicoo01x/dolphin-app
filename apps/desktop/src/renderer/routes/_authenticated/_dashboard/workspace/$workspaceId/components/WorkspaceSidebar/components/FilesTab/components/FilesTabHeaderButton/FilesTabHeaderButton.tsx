import { SpinningIcon } from "@dolphin/ui/atoms/SpinningIcon";
import { Button } from "@dolphin/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@dolphin/ui/tooltip";
import { cn } from "@dolphin/ui/utils";
import { Loader2 } from "lucide-react";

interface FilesTabHeaderButtonProps {
	icon: React.ComponentType<{ className?: string }>;
	label: string;
	loading?: boolean;
	onClick: () => void;
	className?: string;
}

/** Icon-only action button in the Files-tab "Explorer" header (New File/Folder, Refresh, Collapse All). */
export function FilesTabHeaderButton({
	icon: Icon,
	label,
	loading,
	onClick,
	className,
}: FilesTabHeaderButtonProps) {
	return (
		<Tooltip>
			<TooltipTrigger asChild>
				<Button
					variant="ghost"
					size="icon"
					className={cn(
						"size-7 text-muted-foreground hover:text-foreground",
						className,
					)}
					onClick={onClick}
					aria-label={label}
				>
					{loading ? (
						<SpinningIcon icon={Loader2} className="size-3.5 animate-spin" />
					) : (
						<Icon className="size-3.5" />
					)}
				</Button>
			</TooltipTrigger>
			<TooltipContent side="bottom">{label}</TooltipContent>
		</Tooltip>
	);
}
