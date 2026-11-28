"use client";

import { AnimatePresence, motion, useMotionValue, useMotionValueEvent, useScroll, useTransform, type MotionValue } from "motion/react";
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { desplazarA } from "@/lib/desplazar";
import { CAPTURAS, type Captura } from "./capturas";
import { Lamina, PAISAJES, type Paisaje } from "./Lamina";
import { Marco } from "./Marco";
import { VIDEOS, type Video } from "./videos";
import { EASE_SALIDA, Revelar } from "./movimiento";
import { VideoReal } from "./VideoReal";

/**
 * El ciclo de trabajo, con el molde de la sección «Your dev loop» de la web de la base: una fila de
 * pestañas, y abajo el paso elegido con su título y una oración a la izquierda y el pedazo real
 * de la app a la derecha, flotando sobre su paisaje.
 *
 * Los cinco pasos son el recorrido de una tarea en Dolphin, de pedirla a revisar el PR, y cada uno
 * se muestra con la pieza de la app de escritorio que lo hace: el primero y el último son clips de
 * la app grabada trabajando (`public/videos/app-12-11/`), el resto capturas de fixtures con la
 * tienda de ejemplo.
 */
interface Paso {
  readonly id: string;
  readonly nombre: string;
  readonly titulo: string;
  readonly oracion: ReactNode;
  readonly captura: Captura;
  /** Si está, se muestra el clip (y la captura queda sin usar). */
  readonly video?: Video;
  readonly paisaje: Paisaje;
  readonly foco: string;
}

const PASOS: readonly Paso[] = [
  {
    id: "pedis",
    nombre: "Pedís",
    titulo: "Elegís un issue y arranca.",
    oracion: "Desde Tareas, «Comenzar» abre un espacio con su rama y pone al agente que elegiste a trabajar.",
    captura: CAPTURAS.compositor,
    video: VIDEOS.issue,
    paisaje: PAISAJES.andes,
    foco: "35% 50%",
  },
  {
    id: "tablero",
    nombre: "El tablero",
    titulo: "Soltás la tarjeta y arranca.",
    oracion: "Cinco columnas fijas, de Ideas a Hecho. Una tarjeta que cae en Haciendo pone a trabajar a los agentes.",
    captura: CAPTURAS.tableroArrastre,
    paisaje: PAISAJES.meandro,
    foco: "60% 50%",
  },
  {
    id: "cola",
    nombre: "Le escribís",
    titulo: "Le hablás sin cortarlo.",
    oracion: "Lo que escribís mientras el agente trabaja queda en cola: lo mandás ya, o lo borrás.",
    captura: CAPTURAS.cola,
    video: VIDEOS.cola,
    paisaje: PAISAJES.merced,
    foco: "50% 55%",
  },
  {
    id: "porton",
    nombre: "El portón",
    titulo: "Ocho fases antes de tu rama.",
    oracion: "Lo gratis corre primero. Lo que rebota vuelve al agente con el motivo exacto.",
    captura: CAPTURAS.portonReboto,
    paisaje: PAISAJES.desfiladero,
    foco: "50% 45%",
  },
  {
    id: "revisas",
    nombre: "Revisás",
    titulo: "El PR sale desde la app.",
    oracion: "Ves qué cambió el agente, abrís el PR y queda esperando tu revisión.",
    captura: CAPTURAS.pr,
    video: VIDEOS.pr,
    paisaje: PAISAJES.delaware,
    foco: "50% 60%",
  },
];

/**
 * Desde el 26/11/2026 el ciclo es un recorrido con el texto fijo y las escenas apiladas: a la
 * izquierda, el título y los cinco pasos como un acordeón que se queda pegado; a la derecha, una
 * escena grande por paso, cada una pegándose arriba encima de la anterior. El paso abierto es el
 * de la escena que está llegando, y una barra debajo de su texto se llena mientras su escena le
 * deja lugar a la siguiente. Un clic en un paso lleva la página hasta su escena.
 *
 * Lo tomado de «Sticky Scroll Reveal» de 21st.dev (manuarora700/sticky-scroll-reveal): elegir el
 * paso activo por el punto de corte más cercano del progreso del scroll. Lo que se le dio vuelta:
 * allá el texto corre y la imagen queda fija; acá el texto queda fijo y las escenas corren y se
 * apilan, sin los degradés de fondo ni las cajas con color.
 *
 * En el celular y la tablet no hay nada pegado: cada paso, abierto, con su escena abajo.
 */
const LINEA = 108; // la altura donde se pegan el texto y las escenas: la barra (68) y 40 de aire

function Pieza({ paso, ancho }: { readonly paso: Paso; readonly ancho: number }) {
  return paso.video ? (
    <VideoReal video={paso.video} modo="clip" ancho={ancho} className="mx-auto w-full" />
  ) : (
    // Un poco más grande que su tamaño nítido (fuente a 2x mostrada a ~1,45x): sobre un paisaje de
    // 700 px, la pieza a su tamaño de la app quedaba chica.
    <Marco captura={paso.captura} ancho={Math.round(paso.captura.ancho / 1.45)} className="mx-auto" />
  );
}

/** La barra de avance del paso abierto: se llena de 0 a 1 mientras su escena cede el lugar. */
function Avance({ avance, indice }: { readonly avance: MotionValue<number>; readonly indice: number }) {
  const lleno = useTransform(avance, (v) => Math.min(1, Math.max(0, v - indice)));
  return (
    <span aria-hidden className="mt-5 block h-1 w-full overflow-hidden rounded-full bg-lienzo-4">
      <motion.span className="block h-full origin-left rounded-full bg-espuma" style={{ scaleX: lleno }} />
    </span>
  );
}

export function Ciclo() {
  const columna = useRef<HTMLDivElement>(null);
  const escenas = useRef<(HTMLDivElement | null)[]>([]);
  const avance = useMotionValue(0);
  const [activo, setActivo] = useState(0);
  const { scrollY } = useScroll();

  // Cuánto mide un escalón: el alto de una escena más el hueco entre escenas. Se mide con el alto y
  // el hueco, no con la distancia entre dos escenas: pegadas, las dos están a la misma altura.
  const escalon = useCallback(() => {
    const a = escenas.current[0];
    const col = columna.current;
    if (!a || !col) return 1;
    return Math.max(1, a.offsetHeight + (parseFloat(getComputedStyle(col).rowGap) || 0));
  }, []);

  const medir = useCallback(() => {
    const col = columna.current;
    if (!col || col.offsetParent === null) return;
    const v = (LINEA - col.getBoundingClientRect().top) / escalon();
    const acotado = Math.min(PASOS.length - 1, Math.max(0, v));
    avance.set(acotado);
    setActivo(Math.round(acotado));
  }, [avance, escalon]);

  useMotionValueEvent(scrollY, "change", medir);
  useEffect(() => {
    medir();
    window.addEventListener("resize", medir);
    return () => window.removeEventListener("resize", medir);
  }, [medir]);

  const irA = (i: number) => {
    const col = columna.current;
    if (!col) return;
    desplazarA(window.scrollY + col.getBoundingClientRect().top + i * escalon() - LINEA);
  };

  return (
    <section id="ciclo" aria-labelledby="ciclo-titulo" className="seccion scroll-mt-20">
      <div className="contenedor">
        <div className="grid gap-x-8 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <div className="lg:sticky" style={{ top: LINEA }}>
              <Revelar>
                <h2 id="ciclo-titulo" className="titulo-seccion">
                  <span className="block">De la tarjeta</span>
                  <span className="tono-2 block">a la rama probada.</span>
                </h2>
              </Revelar>

              <ol aria-label="Pasos de una tarea" className="mt-10 flex flex-col gap-2 lg:mt-8 lg:gap-1 xl:mt-12">
                {PASOS.map((p, i) => {
                  const abierto = i === activo;
                  return (
                    <li
                      key={p.id}
                      className={`rounded-[20px] transition-colors duration-[180ms] max-lg:mb-10 ${abierto ? "lg:bg-lienzo-2" : "lg:hover:bg-lienzo-2"}`}
                    >
                      <button
                        type="button"
                        onClick={() => irA(i)}
                        aria-expanded={abierto}
                        aria-controls={`ciclo-paso-${p.id}`}
                        className="w-full cursor-pointer rounded-[20px] text-left max-lg:pointer-events-none lg:px-5 lg:py-3 xl:py-4"
                      >
                        <span className="block text-[14px] font-medium text-apagado lg:text-[13px] xl:text-[14px]">{p.nombre}</span>
                        <span
                          className={`mt-1 block text-[24px] leading-[1.15] font-medium tracking-[-0.02em] transition-colors duration-[350ms] md:text-[26px] lg:text-[22px] xl:text-[26px] ${
                            abierto ? "text-espuma" : "text-espuma lg:text-tenue"
                          }`}
                        >
                          {p.titulo}
                        </span>
                      </button>
                      {/* En el celular y la tablet: la oración y la escena de cada paso, siempre a la vista. */}
                      <div className="lg:hidden">
                        <p className="bajada mt-3">{p.oracion}</p>
                        <Lamina paisaje={p.paisaje} foco={p.foco} className="mt-6 min-h-[300px]">
                          <Pieza paso={p} ancho={760} />
                        </Lamina>
                      </div>
                      {/* En escritorio, sólo el abierto muestra su oración y su barra. */}
                      <AnimatePresence initial={false}>
                        {abierto ? (
                          <motion.div
                            key="abierto"
                            id={`ciclo-paso-${p.id}`}
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: "auto", opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.35, ease: EASE_SALIDA }}
                            className="hidden overflow-hidden lg:block"
                          >
                            <div className="px-5 pb-5">
                              <p className="bajada max-w-[40ch]">{p.oracion}</p>
                              <Avance avance={avance} indice={i} />
                            </div>
                          </motion.div>
                        ) : null}
                      </AnimatePresence>
                    </li>
                  );
                })}
              </ol>
            </div>
          </div>

          {/* Las escenas: cada una se pega a la misma altura que el texto y la siguiente le pasa por encima. */}
          <div ref={columna} className="hidden flex-col gap-6 lg:col-span-7 lg:flex">
            {PASOS.map((p, i) => (
              <div
                key={p.id}
                ref={(el) => {
                  escenas.current[i] = el;
                }}
                className="sticky h-[min(600px,calc(100svh-148px))] overflow-hidden rounded-[32px] shadow-[0_-12px_40px_-24px_rgb(11_13_16/0.35)]"
                style={{ top: LINEA }}
              >
                <Lamina paisaje={p.paisaje} foco={p.foco} className="h-full">
                  <Pieza paso={p} ancho={720} />
                </Lamina>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
