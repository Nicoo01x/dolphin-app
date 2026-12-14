import { useLingui } from "@lingui/react/macro";
import { useId, useState } from "react";
import { parseHexColor } from "../../../../utils/buildInterfaceTheme";

interface ColorKnobProps {
	label: string;
	value: string;
	onChange: (hex: string) => void;
}

const FULL_HEX = /^#?[0-9a-f]{6}$/i;

function normalize(hex: string): string | null {
	const color = parseHexColor(hex);
	if (!color) return null;
	return `#${color.map((channel) => channel.toString(16).padStart(2, "0")).join("")}`;
}

export function ColorKnob({ label, value, onChange }: ColorKnobProps) {
	const { t } = useLingui();
	const inputId = useId();
	const [draft, setDraft] = useState<string | null>(null);

	const commitTyped = (text: string) => {
		const color = FULL_HEX.test(text.trim()) ? normalize(text) : null;
		if (color) {
			onChange(color);
			setDraft(null);
		} else {
			setDraft(text);
		}
	};

	const settle = () => {
		const color = draft === null ? null : normalize(draft);
		if (color) onChange(color);
		setDraft(null);
	};

	return (
		<div className="flex min-w-0 flex-col gap-1.5">
			<label className="text-xs text-muted-foreground" htmlFor={inputId}>
				{label}
			</label>
			<div className="flex h-8 items-center gap-2 rounded-md border border-input bg-background pr-2 pl-1 focus-within:border-ring focus-within:ring-[3px] focus-within:ring-ring/40">
				<span
					className="relative size-6 shrink-0 overflow-hidden rounded-[5px] shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--foreground)_14%,transparent)]"
					style={{ backgroundColor: value }}
				>
					<input
						aria-label={t({ message: `${label} color picker` })}
						className="absolute inset-0 size-full cursor-pointer opacity-0"
						onChange={(event) => onChange(event.target.value)}
						type="color"
						value={value}
					/>
				</span>
				<input
					autoComplete="off"
					className="min-w-0 flex-1 bg-transparent font-mono text-xs text-foreground uppercase outline-none"
					id={inputId}
					maxLength={7}
					onBlur={settle}
					onChange={(event) => commitTyped(event.target.value)}
					onKeyDown={(event) => {
						if (event.key === "Enter") settle();
						if (event.key === "Escape") setDraft(null);
					}}
					spellCheck={false}
					value={draft ?? value}
				/>
			</div>
		</div>
	);
}
