import type { Metadata } from "next";
import { Downloads } from "@/components/en/Downloads";
import { DatosEstructurados } from "@/components/DatosEstructurados";
import { Escena } from "@/components/Escena";
import { Ventana } from "@/components/Ventana";
import { postsDe, rutaDePost } from "@/lib/blog";
import { INSTALAR, REPO, SITIO } from "@/lib/contenido";
import { RELEASES } from "@/lib/descargas";
import { metadataDePagina, migas } from "@/lib/seo";

/**
 * The English landing page. The site is in Spanish, but most searches for "claude code gui",
 * "conductor alternative" or "parallel coding agents" are in English, and the app itself ships in
 * English (and ten other languages). Without this page, an English reader landing on a blog post
 * had nowhere to go but a Spanish home. It is one page on purpose, not a second site: what it says
 * comes from the repository README, which is the English source of truth.
 */
const DESCRIPTION =
  "A free, open source desktop app for Windows, macOS and Linux that runs Claude Code, Codex and other coding agents in parallel, each on its own branch.";

export const metadata: Metadata = metadataDePagina({
  titulo: "Dolphin: desktop app to run Claude Code and Codex in parallel",
  absoluto: true,
  descripcion: DESCRIPTION,
  ruta: "/en",
  idioma: "en",
  idiomas: { es: "/", en: "/en" },
  rss: { titulo: "The Dolphin blog", ruta: "/en/blog/rss.xml" },
});

const WHAT = [
  ["Tasks become branches", "Pick a GitHub issue, press Start, and the agent you chose gets its own git worktree and branch. Several run at once without touching each other."],
  ["A chat on top of the real CLI", "Claude Code or Codex open in a chat with the interactive CLI running underneath and a terminal next to it. Messages you send while the agent is busy wait in a queue."],
  ["A gate before review", "Every branch goes through eight checks, cheapest first: config, policy, security, memory, your own scripts, screen, vision and review. A failure goes back to the agent with the exact reason."],
  ["A board with five columns", "Ideas, To do, Doing, To review, Done. Dropping a card into Doing starts the agents."],
  ["An editor with the agent inside", "Ctrl+K edits a selection in place, the git gutter reverts a single hunk, F12 jumps to a definition, and file search works by name or by content."],
  ["Reviews and ports per workspace", "Each workspace shows its pull request, its issue and the ports it has open, and you can create the pull request from the app."],
] as const;

const AGENTS =
  "Claude Code, Codex, Antigravity, Gemini CLI, OpenCode, GitHub Copilot CLI, Cursor, Droid, Amp and Qwen Code work as a team. The app opens more than 30 others in its terminal, including Aider, Goose, Cline, Kiro and Continue.";

export default function English() {
  const posts = postsDe("en");
  return (
    <Escena>
      <DatosEstructurados datos={migas([["Home", "/en"]])} />
      <DatosEstructurados
        datos={{
          "@context": "https://schema.org",
          "@type": "WebPage",
          name: "Dolphin",
          description: DESCRIPTION,
          inLanguage: "en",
          url: `${SITIO}/en`,
          about: { "@id": `${SITIO}/#app` },
        }}
      />
      <div lang="en">
        <section className="px-6 pt-10 pb-16 md:px-10">
          <div className="mx-auto max-w-[1200px]">
            <h1 className="titulo-grande max-w-[18ch]">Your coding agents, in parallel, each on its own branch.</h1>
            <p className="bajada mt-7 max-w-[58ch]">
              {DESCRIPTION} From GitHub issue to pull request, with the Claude Code or Codex subscription you already pay for. No Dolphin account, no Dolphin server.
            </p>
            <div className="mt-9 flex flex-wrap gap-2">
              <a href="#download" className="boton-pill">
                Download
              </a>
              <a href={REPO} className="boton-tonal">
                Source on GitHub
              </a>
            </div>
            <Ventana etiqueta="Dolphin · Home" className="mt-14">
              <img
                src="/capturas/app-12-11/inicio.webp"
                alt="Dolphin's home screen: two agents running, one waiting for permission, the board of a sample project with its five columns and the box to ask for a task (the screenshot is from the Spanish interface)."
                width={2560}
                height={1656}
                fetchPriority="high"
                className="block h-auto w-full"
              />
            </Ventana>
          </div>
        </section>

        <section aria-labelledby="what" className="px-6 py-20 md:px-10">
          <div className="mx-auto max-w-[1200px]">
            <h2 id="what" className="titulo-seccion">
              What it does.
            </h2>
            <dl className="mt-12 grid gap-x-12 gap-y-9 sm:grid-cols-2 lg:grid-cols-3">
              {WHAT.map(([name, text]) => (
                <div key={name}>
                  <dt className="border-b border-espuma/10 pb-2 text-[22px] leading-tight font-medium tracking-[-0.022em] text-espuma">{name}</dt>
                  <dd className="mt-2.5 text-[15px] leading-relaxed text-tinta/80">{text}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-14 max-w-[70ch] text-[17px] leading-relaxed text-tinta/85">{AGENTS} Dolphin runs the CLI you already have, with your session; it does not ship a model.</p>
          </div>
        </section>

        <section id="download" aria-labelledby="download-title" className="scroll-mt-24 px-6 py-20 md:px-10">
          <div className="mx-auto max-w-[1200px]">
            <h2 id="download-title" className="titulo-seccion">
              Download.
            </h2>
            <p className="bajada mt-5 max-w-[56ch]">
              The installers come from the latest GitHub release and aren&apos;t signed yet, so the first launch needs one extra step. You also need at least one agent CLI installed and signed in.
            </p>
            <div className="mt-10">
              <Downloads />
            </div>
            <div className="mt-12 grid gap-6 lg:grid-cols-[0.8fr_1.2fr] lg:items-end">
              <div>
                <h3 className="text-[22px] leading-tight font-medium tracking-[-0.022em] text-espuma">Just the terminal?</h3>
                <p className="mt-2 max-w-sm text-[15px] leading-relaxed text-tenue">The CLI and the local web console are the same Dolphin without the app. They need Node 22.12 or later and git.</p>
              </div>
              <div className="rounded-[var(--radius-caja)] bg-lienzo-2 p-5">
                <code className="block font-codigo text-[13px] leading-relaxed text-espuma [overflow-wrap:anywhere]">{INSTALAR.comando}</code>
                <p className="mt-3 text-[13px] text-tenue">
                  Then <code className="font-codigo text-[0.92em] text-espuma">dolphin --demo</code> runs the full flow with a fake agent: no tokens spent.
                </p>
              </div>
            </div>
            <p className="mt-10 text-[14px] text-tenue">
              <a href={RELEASES} className="text-tinta underline decoration-espuma/25 underline-offset-[3px] hover:text-espuma">
                All releases and checksums
              </a>
              {" · "}
              <a href="/" hrefLang="es" className="text-tinta underline decoration-espuma/25 underline-offset-[3px] hover:text-espuma">
                Sitio en castellano
              </a>
            </p>
          </div>
        </section>

        {posts.length > 0 && (
          <section aria-labelledby="guides" className="px-6 pt-10 pb-28 md:px-10">
            <div className="mx-auto max-w-[1200px] border-t border-espuma/10 pt-16">
              <div className="flex flex-wrap items-baseline justify-between gap-4">
                <h2 id="guides" className="titulo-seccion">
                  Guides.
                </h2>
                <a href="/en/blog" className="text-[15px] text-tinta underline decoration-espuma/25 underline-offset-[3px] hover:text-espuma">
                  All posts
                </a>
              </div>
              <ul className="mt-10 grid gap-px bg-espuma/10 md:grid-cols-3">
                {posts.map((p, i) => (
                  <li key={p.slug} className="bg-lienzo">
                    <a href={rutaDePost(p)} className={`group block h-full py-6 md:px-6 ${i === 0 ? "md:pl-0" : ""}`}>
                      <span className="block text-[21px] leading-tight font-medium tracking-[-0.022em] text-tinta/85 transition-colors group-hover:text-espuma">{p.titulo}</span>
                      <span className="mt-2.5 block text-[14px] leading-relaxed text-tenue">{p.descripcion}</span>
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </section>
        )}
      </div>
    </Escena>
  );
}
