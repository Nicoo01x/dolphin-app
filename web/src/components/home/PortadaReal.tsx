"use client";

import { motion, useScroll, useTransform } from "motion/react";
import { useRef } from "react";
import { REPO } from "@/lib/contenido";
import { Descargar } from "./Descargar";
import { Lamina, PAISAJES } from "./Lamina";
import { EASE_LARGO, EASE_SALIDA } from "./movimiento";
import { RotadorDeAgentes } from "./RotadorDeAgentes";
import { VIDEOS } from "./videos";
import { VideoReal } from "./VideoReal";

/**
 * La portada (26/11/2026, dirección «portada oscura» que eligió Nico): una banda oscura con las
 * esquinas de abajo redondeadas que se cuadran cuando el borde de abajo asoma y sube (del pie de la
 * pantalla al 60 %), como si la página se la llevara puesta. En la referencia se cuadran en los
 * primeros 320 px de scroll porque su portada entra entera en la pantalla; la nuestra trae el video
 * y es más alta, así que el tramo se cuenta desde que el borde se ve. Adentro, el titular en dos tonos a la izquierda y la bajada a la derecha,
 * el video de la app trabajando sobre su óleo y, al pie, los agentes que la usan.
 *
 * Es la única parte de arriba de la página que va sobre oscuro, y es un bloque con forma, no un
 * fondo: la página sigue clara debajo (gusto de Nico §2.13). El color lo pone el óleo del video.
 *
 * El video es el mismo de antes: la app de escritorio con agentes de verdad delegando issues de un
 * proyecto de demostración. Cómo se grabó: `public/videos/app-12-11/LEEME.md`.
 *
 * El H1 que ven buscadores y lectores de pantalla dice qué es Dolphin con el nombre desambiguado
 * (SEO, 26/11/2026): «Dolphin» a secas también es un navegador y un emulador.
 */
const RADIO = 48;

export function PortadaReal() {
  const banda = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: banda, offset: ["end end", "end 0.6"] });
  const radio = useTransform(scrollYProgress, [0, 1], [`${RADIO}px`, "0px"]);
  // Siempre las mismas props: con «menos movimiento» MotionConfig saca el desplazamiento y deja
  // el fundido. Ramificar acá con la preferencia rompía la hidratación (el servidor no la sabe).
  const entra = (retraso: number) => ({
    initial: { opacity: 0, y: 14 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.7, ease: EASE_SALIDA, delay: retraso },
  });

  return (
    <motion.section
      ref={banda}
      aria-labelledby="portada-titulo"
      data-oscura
      className="zona-oscura relative -mt-[var(--alto-barra)] [overflow:clip] pt-[calc(var(--alto-barra)+56px)] pb-10 md:pt-[calc(var(--alto-barra)+88px)] md:pb-14"
      style={{ borderBottomLeftRadius: radio, borderBottomRightRadius: radio }}
    >
      <div className="contenedor">
        <div className="grid gap-y-8 lg:grid-cols-12 lg:items-end lg:gap-x-8">
          <h1 id="portada-titulo" className="titulo-portada lg:col-span-7 xl:col-span-8">
            <span className="sr-only">Dolphin, la app de escritorio para Claude Code, Codex y otros agentes de código: </span>
            <motion.span className="block" {...entra(0.05)}>
              Diez agentes a la vez.
            </motion.span>
            <motion.span className="tono-2 block" {...entra(0.12)}>
              Cada uno en su rama.
            </motion.span>
          </h1>
          <motion.div className="flex flex-col gap-7 lg:col-span-5 lg:items-end lg:pb-2 lg:text-right xl:col-span-4" {...entra(0.26)}>
            <p className="bajada max-w-[40ch] text-tinta!">
              Una app open source donde Claude Code, Codex y otros ocho agentes hacen tus tareas en paralelo, y cada rama pasa un portón
              de pruebas antes de tocar la tuya.
            </p>
            <div className="flex flex-wrap items-start gap-3 lg:justify-end">
              <Descargar alinear="derecha" conNota={false} />
              <a href={REPO} className="boton-tonal h-11 px-5">
                <IconoGithub />
                El código
              </a>
            </div>
          </motion.div>
        </div>

        <motion.div
          className="mt-12 md:mt-16"
          initial={{ opacity: 0, y: 40, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 1.4, ease: EASE_LARGO, delay: 0.35 }}
        >
          <Lamina paisaje={PAISAJES.lago} foco="50% 62%" prioridad="sin-diferir">
            <VideoReal video={VIDEOS.portada} modo="portada" ancho={1240} className="mx-auto w-full" />
          </Lamina>
        </motion.div>

        <div className="mt-10 md:mt-12">
          <RotadorDeAgentes />
        </div>
      </div>
    </motion.section>
  );
}

function IconoGithub() {
  return (
    <svg aria-hidden viewBox="0 0 16 16" className="size-4" fill="currentColor">
      <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z" />
    </svg>
  );
}
