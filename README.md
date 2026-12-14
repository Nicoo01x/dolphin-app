# Dolphin

A desktop workspace for running coding agents in parallel: Claude Code, Codex, OpenCode, Gemini
and any other CLI agent, each in its own worktree, terminal and chat.

[odolphin.tech](https://odolphin.tech) · [Releases](https://github.com/Nicoo01x/dolphin-app/releases/latest)

## What it does

- **Parallel workspaces.** Every task gets its own git worktree, branch and terminal, so agents never
  touch each other's files.
- **Agents in a terminal or a chat.** Use the agents and plans you already have.
- **Changes in the app.** Read the diff, check the pull request and merge without leaving.
- **Built-in browser.** Preview your app next to the agent that is changing it.
- **Tasks and automations.** Track work on a board and run recurring jobs.
- **A CLI for agents.** `dolphin` drives workspaces, terminals and sessions from any shell.

## Download

- Windows: [installer](https://github.com/Nicoo01x/dolphin-app/releases/latest/download/dolphin-windows-setup.exe)
- macOS: [Apple Silicon](https://github.com/Nicoo01x/dolphin-app/releases/latest/download/dolphin-macos-arm64.dmg) · [Intel](https://github.com/Nicoo01x/dolphin-app/releases/latest/download/dolphin-macos-x64.dmg)
- Linux: [AppImage](https://github.com/Nicoo01x/dolphin-app/releases/latest/download/dolphin-linux.AppImage)

The app updates itself from the releases of this repository.

The `dolphin` CLI comes with the desktop app. To install it on its own:

```bash
curl -fsSL https://raw.githubusercontent.com/Nicoo01x/dolphin-app/HEAD/packages/cli/scripts/install.sh | sh
```

## Development

This is a Bun and Turborepo monorepo: the Electron app is in `apps/desktop`, the API and web apps in
`apps/`, and shared packages in `packages/`. To run it locally, see [DOLPHIN.md](DOLPHIN.md) and
[DEVELOPMENT.md](DEVELOPMENT.md). Contribution rules are in [CONTRIBUTING.md](CONTRIBUTING.md).

## License

MIT. See [LICENSE.md](LICENSE.md).
