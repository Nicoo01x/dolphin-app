import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { CloudWorkspaceRecordSharing } from "./CloudWorkspaceRecordSharing";

const kian = { userId: "kian", name: "Kian Hart", image: null };
const alba = { userId: "alba", name: "Alba Pratt", image: null };
const hugo = {
	userId: "hugo",
	name: "Hugo Molina",
	image: null,
};
const sara = { userId: "sara", name: "Sara Pons", image: null };
const now = new Date("2026-09-26T12:00:00Z");
const ago = (minutes: number) => new Date(now.getTime() - minutes * 60_000);

const meta = {
	component: CloudWorkspaceRecordSharing,
	parameters: { layout: "fullscreen" },
	decorators: [
		(Story) => (
			<div className="flex w-full justify-end bg-background p-4">
				<Story />
			</div>
		),
	],
	args: {
		workspaceId: "ws-1",
		people: [
			{ ...alba, lastSeenAt: ago(3).getTime(), active: true },
			{ ...kian, lastSeenAt: ago(1).getTime(), active: true },
			{ ...hugo, lastSeenAt: ago(2).getTime(), active: true },
			{ ...sara, lastSeenAt: ago(120).getTime(), active: false },
		],
		owner: sara,
		visibility: "org",
		canEditSharing: true,
		viewerId: "sara",
		now,
		onOpenPerson: fn(),
		onSetVisibility: fn(async () => {}),
	},
} satisfies Meta<typeof CloudWorkspaceRecordSharing>;

export default meta;
type Story = StoryObj<typeof meta>;

export const SeveralPeople: Story = {};

export const OnePerson: Story = {
	args: { people: [{ ...alba, lastSeenAt: ago(1).getTime(), active: true }] },
};

export const OnlyYou: Story = {
	args: { visibility: "just_me", people: [] },
};
