import { string } from "@dolphin/cli-framework";
import {
	resolveTracker,
	type TaskTracker,
} from "@dolphin/tools/operations/tasks/tracker";
import type { CliToolContext } from "../../lib/tool-context";

export const trackerOption = string()
	.enum("dolphin", "linear")
	.desc(
		"Work on Dolphin tasks or Linear issues (default: the organization's setting)",
	);

/** Resolved once up front, so the command knows which shape the operation returns. */
export function resolveCliTracker(
	tools: CliToolContext,
	requested: string | undefined,
): Promise<TaskTracker> {
	return resolveTracker(
		tools.api,
		requested === "dolphin" || requested === "linear" ? requested : undefined,
	);
}

export function splitLabels(labels: string | undefined): string[] | undefined {
	return labels
		?.split(",")
		.map((label) => label.trim())
		.filter(Boolean);
}
