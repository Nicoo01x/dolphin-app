import { IconoEstrella } from "@/components/Estrella";
import { REPO } from "@/lib/contenido";
import type { Idioma } from "@/lib/seo";
import { TEXTOS } from "@/lib/blog/textos";

/**
 * El cierre de cada post: bajarlo y dejarle una estrella (la misma estrella ámbar de la barra,
 * components/Estrella.tsx). Una superficie tonal, no una card con
 * borde: es el mismo gesto que el pie (lienzo-2) y los dos botones son los del sistema.
 */
export function Llamada({ idioma }: { readonly idioma: Idioma }) {
  const t = TEXTOS[idioma].llamada;
  return (
    <aside aria-label={t.titulo} className="rounded-tarjeta bg-lienzo-2 px-6 py-9 sm:px-10 sm:py-11">
      <p className="text-[clamp(26px,2.6vw,34px)] leading-[1.08] font-medium tracking-[-0.024em] text-espuma">{t.titulo}</p>
      <p className="mt-3 max-w-[48ch] text-[16px] leading-relaxed text-tenue">{t.texto}</p>
      <div className="mt-7 flex flex-wrap gap-2">
        <a href={t.rutaDescargar} className="boton-pill">
          {t.descargar}
        </a>
        <a href={REPO} className="boton-tonal bg-lienzo-3 hover:bg-lienzo-4">
          <IconoEstrella className="size-4 text-[#e3a008]" />
          {t.estrella}
        </a>
      </div>
    </aside>
  );
}
