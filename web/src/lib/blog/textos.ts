import type { Idioma } from "@/lib/seo";
import type { Etiqueta } from "./tipos";

/** Lo que dice el blog alrededor de los posts, en los dos idiomas. */
export const TEXTOS = {
  es: {
    blog: "Blog",
    inicio: "Inicio",
    rutaBlog: "/blog",
    rutaInicio: "/",
    titulo: "Blog de Dolphin",
    tituloPagina: "Blog: agentes de código en la práctica",
    bajada:
      "Guías para trabajar con Claude Code, Codex y otros agentes de código: en paralelo, con git worktrees, de un issue a un PR. Escritas mirando el código de Dolphin, no un folleto.",
    descripcion:
      "Guías prácticas para usar Claude Code, Codex y otros agentes de código en paralelo: git worktrees, del issue al PR, comparaciones honestas. El blog de Dolphin.",
    minutos: (n: number) => `${n} min de lectura`,
    actualizado: "actualizado el",
    porAutor: "por",
    enEstaPagina: "En esta página",
    seguirLeyendo: "Seguir leyendo",
    todos: "Todos los posts",
    otroIdioma: { texto: "Read in English", ruta: "/en/blog" },
    rss: "RSS",
    llamada: {
      titulo: "Probalo en tu repo.",
      texto: "Dolphin es gratis y open source. Corre en tu máquina, con el Claude Code o el Codex que ya tenés.",
      descargar: "Descargar Dolphin",
      rutaDescargar: "/descargar",
      estrella: "Dejale una estrella en GitHub",
    },
    etiquetas: { guias: "Guías", comparaciones: "Comparaciones", flujo: "Flujo de trabajo" } satisfies Record<Etiqueta, string>,
  },
  en: {
    blog: "Blog",
    inicio: "Home",
    rutaBlog: "/en/blog",
    rutaInicio: "/en",
    titulo: "The Dolphin blog",
    tituloPagina: "Blog: AI coding agents in practice",
    bajada:
      "Guides for working with Claude Code, Codex and other coding agents: in parallel, with git worktrees, from an issue to a pull request. Written against Dolphin's code, not a brochure.",
    descripcion:
      "Practical guides to running Claude Code, Codex and other AI coding agents in parallel: git worktrees, issue to PR, honest comparisons. The Dolphin blog.",
    minutos: (n: number) => `${n} min read`,
    actualizado: "updated",
    porAutor: "by",
    enEstaPagina: "On this page",
    seguirLeyendo: "Keep reading",
    todos: "All posts",
    otroIdioma: { texto: "Leer en castellano", ruta: "/blog" },
    rss: "RSS",
    llamada: {
      titulo: "Try it on your repo.",
      texto: "Dolphin is free and open source. It runs on your machine, with the Claude Code or Codex you already have.",
      descargar: "Download Dolphin",
      rutaDescargar: "/en#download",
      estrella: "Star it on GitHub",
    },
    etiquetas: { guias: "Guides", comparaciones: "Comparisons", flujo: "Workflow" } satisfies Record<Etiqueta, string>,
  },
} as const satisfies Record<Idioma, unknown>;

const MESES = {
  es: ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"],
  en: ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"],
} as const;

/** «26 de noviembre de 2026» o «November 26, 2026». */
export function fechaLarga(iso: string, idioma: Idioma): string {
  const [a, m, d] = iso.split("-").map(Number);
  const mes = MESES[idioma][m! - 1];
  return idioma === "es" ? `${d} de ${mes} de ${a}` : `${mes} ${d}, ${a}`;
}
