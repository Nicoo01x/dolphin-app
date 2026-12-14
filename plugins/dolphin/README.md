<div align="center">

<a href="https://odolphin.tech"><img width="100%" alt="Dolphin: run many coding agents in parallel. The Dolphin desktop app with a sidebar of agent sessions grouped by project, and Claude Code finishing one task while other agents work." src="https://odolphin.tech/images/readme/banner.gif" /></a>

### Dolphin plugin

Skills and an MCP connection that let your coding agent drive Dolphin.

**Install for:** <img height="16" valign="middle" alt="" src="https://raw.githubusercontent.com/Nicoo01x/dolphin-app/main/packages/ui/src/assets/icons/preset-icons/claude.svg" />&nbsp;[**Claude Code**](#claude-code) &nbsp;&bull;&nbsp; <picture><source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/Nicoo01x/dolphin-app/main/packages/ui/src/assets/icons/preset-icons/hermes-white.svg" /><img height="16" valign="middle" alt="" src="https://raw.githubusercontent.com/Nicoo01x/dolphin-app/main/packages/ui/src/assets/icons/preset-icons/hermes.svg" /></picture>&nbsp;[**Hermes**](#hermes) &nbsp;&bull;&nbsp; <picture><source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/Nicoo01x/dolphin-app/main/packages/ui/src/assets/icons/preset-icons/codex-white.svg" /><img height="16" valign="middle" alt="" src="https://raw.githubusercontent.com/Nicoo01x/dolphin-app/main/packages/ui/src/assets/icons/preset-icons/codex.svg" /></picture>&nbsp;[**Codex**](#codex-cursor-gemini-cli-and-others) &nbsp;&bull;&nbsp; <img height="16" valign="middle" alt="" src="https://raw.githubusercontent.com/Nicoo01x/dolphin-app/main/packages/ui/src/assets/icons/preset-icons/cursor.svg" />&nbsp;[**Cursor**](#codex-cursor-gemini-cli-and-others) &nbsp;&bull;&nbsp; <img height="16" valign="middle" alt="" src="https://raw.githubusercontent.com/Nicoo01x/dolphin-app/main/packages/ui/src/assets/icons/preset-icons/gemini.svg" />&nbsp;[**Gemini CLI**](#codex-cursor-gemini-cli-and-others) &nbsp;&bull;&nbsp; [**Any MCP client**](#any-mcp-client)

[GitHub](https://github.com/Nicoo01x/dolphin-app)

[![Version](https://img.shields.io/github/v/tag/Nicoo01x/dolphin-skills?label=version&sort=semver&style=flat)](https://github.com/Nicoo01x/dolphin-skills/tags)
[![License](https://img.shields.io/badge/license-MIT-blue?style=flat)](https://github.com/Nicoo01x/dolphin-app/blob/main/LICENSE.md)

</div>

## What's in the plugin

Dolphin runs coding agents in parallel, each in its own workspace. This
plugin lets your agent drive Dolphin for you: create workspaces, start and monitor agents, manage
tasks, schedule automations, publish pages, and lay out panes in the desktop app.

| Part | What it does |
|---|---|
| **Skills** | Guides that teach your agent to use Dolphin. The [full list](#skills) is below. |
| **MCP connection** | Connects your agent to the Dolphin server at `https://api.odolphin.tech/mcp`. |
| **Command** | `/dolphin-automation` edits one automation's prompt, shows its recent runs, or starts a one-off run. |

## Get started

### 1. Add the plugin to your agent

If you use the Dolphin desktop app, skip this step. The app already installs the skills and keeps
them up to date.

#### Claude Code

```text
/plugin marketplace add Nicoo01x/dolphin-skills
/plugin install dolphin@dolphin
```

The skills answer to `dolphin:<skill>`. Do not also install it when you use the desktop app:
Claude Code then loads this copy and skips the app's. If you installed `dolphin@dolphin`
before, keep one of the two, not both.

#### Hermes

```bash
hermes plugins install Nicoo01x/dolphin-skills --enable
hermes mcp add dolphin --url https://api.odolphin.tech/mcp --auth oauth
```

The second command signs you in to the Dolphin MCP server.

#### Codex, Cursor, Gemini CLI, and others

```bash
npx skills add https://odolphin.tech
```

The skills install as `dolphin-<name>`. This installs the skills only. For the MCP connection, see
[Any MCP client](#any-mcp-client).

#### Any MCP client

Connect `https://api.odolphin.tech/mcp`. This gives your agent Dolphin's tools, but not the skills.
To connect a specific client, see [odolphin.tech/mcp-install](https://odolphin.tech/mcp-install).

### 2. Sign in

The first time your agent uses the Dolphin MCP server, it asks you to sign in to Dolphin in your
browser. In Claude Code, you can also run `/mcp`.

### 3. Install the `dolphin` CLI

The skills run the `dolphin` CLI when your agent has no Dolphin MCP tools, and for the steps that
the server does not cover, such as browser panes and pane layouts. The desktop app includes the
CLI. To install it on its own, follow
[Install the CLI](https://github.com/Nicoo01x/dolphin-app#readme), then sign in:

```bash
dolphin auth login      # opens your browser to sign in
dolphin auth whoami     # confirms the account and organization
```

For CI or a headless machine, pass an API key with
`--api-key` or set `DOLPHIN_API_KEY`. Create the key in the desktop app, under **Settings → API
Keys**.

### 4. Ask your agent

For example: "Split this refactor across three agents and tell me when they finish", or "What did
my agents do while I was away?"

## What your agent can do

<table>
<tr>
<td width="50%" valign="middle">

### Run agents in parallel

Your agent creates workspaces on new branches, starts coding agents in them with a prompt, sends
follow-ups, and collects the results. Agents that edit code each get their own workspace and
branch. They run on a Dolphin host: the desktop app, a machine that runs `dolphin start`, or a
cloud workspace.

[`orchestrate` skill →](skills/orchestrate/SKILL.md)

</td>
<td width="50%">
<a href="skills/orchestrate/SKILL.md"><img src="https://odolphin.tech/images/readme/cli-demo.gif" alt="Creating a workspace with an agent from the dolphin CLI, then listing workspaces" width="100%" /></a>
</td>
</tr>
<tr>
<td width="50%" valign="middle">

### Schedule automations

Turn a recurring chore into an agent that runs on a schedule, or on an event from GitHub, Linear,
Slack, Sentry, or email. Automations need the Pro plan.

[`automate` skill →](skills/automate/SKILL.md)

</td>
<td width="50%">
<a href="skills/automate/SKILL.md"><img src="https://odolphin.tech/images/readme/automations.png" alt="The Automations list with event and schedule triggers and the last run of each" width="100%" /></a>
</td>
</tr>
</table>

Your agent can also:

- **Check on your agents.** [`standup`](skills/standup/SKILL.md) reports what finished, what
  needs review, and what is blocked. It reads your workspaces, tasks, and agent terminals, and
  changes nothing unless you ask.
- **Test its work in a browser.** [`browser`](skills/browser/SKILL.md) opens pages in a workspace
  browser pane, takes screenshots, reads the console, and clicks through flows. Browser panes need
  the desktop app.
- **Use desktop apps.** [`computer`](skills/computer/SKILL.md) works through a separate
  accessibility driver, Cua Driver or Peekaboo, and not through Dolphin.
- **Publish pages.** [`page`](skills/page/SKILL.md) publishes an HTML page to a link and answers
  the comments that readers pin to it.
- **Set things up.** [`environment`](skills/environment/SKILL.md) prepares cloud environments,
  [`plugins`](skills/plugins/SKILL.md) installs plugins and connects their accounts, and
  [`setup`](skills/setup/SKILL.md) makes a repo Dolphin-ready.
- **Fix Dolphin problems.** [`doctor`](skills/doctor/SKILL.md) finds and fixes connection, host,
  terminal, sign-in, and update problems.

## Skills

<!-- BEGIN bundled-skills (generated by `bun run generate:skills`) -->
- `10x`: Audit your Dolphin usage and set up the features you're missing
- `automate`: Turn a recurring chore into a scheduled Dolphin automation
- `browser`: Open, screenshot, read, and drive web pages in a workspace browser pane
- `computer`: Operate native desktop apps and windows through an accessibility driver
- `contribute`: Fork, set up, and open a merge-ready PR against Nicoo01x/dolphin-app
- `doctor`: Diagnose and fix Dolphin connection, host, terminal, auth, or update problems
- `environment`: Set up a cloud environment so new workspaces start ready
- `feedback`: Report a Dolphin bug, feature request, or feedback privately or on GitHub
- `integrations`: List and call the tools your connected integrations expose
- `orchestrate`: Coordinate coding agents through Dolphin CLI
- `page`: Publish a self-contained HTML page to a shareable URL and answer the comments on it
- `panes`: Arrange panes and the right sidebar in a Dolphin workspace
- `plugins`: Install plugins, connect their accounts, and call their MCP tools
- `setup`: Make a repo Dolphin-ready with .dolphin/config.toml
- `standup`: Digest of what your Dolphin agents did and what needs you
<!-- END bundled-skills -->

## How it works

The plugin connects your agent to the Dolphin MCP server, `https://api.odolphin.tech/mcp`:
`.mcp.json` declares it for Claude Code and `mcp.json` for agents that read the Agent Plugins
format. When your agent has the Dolphin MCP tools, `10x`, `automate`, `environment`,
`orchestrate`, `page`, and `standup` use them, and `doctor` and `feedback` use them for some
steps. Otherwise they run the local `dolphin` CLI through Bash. The other skills and the
`dolphin-automation` command work only on your machine.

- Skills that work with your account read and change workspaces, agents, terminals, tasks,
  automations, environments, pages, and desktop panes.
- Skills that call a plugin or a connected integration use `dolphin mcp`. It sends tool calls to
  the Dolphin API, which attaches the stored credential and forwards the call to that
  integration's MCP server.
- **`browser`** drives the browser pane in a Dolphin workspace. It uses Browser Use only when a
  pane cannot reach the page, and asks before it installs anything.
- **`computer`** drives desktop apps through Cua Driver or Peekaboo, and asks which to install
  if neither is present.
- **`feedback`** uses `dolphin feedback`, or the GitHub CLI (`gh`) for a public issue.
- **`contribute`** uses the GitHub CLI (`gh`).
- **`10x`** and **`standup`** each include a read-only shell script
  (`skills/10x/scripts/audit.sh`, `skills/standup/scripts/sweep.sh`). The scripts call the
  `dolphin` CLI and print JSON.

## Data handling

- The CLI sends requests to the Dolphin API as your signed-in account.
- Integration credentials stay on the Dolphin server. No integration token is written to your
  machine.
- Your agent client (for example Claude Code or Codex) stores and manages the sign-in token for
  the Dolphin MCP server. The plugin does not store it.
- `page` uploads the HTML you choose and makes it visible to your organization.
- `feedback` sends a report privately to the Dolphin team, or opens a public GitHub issue. It
  asks before it includes repository contents, terminal output, or logs.
- `standup` only reads your account. It changes nothing unless you ask.
- The `10x` audit only reads your account. It changes nothing unless you ask.

<details>
<summary><strong>FAQ</strong></summary>
<br />

<details>
<summary>Why is the repository called <code>skills</code>?</summary>
<br />

It started as a collection of skills. It now holds the whole plugin: the skills, the MCP
connection, and the `dolphin-automation` command.

</details>

<details>
<summary>Is this the same as the Dolphin MCP server?</summary>
<br />

No. The MCP server at `https://api.odolphin.tech/mcp` gives any MCP client Dolphin's tools. This
plugin connects your agent to that server and adds skills that teach the agent how to use Dolphin.

</details>

<details>
<summary>Do I need the Dolphin desktop app?</summary>
<br />

Not for most skills. They need the `dolphin` CLI or the Dolphin MCP tools, and a Dolphin account.
To run agents, you also need a Dolphin host: the desktop app, a machine that runs `dolphin start`,
or a cloud workspace (paid plans). The `panes` skill and browser panes need the desktop app,
because panes live there. Without the app, the `browser` skill can use Browser Use instead.

</details>

</details>

## Source and license

The source is [`plugins/dolphin`](https://github.com/Nicoo01x/dolphin-app/tree/main/plugins/dolphin)
in Nicoo01x/dolphin-app. [Nicoo01x/dolphin-skills](https://github.com/Nicoo01x/dolphin-skills) is a generated copy,
so send changes to Nicoo01x/dolphin-app. The plugin is
[MIT licensed](https://github.com/Nicoo01x/dolphin-app/blob/main/LICENSE.md).
