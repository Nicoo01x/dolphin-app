import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { PAGE_SLUG } from "../../fixtures";
import { OpenInDolphinButton } from "./OpenInDolphinButton";

const meta = {
	title: "Pages/Open in Dolphin button",
	component: OpenInDolphinButton,
	args: { slug: PAGE_SLUG },
	decorators: [
		(Story) => (
			<div className="p-6">
				<Story />
			</div>
		),
	],
} satisfies Meta<typeof OpenInDolphinButton>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
	play: async ({ canvasElement }) => {
		const link = within(canvasElement).getByRole("link", {
			name: "Open in Dolphin",
		});
		await expect(link).toBeVisible();
		await expect(link).toHaveAttribute("href", `dolphin://pages/${PAGE_SLUG}`);
	},
};

export const Tooltip: Story = {
	play: async ({ canvasElement }) => {
		await userEvent.hover(
			within(canvasElement).getByRole("link", { name: "Open in Dolphin" }),
		);
		await waitFor(() =>
			expect(within(document.body).getByRole("tooltip")).toBeVisible(),
		);
		await expect(within(document.body).getByRole("tooltip")).toHaveTextContent(
			"Open in Dolphin",
		);
	},
};
