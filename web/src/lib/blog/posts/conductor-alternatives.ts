import { AUTORES, type Post } from "../tipos";

/**
 * The English version of alternativas-a-conductor.ts. Targets "conductor alternative", "conductor
 * for windows", "open source conductor alternative". Same sources and the same rule (Nimbalyst and 1Code read from their GitHub repos): every "yes"
 * has to be traceable to the other tool's site or repo, read on 2026-11-26.
 */
const post: Post = {
  slug: "conductor-alternatives",
  idioma: "en",
  titulo: "Conductor alternatives for running coding agents in parallel (an honest comparison)",
  tituloCorto: "Conductor alternatives, compared honestly",
  descripcion:
    "Conductor alternatives for Windows, Linux and macOS: the Claude Code and Codex apps, Emdash, Claude Squad and Dolphin, and what each one does best.",
  bajada:
    "Conductor only runs on a Mac and isn't open source. If you're on Windows or Linux, or you want to read the code of the tool that drives your agents, there are options. Each one wins at something different; this table says where, including our own column.",
  fecha: "2026-11-26",
  autor: AUTORES.nico,
  etiqueta: "comparaciones",
  busquedas: ["conductor alternative", "conductor for windows", "open source conductor alternative", "run coding agents in parallel app"],
  imagen: {
    src: "/capturas/app-12-11/porton-paso.webp",
    alt: "Dolphin's gate with all eight checks green: the branch passed every one before reaching review (the screenshot is from the Spanish interface).",
    ancho: 872,
    alto: 258,
    etiqueta: "Dolphin · Gate",
  },
  compartir: "/blog/compartir/conductor-alternatives.png",
  traduccion: "alternativas-a-conductor",
  bloques: [
    {
      t: "p",
      texto:
        "[Conductor](https://www.conductor.build/) made a simple idea popular: instead of a terminal per agent, one app where each agent works on an isolated copy of the repo and you watch all of them. It works well, and if you have a Mac it's a serious option. People look elsewhere for three reasons: no Mac, wanting an open source tool, or needing something Conductor doesn't do.",
    },
    {
      t: "nota",
      texto:
        "Dolphin is one of the options on this list, and we wrote it. That's why every fact about the others comes from their own site or public repository, read on November 26, 2026, and the Dolphin column also says no.",
    },
    { t: "h2", texto: "The short table", id: "table" },
    {
      t: "tabla",
      columnas: ["", "Platforms", "Code", "Agents", "What sets it apart"],
      filas: [
        ["Conductor", "macOS", "closed", "Claude Code, Codex, Cursor", "the first one, and the most polished on Mac"],
        ["Claude Code app", "macOS, Windows", "closed", "Claude only", "the official one: nothing else to install if you pay for Claude"],
        ["Codex app", "macOS, Windows", "closed", "Codex only", "OpenAI's official app, with its sandbox"],
        ["Emdash", "macOS, Windows, Linux", "Apache-2.0", "20+, auto-detected", "issues from GitHub, Linear, Jira and more; remote projects over SSH"],
        ["Nimbalyst", "macOS, Windows, Linux", "MIT", "Claude Code and Codex; OpenCode and Copilot in alpha", "a markdown, mockup and diagram editor next to the agent"],
        ["1Code", "macOS, Windows, Linux, web", "Apache-2.0", "Claude Code, Codex and more", "agents in cloud sandboxes; repo archived since July 2026"],
        ["Claude Squad", "terminal (tmux)", "AGPL-3.0", "Claude Code, Codex, Gemini, Aider, any command", "lightweight: a TUI, no app"],
        ["Dolphin", "Windows, macOS, Linux", "MIT", "ten as a team, 30+ in its terminal", "the gate: every branch tested before review"],
      ],
    },
    { t: "h2", texto: "The official apps: if you use a single agent", id: "official" },
    {
      t: "p",
      texto:
        "Anthropic redesigned the Claude Code desktop app in April 2026 for several sessions at once, with a sidebar, a built-in terminal and an editor; it's included in the Pro, Max, Ultra, Team and Enterprise plans. OpenAI has its own for Codex. If you work with one agent, they're the most direct path: nothing to configure, maintained by whoever makes the model. What they don't do is mix: the Claude app doesn't open Codex and the Codex app doesn't open Claude.",
    },
    { t: "h2", texto: "Emdash: if your tasks live in Linear or Jira", id: "emdash" },
    {
      t: "p",
      texto:
        "[Emdash](https://github.com/generalaction/emdash) is open source (Apache-2.0), runs on all three platforms and auto-detects more than twenty terminal agents. Each task gets its own worktree and branch, with diff review, pull requests and CI checks inside the app. Where it clearly beats Dolphin is issue trackers: it pulls tasks from GitHub, Linear, Jira, GitLab and several more, and it opens remote projects over SSH. If your team lives in Linear, start there.",
    },
    { t: "h2", texto: "Nimbalyst and 1Code: if you want an editor or the cloud", id: "nimbalyst-1code" },
    {
      t: "p",
      texto:
        "[Nimbalyst](https://github.com/Nimbalyst/nimbalyst) (MIT, all three platforms) runs Claude Code and Codex, each session in its own worktree, and its strength is what sits next to them: a visual markdown editor, annotated mockups, Mermaid and Excalidraw diagrams, and red/green review where you accept or reject each agent edit. If your work is as much documents as code, look at it. [1Code](https://github.com/21st-dev/1Code) (Apache-2.0) adds agents in cloud sandboxes that keep running while your laptop sleeps and automations from GitHub, Linear or Slack, but its repository has been archived since July 2026: it no longer gets changes.",
    },
    { t: "h2", texto: "Claude Squad: if you don't want an app", id: "claude-squad" },
    {
      t: "p",
      texto:
        "[Claude Squad](https://github.com/smtg-ai/claude-squad) is a terminal UI: one tmux session and one git worktree per agent, with a menu to switch between them. It runs Claude Code, Codex, Gemini, Aider or any program you pass it, and needs tmux and the GitHub CLI. It's the lightest option if you already live in the terminal; there's no editor, board or visual review.",
    },
    { t: "h2", texto: "Dolphin: if you want branches to arrive tested", id: "dolphin" },
    {
      t: "p",
      texto:
        "Dolphin does what the others on this list do (each task in its worktree, several agents at once, from issue to pull request), and what sets it apart is the gate: the branch is tested on your machine before you look at it, not later in CI. Before a branch reaches review it goes through eight checks ordered by cost: the config the repo runs on its own, your policy, security, your memory of past corrections, your type, test and lint scripts, the app used on screen, a judge that watches it running, and another model reading the diff against the task. Whatever fails goes back to the agent with the reason, and you only look at what passed.",
    },
    {
      t: "lista",
      items: [
        "A correction you give an agent becomes a check: with a pattern, the gate verifies it for free on every branch from then on.",
        "It runs on the subscription you already pay for (the Claude Code, Codex or other CLI, with your session) and there is no Dolphin account: your repo doesn't go to any server of ours.",
        "It can send work to your own VPS over SSH and keep going with your laptop closed, and it warns you before your machine runs out of RAM.",
        "It ships bots with a schedule and a monthly spending cap that talk to you over Telegram.",
        "The interface is available in English, Spanish and nine other languages.",
      ],
    },
    { t: "h2", texto: "When not to pick Dolphin", id: "when-not" },
    {
      t: "lista",
      items: [
        "If your tasks are in Linear or Jira: Dolphin only pulls issues from GitHub.",
        "If several people need to share the same board: not possible yet.",
        "If you need a signed app with a support contract: the installers aren't signed yet and there's nobody to call.",
        "If you use one agent on one task at a time: your agent's official app is enough.",
      ],
    },
    {
      t: "p",
      texto:
        "If none of that stops you, try it on a real issue. It's free, the code is in the open, and [the download](/en#download) takes less time than reading this table.",
    },
  ],
};

export default post;
