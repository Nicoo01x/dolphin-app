import type { Meta, StoryObj } from "@storybook/react-vite";
import { type ComponentProps, useState } from "react";
import { expect, fn, userEvent, within } from "storybook/test";
import { InterfaceTypographyCard } from "./InterfaceTypographyCard";

const FONTS = [
	{ family: "Segoe UI", category: "other" as const },
	{ family: "Georgia", category: "other" as const },
	{ family: "Cascadia Code", category: "mono" as const },
];

function LiveCard(props: ComponentProps<typeof InterfaceTypographyCard>) {
	const [family, setFamily] = useState(props.family);
	return (
		<div className="max-w-3xl rounded-lg border border-border">
			<InterfaceTypographyCard
				{...props}
				family={family}
				onChange={(next) => {
					setFamily(next);
					props.onChange(next);
				}}
			/>
		</div>
	);
}

const meta = {
	component: InterfaceTypographyCard,
	render: (args) => <LiveCard {...args} />,
	args: {
		family: null,
		onChange: fn(),
		fonts: FONTS,
		fontsLoading: false,
	},
} satisfies Meta<typeof InterfaceTypographyCard>;

export default meta;
type Story = StoryObj<typeof meta>;

export const SystemDefault: Story = {
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		await expect(canvas.getByText("System default")).toBeVisible();
		await expect(
			canvas.queryByRole("button", { name: "Reset font" }),
		).toBeNull();
	},
};

export const CustomFont: Story = {
	args: { family: "Georgia" },
	play: async ({ args, canvasElement }) => {
		const canvas = within(canvasElement);
		await expect(
			canvas.getByRole("button", { name: "Interface typography Georgia" }),
		).toBeVisible();
		await userEvent.click(canvas.getByRole("button", { name: "Reset font" }));
		await expect(args.onChange).toHaveBeenCalledWith(null);
		await expect(canvas.getByText("System default")).toBeVisible();
	},
};

export const LoadingFonts: Story = {
	args: { fontsLoading: true },
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		await expect(canvas.getByText("Loading fonts...")).toBeVisible();
	},
};

export const MissingFont: Story = {
	args: { family: "Dolphin Missing Sans" },
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		await expect(
			await canvas.findByText(/is not installed on this system/),
		).toBeVisible();
	},
};
