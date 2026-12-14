import type { ToolCall } from "@dolphin/chat/protocol";
import type { MessageDescriptor } from "@lingui/core";
import { msg } from "@lingui/core/macro";

const DOLPHIN_SERVERS: ReadonlySet<string> = new Set(["dolphin"]);

type ToolLabel = { running: MessageDescriptor; settled: MessageDescriptor };

export const DOLPHIN_TOOL_LABELS: Record<string, ToolLabel> = {
	tasks_list: {
		running: msg({ message: "Listing tasks", context: "Dolphin tool" }),
		settled: msg({ message: "Listed tasks", context: "Dolphin tool" }),
	},
	tasks_get: {
		running: msg({ message: "Reading task", context: "Dolphin tool" }),
		settled: msg({ message: "Read task", context: "Dolphin tool" }),
	},
	tasks_create: {
		running: msg({ message: "Creating task", context: "Dolphin tool" }),
		settled: msg({ message: "Created task", context: "Dolphin tool" }),
	},
	tasks_update: {
		running: msg({ message: "Updating task", context: "Dolphin tool" }),
		settled: msg({ message: "Updated task", context: "Dolphin tool" }),
	},
	tasks_delete: {
		running: msg({ message: "Deleting task", context: "Dolphin tool" }),
		settled: msg({ message: "Deleted task", context: "Dolphin tool" }),
	},
	tasks_statuses_list: {
		running: msg({ message: "Listing task statuses", context: "Dolphin tool" }),
		settled: msg({ message: "Listed task statuses", context: "Dolphin tool" }),
	},
	organization_members_list: {
		running: msg({ message: "Listing members", context: "Dolphin tool" }),
		settled: msg({ message: "Listed members", context: "Dolphin tool" }),
	},
	automations_list: {
		running: msg({ message: "Listing automations", context: "Dolphin tool" }),
		settled: msg({ message: "Listed automations", context: "Dolphin tool" }),
	},
	automations_get: {
		running: msg({ message: "Reading automation", context: "Dolphin tool" }),
		settled: msg({ message: "Read automation", context: "Dolphin tool" }),
	},
	automations_get_prompt: {
		running: msg({
			message: "Reading automation prompt",
			context: "Dolphin tool",
		}),
		settled: msg({
			message: "Read automation prompt",
			context: "Dolphin tool",
		}),
	},
	automations_create: {
		running: msg({ message: "Creating automation", context: "Dolphin tool" }),
		settled: msg({ message: "Created automation", context: "Dolphin tool" }),
	},
	automations_update: {
		running: msg({ message: "Updating automation", context: "Dolphin tool" }),
		settled: msg({ message: "Updated automation", context: "Dolphin tool" }),
	},
	automations_set_prompt: {
		running: msg({
			message: "Setting automation prompt",
			context: "Dolphin tool",
		}),
		settled: msg({ message: "Set automation prompt", context: "Dolphin tool" }),
	},
	automations_archive: {
		running: msg({ message: "Archiving automation", context: "Dolphin tool" }),
		settled: msg({ message: "Archived automation", context: "Dolphin tool" }),
	},
	automations_unarchive: {
		running: msg({ message: "Restoring automation", context: "Dolphin tool" }),
		settled: msg({ message: "Restored automation", context: "Dolphin tool" }),
	},
	automations_delete: {
		running: msg({ message: "Deleting automation", context: "Dolphin tool" }),
		settled: msg({ message: "Deleted automation", context: "Dolphin tool" }),
	},
	automations_pause: {
		running: msg({ message: "Pausing automation", context: "Dolphin tool" }),
		settled: msg({ message: "Paused automation", context: "Dolphin tool" }),
	},
	automations_resume: {
		running: msg({ message: "Resuming automation", context: "Dolphin tool" }),
		settled: msg({ message: "Resumed automation", context: "Dolphin tool" }),
	},
	automations_trigger_options: {
		running: msg({
			message: "Listing trigger options",
			context: "Dolphin tool",
		}),
		settled: msg({
			message: "Listed trigger options",
			context: "Dolphin tool",
		}),
	},
	automations_run: {
		running: msg({ message: "Running automation", context: "Dolphin tool" }),
		settled: msg({ message: "Ran automation", context: "Dolphin tool" }),
	},
	automations_logs: {
		running: msg({
			message: "Listing automation runs",
			context: "Dolphin tool",
		}),
		settled: msg({
			message: "Listed automation runs",
			context: "Dolphin tool",
		}),
	},
	workspaces_list: {
		running: msg({ message: "Listing workspaces", context: "Dolphin tool" }),
		settled: msg({ message: "Listed workspaces", context: "Dolphin tool" }),
	},
	workspaces_create: {
		running: msg({ message: "Creating workspace", context: "Dolphin tool" }),
		settled: msg({ message: "Created workspace", context: "Dolphin tool" }),
	},
	workspaces_update: {
		running: msg({ message: "Updating workspace", context: "Dolphin tool" }),
		settled: msg({ message: "Updated workspace", context: "Dolphin tool" }),
	},
	workspaces_delete: {
		running: msg({ message: "Deleting workspace", context: "Dolphin tool" }),
		settled: msg({ message: "Deleted workspace", context: "Dolphin tool" }),
	},
	agents_create: {
		running: msg({ message: "Launching agent", context: "Dolphin tool" }),
		settled: msg({ message: "Launched agent", context: "Dolphin tool" }),
	},
	agents_list: {
		running: msg({ message: "Listing agents", context: "Dolphin tool" }),
		settled: msg({ message: "Listed agents", context: "Dolphin tool" }),
	},
	sessions_create: {
		running: msg({ message: "Starting chat session", context: "Dolphin tool" }),
		settled: msg({ message: "Started chat session", context: "Dolphin tool" }),
	},
	sessions_read: {
		running: msg({ message: "Reading chat session", context: "Dolphin tool" }),
		settled: msg({ message: "Read chat session", context: "Dolphin tool" }),
	},
	sessions_send: {
		running: msg({
			message: "Sending to chat session",
			context: "Dolphin tool",
		}),
		settled: msg({ message: "Sent to chat session", context: "Dolphin tool" }),
	},
	terminals_create: {
		running: msg({ message: "Opening terminal", context: "Dolphin tool" }),
		settled: msg({ message: "Opened terminal", context: "Dolphin tool" }),
	},
	terminals_list: {
		running: msg({ message: "Listing terminals", context: "Dolphin tool" }),
		settled: msg({ message: "Listed terminals", context: "Dolphin tool" }),
	},
	terminals_send: {
		running: msg({ message: "Sending to terminal", context: "Dolphin tool" }),
		settled: msg({ message: "Sent to terminal", context: "Dolphin tool" }),
	},
	terminals_read: {
		running: msg({ message: "Reading terminal", context: "Dolphin tool" }),
		settled: msg({ message: "Read terminal", context: "Dolphin tool" }),
	},
	terminals_close: {
		running: msg({ message: "Closing terminal", context: "Dolphin tool" }),
		settled: msg({ message: "Closed terminal", context: "Dolphin tool" }),
	},
	plugins_search: {
		running: msg({ message: "Searching plugins", context: "Dolphin tool" }),
		settled: msg({ message: "Searched plugins", context: "Dolphin tool" }),
	},
	plugins_request_connection: {
		running: msg({ message: "Checking plugin", context: "Dolphin tool" }),
		settled: msg({ message: "Checked plugin", context: "Dolphin tool" }),
	},
	pages_list: {
		running: msg({ message: "Listing pages", context: "Dolphin tool" }),
		settled: msg({ message: "Listed pages", context: "Dolphin tool" }),
	},
	pages_get: {
		running: msg({ message: "Reading page", context: "Dolphin tool" }),
		settled: msg({ message: "Read page", context: "Dolphin tool" }),
	},
	pages_versions: {
		running: msg({ message: "Listing page versions", context: "Dolphin tool" }),
		settled: msg({ message: "Listed page versions", context: "Dolphin tool" }),
	},
	pages_pull: {
		running: msg({ message: "Downloading page", context: "Dolphin tool" }),
		settled: msg({ message: "Downloaded page", context: "Dolphin tool" }),
	},
	pages_storage: {
		running: msg({ message: "Reading page storage", context: "Dolphin tool" }),
		settled: msg({ message: "Read page storage", context: "Dolphin tool" }),
	},
	pages_storage_set: {
		running: msg({ message: "Saving page storage", context: "Dolphin tool" }),
		settled: msg({ message: "Saved page storage", context: "Dolphin tool" }),
	},
	pages_storage_remove: {
		running: msg({ message: "Removing page storage", context: "Dolphin tool" }),
		settled: msg({ message: "Removed page storage", context: "Dolphin tool" }),
	},
	pages_publish: {
		running: msg({ message: "Publishing page", context: "Dolphin tool" }),
		settled: msg({ message: "Published page", context: "Dolphin tool" }),
	},
	pages_comments_list: {
		running: msg({ message: "Listing page comments", context: "Dolphin tool" }),
		settled: msg({ message: "Listed page comments", context: "Dolphin tool" }),
	},
	pages_comments_reply: {
		running: msg({ message: "Replying to comment", context: "Dolphin tool" }),
		settled: msg({ message: "Replied to comment", context: "Dolphin tool" }),
	},
	pages_comments_resolve: {
		running: msg({ message: "Resolving comment", context: "Dolphin tool" }),
		settled: msg({ message: "Resolved comment", context: "Dolphin tool" }),
	},
	projects_list: {
		running: msg({ message: "Listing projects", context: "Dolphin tool" }),
		settled: msg({ message: "Listed projects", context: "Dolphin tool" }),
	},
	hosts_list: {
		running: msg({ message: "Listing hosts", context: "Dolphin tool" }),
		settled: msg({ message: "Listed hosts", context: "Dolphin tool" }),
	},
	feedback_submit: {
		running: msg({ message: "Sending feedback", context: "Dolphin tool" }),
		settled: msg({ message: "Sent feedback", context: "Dolphin tool" }),
	},
	projects_create: {
		running: msg({ message: "Creating project", context: "Dolphin tool" }),
		settled: msg({ message: "Created project", context: "Dolphin tool" }),
	},
	pages_archive: {
		running: msg({ message: "Archiving page", context: "Dolphin tool" }),
		settled: msg({ message: "Archived page", context: "Dolphin tool" }),
	},
	pages_delete: {
		running: msg({ message: "Deleting page", context: "Dolphin tool" }),
		settled: msg({ message: "Deleted page", context: "Dolphin tool" }),
	},
	pages_duplicate: {
		running: msg({ message: "Duplicating page", context: "Dolphin tool" }),
		settled: msg({ message: "Duplicated page", context: "Dolphin tool" }),
	},
	pages_unarchive: {
		running: msg({ message: "Restoring page", context: "Dolphin tool" }),
		settled: msg({ message: "Restored page", context: "Dolphin tool" }),
	},
	pages_watch_list: {
		running: msg({ message: "Listing page watches", context: "Dolphin tool" }),
		settled: msg({ message: "Listed page watches", context: "Dolphin tool" }),
	},
	pages_watch_stop: {
		running: msg({ message: "Stopping page watch", context: "Dolphin tool" }),
		settled: msg({ message: "Stopped page watch", context: "Dolphin tool" }),
	},
	environments_archive: {
		running: msg({ message: "Archiving environment", context: "Dolphin tool" }),
		settled: msg({ message: "Archived environment", context: "Dolphin tool" }),
	},
	environments_builds: {
		running: msg({
			message: "Listing environment builds",
			context: "Dolphin tool",
		}),
		settled: msg({
			message: "Listed environment builds",
			context: "Dolphin tool",
		}),
	},
	environments_create: {
		running: msg({ message: "Creating environment", context: "Dolphin tool" }),
		settled: msg({ message: "Created environment", context: "Dolphin tool" }),
	},
	environments_list: {
		running: msg({ message: "Listing environments", context: "Dolphin tool" }),
		settled: msg({ message: "Listed environments", context: "Dolphin tool" }),
	},
	environments_rebuild: {
		running: msg({
			message: "Rebuilding environment",
			context: "Dolphin tool",
		}),
		settled: msg({ message: "Rebuilt environment", context: "Dolphin tool" }),
	},
	environments_replace: {
		running: msg({ message: "Replacing environment", context: "Dolphin tool" }),
		settled: msg({ message: "Replaced environment", context: "Dolphin tool" }),
	},
	environments_repos: {
		running: msg({
			message: "Listing environment repositories",
			context: "Dolphin tool",
		}),
		settled: msg({
			message: "Listed environment repositories",
			context: "Dolphin tool",
		}),
	},
	environments_restore: {
		running: msg({ message: "Restoring environment", context: "Dolphin tool" }),
		settled: msg({ message: "Restored environment", context: "Dolphin tool" }),
	},
	environments_save: {
		running: msg({ message: "Saving environment", context: "Dolphin tool" }),
		settled: msg({ message: "Saved environment", context: "Dolphin tool" }),
	},
	environments_update: {
		running: msg({ message: "Updating environment", context: "Dolphin tool" }),
		settled: msg({ message: "Updated environment", context: "Dolphin tool" }),
	},
	environments_config_get: {
		running: msg({
			message: "Reading environment config",
			context: "Dolphin tool",
		}),
		settled: msg({
			message: "Read environment config",
			context: "Dolphin tool",
		}),
	},
	environments_config_set: {
		running: msg({
			message: "Changing environment config",
			context: "Dolphin tool",
		}),
		settled: msg({
			message: "Changed environment config",
			context: "Dolphin tool",
		}),
	},
	environments_config_unset: {
		running: msg({
			message: "Removing environment config key",
			context: "Dolphin tool",
		}),
		settled: msg({
			message: "Removed environment config key",
			context: "Dolphin tool",
		}),
	},
	environments_secrets_delete: {
		running: msg({
			message: "Deleting environment variable",
			context: "Dolphin tool",
		}),
		settled: msg({
			message: "Deleted environment variable",
			context: "Dolphin tool",
		}),
	},
	environments_secrets_list: {
		running: msg({
			message: "Listing environment secrets",
			context: "Dolphin tool",
		}),
		settled: msg({
			message: "Listed environment secrets",
			context: "Dolphin tool",
		}),
	},
	environments_secrets_set: {
		running: msg({
			message: "Setting environment secrets",
			context: "Dolphin tool",
		}),
		settled: msg({
			message: "Set environment secrets",
			context: "Dolphin tool",
		}),
	},
	workspaces_activity: {
		running: msg({
			message: "Reading workspace activity",
			context: "Dolphin tool",
		}),
		settled: msg({
			message: "Read workspace activity",
			context: "Dolphin tool",
		}),
	},
	workspaces_description_set: {
		running: msg({
			message: "Setting workspace description",
			context: "Dolphin tool",
		}),
		settled: msg({
			message: "Set workspace description",
			context: "Dolphin tool",
		}),
	},
	workspaces_get: {
		running: msg({ message: "Reading workspace", context: "Dolphin tool" }),
		settled: msg({ message: "Read workspace", context: "Dolphin tool" }),
	},
	workspaces_open: {
		running: msg({
			message: "Getting workspace link",
			context: "Dolphin tool",
		}),
		settled: msg({ message: "Got workspace link", context: "Dolphin tool" }),
	},
	workspaces_pull_requests: {
		running: msg({ message: "Listing pull requests", context: "Dolphin tool" }),
		settled: msg({ message: "Listed pull requests", context: "Dolphin tool" }),
	},
	workspaces_restart: {
		running: msg({ message: "Restarting workspace", context: "Dolphin tool" }),
		settled: msg({ message: "Restarted workspace", context: "Dolphin tool" }),
	},
	workspaces_share_add: {
		running: msg({ message: "Sharing workspace", context: "Dolphin tool" }),
		settled: msg({ message: "Shared workspace", context: "Dolphin tool" }),
	},
	workspaces_share_list: {
		running: msg({
			message: "Listing workspace shares",
			context: "Dolphin tool",
		}),
		settled: msg({
			message: "Listed workspace shares",
			context: "Dolphin tool",
		}),
	},
	workspaces_share_remove: {
		running: msg({
			message: "Removing workspace share",
			context: "Dolphin tool",
		}),
		settled: msg({
			message: "Removed workspace share",
			context: "Dolphin tool",
		}),
	},
	workspaces_sleep: {
		running: msg({
			message: "Putting workspace to sleep",
			context: "Dolphin tool",
		}),
		settled: msg({
			message: "Put workspace to sleep",
			context: "Dolphin tool",
		}),
	},
	workspaces_unarchive: {
		running: msg({ message: "Restoring workspace", context: "Dolphin tool" }),
		settled: msg({ message: "Restored workspace", context: "Dolphin tool" }),
	},
	terminals_wait: {
		running: msg({
			message: "Waiting for terminal output",
			context: "Dolphin tool",
		}),
		settled: msg({
			message: "Waited for terminal output",
			context: "Dolphin tool",
		}),
	},
	sessions_close: {
		running: msg({ message: "Closing chat session", context: "Dolphin tool" }),
		settled: msg({ message: "Closed chat session", context: "Dolphin tool" }),
	},
	sessions_import: {
		running: msg({
			message: "Importing chat session",
			context: "Dolphin tool",
		}),
		settled: msg({ message: "Imported chat session", context: "Dolphin tool" }),
	},
	sessions_list: {
		running: msg({ message: "Listing chat sessions", context: "Dolphin tool" }),
		settled: msg({ message: "Listed chat sessions", context: "Dolphin tool" }),
	},
	sessions_resume: {
		running: msg({ message: "Resuming chat session", context: "Dolphin tool" }),
		settled: msg({ message: "Resumed chat session", context: "Dolphin tool" }),
	},
	sessions_search: {
		running: msg({
			message: "Searching chat sessions",
			context: "Dolphin tool",
		}),
		settled: msg({
			message: "Searched chat sessions",
			context: "Dolphin tool",
		}),
	},
	agents_explain: {
		running: msg({
			message: "Explaining agent state",
			context: "Dolphin tool",
		}),
		settled: msg({ message: "Explained agent state", context: "Dolphin tool" }),
	},
	agents_read: {
		running: msg({
			message: "Reading agent transcript",
			context: "Dolphin tool",
		}),
		settled: msg({ message: "Read agent transcript", context: "Dolphin tool" }),
	},
	agents_wait: {
		running: msg({ message: "Waiting for agent", context: "Dolphin tool" }),
		settled: msg({ message: "Waited for agent", context: "Dolphin tool" }),
	},
};

export type DolphinToolChip = {
	kind: "task" | "workspace" | "page";
	label: string;
};

function dolphinToolName(item: ToolCall): string | null {
	const server = item.mcpServer;
	if (!server || !DOLPHIN_SERVERS.has(server.name)) return null;
	return Object.hasOwn(DOLPHIN_TOOL_LABELS, server.tool) ? server.tool : null;
}

export function dolphinToolLabel(item: ToolCall): MessageDescriptor | null {
	const name = dolphinToolName(item);
	if (!name) return null;
	const label = DOLPHIN_TOOL_LABELS[name] as ToolLabel;
	return item.status === "running" ? label.running : label.settled;
}

function record(value: unknown): Record<string, unknown> | null {
	return value && typeof value === "object" && !Array.isArray(value)
		? (value as Record<string, unknown>)
		: null;
}

function parsedText(item: ToolCall): Record<string, unknown> | null {
	const [content, ...rest] = item.content;
	if (rest.length > 0 || content?.type !== "text") return null;
	try {
		return record(JSON.parse(content.text));
	} catch {
		return null;
	}
}

/** The tool's result object: `structuredContent`, or the JSON text Dolphin tools return beside it. */
function structuredResult(item: ToolCall): Record<string, unknown> | null {
	const structured = record(record(item.rawOutput)?.structuredContent);
	return structured ?? parsedText(item);
}

function stringField(value: unknown, field: string): string | null {
	const text = record(value)?.[field];
	return typeof text === "string" && text.length > 0 ? text : null;
}

export function dolphinToolChips(item: ToolCall): DolphinToolChip[] {
	const name = dolphinToolName(item);
	if (!name || item.status !== "completed") return [];
	const result = structuredResult(item);
	if (!result) return [];
	let chip: DolphinToolChip | null = null;
	if (name === "tasks_create" || name === "tasks_update") {
		const label = stringField(result.task, "title");
		if (label) chip = { kind: "task", label };
	} else if (name === "workspaces_create") {
		const label = stringField(result.workspace, "name");
		if (label) chip = { kind: "workspace", label };
	} else if (name === "pages_publish") {
		const label = stringField(result, "title");
		if (label) chip = { kind: "page", label };
	}
	return chip ? [chip] : [];
}
