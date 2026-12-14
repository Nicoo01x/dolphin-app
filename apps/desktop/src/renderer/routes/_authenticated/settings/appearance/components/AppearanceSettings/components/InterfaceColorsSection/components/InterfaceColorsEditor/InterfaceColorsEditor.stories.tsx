import type { Meta, StoryObj } from "@storybook/react-vite";
import { type ComponentProps, useState } from "react";
import { expect, fn, userEvent, within } from "storybook/test";
import {
	INTERFACE_KNOB_DEFAULTS,
	type InterfaceKnobs,
} from "../../utils/buildInterfaceTheme";
import { InterfaceColorsEditor } from "./InterfaceColorsEditor";

function LiveEditor(props: ComponentProps<typeof InterfaceColorsEditor>) {
	const [knobs, setKnobs] = useState<InterfaceKnobs>(props.knobs);
	return (
		<div className="max-w-4xl rounded-lg border border-border">
			<InterfaceColorsEditor
				{...props}
				knobs={knobs}
				onChange={(next) => {
					setKnobs(next);
					props.onChange(next);
				}}
			/>
		</div>
	);
}

const meta = {
	component: InterfaceColorsEditor,
	render: (args) => <LiveEditor {...args} />,
	args: {
		knobs: INTERFACE_KNOB_DEFAULTS.light,
		canReset: false,
		onChange: fn(),
		onReset: fn(),
	},
} satisfies Meta<typeof InterfaceColorsEditor>;

export default meta;
type Story = StoryObj<typeof meta>;

export const FactoryColors: Story = {
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		await expect(
			canvas.getByRole("button", { name: "Reset colors" }),
		).toBeDisabled();
		await expect(canvas.getByLabelText("Surface")).toHaveValue("#fcfcfc");
	},
};

export const TypingAHexColor: Story = {
	args: { canReset: true },
	play: async ({ args, canvasElement }) => {
		const canvas = within(canvasElement);
		const accent = canvas.getByLabelText("Accent");
		await userEvent.clear(accent);
		await userEvent.type(accent, "#3b6");
		await expect(args.onChange).not.toHaveBeenCalled();
		await userEvent.type(accent, "{Enter}");
		await expect(args.onChange).toHaveBeenLastCalledWith(
			expect.objectContaining({ accent: "#33bb66" }),
		);
		await userEvent.click(canvas.getByRole("button", { name: "Reset colors" }));
		await expect(args.onReset).toHaveBeenCalledOnce();
	},
};

export const DarkColors: Story = {
	args: {
		canReset: true,
		knobs: {
			accent: "#7aa2f7",
			surface: "#1a1b26",
			ink: "#c0caf5",
			contrast: 40,
		},
	},
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		await expect(canvas.getByLabelText("Ink")).toHaveValue("#c0caf5");
		await expect(canvas.getByText("40")).toBeVisible();
	},
};
