import type { Meta, StoryObj } from "@storybook/react-vite";
import { ToolCallRow } from "renderer/routes/_authenticated/_dashboard/workspace/$workspaceId/hooks/usePaneRegistry/components/ChatSession/components/Transcript/components/ToolCallRow";
import {
	freezeNow,
	LONG_SENTENCE,
	TOOLS,
} from "renderer/routes/_authenticated/_dashboard/workspace/$workspaceId/hooks/usePaneRegistry/components/ChatSession/components/Transcript/components/ToolCallRow/fixtures";
import {
	expectLaidOut,
	NARROW_PANE,
	paneDecorator,
} from "renderer/routes/_authenticated/_dashboard/workspace/$workspaceId/hooks/usePaneRegistry/components/ChatSession/components/Transcript/components/ToolCallRow/storyChecks";
import { RailStep } from "./RailStep";

const meta = {
	component: RailStep,
	decorators: [paneDecorator],
	beforeEach: () => freezeNow(),
	args: { children: <ToolCallRow item={TOOLS.command} /> },
} satisfies Meta<typeof RailStep>;

export default meta;
type Story = StoryObj<typeof meta>;

/** One step: the spine ends at its branch. */
export const Single: Story = {};

/** Several steps: the spine runs on and the last one ends it. */
export const Several: Story = {
	render: () => (
		<div>
			<RailStep>
				<ToolCallRow item={TOOLS.read} />
			</RailStep>
			<RailStep>
				<ToolCallRow item={TOOLS.search} />
			</RailStep>
			<RailStep>
				<ToolCallRow item={TOOLS.edited} />
			</RailStep>
		</div>
	),
};

export const WrappedTextNarrow: Story = {
	args: { children: <p className="text-sm">{LONG_SENTENCE}</p> },
	parameters: { paneWidth: NARROW_PANE },
	play: async ({ canvasElement }) => expectLaidOut(canvasElement),
};
