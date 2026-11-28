import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PaginaDoc } from "@/components/docs/PaginaDoc";
import { DatosEstructurados } from "@/components/DatosEstructurados";
import { metadataDePagina, migas } from "@/lib/seo";
import { PAGINAS, paginaDe, rutaDe } from "@/lib/docs/paginas";

// Solo existen las páginas que están en los datos: el export estático no inventa rutas.
export const dynamicParams = false;

export function generateStaticParams() {
  return PAGINAS.filter((p) => p.slug !== "").map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const pagina = paginaDe(slug);
  if (!pagina) return {};
  return metadataDePagina({ titulo: pagina.titulo, descripcion: pagina.resumen, ruta: rutaDe(slug) });
}

export default async function PaginaDeLaDoc({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const pagina = paginaDe(slug);
  if (!pagina) notFound();
  return (
    <>
      <DatosEstructurados
        datos={migas([
          ["Inicio", "/"],
          ["Docs", "/docs"],
          [pagina.titulo, rutaDe(slug)],
        ])}
      />
      <PaginaDoc pagina={pagina} />
    </>
  );
}
