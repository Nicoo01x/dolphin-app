"use client";

import { motion } from "motion/react";
import type { KeyboardEvent } from "react";

/**
 * Un selector de pocas opciones con una marca que se desliza a la elegida: el del sistema en el
 * bloque de descarga.
 *
 * Adaptado de «Segmented Control» de 21st.dev (halaska-studio/segmented-control): de ahí salen el
 * `radiogroup` con sus `radio`, las flechas (e Inicio y Fin) que eligen y mueven el foco, y la
 * marca que corre con una curva enfática mientras el texto cambia de peso. Lo que se le cambió: la
 * marca la mueve Motion con `layoutId` en vez de medir cada botón, los colores son los tokens de la
 * página (se dan vuelta solos en la zona oscura), sin desenfoque de fondo, y la pill entera con los
 * radios anidados (contenedor pill → marca pill).
 */
export function Segmentado<T extends string>({
  id,
  etiqueta,
  opciones,
  elegida,
  onElegir,
}: {
  readonly id: string;
  readonly etiqueta: string;
  readonly opciones: readonly { readonly valor: T; readonly nombre: string }[];
  readonly elegida: T;
  readonly onElegir: (valor: T) => void;
}) {
  const teclas = (e: KeyboardEvent<HTMLDivElement>) => {
    const i = opciones.findIndex((o) => o.valor === elegida);
    const destino =
      e.key === "ArrowRight" || e.key === "ArrowDown"
        ? (i + 1) % opciones.length
        : e.key === "ArrowLeft" || e.key === "ArrowUp"
          ? (i - 1 + opciones.length) % opciones.length
          : e.key === "Home"
            ? 0
            : e.key === "End"
              ? opciones.length - 1
              : null;
    if (destino === null) return;
    e.preventDefault();
    const o = opciones[destino];
    if (!o) return;
    onElegir(o.valor);
    e.currentTarget.querySelectorAll<HTMLElement>('[role="radio"]')[destino]?.focus();
  };

  return (
    <div role="radiogroup" aria-label={etiqueta} onKeyDown={teclas} className="inline-flex rounded-full bg-lienzo-3 p-1">
      {opciones.map((o) => {
        const activa = o.valor === elegida;
        return (
          <button
            key={o.valor}
            type="button"
            role="radio"
            aria-checked={activa}
            tabIndex={activa ? 0 : -1}
            onClick={() => onElegir(o.valor)}
            className="relative h-9 cursor-pointer rounded-full px-4 text-[14px] whitespace-nowrap transition-transform duration-100 active:scale-[0.97]"
          >
            {activa && (
              <motion.span
                layoutId={`${id}-marca`}
                transition={{ duration: 0.35, ease: [0.2, 0, 0, 1] }}
                className="absolute inset-0 rounded-full bg-lienzo-4 shadow-[0_1px_2px_rgb(0_0_0/0.25)]"
              />
            )}
            <span className={`relative transition-colors duration-[180ms] ${activa ? "font-medium text-espuma" : "text-tenue hover:text-espuma"}`}>
              {o.nombre}
            </span>
          </button>
        );
      })}
    </div>
  );
}
