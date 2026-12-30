import { presetForAnyHarness } from "@dolphin/chat/core";
import { PRESET_ICONS } from "@dolphin/ui/icons/preset-icons";
import { cn } from "@dolphin/ui/utils";
import { Bot } from "lucide-react";

/** Vite resolves an svg import to its URL; Next resolves it to an object that holds it. */
function assetUrl(asset: string | { src: string }): string {
	return typeof asset === "string" ? asset : asset.src;
}

export function AgentLogo({
	harness,
	preset = harness ? presetForAnyHarness(harness) : undefined,
	className,
}: {
	harness?: string;
	preset?: string | undefined;
	className?: string;
}) {
	const icon = preset ? PRESET_ICONS[preset] : undefined;
	const size = cn("size-5 shrink-0", className);
	if (!icon) return <Bot aria-hidden="true" className={size} />;
	return (
		<>
			<img
				alt=""
				className={cn(size, "dark:hidden")}
				src={assetUrl(icon.light)}
			/>
			<img
				alt=""
				className={cn(size, "hidden dark:block")}
				src={assetUrl(icon.dark)}
			/>
		</>
	);
}
