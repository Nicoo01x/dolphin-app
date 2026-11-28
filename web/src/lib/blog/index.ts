import type { Bloque } from "@/lib/docs/tipos";
import type { Idioma } from "@/lib/seo";
import alternativasAConductor from "./posts/alternativas-a-conductor";
import claudeCodeGui from "./posts/claude-code-gui";
import claudeCodeInterfazGrafica from "./posts/claude-code-interfaz-grafica";
import claudeCodeVsCodex from "./posts/claude-code-vs-codex";
import conductorAlternatives from "./posts/conductor-alternatives";
import deUnIssueAUnPr from "./posts/de-un-issue-de-github-a-un-pr";
import parallelCodingAgents from "./posts/parallel-coding-agents-git-worktrees";
import variosAgentesEnParalelo from "./posts/varios-agentes-en-paralelo-git-worktrees";
import type { Post } from "./tipos";

/**
 * Todos los posts. Para sumar uno: un archivo en `posts/`, una línea acá, y la tarjeta de compartir
 * con `node scripts/imagenes-del-blog.mjs`. El orden de esta lista desempata los del mismo día: el
 * primero es el más nuevo.
 */
const TODOS: readonly Post[] = [
  claudeCodeInterfazGrafica,
  variosAgentesEnParalelo,
  deUnIssueAUnPr,
  claudeCodeVsCodex,
  alternativasAConductor,
  claudeCodeGui,
  parallelCodingAgents,
  conductorAlternatives,
];

/** Del más nuevo al más viejo; a igual fecha, el orden de TODOS. */
export const POSTS: readonly Post[] = TODOS.map((p, i) => [p, i] as const)
  .sort(([a, i], [b, k]) => (a.fecha === b.fecha ? i - k : a.fecha < b.fecha ? 1 : -1))
  .map(([p]) => p);

export function postsDe(idioma: Idioma): readonly Post[] {
  return POSTS.filter((p) => p.idioma === idioma);
}

export function postDe(idioma: Idioma, slug: string): Post | undefined {
  return POSTS.find((p) => p.idioma === idioma && p.slug === slug);
}

export function rutaDePost(p: Pick<Post, "idioma" | "slug">): string {
  return p.idioma === "es" ? `/blog/${p.slug}` : `/en/blog/${p.slug}`;
}

/** El mismo post en el otro idioma, si está escrito. */
export function traduccionDe(p: Post): Post | undefined {
  if (!p.traduccion) return undefined;
  return postDe(p.idioma === "es" ? "en" : "es", p.traduccion);
}

/** Para hreflang: { es: "/blog/x", en: "/en/blog/y" }, o sólo el propio si no hay traducción. */
export function idiomasDe(p: Post): Partial<Record<Idioma, string>> | undefined {
  const otra = traduccionDe(p);
  if (!otra) return undefined;
  return { [p.idioma]: rutaDePost(p), [otra.idioma]: rutaDePost(otra) };
}

/** Dos para seguir leyendo: primero los de la misma etiqueta, después los más nuevos. */
export function relacionados(p: Post, cuantos = 2): readonly Post[] {
  const otros = postsDe(p.idioma).filter((o) => o.slug !== p.slug);
  return [...otros.filter((o) => o.etiqueta === p.etiqueta), ...otros.filter((o) => o.etiqueta !== p.etiqueta)].slice(0, cuantos);
}

/** El texto corrido de un bloque, sin las marcas de código ni de link (para contar y para el RSS). */
function textoDe(b: Bloque): string {
  switch (b.t) {
    case "p":
    case "nota":
    case "h2":
    case "h3":
      return b.texto;
    case "lista":
      return b.items.join(" ");
    case "tabla":
      return b.filas.flat().join(" ");
    case "ruta":
      return b.pasos.map((p) => `${p.titulo} ${p.texto}`).join(" ");
    case "codigo":
      return b.codigo;
    case "imagen":
      return b.epigrafe ?? "";
    default:
      return "";
  }
}

export function sinMarcas(texto: string): string {
  return texto.replace(/\[([^\]]+)\]\([^)]+\)/g, "$1").replace(/`([^`]+)`/g, "$1");
}

/** A 220 palabras por minuto, que es lo que se lee de texto técnico con código en el medio. */
export function minutosDeLectura(p: Post): number {
  const palabras = p.bloques.map(textoDe).join(" ").split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(palabras / 220));
}

/** Las secciones del post, para el índice del costado. */
export function seccionesDe(p: Post): readonly { readonly id: string; readonly texto: string }[] {
  return p.bloques.flatMap((b) => (b.t === "h2" ? [{ id: b.id, texto: b.texto }] : []));
}
