import { CLIError, positional, string } from "@dolphin/cli-framework";
import { readPublicEnv } from "@dolphin/shared/public-env";
import { workspacesDescriptionSet } from "@dolphin/tools/operations/workspaces/description-set";
import { command } from "../../../../lib/command";
import { readStdin } from "../../../../lib/plugins/inputs";
import {
	createCliToolContext,
	runOperation,
} from "../../../../lib/tool-context";

export default command({
	description:
		"Set a cloud workspace's description, as markdown. Inside a cloud workspace it defaults to that workspace",
	args: [
		positional("description").desc(
			"The description; read from stdin when omitted",
		),
	],
	options: {
		workspace: string().desc(
			"Cloud workspace id (default: the cloud workspace this runs in)",
		),
	},
	run: async ({ ctx, args, options }) => {
		const id = options.workspace ?? readPublicEnv("SANDBOX_WORKSPACE_ID");
		if (!id) {
			throw new CLIError(
				"No cloud workspace",
				"Pass --workspace <id>, or run this inside a cloud workspace",
			);
		}
		const description =
			(args.description as string | undefined) ?? (await readStdin()) ?? "";
		return runOperation(
			workspacesDescriptionSet,
			{ id, description },
			createCliToolContext(ctx, { host: undefined, local: undefined }),
		);
	},
});
