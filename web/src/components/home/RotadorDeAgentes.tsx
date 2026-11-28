"use client";

import { AnimatePresence, motion } from "motion/react";
import { useQuieto } from "@/lib/quieto";
import { useEffect, useMemo, useState } from "react";
import { MOTORES, type Agente } from "./Marquesina";

/**
 * La fila de agentes al pie de la portada: casilleros que cambian de agente de a uno, cada 2,6 s.
 * Ocupa el lugar que en una portada de producto suelen tener los logos de clientes; Dolphin no
 * tiene clientes que mostrar, tiene los diez agentes que arman equipo.
 *
 * Adaptado de «Logo Carousel» de 21st.dev (witharc/logo-carousel): de ahí salen los casilleros
 * con su propia lista (el logo i va al casillero i % n), el arranque escalonado de 150 ms por
 * casillero, la pausa cuando la pestaña no se ve y el cambio que sube con desenfoque. Lo que se le
 * cambió: 2,6 s en vez de 3, cinco casilleros en escritorio, tres en tablet y dos en el celular,
 * logo y nombre juntos en blanco (la portada es monocroma: el color vive en el óleo del video), se
 * frena con el mouse o el foco encima, y con «menos movimiento» no rota.
 */
const CADA = 2600;
const ESCALON = 150;

function useCasilleros(): number {
  const [n, setN] = useState(5);
  useEffect(() => {
    const md = window.matchMedia("(min-width: 768px)");
    const lg = window.matchMedia("(min-width: 1024px)");
    const leer = () => setN(lg.matches ? 5 : md.matches ? 3 : 2);
    leer();
    md.addEventListener("change", leer);
    lg.addEventListener("change", leer);
    return () => {
      md.removeEventListener("change", leer);
      lg.removeEventListener("change", leer);
    };
  }, []);
  return n;
}

function useVuelta(cantidad: number, arranque: number, andando: boolean): number {
  const [paso, setPaso] = useState(0);
  useEffect(() => {
    if (!andando || cantidad < 2) return;
    let id: ReturnType<typeof setTimeout> | null = null;
    let falta = paso === 0 ? arranque : CADA;
    let desde = 0;
    const programar = (ms: number) => {
      falta = ms;
      desde = Date.now();
      id = setTimeout(() => setPaso((p) => p + 1), ms);
    };
    const visibilidad = () => {
      if (document.hidden) {
        if (id) clearTimeout(id);
        id = null;
        falta = Math.max(0, falta - (Date.now() - desde));
      } else {
        programar(falta);
      }
    };
    document.addEventListener("visibilitychange", visibilidad);
    if (!document.hidden) programar(falta);
    return () => {
      if (id) clearTimeout(id);
      document.removeEventListener("visibilitychange", visibilidad);
    };
  }, [andando, cantidad, arranque, paso]);
  return paso;
}

function Casillero({ agentes, indice, andando }: { readonly agentes: readonly Agente[]; readonly indice: number; readonly andando: boolean }) {
  const paso = useVuelta(agentes.length, CADA + indice * ESCALON, andando);
  const quieto = useQuieto();
  const agente = agentes[paso % agentes.length] ?? agentes[0];
  if (!agente) return null;
  return (
    <li className="flex h-12 min-w-0 flex-1 items-center justify-center overflow-hidden">
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={agente.nombre}
          initial={quieto ? { opacity: 0 } : { opacity: 0, y: 18, filter: "blur(8px)" }}
          animate={quieto ? { opacity: 1 } : { opacity: 1, y: 0, filter: "blur(0px)" }}
          exit={quieto ? { opacity: 0 } : { opacity: 0, y: -18, filter: "blur(8px)" }}
          transition={{ duration: 0.5, ease: [0.2, 0.7, 0.2, 1] }}
          className="flex min-w-0 items-center gap-2.5"
        >
          <img
            src={`/agentes/${agente.logo}`}
            width={22}
            height={22}
            alt=""
            decoding="async"
            className="size-[22px] flex-none object-contain brightness-0 invert"
          />
          <span className="truncate text-[16px] font-medium tracking-[-0.012em] text-tinta">{agente.nombre}</span>
        </motion.span>
      </AnimatePresence>
    </li>
  );
}

export function RotadorDeAgentes() {
  const n = useCasilleros();
  const quieto = useQuieto();
  const [frenado, setFrenado] = useState(false);
  const grupos = useMemo(() => Array.from({ length: n }, (_, c) => MOTORES.filter((_, i) => i % n === c)), [n]);
  return (
    <div
      onPointerEnter={() => setFrenado(true)}
      onPointerLeave={() => setFrenado(false)}
      onFocus={() => setFrenado(true)}
      onBlur={() => setFrenado(false)}
    >
      <p className="sr-only">Funciona con {MOTORES.map((a) => a.nombre).join(", ")}.</p>
      <ul aria-hidden className="flex items-center gap-4">
        {grupos.map((agentes, i) => (
          <Casillero key={`${n}-${i}`} agentes={agentes} indice={i} andando={!quieto && !frenado} />
        ))}
      </ul>
    </div>
  );
}
