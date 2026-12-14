// Dynamic so the demo account and the review contact never enter the repo: they
// come from the APP_REVIEW_* variables in the root .env (or the shell).
// Submission checklist and what to do on rejection or delay: see RELEASE.md.

const path = require("node:path");
require("dotenv").config({
	path: path.resolve(__dirname, "../../.env"),
	quiet: true,
});

// App Review reads these notes under time pressure, so they lead with what the
// app is (a remote client, nothing runs on the device) and then address the
// guidelines a reviewer is most likely to check, each under a short heading.
const reviewNotes = [
	"PLEASE SIGN IN WITH THE DEMO ACCOUNT BELOW ('Sign in with email'). Sign in with Apple, GitHub, or Google creates a new free account, which shows only an informational screen.",
	"",
	"WHAT THE APP IS",
	"Dolphin Mobile is the companion app for Dolphin, a desktop tool where developers run AI coding agents on their own computers or in Dolphin cloud workspaces. The phone app is a remote client for those sessions, in the same class as an SSH or remote desktop client: it shows agent progress, lets the user chat with an agent, review file diffs, and type into a terminal session that is running on the user's own machine. The app does not download, install, or execute any user or project code on the device: it renders data streamed from the user's host and sends keystrokes back to the remote session.",
	"",
	"HOW TO REVIEW",
	"1. On the sign-in screen tap 'Sign in with email' and use the demo account below (no two-factor prompt; the account belongs to an organization that already has a workspace with sample agent sessions, so nothing needs to be installed to see the full app).",
	"2. Home lists workspaces and sessions. Open a session to read the agent transcript, chat with it, view the files it changed, and open the terminal.",
	"3. Settings is reachable from the organization name in the top-left; account deletion is there under Danger Zone.",
	"",
	"GUIDELINES WE EXPECT YOU TO CHECK",
	"Background audio (2.5.4): Voice mode is a live spoken conversation with the user's coding agent, and it keeps running while the phone is locked or the app is in the background.",
	"Sign-in (4.8): Sign in with Apple is offered alongside GitHub, Google, and email. Any of them creates a free account instantly, which lands on the Pro-required screen described above; the demo account is the one with a paid workspace.",
	"Account deletion (5.1.1 v): Settings > Danger Zone > Delete account, in-app, no email or web visit required.",
	"Code execution (2.5.2): No user or project code is downloaded or executed on the device. The terminal tab renders output streamed from the user's own session and sends keystrokes to it; the agents themselves run on the user's computer or in their cloud workspace.",
	"Originality (4.3): This is the official mobile client for Dolphin, our own product, built and operated by Nico It is not a template, a repackaged app, or a wrapper around another vendor's tool: it talks to our own API (api.odolphin.tech) and to the Dolphin host agent that our desktop app installs (plus crash and usage reporting through Sentry and PostHog, declared in App Privacy), and the bundle identifier (sh.dolphin.mobile) matches our domain. The full source of this app is public in our repository at https://github.com/Nicoo01x/dolphin-app (apps/mobile, 13,000+ stars). Other apps in this category are phone front-ends for a third-party CLI; Dolphin Mobile only works with Dolphin accounts, workspaces, and hosts.",
	"Permissions: Photos and camera are used only to attach images to chat messages. The microphone is used to dictate a message (transcribed on the device, with speech recognition if iOS asks for it) and for voice mode. Each prompt appears the first time the feature is used and the app works without any of them.",
	"",
	"Questions: support@odolphin.tech.",
].join("\n");

module.exports = {
	configVersion: 0,
	apple: {
		// submit-review.ts sets this to the version of the build it submits.
		version: process.env.APP_STORE_VERSION ?? "1.2.4",
		copyright: "2026 Nico",
		categories: ["DEVELOPER_TOOLS", "PRODUCTIVITY"],
		info: {
			"en-US": {
				title: "Dolphin",
				subtitle: "Manage AI agents on the go",
				promoText:
					"Your agents keep working when you leave your desk. Start a task, follow it live, and review the diff from your phone.",
				description: [
					"Dolphin runs many coding agents in parallel, each in its own workspace on your computer or in the cloud. This app keeps every one of them within reach, so you can start tasks, follow every session, and review and merge the work from your phone.",
					"",
					"RUN MANY AGENTS AT ONCE",
					"Give every task its own agent, branch, and workspace, so agents work side by side without touching your main branch. Start a new one here: pick a project, an agent, and a model, and send the task.",
					"",
					"FOLLOW EVERY SESSION LIVE",
					"Watch each agent's messages and commands as they happen. See at a glance which sessions are working, which need your approval, and which are done.",
					"",
					"TALK TO YOUR AGENTS",
					"Answer a question or send the next instruction while the agent works. Dictate when typing is a chore, attach a photo or a screenshot, or switch to voice mode and talk it through.",
					"",
					"REVIEW AND MERGE",
					"Read every changed file with syntax highlighting, comment on any line, and send your review to the agent in one step. When the pull request's checks are green, merge it from your phone.",
					"",
					"THE REAL TERMINAL",
					"Open a session's terminal to read the raw output or type a command. It runs on your computer or cloud workspace; nothing runs on your phone.",
					"",
					"GET STARTED",
					"Install Dolphin on your computer from odolphin.tech and sign in here with the same account. Your machines and cloud workspaces appear with their sessions. Dolphin Mobile is included with Dolphin Pro for organizations.",
					"",
					"ALSO IN THE APP",
					"• Works with Claude Code, Codex, Gemini CLI, Cursor Agent, GitHub Copilot, OpenCode, Amp, and more",
					"• Search and filter sessions by status, project, or teammate",
					"• Share a workspace with a teammate",
					"• Read and comment on the pages your agents publish",
					"• Available in 18 languages",
					"",
					"Dolphin is not affiliated with the makers of the agents named above.",
				].join("\n"),
				keywords: [
					"code review",
					"pull request",
					"diff",
					"terminal",
					"git",
					"developer",
					"programming",
					"remote",
					"vibe coding",
					"llm",
					"assistant",
				],
				marketingUrl: "https://odolphin.tech",
				supportUrl: "https://odolphin.tech",
				privacyPolicyUrl: "https://odolphin.tech/privacidad",
			},
		},
		review: {
			firstName: process.env.APP_REVIEW_FIRST_NAME ?? "",
			lastName: process.env.APP_REVIEW_LAST_NAME ?? "",
			email: "support@odolphin.tech",
			phone: process.env.APP_REVIEW_PHONE ?? "",
			demoRequired: true,
			demoUsername: process.env.APP_REVIEW_EMAIL ?? "",
			demoPassword: process.env.APP_REVIEW_PASSWORD ?? "",
			notes: reviewNotes,
		},
	},
};
