import type { Metadata } from "next";
import { IndiceDelBlog } from "@/components/blog/IndiceDelBlog";
import { TEXTOS } from "@/lib/blog/textos";
import { metadataDePagina } from "@/lib/seo";

const t = TEXTOS.es;

export const metadata: Metadata = metadataDePagina({
  titulo: t.tituloPagina,
  tituloSocial: t.titulo,
  descripcion: t.descripcion,
  ruta: t.rutaBlog,
  idiomas: { es: TEXTOS.es.rutaBlog, en: TEXTOS.en.rutaBlog },
  rss: { titulo: t.titulo, ruta: `${t.rutaBlog}/rss.xml` },
});

export default function Blog() {
  return <IndiceDelBlog idioma="es" />;
}
