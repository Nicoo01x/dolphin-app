import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PaginaDePost } from "@/components/blog/PaginaDePost";
import { idiomasDe, postDe, postsDe, rutaDePost } from "@/lib/blog";
import { metadataDePagina } from "@/lib/seo";

// Sólo existen los posts que están en los datos: el export estático no inventa rutas.
export const dynamicParams = false;

export function generateStaticParams() {
  return postsDe("es").map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const post = postDe("es", slug);
  if (!post) return {};
  return metadataDePagina({
    titulo: post.tituloCorto ?? post.titulo,
    tituloSocial: post.titulo,
    descripcion: post.descripcion,
    ruta: rutaDePost(post),
    idioma: "es",
    imagen: { url: post.compartir, width: 1200, height: 630, alt: post.titulo },
    articulo: { publicado: post.fecha, modificado: post.actualizado ?? post.fecha, autores: [post.autor.url], etiquetas: post.busquedas },
    ...(idiomasDe(post) ? { idiomas: idiomasDe(post)! } : {}),
  });
}

export default async function PostDelBlog({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = postDe("es", slug);
  if (!post) notFound();
  return <PaginaDePost post={post} />;
}
