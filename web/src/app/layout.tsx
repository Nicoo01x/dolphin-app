import type { Metadata, Viewport } from "next";
import { JetBrains_Mono } from "next/font/google";
import localFont from "next/font/local";
import { ContadorDeVisitas } from "@/components/ContadorDeVisitas";
import { DatosEstructurados } from "@/components/DatosEstructurados";
import { Movimiento } from "@/components/Movimiento";
import { ScrollSuave } from "@/components/ScrollSuave";
import { REPO, SITIO, SITIO_PUBLICADO } from "@/lib/contenido";
import { IMAGEN_DEL_SITIO } from "@/lib/seo";
import "./globals.css";

// Una sola familia para los títulos y para el texto, como Linear, que es la referencia que eligió
// Nico el 01/11. Es Satoshi y no Inter porque ya es la voz de Dolphin en la consola y porque el
// 27/10 dejó dicho «Inter no». La serif de los títulos —Instrument Serif, de cuando la referencia
// era hermes-agent— se fue con el rediseño: Linear no mezcla familias, y la carta antigua no
// sostenía un producto que se vende mostrando su pantalla.
const texto = localFont({
  src: [
    { path: "../../public/fuentes/satoshi-400.woff2", weight: "400" },
    { path: "../../public/fuentes/satoshi-500.woff2", weight: "500" },
    { path: "../../public/fuentes/satoshi-700.woff2", weight: "700" },
  ],
  variable: "--fuente-texto",
  display: "swap",
});
// La mono sólo aparece en comandos y bloques de código, casi nunca arriba de todo: no se precarga,
// así no compite por la red con Satoshi y la captura de la portada (LCP).
const codigo = JetBrains_Mono({ subsets: ["latin"], variable: "--fuente-codigo", display: "swap", preload: false });

// El título y la descripción del sitio. Desde el 26/11/2026 (SEO) dicen QUÉ ES con las palabras
// que se buscan —app de escritorio, Claude Code, Codex, en paralelo— en vez de la metáfora: «el
// control de calidad de tus agentes» no lo escribe nadie en un buscador. La voz sigue en la página.
const TITULO = "Dolphin, app de escritorio para Claude Code y Codex en paralelo";
const DESCRIPCION =
  "App de escritorio gratis y open source para Windows, macOS y Linux: Claude Code, Codex y otros agentes trabajan en paralelo, cada uno en su rama.";

// Sin dominio de verdad, el sitio sale SIN `canonical` ni `og:url` en vez de salir con
// `localhost` adentro: esas dos etiquetas con la dirección equivocada desindexan el sitio y
// rompen la vista previa al compartirlo (ver SITIO_PUBLICADO en lib/contenido.ts).
//
// El canonical NO va acá: lo que el layout declara lo heredan las páginas que no declaran el suyo,
// y con `canonical: "/"` en el layout el 404 (y cualquier página nueva que se olvidara) le decía a
// Google que era la home. Cada página lo pone con `metadataDePagina` (lib/seo.ts).
export const metadata: Metadata = {
  ...(SITIO_PUBLICADO ? { metadataBase: new URL(SITIO) } : {}),
  title: { default: TITULO, template: "%s · Dolphin" },
  description: DESCRIPCION,
  applicationName: "Dolphin",
  authors: [{ name: "Nico", url: "https://github.com/Nicoo01x" }],
  openGraph: {
    title: TITULO,
    description: DESCRIPCION,
    type: "website",
    siteName: "Dolphin",
    locale: "es_AR",
    // La tarjeta de compartir (scripts/imagen-para-compartir.mjs). Sin dominio no va: Next la
    // resolvería contra localhost y la vista previa saldría rota.
    ...(SITIO_PUBLICADO ? { images: [IMAGEN_DEL_SITIO] } : {}),
  },
  twitter: {
    card: "summary_large_image",
    title: TITULO,
    description: DESCRIPCION,
    ...(SITIO_PUBLICADO ? { images: [IMAGEN_DEL_SITIO.url] } : {}),
  },
};

/** Qué es Dolphin y quién lo hace, para buscadores y asistentes. Va en todas las páginas. */
const DATOS_DEL_SITIO = {
  "@context": "https://schema.org",
  "@graph": [
    // «Dolphin» a secas choca con otros productos (un constructor de apps, un navegador, un
    // emulador): el nombre va siempre con lo que es, y sameAs ata la marca al repo.
    { "@type": "Organization", "@id": `${SITIO}/#org`, name: "Dolphin", alternateName: "Dolphin (odolphin.tech)", url: SITIO, logo: `${SITIO}/icon.svg`, sameAs: [REPO] },
    { "@type": "WebSite", "@id": `${SITIO}/#web`, name: "Dolphin", url: SITIO, inLanguage: ["es", "en"], publisher: { "@id": `${SITIO}/#org` } },
    {
      "@type": "SoftwareApplication",
      name: "Dolphin",
      alternateName: ["Dolphin para Claude Code y Codex", "Dolphin desktop app for coding agents"],
      sameAs: [REPO, `${REPO}/releases`],
      description: DESCRIPCION,
      applicationCategory: "DeveloperApplication",
      operatingSystem: "Windows, macOS, Linux",
      "@id": `${SITIO}/#app`,
      offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
      downloadUrl: `${SITIO}/descargar`,
      screenshot: `${SITIO}/capturas/app-12-11/inicio.webp`,
      isAccessibleForFree: true,
      license: "https://opensource.org/licenses/MIT",
      publisher: { "@id": `${SITIO}/#org` },
    },
  ],
};

// El color de la barra del navegador en el celular: el lienzo claro de la web desde el 09/11.
export const viewport: Viewport = { themeColor: "#fcfcfd" };

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es" className={`${texto.variable} ${codigo.variable}`}>
      <body>
        <a
          href="#contenido"
          className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[60] focus:rounded-full focus:bg-espuma focus:px-4 focus:py-2 focus:text-[14px] focus:text-lienzo"
        >
          Saltar al contenido
        </a>
        {/* Acá iba el marco de 5 px de celeste eléctrico que encuadraba la página, copiado de
            hermes-agent. Se fue con el rediseño del 01/11: Linear no encuadra nada, y un borde de
            color alrededor de todo es justo lo que hacía que la página se viera como una plantilla
            y no como un producto. */}
        <DatosEstructurados datos={DATOS_DEL_SITIO} />
        <ScrollSuave />
        <ContadorDeVisitas />
        <Movimiento>{children}</Movimiento>
      </body>
    </html>
  );
}
