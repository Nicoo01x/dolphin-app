import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, userEvent, within } from "storybook/test";
import { DesignModeItemChips } from "./DesignModeItemChips";
import { LONG_LABEL, PLAN_HEADING, SAVE_BUTTON } from "./fixtures";

const meta = {
	component: DesignModeItemChips,
	args: { items: [SAVE_BUTTON], onRemove: fn() },
	decorators: [
		(Story) => (
			<div className="flex w-[420px] flex-wrap gap-x-1.5 gap-y-1 rounded-xl bg-popover p-3">
				<Story />
			</div>
		),
	],
} satisfies Meta<typeof DesignModeItemChips>;

export default meta;
type Story = StoryObj<typeof meta>;

export const OneElement: Story = {};

export const SeveralElements: Story = {
	args: { items: [SAVE_BUTTON, PLAN_HEADING, LONG_LABEL] },
	play: async ({ args, canvasElement }) => {
		const canvas = within(canvasElement);
		await userEvent.click(
			canvas.getByRole("button", { name: 'Remove h2 "Billing plan"' }),
		);
		await expect(args.onRemove).toHaveBeenCalledWith(PLAN_HEADING.pickId);
	},
};
