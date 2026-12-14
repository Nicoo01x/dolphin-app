import { cn } from "@dolphin/ui/utils";
import { DolphinMark } from "renderer/components/DolphinMark";

interface DolphinIconProps {
	className?: string;
}

export function DolphinIcon({ className }: DolphinIconProps) {
	return <DolphinMark className={cn("text-[#eae8e6]", className)} />;
}
