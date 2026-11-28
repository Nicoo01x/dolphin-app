import { DatosEstructurados } from "@/components/DatosEstructurados";
import { Bloques } from "@/components/docs/Bloques";
import { Escena } from "@/components/Escena";
import { Ventana } from "@/components/Ventana";
import { minutosDeLectura, relacionados, rutaDePost, seccionesDe, traduccionDe } from "@/lib/blog";
import { fechaLarga, TEXTOS } from "@/lib/blog/textos";
import type { Post } from "@/lib/blog/tipos";
import { SITIO } from "@/lib/contenido";
import { absoluta, migas } from "@/lib/seo";
import { Llamada } from "./Llamada";

/**
 * Un post: se lee como una página de la doc (el ancho de lectura, los mismos bloques, los mismos
 * filetes) con lo que un artículo suma arriba —la fecha, el autor, cuánto lleva— y la captura del
 * producto en su ventana. El índice de secciones va al costado sólo donde entra (lg); en el
 * celular un post de cinco secciones se lee de corrido.
 */
export function PaginaDePost({ post }: { readonly post: Post }) {
  const t = TEXTOS[post.idioma];
  const minutos = minutosDeLectura(post);
  const secciones = seccionesDe(post);
  const otra = traduccionDe(post);
  const ruta = rutaDePost(post);

  const datos = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.titulo,
    description: post.descripcion,
    image: [absoluta(post.compartir), absoluta(post.imagen.src)],
    datePublished: post.fecha,
    dateModified: post.actualizado ?? post.fecha,
    inLanguage: post.idioma,
    author: { "@type": "Person", name: post.autor.nombre, url: post.autor.url },
    publisher: { "@id": `${SITIO}/#org` },
    mainEntityOfPage: absoluta(ruta),
    about: { "@id": `${SITIO}/#app` },
    keywords: post.busquedas.join(", "),
    articleSection: t.etiquetas[post.etiqueta],
    // Los posts en castellano son los originales y los de inglés, su traducción.
    ...(otra
      ? { [post.idioma === "es" ? "workTranslation" : "translationOfWork"]: { "@type": "BlogPosting", url: absoluta(rutaDePost(otra)), inLanguage: otra.idioma } }
      : {}),
  };

  return (
    <Escena>
      <DatosEstructurados datos={datos} />
      <DatosEstructurados
        datos={migas([
          [t.inicio, t.rutaInicio],
          [t.blog, t.rutaBlog],
          [post.tituloCorto ?? post.titulo, ruta],
        ])}
      />
      <div lang={post.idioma} className="mx-auto max-w-[1200px] px-6 pt-10 pb-28 md:px-10">
        <nav aria-label={t.blog} className="flex flex-wrap items-center gap-x-2 text-[14px] text-apagado">
          <a href={t.rutaBlog} className="transition-colors hover:text-espuma">
            {t.blog}
          </a>
          <span aria-hidden="true">/</span>
          <span>{t.etiquetas[post.etiqueta]}</span>
        </nav>

        <header className="mt-6 max-w-[880px]">
          <h1 className="titulo-grande">{post.titulo}</h1>
          <p className="bajada mt-6 max-w-[62ch]">{post.bajada}</p>
          <p className="mt-6 flex flex-wrap items-center gap-x-3 gap-y-1 text-[14px] text-apagado">
            <time dateTime={post.fecha} className="font-codigo text-[13px] tabular-nums">
              {fechaLarga(post.fecha, post.idioma)}
            </time>
            <span aria-hidden="true" className="size-1 rounded-full bg-tenue-2" />
            <span>
              {t.porAutor}{" "}
              <a href={post.autor.url} rel="author" className="text-tinta underline decoration-espuma/25 underline-offset-[3px] hover:text-espuma">
                {post.autor.nombre}
              </a>
            </span>
            <span aria-hidden="true" className="size-1 rounded-full bg-tenue-2" />
            <span>{t.minutos(minutos)}</span>
            {post.actualizado && (
              <>
                <span aria-hidden="true" className="size-1 rounded-full bg-tenue-2" />
                <span>
                  {t.actualizado} <time dateTime={post.actualizado}>{fechaLarga(post.actualizado, post.idioma)}</time>
                </span>
              </>
            )}
            {otra && (
              <>
                <span aria-hidden="true" className="size-1 rounded-full bg-tenue-2" />
                <a href={rutaDePost(otra)} hrefLang={otra.idioma} className="text-tinta underline decoration-espuma/25 underline-offset-[3px] hover:text-espuma">
                  {t.otroIdioma.texto}
                </a>
              </>
            )}
          </p>
        </header>

        <figure className="mt-12 md:mt-14">
          <Ventana etiqueta={post.imagen.etiqueta}>
            <img
              src={post.imagen.src}
              alt={post.imagen.alt}
              width={post.imagen.ancho}
              height={post.imagen.alto}
              fetchPriority="high"
              decoding="async"
              className="block h-auto w-full"
            />
          </Ventana>
        </figure>

        <div className="mt-14 grid gap-16 lg:grid-cols-[minmax(0,1fr)_220px]">
          <article className="min-w-0 max-w-2xl">
            <Bloques bloques={post.bloques} />
            <div className="mt-16">
              <Llamada idioma={post.idioma} />
            </div>
          </article>

          {secciones.length > 2 && (
            <aside aria-label={t.enEstaPagina} className="hidden lg:block">
              <div className="sticky top-24">
                <p className="border-b border-espuma/10 pb-2 text-[13px] text-apagado">{t.enEstaPagina}</p>
                <ul className="mt-2 flex flex-col">
                  {secciones.map((s) => (
                    <li key={s.id}>
                      <a href={`#${s.id}`} className="block py-1.5 text-[13px] leading-snug text-tinta/65 transition-colors hover:text-espuma">
                        {s.texto}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            </aside>
          )}
        </div>

        <SeguirLeyendo post={post} />
      </div>
    </Escena>
  );
}

/** Dos posts más, en una hoja partida por filetes como el «Antes / Después» de la doc. */
function SeguirLeyendo({ post }: { readonly post: Post }) {
  const t = TEXTOS[post.idioma];
  const otros = relacionados(post);
  if (otros.length === 0) return null;
  return (
    <nav aria-labelledby="seguir-leyendo" className="mt-24">
      <div className="flex items-baseline justify-between gap-6 border-b border-espuma/10 pb-3">
        <h2 id="seguir-leyendo" className="text-[14px] font-normal text-apagado">
          {t.seguirLeyendo}
        </h2>
        <a href={t.rutaBlog} className="text-[14px] text-tinta underline decoration-espuma/25 underline-offset-[3px] hover:text-espuma">
          {t.todos}
        </a>
      </div>
      <ul className="grid gap-px bg-espuma/10 md:grid-cols-2">
        {otros.map((o, i) => (
          <li key={o.slug} className="bg-lienzo">
            <a href={rutaDePost(o)} className={`group block py-6 ${i === 0 ? "md:pr-8" : "md:pl-8"}`}>
              <span className="block text-[13px] text-apagado">{t.etiquetas[o.etiqueta]}</span>
              <span className="mt-1.5 block text-[22px] leading-tight font-medium tracking-[-0.022em] text-tinta/85 transition-colors group-hover:text-espuma">
                {o.titulo}
              </span>
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
