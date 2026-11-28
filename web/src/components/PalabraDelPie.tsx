"use client";

import { motion, useScroll, useTransform } from "motion/react";
import { useRef } from "react";
import { useMovimiento } from "./home/movimiento";

/**
 * La palabra gigante del pie: «dolphin» de borde a borde, recortada por abajo, con un óleo del mar
 * adentro de las letras (`background-clip: text`). Es donde el pie oscuro tiene color, y el color
 * es el de siempre de la web: el de los óleos.
 *
 * Mientras el pie entra, el óleo se corre despacio dentro de las letras y la palabra termina de
 * subir; con «menos movimiento» queda quieta (multiplicado por `useMovimiento`, que no rompe la
 * hidratación como ramificar el estilo con la preferencia).
 *
 * Referencia mirada en 21st.dev: «Light Beam Footer with Giant Wordmark» (kedhareswer), por la
 * palabra cortada por el borde de abajo. No se tomó su código: el haz de luz y el brillo que sigue
 * al puntero son lo que el gusto de Nico deja afuera.
 */
export function PalabraDelPie() {
  const ref = useRef<HTMLDivElement>(null);
  const movimiento = useMovimiento();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end end"] });
  // De 0 (recién asoma) a 1 (entera); con «menos movimiento», siempre en la mitad y sin subir.
  const avance = useTransform([scrollYProgress, movimiento], ([t, f]: number[]) => ((f ?? 0) === 0 ? 0.5 : (t ?? 1)));
  const fondo = useTransform(avance, (v) => `50% ${20 + v * 50}%`);
  const y = useTransform([avance, movimiento], ([v, f]: number[]) => `${(1 - (v ?? 1)) * 18 * (f ?? 0)}%`);
  return (
    <div ref={ref} aria-hidden className="overflow-hidden pt-8 md:pt-12">
      <motion.p
        className="contenedor block bg-cover bg-clip-text text-center leading-[0.74] font-medium tracking-[-0.06em] text-transparent select-none"
        style={{
          fontSize: "clamp(120px, 27vw, 420px)",
          backgroundImage: "url(/paisajes/mar.webp)",
          backgroundPosition: fondo,
          y,
          marginBottom: "-0.16em",
        }}
      >
        dolphin
      </motion.p>
    </div>
  );
}
