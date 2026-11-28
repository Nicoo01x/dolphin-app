import { absoluta, type Idioma } from "@/lib/seo";
import { postsDe, rutaDePost } from "./index";
import { TEXTOS } from "./textos";

function escapar(texto: string): string {
  return texto.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

/** RFC 822, que es lo que pide RSS 2.0: «Thu, 26 Nov 2026 12:00:00 GMT». */
function fechaRss(iso: string): string {
  return new Date(`${iso}T12:00:00Z`).toUTCString();
}

/**
 * El feed del blog en un idioma, armado al construir (el export lo escribe como un .xml más).
 * Lleva la bajada de cada post y no el texto entero: el que lo lee en un lector entra al post.
 */
export function feedDe(idioma: Idioma): string {
  const t = TEXTOS[idioma];
  const posts = postsDe(idioma);
  const feed = absoluta(`${t.rutaBlog}/rss.xml`);
  const items = posts
    .map((p) => {
      const url = absoluta(rutaDePost(p));
      return [
        "    <item>",
        `      <title>${escapar(p.titulo)}</title>`,
        `      <link>${url}</link>`,
        `      <guid isPermaLink="true">${url}</guid>`,
        `      <pubDate>${fechaRss(p.fecha)}</pubDate>`,
        `      <category>${escapar(t.etiquetas[p.etiqueta])}</category>`,
        `      <dc:creator>${escapar(p.autor.nombre)}</dc:creator>`,
        `      <description>${escapar(p.bajada)}</description>`,
        "    </item>",
      ].join("\n");
    })
    .join("\n");
  const ultima = posts[0]?.actualizado ?? posts[0]?.fecha;
  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:dc="http://purl.org/dc/elements/1.1/">
  <channel>
    <title>${escapar(t.titulo)}</title>
    <link>${absoluta(t.rutaBlog)}</link>
    <description>${escapar(t.descripcion)}</description>
    <language>${idioma === "es" ? "es-AR" : "en-US"}</language>
    <atom:link href="${feed}" rel="self" type="application/rss+xml" />
${ultima ? `    <lastBuildDate>${fechaRss(ultima)}</lastBuildDate>\n` : ""}${items}
  </channel>
</rss>
`;
}

export function respuestaRss(idioma: Idioma): Response {
  return new Response(feedDe(idioma), { headers: { "Content-Type": "application/rss+xml; charset=utf-8" } });
}
