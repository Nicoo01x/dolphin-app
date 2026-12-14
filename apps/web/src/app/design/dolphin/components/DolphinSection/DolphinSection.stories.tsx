import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { DolphinSection } from "./DolphinSection";

const meta = {
	title: "Design/Dolphin originals section",
	component: DolphinSection,
	decorators: [
		(Story) => (
			<div className="mx-auto max-w-4xl p-6">
				<Story />
			</div>
		),
	],
} satisfies Meta<typeof DolphinSection>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
	play: async ({ canvasElement }) => {
		await expect(within(canvasElement).getByText("Dolphin Dark")).toBeVisible();
	},
};

export const ImperativeAlert: Story = {
	play: async ({ canvasElement }) => {
		await userEvent.click(
			within(canvasElement).getByRole("button", { name: "Trigger alert()" }),
		);
		await waitFor(() =>
			expect(
				within(document.body).getByRole("dialog", { name: "Discard changes?" }),
			).toBeVisible(),
		);
	},
};
