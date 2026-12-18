import {
	type OrchestrationMode,
	orchestrationModeSchema,
} from "@dolphin/shared/orchestration";
import { RadioGroup, RadioGroupItem } from "@dolphin/ui/radio-group";
import type { MessageDescriptor } from "@lingui/core";
import { msg } from "@lingui/core/macro";
import { useLingui } from "@lingui/react/macro";
import { useId } from "react";
import type { IconType } from "react-icons";
import {
	HiOutlineBolt,
	HiOutlineLightBulb,
	HiOutlineNoSymbol,
} from "react-icons/hi2";

const MODES: {
	mode: OrchestrationMode;
	icon: IconType;
	label: MessageDescriptor;
	description: MessageDescriptor;
}[] = [
	{
		mode: "off",
		icon: HiOutlineNoSymbol,
		label: msg({ message: "Off" }),
		description: msg({ message: "One model does it all" }),
	},
	{
		mode: "suggest",
		icon: HiOutlineLightBulb,
		label: msg({ message: "Recommend" }),
		description: msg({ message: "Claude proposes, you decide" }),
	},
	{
		mode: "auto",
		icon: HiOutlineBolt,
		label: msg({ message: "Smart mode" }),
		description: msg({ message: "Claude decides and applies it" }),
	},
];

interface OrchestrationModePickerProps {
	value: OrchestrationMode;
	onChange: (mode: OrchestrationMode) => void;
}

export function OrchestrationModePicker({
	value,
	onChange,
}: OrchestrationModePickerProps) {
	const { t } = useLingui();
	const id = useId();
	return (
		<RadioGroup
			value={value}
			onValueChange={(next) => onChange(orchestrationModeSchema.parse(next))}
			aria-label={t({ message: "Auto orchestration" })}
			className="grid-cols-3 gap-2"
		>
			{MODES.map(({ mode, icon: Icon, label, description }) => (
				<label
					key={mode}
					htmlFor={`${id}-${mode}`}
					className="flex min-w-0 cursor-pointer flex-col rounded-xl bg-foreground/[0.04] p-4 transition-[background-color,box-shadow,scale] duration-150 hover:bg-foreground/[0.07] active:scale-[0.98] has-[:focus-visible]:ring-[3px] has-[:focus-visible]:ring-ring/50 has-[[data-state=checked]]:bg-foreground/[0.08] has-[[data-state=checked]]:shadow-[inset_0_0_0_2px_var(--primary)]"
				>
					<RadioGroupItem
						id={`${id}-${mode}`}
						value={mode}
						className="sr-only"
					/>
					<Icon aria-hidden className="size-6" />
					<span className="mt-3 font-medium text-sm">{t(label)}</span>
					<span className="mt-0.5 text-pretty text-muted-foreground text-xs">
						{t(description)}
					</span>
				</label>
			))}
		</RadioGroup>
	);
}
