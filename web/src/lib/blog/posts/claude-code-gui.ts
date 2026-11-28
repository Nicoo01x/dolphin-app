import { AUTORES, type Post } from "../tipos";

/**
 * The English version of claude-code-interfaz-grafica.ts. Targets "claude code gui", "claude code
 * desktop app", "claude code windows gui". Same sources as the Spanish one.
 */
const post: Post = {
  slug: "claude-code-gui",
  idioma: "en",
  titulo: "A Claude Code GUI that keeps the real CLI: running Claude Code from a desktop app",
  tituloCorto: "A Claude Code GUI that keeps the real CLI",
  descripcion:
    "How to use Claude Code from a desktop GUI without giving up the real CLI: what to look for, the options in 2026, and a five-minute setup.",
  bajada:
    "Claude Code is a CLI, and that is what makes it good. What the terminal lacks is visibility: several sessions at once, which files it touched, how much context is left. A GUI worth using adds that without replacing the CLI underneath.",
  fecha: "2026-11-26",
  autor: AUTORES.nico,
  etiqueta: "guias",
  busquedas: ["claude code gui", "claude code desktop app", "claude code gui windows", "claude code ui"],
  imagen: {
    src: "/capturas/escritorio-chat.webp",
    alt: "Dolphin's chat on top of Claude Code: the model, its status, how much of the weekly plan is left and the context at the top; a question from the agent with two options in the middle; the session history on the right.",
    ancho: 1891,
    alto: 606,
    etiqueta: "Dolphin · Claude Code",
  },
  compartir: "/blog/compartir/claude-code-gui.png",
  traduccion: "claude-code-interfaz-grafica",
  bloques: [
    {
      t: "p",
      texto:
        "Claude Code lives in the terminal on purpose: it reads your repo, runs your commands, uses your hooks and skills, and you drive it from the keyboard. Nobody who uses it seriously wants to lose that. The friction shows up at the second or third session: four terminal tabs, no idea which one finished, which one is waiting on a question and which one ran out of context. You only see the files it touched when you run `git diff`.",
    },
    {
      t: "p",
      texto: "A Claude Code GUI earns its place if it fixes exactly that: you see what the terminal hides, and the agent stays the same.",
    },
    { t: "h2", texto: "What to ask of a Claude Code GUI", id: "checklist" },
    {
      t: "lista",
      items: [
        "It runs the real CLI. Some apps reimplement the agent against the API: they look similar, but you lose your commands, hooks and settings, and you pay per token on top of the plan you already have.",
        "It uses your session. If you are on Claude Pro or Max, the GUI should work with that subscription, no API key required.",
        "It handles several sessions without them stepping on each other. Two agents in the same folder overwrite each other's files; each one needs its own branch (see [the git worktrees guide](/en/blog/parallel-coding-agents-git-worktrees)).",
        "It shows you what changed before you accept it: the diff, the files, the pull request.",
        "Your code doesn't leave your machine any more than it already does when you use the CLI alone.",
      ],
    },
    { t: "h2", texto: "The options in 2026", id: "options" },
    {
      t: "p",
      texto:
        "As of November 2026 there are three families. Anthropic's own Claude Code desktop app, which shows several sessions in a sidebar with a built-in terminal and editor: the most direct choice if Claude is the only agent you use. Single-session wrappers, which put a nicer chat on the CLI but aren't built for parallel work. And orchestrators, which run several agents (Claude Code, Codex and others) each in its own worktree, with a board and review: Conductor (macOS only), Emdash and Dolphin. The honest comparison is in [Conductor alternatives](/en/blog/conductor-alternatives).",
    },
    { t: "h2", texto: "What it looks like in Dolphin", id: "in-dolphin" },
    {
      t: "p",
      texto:
        "In Dolphin you open Claude Code and you don't get a terminal: you get a chat, with the real interactive CLI running underneath. At the top you see the model, what the agent is doing, how much of your plan is left and how much context it has used. When the agent asks you something, the options show up as buttons; if you'd rather type in the terminal, it's right there.",
    },
    {
      t: "imagen",
      src: "/capturas/app-12-11/cola.webp",
      alt: "Three messages queued for the agent in Dolphin, each with a button to send it now and one to delete it (the screenshot is from the Spanish interface).",
      ancho: 1024,
      alto: 276,
      etiqueta: "Dolphin · Chat · Queue",
      epigrafe: "What you type while the agent works waits in a queue: send it now or delete it, without cutting its turn short.",
    },
    {
      t: "lista",
      items: [
        "Files the agent writes open on the right in changes mode, without stealing your focus.",
        "The island: a small pill at the top of the screen, above any app, that tells you which agent needs you or finished. You reply from there.",
        "Dictation with a voice model that runs on your computer, and Ctrl+K in the editor to ask for a change on a selection, which comes back as a diff before it is applied.",
        "If you have several Claude accounts and one runs out of quota, it moves to the next one on its own.",
      ],
    },
    {
      t: "p",
      texto:
        "And since the chat is just the surface, the same window opens Codex, Gemini CLI, OpenCode, Copilot CLI, Cursor, Droid, Amp, Qwen Code or Antigravity, plus more than thirty other agents in its terminal. That is what makes an app worth having instead of one more tab.",
    },
    { t: "h2", texto: "Set it up in five minutes", id: "setup" },
    {
      t: "ruta",
      pasos: [
        {
          titulo: "Install Claude Code and sign in",
          texto:
            "Dolphin doesn't ship a model: it runs the CLI you already have. Install it with [the official guide](https://code.claude.com/docs) and open it once in a terminal to sign in.",
          codigo: "claude",
        },
        {
          titulo: "Download Dolphin",
          texto:
            "There are installers for Windows, macOS (Apple Silicon and Intel) and Linux on [the download section](/en#download). They aren't signed yet: on Windows, SmartScreen asks for More info → Run anyway the first time.",
        },
        {
          titulo: "Open your repo",
          texto: "Pick the project folder. Dolphin finds the agent CLIs on your PATH; from a terminal, `dolphin motores` lists the ones it found.",
        },
        {
          titulo: "Ask for something",
          texto: "Type the task, pick Claude, and the agent starts in a workspace with its own branch. If the task is a GitHub issue, it's one button: Start.",
        },
      ],
    },
    { t: "h2", texto: "What it doesn't do", id: "limits" },
    {
      t: "p",
      texto:
        "So nobody is surprised: Dolphin has no model and no account of its own, so without an agent CLI installed and signed in it does nothing. The installers aren't signed yet. There is no mobile app. And if you only use Claude, on one task at a time, the terminal or the official app is enough: Dolphin starts paying off when more than one agent or more than one task is running.",
    },
    {
      t: "nota",
      texto:
        "Everything in the screenshots is the real app on a sample project. The interface is available in English, Spanish and nine other languages; the code is on [GitHub](https://github.com/Nicoo01x/dolphin-app) under the MIT license.",
    },
  ],
};

export default post;
