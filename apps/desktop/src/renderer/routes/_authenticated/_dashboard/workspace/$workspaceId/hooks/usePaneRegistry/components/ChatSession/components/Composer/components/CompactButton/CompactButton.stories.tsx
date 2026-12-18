import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, userEvent, within } from "storybook/test";
import { CompactButton } from "./CompactButton";

const meta = {
	component: CompactButton,
	args: { onCompact: fn(), disabled: false, iconOnly: false },
} satisfies Meta<typeof CompactButton>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Ready: Story = {
	play: async ({ args, canvasElement }) => {
		await userEvent.click(within(canvasElement).getByRole("button"));
		await expect(args.onCompact).toHaveBeenCalledOnce();
	},
};

export const IconOnly: Story = { args: { iconOnly: true } };

export const AgentWorking: Story = {
	args: { disabled: true },
	play: async ({ args, canvasElement }) => {
		await userEvent.click(within(canvasElement).getByRole("button"));
		await expect(args.onCompact).not.toHaveBeenCalled();
	},
};
