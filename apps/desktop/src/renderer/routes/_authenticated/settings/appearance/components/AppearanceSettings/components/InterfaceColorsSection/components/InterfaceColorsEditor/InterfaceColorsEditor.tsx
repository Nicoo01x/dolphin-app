import { Button } from "@dolphin/ui/button";
import { Slider } from "@dolphin/ui/slider";
import { useLingui } from "@lingui/react/macro";
import { useId } from "react";
import { HighlightText } from "renderer/routes/_authenticated/settings/components/HighlightText";
import type { InterfaceKnobs } from "../../utils/buildInterfaceTheme";
import { ColorKnob } from "./components/ColorKnob";

interface InterfaceColorsEditorProps {
	knobs: InterfaceKnobs;
	canReset: boolean;
	searchQuery?: string;
	onChange: (knobs: InterfaceKnobs) => void;
	onReset: () => void;
}

export function InterfaceColorsEditor({
	knobs,
	canReset,
	searchQuery = "",
	onChange,
	onReset,
}: InterfaceColorsEditorProps) {
	const { t } = useLingui();
	const contrastLabelId = useId();
	const change = (patch: Partial<InterfaceKnobs>) =>
		onChange({ ...knobs, ...patch });

	return (
		<div className="flex flex-col gap-4 p-4">
			<div className="flex items-start justify-between gap-6">
				<div className="min-w-0">
					<div className="text-sm font-medium">
						<HighlightText
							text={t({ message: "Interface colors" })}
							query={searchQuery}
						/>
					</div>
					<div className="text-xs text-muted-foreground">
						<HighlightText
							text={t({
								message:
									"Pick an accent, a surface and an ink. The other colors follow, and text stays readable.",
							})}
							query={searchQuery}
						/>
					</div>
				</div>
				<Button
					disabled={!canReset}
					onClick={onReset}
					size="sm"
					variant="outline"
				>
					{t({ message: "Reset colors" })}
				</Button>
			</div>
			<div className="grid grid-cols-1 gap-x-4 gap-y-3 sm:grid-cols-3 lg:grid-cols-[repeat(3,minmax(0,1fr))_minmax(0,1.3fr)]">
				<ColorKnob
					label={t({ message: "Accent" })}
					onChange={(accent) => change({ accent })}
					value={knobs.accent}
				/>
				<ColorKnob
					label={t({ message: "Surface" })}
					onChange={(surface) => change({ surface })}
					value={knobs.surface}
				/>
				<ColorKnob
					label={t({ message: "Ink" })}
					onChange={(ink) => change({ ink })}
					value={knobs.ink}
				/>
				<div className="flex min-w-0 flex-col gap-1.5 sm:col-span-3 lg:col-span-1">
					<span className="text-xs text-muted-foreground" id={contrastLabelId}>
						{t({ message: "Contrast" })}
					</span>
					<div className="flex h-8 items-center gap-3">
						<Slider
							aria-labelledby={contrastLabelId}
							max={100}
							min={0}
							onValueChange={([contrast]) => {
								if (contrast !== undefined) change({ contrast });
							}}
							step={1}
							value={[knobs.contrast]}
						/>
						<span className="w-7 text-right text-xs text-muted-foreground tabular-nums">
							{knobs.contrast}
						</span>
					</div>
				</div>
			</div>
		</div>
	);
}
