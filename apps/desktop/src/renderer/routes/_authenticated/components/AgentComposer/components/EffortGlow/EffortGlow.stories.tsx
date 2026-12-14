import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";
import { EffortGlow } from "./EffortGlow";

const meta = {
	component: EffortGlow,
	args: {
		level: 0,
		radius: 16,
		children: (
			<div className="h-24 rounded-2xl bg-card p-4 text-sm ring-1 ring-border">
				Prompt
			</div>
		),
	},
	decorators: [
		(Story) => (
			<div className="w-[520px] p-10">
				<Story />
			</div>
		),
	],
} satisfies Meta<typeof EffortGlow>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Medium: Story = {};

export const High: Story = { args: { level: 1 } };

export const ExtraHigh: Story = { args: { level: 2 } };

export const Max: Story = {
	args: { level: 3 },
	play: async ({ canvasElement }) => {
		const glow = canvasElement.querySelector(".effort-glow");
		await expect(glow).toHaveAttribute("data-level", "3");
	},
};
