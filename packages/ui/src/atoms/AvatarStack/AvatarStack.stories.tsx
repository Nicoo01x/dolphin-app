import type { Meta, StoryObj } from "@storybook/react-vite";
import { AvatarStack } from "./AvatarStack";

const meta = {
	title: "Atoms/AvatarStack",
	component: AvatarStack,
	decorators: [
		(Story) => (
			<div className="bg-background p-8 text-foreground">
				<Story />
			</div>
		),
	],
	args: {
		size: 20,
		people: [{ id: "kian", name: "Kian Hart" }],
	},
} satisfies Meta<typeof AvatarStack>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Single: Story = {};

export const SingleIdle: Story = {
	args: {
		people: [{ id: "kian", name: "Kian Hart", isActive: false }],
	},
};

export const Photo: Story = {
	args: {
		people: [
			{ id: "octo", name: "GitHub", image: "https://github.com/github.png" },
		],
	},
};

export const Stacked: Story = {
	args: {
		people: [
			{ id: "octo", name: "GitHub", image: "https://github.com/github.png" },
			{ id: "kian", name: "Kian Hart" },
			{ id: "alba", name: "Alba Pratt" },
		],
	},
};

export const StackedSomeIdle: Story = {
	args: {
		people: [
			{ id: "octo", name: "GitHub", image: "https://github.com/github.png" },
			{ id: "kian", name: "Kian Hart", isActive: false },
			{ id: "alba", name: "Alba Pratt", isActive: false },
		],
	},
};

export const Overflow: Story = {
	args: {
		people: [
			{ id: "octo", name: "GitHub", image: "https://github.com/github.png" },
			{ id: "kian", name: "Kian Hart" },
			{ id: "alba", name: "Alba Pratt" },
			{ id: "hugo", name: "Hugo Molina" },
			{ id: "xavier", name: "Xavier" },
		],
	},
};

export const Sizes: Story = {
	render: () => (
		<div className="flex items-center gap-3">
			<AvatarStack size={16} people={[{ id: "kian", name: "Kian Hart" }]} />
			<AvatarStack size={18} people={[{ id: "kian", name: "Kian Hart" }]} />
			<AvatarStack size={20} people={[{ id: "kian", name: "Kian Hart" }]} />
			<AvatarStack size={24} people={[{ id: "kian", name: "Kian Hart" }]} />
		</div>
	),
};
