"use client";

import { motion, useInView } from "motion/react";
import { useRef } from "react";
import { useQuieto } from "@/lib/quieto";
import { EASE_LARGO } from "./movimiento";

/**
 * Una cifra que entra girando como un cuentakilómetros: cada dígito es una tira del 0 al 9 que se
 * corre detrás de una ventana con los bordes difuminados, y frena en su número.
 *
 * Adaptado de «Count Up Animation» de 21st.dev (wensity/count-up-animation): de ahí salen la tira
 * por dígito con la ventana enmascarada arriba y abajo, la curva con tiempo fijo en vez de un
 * resorte (un resorte deja el dígito arrastrándose los últimos píxeles) y el número entero
 * escondido para el lector de pantalla. Lo que se le sacó: el formato Intl, las columnas que se
 * abren y cierran y la medición de cada glifo, que acá no hacen falta porque las cifras son
 * enteros chicos que no cambian. Lo que se le puso: 1400 ms por tira y 180 ms más por cada dígito
 * hacia la derecha, así el último en llegar es el de las unidades.
 *
 * Con «menos movimiento» el número aparece quieto.
 */
const DURACION = 1.4;
const POR_DIGITO = 0.18;
const MASCARA = "linear-gradient(to bottom, transparent 0, #000 0.14em, #000 calc(100% - 0.14em), transparent 100%)";

export function Odometro({ valor, sufijo = "", className = "" }: { readonly valor: number; readonly sufijo?: string; readonly className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const visto = useInView(ref, { once: true, amount: 0.5 });
  // useQuieto y no useReducedMotion: arranca en false también en el navegador, así el primer render
  // coincide con el del servidor y recién después se lee la preferencia.
  const quieto = useQuieto();
  const digitos = String(Math.max(0, Math.round(valor))).split("").map(Number);

  return (
    <span ref={ref} className={`relative inline-flex items-baseline ${className}`}>
      <span className="sr-only">
        {valor}
        {sufijo}
      </span>
      <span aria-hidden className="inline-flex">
        {digitos.map((d, i) => (
          <span
            key={i}
            className="relative inline-block h-[1.1em] overflow-hidden leading-[1.1em]"
            style={{ maskImage: MASCARA, WebkitMaskImage: MASCARA }}
          >
            {/* El ancho lo da el dígito final, quieto e invisible: la tira va encima, absoluta. */}
            <span className="invisible">{d}</span>
            <motion.span
              className="absolute inset-x-0 top-0 flex flex-col items-center"
              initial={false}
              animate={{ y: visto || quieto ? `${-d * 1.1}em` : "0em" }}
              transition={quieto ? { duration: 0 } : { duration: DURACION + i * POR_DIGITO, ease: EASE_LARGO }}
            >
              {Array.from({ length: 10 }, (_, n) => (
                <span key={n} className="block h-[1.1em]">
                  {n}
                </span>
              ))}
            </motion.span>
          </span>
        ))}
      </span>
      {sufijo ? <span aria-hidden>{sufijo}</span> : null}
    </span>
  );
}
