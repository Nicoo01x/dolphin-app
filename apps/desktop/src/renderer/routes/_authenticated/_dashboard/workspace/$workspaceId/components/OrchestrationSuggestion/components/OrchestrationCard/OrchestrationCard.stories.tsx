import { i18n } from "@dolphin/i18n";
import { msg } from "@lingui/core/macro";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expectInsideBox } from "renderer/lib/storybook/layoutChecks";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";
import { OrchestrationCard } from "./OrchestrationCard";

const meta = {
	component: OrchestrationCard,
	args: {
		plan: {
			summary: "Desktop app with chats, terminals and 17 languages.",
			assignments: {
				code: {
					step: { model: "opus" },
					reason: "Chats, terminals and sync meet here; a mistake is costly",
				},
				tests: {
					step: { model: "haiku" },
					reason: "30 packages return very long logs",
				},
				explore: {
					step: { model: "haiku" },
					reason: "Thousands of files, usually to find one",
				},
				mechanical: {
					step: { model: "sonnet" },
					reason: "Every new text is translated 17 times",
				},
				docs: { step: { model: "haiku" }, reason: "Short release notes" },
				review: { step: null, reason: "Changes are small" },
			},
		},
		rates: { opus: 5, sonnet: 3, haiku: 1 },
		smartMode: false,
		onAccept: fn(async () => {}),
		onDecline: fn(),
		onDismissed: fn(),
	},
	parameters: { layout: "fullscreen" },
} satisfies Meta<typeof OrchestrationCard>;

export default meta;
type Story = StoryObj<typeof meta>;

const button = (name: ReturnType<typeof msg>) =>
	within(document.body).getByRole("button", { name: i18n._(name) });

export const Suggested: Story = {
	play: async () => {
		const card = await within(document.body).findByRole("dialog");
		expectInsideBox(card);
	},
};

export const Accepted: Story = {
	play: async ({ args }) => {
		await userEvent.click(button(msg({ message: "Use this" })));
		await expect(args.onAccept).toHaveBeenCalledWith({
			assignments: args.plan.assignments,
			smartMode: false,
		});
		await waitFor(() => expect(args.onDismissed).toHaveBeenCalledOnce(), {
			timeout: 3000,
		});
	},
};

export const StaysOpenWhenSavingFails: Story = {
	args: {
		onAccept: fn(async () => {
			throw new Error("offline");
		}),
	},
	play: async ({ args }) => {
		await userEvent.click(button(msg({ message: "Use this" })));
		await waitFor(() =>
			expect(button(msg({ message: "Not now" }))).toBeEnabled(),
		);
		await expect(args.onDismissed).not.toHaveBeenCalled();
	},
};
