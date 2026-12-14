---
name: 10x
description: Personalized audit that teaches the advanced Dolphin features the user isn't using yet (automations, parallel agents, tasks, multi-host, terminal remote control, custom commands, MCP, pages) and sets them up live. Use when the user wants to get more out of Dolphin, asks "what else can Dolphin do", "how do I 10x my workflow", "what am I missing", or wants to learn a specific Dolphin feature.
argument-hint: optional topic, e.g. automations
allowed-tools: Bash(dolphin:*) Bash(dolphin:*) Bash(bash ${CLAUDE_SKILL_DIR}/scripts/audit.sh *)
---

# Dolphin 10x

If `dolphin` is not found, run the same command as `dolphin`, or update the CLI.

Teach the user the advanced Dolphin features they aren't using yet, grounded in their real usage rather than a lecture. If they named a topic after the command, skip the audit and go straight to that topic.

## 1. Audit (read-only)

Run `bash scripts/audit.sh` from this skill's directory (`bash ${CLAUDE_SKILL_DIR}/scripts/audit.sh` in Claude Code). It runs `dolphin auth whoami`, `automations list`, `workspaces list` (the cloud for accounts with cloud workspaces, else this machine) and `workspaces list --local`, `agents list --local`, `hosts list`, `tasks list`, and `pages list` with `--json`, tolerating individual failures, and prints one JSON object.

Use the Dolphin MCP tools when they are in your tool list (a chat host such as Claude.ai or ChatGPT with the Dolphin connector), and the `dolphin` CLI otherwise. With the MCP tools, the audit is `automations_list`, `workspaces_list` (cloud workspaces), `hosts_list`, `tasks_list` and `pages_list`, plus `agents_list` and `workspaces_list` with a `hostId` from `hosts_list` for each host. `auth whoami` and `scripts/audit.sh` are local-only.

If the CLI is missing, offer to install it with the steps at https://github.com/Nicoo01x/dolphin-app#readme. If unauthenticated, `dolphin auth login`. If the audit is impossible, ask the user what their current workflow looks like and proceed from their answer.

## 2. Scorecard

Compare their usage against the catalog below and present a short scorecard: the 3-5 highest-impact features they aren't using, one line each on the payoff. No walls of text.

## 3. Walk through one at a time

For each recommendation in order: a two-sentence pitch, then ask (use the ask_user tool if available) with options **Set it up now** / **Tell me more** / **Skip**. "Set it up now" means actually doing it, creating the real automation or spawning the real workspace, after confirming the specifics (name, schedule, prompt) with the user. Never print instructions as a substitute for doing it.

## Catalog

With the MCP tools, set up a feature with the tool of the same name: `automations_create` and `automations_logs`, `workspaces_create` (`hostId`, `projectId` and `pr` for a PR review workspace; `environment` and no `hostId` for a cloud one), `tasks_create` and `tasks_update`, `terminals_list`, `terminals_read` and `terminals_send`, and `pages_publish`. Host wake, workspace sharing, custom slash commands and MCP servers are local-only: they need the dolphin CLI on this machine or a file in the user's repo.

| Feature | Why it 10x's you | Live setup |
| --- | --- | --- |
| Automations | Scheduled agents: triage, changelogs, standups run while you sleep | `dolphin automations create`, then `dolphin automations logs` to review runs |
| Parallel workspaces | Every task gets an isolated worktree; run several agents at once instead of queueing | `dolphin workspaces create --local --project <id> --name "<task>" --branch <branch> --agent claude --prompt "..."` |
| PR review workspaces | Check out any PR into its own workspace in one command | `dolphin workspaces create --local --project <id> --pr <number> --name "PR <number>"` |
| Cloud workspaces | Agents keep working with the laptop shut, and teammates can open them | `dolphin workspaces create --environment <id> --name "<task>" --agent claude --prompt "..."`, `dolphin workspaces share add <id> --user <email>` |
| Tasks | A shared queue agents can pick up; track work across sessions | `dolphin tasks create --title "..."`, `dolphin tasks update` |
| Multi-host | Run agents on your desktop from your laptop; wake offline machines | `dolphin hosts list`, `dolphin hosts set-wake`, `dolphin hosts wake <id>` |
| Terminal remote-control | Read and drive any agent's terminal from anywhere | `dolphin terminals list / read / send` |
| Custom slash commands | Your repo's own workflows as commands every agent can run | create `.agents/commands/<name>.md` in their repo |
| MCP servers | Give every workspace agent the same extra tools | add servers to `.mcp.json` at their repo root |
| Pages | Turn a report, dashboard, or digest into a link the org can read and pin comments to, versioned on every republish | the page skill, or `dolphin pages publish report.html --workspace <id> --title "..."`, then `dolphin pages comments list` |
| Feedback loop | Report bugs or ideas without leaving the agent | the feedback skill |

## Rules

- The audit is read-only; never create, modify, or delete anything before the user picks "Set it up now" and confirms the specifics.
- One feature at a time; keep each step short and end it with the ask.
- Close with a one-line recap of what was set up and what they skipped, so they can come back and re-invoke this skill with a topic later.
