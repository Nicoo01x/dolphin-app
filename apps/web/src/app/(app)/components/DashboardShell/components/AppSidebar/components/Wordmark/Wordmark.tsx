import { BRAND } from "@dolphin/shared/brand";
import { DOLPHIN_MARK_PATH } from "@dolphin/shared/dolphin-mark";

const MARK_SCALE = 50 / 370;

export function Wordmark() {
	return (
		<svg
			width="250"
			height="50"
			viewBox="0 0 250 50"
			fill="none"
			xmlns="http://www.w3.org/2000/svg"
			className="h-4 w-auto text-foreground"
			role="img"
			aria-label={BRAND.NAME}
		>
			<title>{BRAND.NAME}</title>
			<path
				transform={`scale(${MARK_SCALE})`}
				fillRule="evenodd"
				d={DOLPHIN_MARK_PATH}
				fill="currentColor"
			/>
			<text
				x="76"
				y="39"
				fontSize="40"
				fontWeight="600"
				letterSpacing="-1"
				fill="currentColor"
			>
				{BRAND.NAME}
			</text>
		</svg>
	);
}
