"use client";

import { motion, useMotionValue, useScroll, useTransform, type MotionValue, type Variants } from "motion/react";
import { useEffect, useRef, type ReactNode } from "react";
import { useQuieto } from "@/lib/quieto";

/**
 * El movimiento de la home, en tres piezas y con los números de los tokens de globals.css:
 *
 * - `Revelar`: lo que entra sube 14 px y aparece en 700 ms, cuando se ve el 8 %.
 * - `Escalonado` + `Paso`: lo mismo, uno detrás de otro cada 70 ms.
 * - `Hoja`: una banda que sube al scrollear (120 px → 0, el contenido de 0,96 a 1 y las esquinas
 *   de arriba de 48 a 0), como una hoja que se apoya sobre la anterior.
 *
 * Con «menos movimiento» MotionConfig (components/Movimiento.tsx) ya apaga los desplazamientos y
 * deja el fundido; la hoja, además, queda quieta y cuadrada desde el principio.
 *
 * Lo atado al scroll no se ramifica con la preferencia en el render (el servidor no la conoce, y
 * React no corrige estilos al hidratar: la hoja quedaba corrida 120 px). Se multiplica por
 * `useMovimiento()`, un valor que vale 1, o 0 con «menos movimiento», y que se fija recién en el
 * navegador; como es un valor de Motion, escribe el estilo solo.
 */
export function useMovimiento(): MotionValue<number> {
  const quieto = useQuieto();
  const factor = useMotionValue(1);
  useEffect(() => {
    factor.set(quieto ? 0 : 1);
  }, [quieto, factor]);
  return factor;
}
export const EASE_SALIDA = [0.2, 0.7, 0.2, 1] as const;
export const EASE_LARGO = [0.16, 1, 0.3, 1] as const;

const ENTRADA: Variants = {
  oculto: { opacity: 0, y: 14 },
  visible: (retraso: number = 0) => ({ opacity: 1, y: 0, transition: { duration: 0.7, ease: EASE_SALIDA, delay: retraso } }),
};

export function Revelar({
  children,
  className,
  retraso = 0,
  como = "div",
}: {
  readonly children: ReactNode;
  readonly className?: string;
  /** En segundos. */
  readonly retraso?: number;
  readonly como?: "div" | "li" | "p";
}) {
  const Componente = como === "li" ? motion.li : como === "p" ? motion.p : motion.div;
  return (
    <Componente
      className={className}
      initial="oculto"
      whileInView="visible"
      viewport={{ once: true, amount: 0.08 }}
      variants={ENTRADA}
      custom={retraso}
    >
      {children}
    </Componente>
  );
}

/** Sin `delay` propio: el escalón lo pone el grupo, y un `delay` acá lo pisaría. */
const ENTRADA_EN_GRUPO: Variants = {
  oculto: { opacity: 0, y: 14 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.7, ease: EASE_SALIDA } },
};

const GRUPO: Variants = { oculto: {}, visible: { transition: { staggerChildren: 0.07 } } };

export function Escalonado({
  children,
  className,
  como = "div",
  etiqueta,
}: {
  readonly children: ReactNode;
  readonly className?: string;
  readonly como?: "div" | "ul";
  readonly etiqueta?: string;
}) {
  const Componente = como === "ul" ? motion.ul : motion.div;
  return (
    <Componente
      className={className}
      aria-label={etiqueta}
      initial="oculto"
      whileInView="visible"
      viewport={{ once: true, amount: 0.08 }}
      variants={GRUPO}
    >
      {children}
    </Componente>
  );
}

export function Paso({ children, className, como = "div" }: { readonly children: ReactNode; readonly className?: string; readonly como?: "div" | "li" }) {
  const Componente = como === "li" ? motion.li : motion.div;
  return (
    <Componente className={className} variants={ENTRADA_EN_GRUPO}>
      {children}
    </Componente>
  );
}

/** El arranque de la curva de la hoja: (1 − t)³ invertido, rápido al principio y suave al apoyarse. */
const apoyar = (t: number) => 1 - Math.pow(1 - t, 3);

export function Hoja({
  children,
  id,
  etiquetadaPor,
  className = "",
  fondoDeArriba,
  oscura = false,
}: {
  readonly children: ReactNode;
  readonly id?: string;
  readonly etiquetadaPor?: string;
  /** Las clases de la banda: su fondo (`bg-lienzo-2`, `zona-oscura`…) y su padding. */
  readonly className?: string;
  /**
   * El color de la banda de arriba. Pinta lo que queda detrás de las esquinas redondeadas y del
   * hueco que deja la hoja mientras sube; sin esto se vería el blanco de la página.
   */
  readonly fondoDeArriba: string;
  /** Banda oscura: se da vuelta la paleta y la barra de arriba toma su tono al pasar. */
  readonly oscura?: boolean;
}) {
  const ancla = useRef<HTMLDivElement>(null);
  const movimiento = useMovimiento();
  // Desde que asoma abajo hasta que su borde de arriba llega al 45 % de la pantalla. Se mide sobre
  // el envoltorio, que no se mueve: medir la hoja, que sí se mueve, la haría perseguirse.
  const { scrollYProgress } = useScroll({ target: ancla, offset: ["start end", "start 0.45"] });
  // Cuánto le falta para apoyarse: 1 abajo de todo, 0 apoyada (y siempre 0 con «menos movimiento»).
  const falta = useTransform([scrollYProgress, movimiento], ([t, f]: number[]) => (1 - apoyar(t ?? 1)) * (f ?? 0));
  const y = useTransform(falta, (v) => v * 120);
  const escala = useTransform(falta, (v) => 1 - 0.04 * v);
  const radio = useTransform(falta, (v) => `${Math.round(v * 48)}px`);

  return (
    // El color de arriba sólo en la mitad de arriba: abajo, un borde con medio píxel dejaba ver
    // una raya de ese color entre esta hoja y la siguiente.
    <div ref={ancla} style={{ background: `linear-gradient(to bottom, ${fondoDeArriba} 50%, transparent 50%)` }}>
      <motion.section
        id={id}
        aria-labelledby={etiquetadaPor}
        // `overflow: clip` y no `hidden`: recorta las esquinas sin volverse un contenedor de
        // scroll, así lo `sticky` de adentro sigue pegándose.
        data-oscura={oscura || undefined}
        className={`relative [overflow:clip] ${oscura ? "zona-oscura" : ""} ${className}`}
        style={{ y, borderTopLeftRadius: radio, borderTopRightRadius: radio }}
      >
        <motion.div style={{ scale: escala, transformOrigin: "50% 0" }}>{children}</motion.div>
      </motion.section>
    </div>
  );
}
