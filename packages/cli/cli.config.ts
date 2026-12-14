import { boolean, defineConfig, string } from "@dolphin/cli-framework";
import { COMPANY } from "@dolphin/shared/constants";
import { readPublicEnv } from "@dolphin/shared/public-env";
import pkg from "./package.json" with { type: "json" };

const VERSION = pkg.version;

export default defineConfig({
	name: "dolphin",
	version: VERSION,
	commandsDir: "./src/commands",
	outfile: "./dist/dolphin",
	plugins: "./cli.plugins.ts",
	define: {
		"process.env.DOLPHIN_VERSION": JSON.stringify(VERSION),
		"process.env.DOLPHIN_CLI_CHANNEL": JSON.stringify(
			process.env.DOLPHIN_CLI_CHANNEL ?? "standalone",
		),
		"process.env.NEXT_PUBLIC_ROOT_DOMAIN": JSON.stringify(
			process.env.NEXT_PUBLIC_ROOT_DOMAIN || "odolphin.tech",
		),
	},
	globals: {
		json: boolean().desc("Output as JSON (auto-on under CI/agent envs)"),
		quiet: boolean().desc("Output IDs only"),
		apiKey: string()
			.env("DOLPHIN_API_KEY")
			.desc(
				"Use a Dolphin API key (sk_live_…) instead of OAuth login. $DOLPHIN_API_KEY also works",
			),
	},
	audiences: () =>
		process.env.DOLPHIN_CLI_AUDIENCE === "internal" ||
		readPublicEnv("SANDBOX_WORKSPACE_ID")
			? ["internal", "public"]
			: ["public"],
	sandbox: () => Boolean(readPublicEnv("SANDBOX_WORKSPACE_ID")),
	help: {
		tagline: "Command your fleet of coding agents from any shell.",
		docsUrl: COMPANY.GITHUB_URL,
		sections: [
			{
				title: "Workspaces & agents",
				commands: [
					"workspaces",
					"worktrees",
					"environments",
					"sessions",
					"agents",
					"terminals",
					"panes",
					"ports",
					"snapshot",
					"scripts",
				],
			},
			{ title: "Tasks & automations", commands: ["tasks", "automations"] },
			{ title: "Pages", commands: ["pages"] },
			{
				title: "Plugins",
				commands: ["plugins", "mcp", "skills"],
			},
			{
				title: "Hosts & projects",
				commands: ["hosts", "projects", "start", "status", "stop"],
			},
			{
				title: "Account & app",
				commands: [
					"auth",
					"connections",
					"integrations",
					"organization",
					"settings",
					"update",
					"feedback",
				],
			},
			{
				title: "Shell & tooling",
				commands: ["completion", "schema", "config"],
			},
		],
		examples: [
			{
				cmd: 'dolphin ws create --local --project <id> --name fix-tests --branch fix-tests --agent claude --prompt "fix the flaky tests"',
				desc: "Spin up an isolated workspace and put an agent to work",
			},
			{
				cmd: "dolphin terminals read --local --workspace <id> --terminal <id>",
				desc: "Peek at what an agent is doing right now",
			},
			{
				cmd: 'dolphin automations create --name nightly-audit --local --project <id> --rrule "FREQ=DAILY" --prompt "audit deps"',
				desc: "Schedule a recurring agent run",
			},
		],
	},
});
