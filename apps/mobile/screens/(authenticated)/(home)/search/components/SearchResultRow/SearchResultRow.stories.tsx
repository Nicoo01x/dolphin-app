import type { Meta, StoryObj } from "@storybook/react-native";
import { View } from "react-native";
import { action } from "storybook/actions";
import type { HostWorkspaceItem } from "@/hooks/useHostWorkspaces";
import { SearchResultRow } from "./SearchResultRow";

const CREATED_AT = new Date("2026-11-28T09:14:00Z");

function workspace(
	id: string,
	name: string,
	branch: string,
): HostWorkspaceItem {
	return {
		id,
		organizationId: "org_acme",
		projectId: "proj_dolphin",
		hostId: "host_kian_mbp",
		name,
		branch,
		type: "worktree",
		createdByUserId: "user_kian",
		taskId: null,
		createdAt: CREATED_AT,
		updatedAt: CREATED_AT,
		tags: [],
		worktreePath: `/Users/kian/.dolphin/worktrees/dolphin/${branch}`,
		worktreeExists: true,
		projectName: "dolphin",
		lastActivityAt: CREATED_AT.getTime(),
		archivedAt: null,
		archiveReason: null,
		hostReachable: true,
	} as HostWorkspaceItem;
}

const LOGIN = workspace(
	"ws_login",
	"Fix login redirect loop",
	"kian/fix-login-redirect",
);

const meta = {
	title: "home/SearchResultRow",
	component: SearchResultRow,
	parameters: { fullBleed: true },
	args: {
		workspace: LOGIN,
		placeName: "Kian's MacBook Pro",
		projectName: "dolphin",
		attention: null,
		creating: false,
		unreachable: false,
		onOpen: action("open"),
	},
} satisfies Meta<typeof SearchResultRow>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const NoProject: Story = { args: { projectName: null } };

export const Working: Story = { args: { attention: "working" } };

export const NeedsInput: Story = { args: { attention: "permission" } };

/** Its host is offline: dimmed and not tappable. */
export const Unreachable: Story = {
	args: { unreachable: true, placeName: "Office Mac mini" },
};

/** Matches across places. */
export const Results: Story = {
	render: (args) => (
		<View>
			<SearchResultRow {...args} />
			<SearchResultRow
				{...args}
				workspace={workspace(
					"ws_login_tests",
					"Add tests for login redirect",
					"sara/login-redirect-tests",
				)}
				placeName="Cloud"
				projectName="acme/web-dashboard"
				attention="review"
			/>
			<SearchResultRow
				{...args}
				workspace={workspace(
					"ws_login_copy",
					"Login page copy update",
					"maria/login-copy",
				)}
				placeName="Office Mac mini"
				unreachable
			/>
		</View>
	),
};
