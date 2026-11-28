import { DatosEstructurados } from "@/components/DatosEstructurados";
import { Escena } from "@/components/Escena";
import { Ventana } from "@/components/Ventana";
import { minutosDeLectura, postsDe, rutaDePost } from "@/lib/blog";
import { fechaLarga, TEXTOS } from "@/lib/blog/textos";
import { SITIO } from "@/lib/contenido";
import { absoluta, migas, type Idioma } from "@/lib/seo";
import { Llamada } from "./Llamada";

/**
 * El índice del blog. Es la misma hoja que Novedades —la fecha en mono al margen, un filete entre
 * renglón y renglón— y no una grilla de tarjetas con imagen: con cinco posts, una grilla de cards
 * es el blog de cualquier SaaS. El más nuevo va arriba con su captura, porque la captura es lo que
 * dice «esto es un producto de verdad» antes de leer nada.
 */
export function IndiceDelBlog({ idioma }: { readonly idioma: Idioma }) {
  const t = TEXTOS[idioma];
  const posts = postsDe(idioma);
  const [primero, ...resto] = posts;

  const datos = {
    "@context": "https://schema.org",
    "@type": "Blog",
    "@id": `${absoluta(t.rutaBlog)}#blog`,
    name: t.titulo,
    description: t.descripcion,
    url: absoluta(t.rutaBlog),
    inLanguage: idioma,
    publisher: { "@id": `${SITIO}/#org` },
    blogPost: posts.map((p) => ({
      "@type": "BlogPosting",
      headline: p.titulo,
      url: absoluta(rutaDePost(p)),
      datePublished: p.fecha,
      author: { "@type": "Person", name: p.autor.nombre, url: p.autor.url },
    })),
  };

  return (
    <Escena>
      <DatosEstructurados datos={datos} />
      <DatosEstructurados
        datos={migas([
          [t.inicio, t.rutaInicio],
          [t.blog, t.rutaBlog],
        ])}
      />
      <div lang={idioma} className="mx-auto max-w-[1200px] px-6 pt-10 pb-28 md:px-10">
        {/* Sin lámina al costado: los grabados de archivo están tratados para el fondo oscuro de
            antes (se invierten y se funden con screen) y sobre el lienzo claro quedaban en blanco. */}
        <header>
          <div>
            <h1 className="titulo-grande">{t.blog}.</h1>
            <p className="bajada mt-7 max-w-xl">{t.bajada}</p>
            <p className="mt-6 flex flex-wrap gap-x-4 gap-y-1 text-[14px]">
              <a href={`${t.rutaBlog}/rss.xml`} className="text-tinta underline decoration-espuma/25 underline-offset-[3px] hover:text-espuma">
                {t.rss}
              </a>
              <a href={t.otroIdioma.ruta} hrefLang={idioma === "es" ? "en" : "es"} className="text-tinta underline decoration-espuma/25 underline-offset-[3px] hover:text-espuma">
                {t.otroIdioma.texto}
              </a>
            </p>
          </div>
        </header>

        {primero && (
          <article className="mt-16 grid gap-8 border-t border-espuma/10 pt-10 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:items-center lg:gap-14">
            <div className="min-w-0">
              <p className="flex flex-wrap items-center gap-x-3 text-[13px] text-apagado">
                <time dateTime={primero.fecha} className="font-codigo tabular-nums">
                  {fechaLarga(primero.fecha, idioma)}
                </time>
                <span aria-hidden="true" className="size-1 rounded-full bg-tenue-2" />
                <span>{t.etiquetas[primero.etiqueta]}</span>
              </p>
              <h2 className="mt-4 text-[clamp(28px,3vw,40px)] leading-[1.06] font-medium tracking-[-0.026em] text-espuma text-balance">
                <a href={rutaDePost(primero)} className="transition-colors hover:text-tinta/75">
                  {primero.titulo}
                </a>
              </h2>
              <p className="mt-4 max-w-[52ch] text-[16px] leading-relaxed text-tenue">{primero.bajada}</p>
              <p className="mt-4 text-[13px] text-apagado">{t.minutos(minutosDeLectura(primero))}</p>
            </div>
            <a href={rutaDePost(primero)} tabIndex={-1} aria-hidden="true" className="block min-w-0">
              <Ventana etiqueta={primero.imagen.etiqueta}>
                <img src={primero.imagen.src} alt="" width={primero.imagen.ancho} height={primero.imagen.alto} fetchPriority="high" decoding="async" className="block h-auto w-full" />
              </Ventana>
            </a>
          </article>
        )}

        <ol className="mt-16">
          {resto.map((p) => (
            <li key={p.slug} className="border-t border-espuma/10 py-8 md:grid md:grid-cols-[220px_minmax(0,1fr)] md:gap-10">
              <p className="flex flex-wrap items-center gap-x-3 text-[13px] text-apagado md:block">
                <time dateTime={p.fecha} className="font-codigo tabular-nums md:block">
                  {fechaLarga(p.fecha, idioma)}
                </time>
                <span className="md:mt-1 md:block">{t.etiquetas[p.etiqueta]}</span>
              </p>
              <div className="mt-3 max-w-2xl md:mt-0">
                <h2 className="text-[24px] leading-tight font-medium tracking-[-0.022em] text-espuma text-balance">
                  <a href={rutaDePost(p)} className="transition-colors hover:text-tinta/75">
                    {p.titulo}
                  </a>
                </h2>
                <p className="mt-2.5 text-[16px] leading-relaxed text-tenue">{p.descripcion}</p>
                <p className="mt-2 text-[13px] text-apagado">{t.minutos(minutosDeLectura(p))}</p>
              </div>
            </li>
          ))}
        </ol>

        <div className="mt-16 border-t border-espuma/10 pt-16">
          <Llamada idioma={idioma} />
        </div>
      </div>
    </Escena>
  );
}
