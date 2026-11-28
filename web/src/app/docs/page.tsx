import type { Metadata } from "next";
import { PaginaDoc } from "@/components/docs/PaginaDoc";
import { metadataDePagina } from "@/lib/seo";
import { paginaDe } from "@/lib/docs/paginas";

const pagina = paginaDe("")!;

export const metadata: Metadata = metadataDePagina({
  titulo: "Documentación",
  tituloSocial: "Documentación de Dolphin",
  descripcion: pagina.resumen,
  ruta: "/docs",
});

export default function Docs() {
  return <PaginaDoc pagina={pagina} />;
}
