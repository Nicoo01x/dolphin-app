"use client";

import { motion } from "motion/react";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { LogoPastilla } from "./Logo";
import { SECCIONES } from "@/lib/navegacion";
import { EstrellaEnLaBarra } from "./Estrella";

/** ¿Este enlace es la página donde estás? Las anclas de la home no cuentan como página. */
function esActual(href: string, ruta: string): boolean {
  if (href.includes("#")) return false;
  return href === "/" ? ruta === "/" : ruta === href || ruta.startsWith(`${href}/`);
}

/**
 * ¿La barra está pasando por encima de una zona oscura (la portada, la descarga, el pie: todo lo
 * marcado con `data-oscura`)? Se mira
 * una línea de 1 px a la altura del medio de la cápsula: la barra toma el tono de lo que tiene
 * abajo y nunca queda una cápsula clara flotando sobre el negro.
 */
function useSobreOscuro(): boolean {
  const [oscuro, setOscuro] = useState(false);
  useEffect(() => {
    let observador: IntersectionObserver | null = null;
    const encendidas = new Set<Element>();
    const armar = () => {
      observador?.disconnect();
      encendidas.clear();
      const linea = 40;
      observador = new IntersectionObserver(
        (entradas) => {
          for (const e of entradas) {
            if (e.isIntersecting) encendidas.add(e.target);
            else encendidas.delete(e.target);
          }
          setOscuro(encendidas.size > 0);
        },
        { rootMargin: `-${linea}px 0px -${Math.max(0, window.innerHeight - linea - 1)}px 0px` },
      );
      for (const el of document.querySelectorAll("[data-oscura]")) observador.observe(el);
    };
    armar();
    window.addEventListener("resize", armar);
    return () => {
      window.removeEventListener("resize", armar);
      observador?.disconnect();
    };
  }, []);
  return oscuro;
}

/**
 * La barra que flota arriba, en todas las páginas. En el celular quedan Bots, Docs y Descargar: el
 * resto está en el pie, así no hace falta un menú que tape la pantalla.
 *
 * Desde el 26/11/2026 es una cápsula que flota a 12 px del borde, dentro del mismo contenedor de
 * 1344 que la página, y toma el tono de lo que pasa por abajo: clara sobre el lienzo, oscura sobre
 * la portada, la descarga y el pie. La separa del fondo una sombra en capas, no un borde.
 */
export function Navegacion() {
  const ruta = usePathname() ?? "/";
  // Next exporta las páginas con la ruta sin barra final; por si un servidor la agrega.
  const actual = ruta.length > 1 ? ruta.replace(/\/$/, "") : ruta;
  const enInicio = actual === "/";
  const oscuro = useSobreOscuro();
  return (
    <motion.header
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.7, ease: [0.2, 0.7, 0.2, 1] }}
      className="sticky top-0 z-50 h-[var(--alto-barra)] pt-3"
    >
      <div className="contenedor">
        <nav
          aria-label="Principal"
          data-tono={oscuro ? "oscuro" : "claro"}
          className={`flex h-14 w-full items-center gap-3 rounded-[16px] pr-2 pl-4 transition-[background-color,box-shadow] duration-[350ms] ease-[var(--ease-salida)] sm:gap-6 ${
            oscuro
              ? "zona-oscura bg-lienzo-2! shadow-[0_0_0_1px_rgb(255_255_255/0.06),0_12px_32px_-12px_rgb(0_0_0/0.5)]"
              : "bg-lienzo shadow-[0_0_0_1px_rgb(11_13_16/0.06),0_1px_2px_rgb(11_13_16/0.05),0_12px_32px_-14px_rgb(11_13_16/0.18)]"
          }`}
        >
          <a href="/" className="flex flex-none items-center gap-2 text-[17px] leading-none font-medium tracking-[-0.02em] text-espuma" aria-label="Dolphin, al inicio">
            <LogoPastilla className="size-[22px]" />
            <span className="max-[400px]:hidden">Dolphin</span>
          </a>
          <div className="ml-auto flex min-w-0 items-center gap-5 text-[14px] tracking-[-0.01em] text-tenue md:gap-7">
            {SECCIONES.map((s) => {
              const es = esActual(s.href, actual);
              return (
                <a
                  key={s.href}
                  href={s.href}
                  aria-current={es ? "page" : undefined}
                  className={`py-2 whitespace-nowrap transition-colors duration-[180ms] hover:text-espuma aria-[current=page]:text-espuma ${s.siempre ? "" : "max-md:hidden"} ${s.ancha ? "max-lg:hidden" : ""}`}
                >
                  {s.nombre}
                </a>
              );
            })}
          </div>
          <EstrellaEnLaBarra />
          <a
            href={enInicio ? "#instalar" : "/descargar"}
            className="boton-pill ml-1 h-[36px] flex-none px-4 text-[13px] max-md:ml-4 max-[400px]:ml-2"
          >
            Descargar
          </a>
        </nav>
      </div>
    </motion.header>
  );
}
