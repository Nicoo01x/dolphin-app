import type { Bloque } from "@/lib/docs/tipos";
import type { Idioma } from "@/lib/seo";

/**
 * El blog es datos, como la doc: cada post es un archivo de `posts/` con sus metadatos y una lista
 * de bloques que dibuja `components/docs/Bloques.tsx` (la misma tipografía, los mismos filetes,
 * las mismas capturas en su ventana). Sin MDX: el export estático no necesita un compilador más y
 * un post se revisa en un diff como cualquier otro archivo del repo.
 *
 * Dentro de un texto, `así` es código y [esto](/ruta) es un link. Nada más, a propósito: un post
 * que necesita negritas para entenderse necesita otra oración.
 */

export type Etiqueta = "guias" | "comparaciones" | "flujo";

export interface Autor {
  readonly nombre: string;
  readonly url: string;
}

export interface Post {
  /** La última parte de la dirección: /blog/<slug> o /en/blog/<slug>. */
  readonly slug: string;
  readonly idioma: Idioma;
  /** El título del post, que es también el <h1>. Lo que la gente busca, dicho como lo diría. */
  readonly titulo: string;
  /** El <title> de la pestaña si el título es largo (sin « · Dolphin»: lo suma la plantilla). */
  readonly tituloCorto?: string;
  /** La meta description: 140–160 caracteres, con la palabra clave al principio. */
  readonly descripcion: string;
  /** La bajada que va debajo del título: la respuesta corta, para el que no sigue leyendo. */
  readonly bajada: string;
  /** AAAA-MM-DD. */
  readonly fecha: string;
  readonly actualizado?: string;
  readonly autor: Autor;
  readonly etiqueta: Etiqueta;
  /** Las búsquedas a las que apunta (van al JSON-LD como keywords y guían la escritura). */
  readonly busquedas: readonly string[];
  /** La captura de arriba. Toda imagen de producto es una captura real de la app. */
  readonly imagen: { readonly src: string; readonly alt: string; readonly ancho: number; readonly alto: number; readonly etiqueta: string };
  /** La tarjeta para compartir, 1200×630 (scripts/imagenes-del-blog.mjs). */
  readonly compartir: string;
  /** El slug del mismo post en el otro idioma, si existe (hreflang). */
  readonly traduccion?: string;
  readonly bloques: readonly Bloque[];
}

export const AUTORES = {
  nico: { nombre: "Nico", url: "https://github.com/Nicoo01x" },
} as const satisfies Record<string, Autor>;
