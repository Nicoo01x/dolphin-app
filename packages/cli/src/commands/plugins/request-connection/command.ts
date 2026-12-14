import { positional, string } from "@dolphin/cli-framework";
import { pluginsRequestConnection } from "@dolphin/tools/operations/plugins/request-connection";
import { command } from "../../../lib/command";
import { createCliToolContext, runOperation } from "../../../lib/tool-context";

export default command({
	description:
		"Ask for a plugin to be set up; in a chat this shows the user a connect card",
	args: [positional("plugin").required().desc("Plugin name")],
	options: {
		marketplace: string().desc("Marketplace, when two plugins share a name"),
	},
	run: async ({ ctx, args, options }) =>
		runOperation(
			pluginsRequestConnection,
			{ plugin: args.plugin as string, marketplace: options.marketplace },
			createCliToolContext(ctx, { host: undefined, local: undefined }),
		),
});
