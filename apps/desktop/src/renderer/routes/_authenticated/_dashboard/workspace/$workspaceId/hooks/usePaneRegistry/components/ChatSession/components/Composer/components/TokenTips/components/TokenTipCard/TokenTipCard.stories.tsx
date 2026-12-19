import type { Meta, StoryObj } from "@storybook/react-vite";
import { ChatWeight } from "../ChatWeight";
import { SplitExample } from "../SplitExample";
import { TokenTipCard } from "./TokenTipCard";

const meta = {
	component: TokenTipCard,
	args: {
		tipsEnabled: true,
		onAction: () => {},
		onTipsEnabledChange: () => {},
		onDismissed: () => {},
	},
} satisfies Meta<typeof TokenTipCard>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Split: Story = {
	args: {
		description:
			"Claude can write the code with one model and leave the rest to cheaper ones.",
		action: "See my split",
		children: <SplitExample rates={{ opus: 4, haiku: 0.1 }} />,
	},
};

export const Compact: Story = {
	args: {
		description:
			"This chat got long, and all of it is read again with each message. Compact it to continue from a summary.",
		action: "Compact",
		children: (
			<ChatWeight usage={{ contextUsed: 182_400, contextSize: 1_000_000 }} />
		),
	},
};
