"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useCallback, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";

/**
 * La onda que sale del dedo al apretar un botón grande (los de descargar). Es el feedback de
 * activación que pide el gusto de Nico, encima de la presión que ya tiene `.boton-pill`.
 *
 * Adaptado de «Material design ripple» de 21st.dev (motiondotdev/motion-material-design-ripple):
 * el círculo nace en el punto exacto del puntero (o en el centro con Enter y Espacio), mide lo que
 * le falta para cubrir el botón entero y se apaga al soltar. Cambios: el color sale de
 * `currentColor` con 18 % (sirve igual sobre la pill blanca y sobre la negra), 550 ms con la curva
 * de salida de la página, y con «menos movimiento» no aparece.
 *
 * Uso: `const onda = useOnda();` → `{...onda.manejadores}` en el botón (que tiene que ser
 * `relative overflow-hidden`) y `{onda.capa}` adentro.
 */
interface Circulo {
  readonly id: number;
  readonly x: number;
  readonly y: number;
  readonly lado: number;
}

export function useOnda<T extends HTMLElement>() {
  const quieto = useReducedMotion();
  const [circulos, setCirculos] = useState<readonly Circulo[]>([]);
  const siguiente = useRef(0);

  const agregar = useCallback(
    (el: T, cx: number, cy: number) => {
      if (quieto) return;
      const caja = el.getBoundingClientRect();
      const x = cx - caja.left;
      const y = cy - caja.top;
      const lado = Math.hypot(Math.max(x, caja.width - x), Math.max(y, caja.height - y)) * 2;
      siguiente.current += 1;
      const id = siguiente.current;
      setCirculos((c) => [...c, { id, x, y, lado }]);
    },
    [quieto],
  );
  const soltar = useCallback(() => setCirculos((c) => (c.length ? c.slice(1) : c)), []);

  const manejadores = {
    onPointerDown: (e: PointerEvent<T>) => {
      if (e.isPrimary) agregar(e.currentTarget, e.clientX, e.clientY);
    },
    onPointerUp: soltar,
    onPointerLeave: soltar,
    onPointerCancel: soltar,
    onBlur: soltar,
    onKeyDown: (e: KeyboardEvent<T>) => {
      if (e.repeat || (e.key !== "Enter" && e.key !== " ")) return;
      const caja = e.currentTarget.getBoundingClientRect();
      agregar(e.currentTarget, caja.left + caja.width / 2, caja.top + caja.height / 2);
    },
    onKeyUp: (e: KeyboardEvent<T>) => {
      if (e.key === "Enter" || e.key === " ") soltar();
    },
  };

  const capa = (
    <span aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit]">
      <AnimatePresence>
        {circulos.map((c) => (
          <motion.span
            key={c.id}
            className="absolute rounded-full bg-current"
            style={{ width: c.lado, height: c.lado, left: c.x - c.lado / 2, top: c.y - c.lado / 2 }}
            initial={{ opacity: 0, scale: 0 }}
            animate={{ opacity: 0.18, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.55, ease: [0.2, 0.7, 0.2, 1] }}
          />
        ))}
      </AnimatePresence>
    </span>
  );

  return { manejadores, capa };
}
