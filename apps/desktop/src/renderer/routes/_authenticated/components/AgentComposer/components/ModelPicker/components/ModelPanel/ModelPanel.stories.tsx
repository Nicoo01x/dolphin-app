import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuTrigger,
} from "@dolphin/ui/dropdown-menu";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { type ComponentProps, useRef } from "react";
import { expect, fn, userEvent, within } from "storybook/test";
import type { AgentSwitcher } from "../../types";
import { ModelPanel } from "./ModelPanel";

const agentSwitcher: AgentSwitcher = {
	currentPresetId: "claude",
	onSwitch: fn(),
	agents: [
		{
			presetId: "amp",
			label: "Amp",
			installed: false,
			models: [{ id: "amp-smart", label: "Smart" }],
		},
		{
			presetId: "claude",
			label: "Claude",
			installed: true,
			models: [],
		},
		{
			presetId: "codex",
			label: "Codex",
			installed: true,
			models: [
				{ id: "gpt-5.5", label: "GPT-5.5" },
				{ id: "gpt-5.5-mini", label: "GPT-5.5 mini" },
			],
		},
	],
};

function OpenModelPanel(
	props: Omit<ComponentProps<typeof ModelPanel>, "searchRef">,
) {
	const searchRef = useRef<HTMLInputElement>(null);
	return <ModelPanel {...props} searchRef={searchRef} />;
}

const meta = {
	component: OpenModelPanel,
	args: {
		agentSwitcher,
		model: undefined,
		onOpenAgentSettings: fn(),
		onPick: fn(),
	},
	decorators: [
		(Story) => (
			<DropdownMenu modal={false} open>
				<DropdownMenuTrigger className="sr-only">Model</DropdownMenuTrigger>
				<DropdownMenuContent className="flex w-[296px] flex-col overflow-hidden p-0">
					<Story />
				</DropdownMenuContent>
			</DropdownMenu>
		),
	],
} satisfies Meta<typeof OpenModelPanel>;

export default meta;
type Story = StoryObj<typeof meta>;

const panel = () => within(document.body);

export const InstalledAgentsFirst: Story = {
	play: async () => {
		const tabs = panel()
			.getAllByRole("tab")
			.map((tab) => tab.getAttribute("aria-label"));
		await expect(tabs).toEqual([
			"Favorites",
			"Claude",
			"Codex",
			"Amp · Not installed",
		]);
	},
};

export const AgentNotInstalled: Story = {
	play: async ({ args }) => {
		await userEvent.click(
			panel().getByRole("tab", { name: "Amp · Not installed" }),
		);
		const smart = await panel().findByRole("menuitem", { name: /Smart/ });
		await expect(smart).toHaveAttribute("data-disabled");
		await userEvent.click(
			panel().getByRole("menuitem", { name: "Agent settings" }),
		);
		await expect(args.onOpenAgentSettings).toHaveBeenCalled();
	},
};

export const OtherAgentModels: Story = {
	play: async ({ args }) => {
		await userEvent.click(panel().getByRole("tab", { name: "Codex" }));
		await userEvent.click(
			await panel().findByRole("menuitem", { name: /GPT-5\.5 mini/ }),
		);
		await expect(args.agentSwitcher?.onSwitch).toHaveBeenCalledWith("codex", {
			id: "gpt-5.5-mini",
			label: "GPT-5.5 mini",
		});
	},
};
