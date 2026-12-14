import { BRAND } from "@dolphin/shared/brand";
import type { CSSProperties } from "react";
import { DolphinMark } from "renderer/components/DolphinMark";

const SWEEP_STYLE = {
	"--shimmer-duration": "2400ms",
	"--shimmer-steps": 144,
	"--spread": "18%",
} as CSSProperties;

function Lockup() {
	return (
		<span className="flex items-center gap-[0.3em] whitespace-nowrap">
			<DolphinMark className="h-[1.2em] w-auto text-current" />
			<span>{BRAND.NAME}</span>
		</span>
	);
}

/** The window shown while the app starts, with the chat's thinking sweep on the brand. */
export function BootSplash() {
	return (
		<div className="relative flex h-screen w-screen items-center justify-center bg-background">
			<div className="drag absolute inset-x-0 top-0 h-12" />
			<div
				role="img"
				aria-label={BRAND.NAME}
				className="relative font-semibold text-5xl text-[color-mix(in_oklab,var(--color-foreground)_38%,transparent)] tracking-tight animate-in fade-in zoom-in-95 duration-700 motion-reduce:text-muted-foreground"
				style={SWEEP_STYLE}
			>
				<span aria-hidden="true">
					<Lockup />
				</span>
				<span
					aria-hidden="true"
					className="pointer-events-none absolute inset-0 animate-shimmer-window [mask-image:linear-gradient(90deg,#0000_calc(50%-var(--spread)),#000,#0000_calc(50%+var(--spread)))] motion-reduce:hidden"
				>
					<span className="block size-full animate-shimmer-text overflow-hidden text-foreground">
						<Lockup />
					</span>
				</span>
			</div>
		</div>
	);
}
