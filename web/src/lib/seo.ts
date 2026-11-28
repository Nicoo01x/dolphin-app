import type { Metadata } from "next";
import { SITIO, SITIO_PUBLICADO } from "./contenido";

/**
 * Las etiquetas de cada página para buscadores y para la vista previa al compartir, en un solo
 * lugar.
 *
 * Existe porque Next NO mezcla `openGraph` ni `twitter` entre el layout y la página: una página
 * que declara su propio `openGraph` pisa el del layout entero. Hasta el 26/11/2026 cada página
 * armaba el suyo a mano con título, descripción y url, y todas salían SIN imagen, sin
 * `og:site_name` y con la tarjeta de X del inicio (el título de la home al compartir /descargar).
 * Con este helper cada página dice qué es y el resto sale completo y parejo.
 *
 * Lo que depende de la dirección (canonical, og:url, la imagen, hreflang y el RSS) va sólo con
 * `DOLPHIN_SITIO` puesto: ver `SITIO_PUBLICADO` en contenido.ts y `scripts/revisar-export.mjs`.
 */

export type Idioma = "es" | "en";

const LOCALE: Readonly<Record<Idioma, string>> = { es: "es_AR", en: "en_US" };

export interface ImagenSocial {
  readonly url: string;
  readonly width: number;
  readonly height: number;
  readonly alt: string;
}

/** La tarjeta general (scripts/imagen-para-compartir.mjs): la usa toda página que no tenga una propia. */
export const IMAGEN_DEL_SITIO: ImagenSocial = {
  url: "/og.png",
  width: 1200,
  height: 630,
  alt: "Dolphin: el tablero con los agentes trabajando",
};

export interface DatosDePagina {
  /** El título de la pestaña; la plantilla del layout le suma « · Dolphin» salvo con `absoluto`. */
  readonly titulo: string;
  readonly descripcion: string;
  /** La ruta canónica, con barra al principio y sin barra final ("/" para la home). */
  readonly ruta: string;
  /** El título ya completo, sin la plantilla (la home). */
  readonly absoluto?: boolean;
  /** El que se ve al compartir; si falta, «<titulo> · Dolphin». */
  readonly tituloSocial?: string;
  readonly idioma?: Idioma;
  readonly imagen?: ImagenSocial;
  /** Para un post: sale como og:type article con sus fechas. */
  readonly articulo?: {
    readonly publicado: string;
    readonly modificado?: string;
    readonly autores: readonly string[];
    readonly etiquetas: readonly string[];
  };
  /** La misma página en el otro idioma, para hreflang: { es: "/blog/x", en: "/en/blog/y" }. */
  readonly idiomas?: Partial<Record<Idioma, string>>;
  /** El feed que se anuncia en el <head> (autodescubrimiento de RSS). */
  readonly rss?: { readonly titulo: string; readonly ruta: string };
}

export function metadataDePagina(d: DatosDePagina): Metadata {
  const idioma = d.idioma ?? "es";
  const imagen = d.imagen ?? IMAGEN_DEL_SITIO;
  const social = d.tituloSocial ?? (d.absoluto ? d.titulo : `${d.titulo} · Dolphin`);

  const idiomas = d.idiomas
    ? {
        languages: {
          ...Object.fromEntries(Object.entries(d.idiomas).map(([k, v]) => [k === "es" ? "es" : "en", v])),
          // x-default: el castellano, que es el idioma del sitio.
          "x-default": d.idiomas.es ?? d.ruta,
        },
      }
    : {};
  const alternates = SITIO_PUBLICADO
    ? {
        alternates: {
          canonical: d.ruta,
          ...idiomas,
          ...(d.rss ? { types: { "application/rss+xml": [{ url: d.rss.ruta, title: d.rss.titulo }] } } : {}),
        },
      }
    : {};

  const comunes = {
    title: social,
    description: d.descripcion,
    siteName: "Dolphin",
    locale: LOCALE[idioma],
    ...(SITIO_PUBLICADO ? { url: d.ruta, images: [imagen] } : {}),
  };

  const openGraph: Metadata["openGraph"] = d.articulo
    ? {
        ...comunes,
        type: "article",
        publishedTime: d.articulo.publicado,
        ...(d.articulo.modificado ? { modifiedTime: d.articulo.modificado } : {}),
        authors: [...d.articulo.autores],
        tags: [...d.articulo.etiquetas],
      }
    : { ...comunes, type: "website" };

  return {
    title: d.absoluto ? { absolute: d.titulo } : d.titulo,
    description: d.descripcion,
    ...alternates,
    openGraph,
    twitter: {
      card: "summary_large_image",
      title: social,
      description: d.descripcion,
      ...(SITIO_PUBLICADO ? { images: [{ url: imagen.url, alt: imagen.alt }] } : {}),
    },
  };
}

/** Una dirección absoluta del sitio, para el JSON-LD y el RSS (que no resuelven rutas relativas). */
export function absoluta(ruta: string): string {
  return ruta === "/" ? SITIO : `${SITIO}${ruta}`;
}

/** El BreadcrumbList de schema.org para una página: [["Inicio", "/"], ["Blog", "/blog"], …]. */
export function migas(pasos: readonly (readonly [string, string])[]): object {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: pasos.map(([nombre, ruta], i) => ({ "@type": "ListItem", position: i + 1, name: nombre, item: absoluta(ruta) })),
  };
}
