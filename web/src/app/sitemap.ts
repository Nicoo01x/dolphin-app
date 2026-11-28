import type { MetadataRoute } from "next";
import { idiomasDe, POSTS, rutaDePost } from "@/lib/blog";
import { SITIO } from "@/lib/contenido";
import { PAGINAS, rutaDe } from "@/lib/docs/paginas";
import { NOVEDADES } from "@/lib/novedades";
import { absoluta } from "@/lib/seo";

// El export estático lo escribe como out/sitemap.xml al construir.
export const dynamic = "force-static";

type Entrada = MetadataRoute.Sitemap[number];

/**
 * Todas las páginas para buscadores. /admin no va: es la puerta del panel (robots.ts la excluye).
 *
 * `lastModified` sólo donde hay una fecha de verdad (los posts, Novedades): una fecha inventada en
 * cada página —la del build— es lo que hace que Google deje de creerle al sitemap entero. Por lo
 * mismo se fueron `priority` y `changefreq`, que Google ignora.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  const ultimaNovedad = NOVEDADES[0]?.fecha;
  const paginas: Entrada[] = [
    { url: SITIO, alternates: { languages: { es: SITIO, en: absoluta("/en") } } },
    { url: absoluta("/en"), alternates: { languages: { es: SITIO, en: absoluta("/en") } } },
    ...["/descargar", "/escritorio", "/bots", "/preguntas", "/privacidad"].map((r) => ({ url: absoluta(r) })),
    { url: absoluta("/novedades"), ...(ultimaNovedad ? { lastModified: ultimaNovedad } : {}) },
    ...PAGINAS.map((p) => ({ url: absoluta(rutaDe(p.slug)) })),
  ];

  const blogs: Entrada[] = (["/blog", "/en/blog"] as const).map((r) => ({
    url: absoluta(r),
    lastModified: POSTS.find((p) => (r === "/blog" ? p.idioma === "es" : p.idioma === "en"))?.fecha,
    alternates: { languages: { es: absoluta("/blog"), en: absoluta("/en/blog") } },
  }));

  const posts: Entrada[] = POSTS.map((p) => {
    const idiomas = idiomasDe(p);
    return {
      url: absoluta(rutaDePost(p)),
      lastModified: p.actualizado ?? p.fecha,
      ...(idiomas ? { alternates: { languages: Object.fromEntries(Object.entries(idiomas).map(([k, v]) => [k, absoluta(v)])) } } : {}),
    };
  });

  return [...paginas, ...blogs, ...posts];
}
