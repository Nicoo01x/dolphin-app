import {
	generateBashCompletion,
	generateZshCompletion,
	introspectCli,
	positional,
} from "@dolphin/cli-framework";
import { command } from "../../lib/command";

export default command({
	description:
		"Print a shell completion script; load it with: source <(dolphin completion zsh)",
	skipMiddleware: true,
	args: [
		positional("shell")
			.enum("bash", "zsh")
			.required()
			.desc("Shell to generate the script for"),
	],
	run: async ({ args }) => {
		const generate =
			args.shell === "zsh" ? generateZshCompletion : generateBashCompletion;
		return { raw: generate(introspectCli()) };
	},
});
