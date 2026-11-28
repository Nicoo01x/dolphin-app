import type { Metadata } from "next";
import { Escena } from "@/components/Escena";
import { Preguntas } from "@/components/Preguntas";
import { Ademas } from "@/components/home/Ademas";
import { BandaFinal } from "@/components/home/BandaFinal";
import { Carta } from "@/components/home/Carta";
import { Ciclo } from "@/components/home/Ciclo";
import { ElEditor } from "@/components/home/ElEditor";
import { Cierre } from "@/components/home/Cierre";
import { PortadaReal } from "@/components/home/PortadaReal";
import { TraeTuAgente } from "@/components/home/TraeTuAgente";
import { metadataDePagina } from "@/lib/seo";

/**
 * La home.
 *
 * Desde el 12/11/2026 (segunda pasada) muestra EL PRODUCTO REAL: toda imagen de producto es una
 * captura de la app de Dolphin, nunca una maqueta dibujada. Nico la puso al lado de la web de la
 * base («el nuestro ni imágenes reales tiene») y pidió su estructura sección por sección:
 *
 *   portada con la ventana y pestañas → el ciclo de trabajo → con qué agente → la grilla de doce →
 *   preguntas → cierre con la instalación.
 *
 * Lo propio se queda: la página clara, los óleos como fondo de cada captura, el castellano y el
 * contenido de Dolphin (tablero, portón, cola, revisiones, el inicio con la ola). Las capturas
 * salen de fixtures de la app de escritorio con una tienda de ejemplo y de la app de terminal con
 * el agente de mentira; qué es cada una y cómo regenerarla: `public/capturas/app-12-11/LEEME.md`.
 * La correspondencia con esa web, sección por sección: `docs/reforma/web-12-11/direccion.md`.
 *
 * Desde el 12/11/2026 (noche) la portada es un VIDEO de la app de escritorio con agentes de verdad
 * delegando issues de un proyecto de demostración (Tareas → «Comenzar» → Claude y Codex a la vez →
 * PR), y la home ya no tiene capturas de la app de terminal. Cómo se grabó:
 * `public/videos/app-12-11/LEEME.md`.
 *
 * Desde el 18/11/2026 hubo una sección «Nuevo en la 1.7»; desde el 26/11/2026 sus celdas viven en
 * la grilla de «Todo a la vista» (`home/Ademas.tsx`).
 *
 * Desde el 24/11/2026, entre la portada y el ciclo va la carta de dónde encaja Dolphin
 * (`home/Carta.tsx`), y el ciclo se recorre scrolleando en vez de con pestañas: las dos cosas vienen
 * de mirar aycode.ai con Nico.
 *
 * Desde el 26/11/2026 (dirección «portada oscura» que eligió Nico) la página toma la estructura, el
 * ritmo y el movimiento de una home de referencia, con la identidad de Dolphin: portada en una banda
 * oscura con el video, títulos en dos tonos con la bajada a la derecha, el ciclo con el texto fijo y
 * las escenas apiladas, bandas que suben como hojas, cifras que giran, la descarga y el pie en
 * oscuro. El orden: portada → carta → ciclo → todo a la vista → editor → agentes → descarga →
 * preguntas → cierre.
 *
 * Salieron de la home (siguen en el repo): `PortadaConVistas`, `Escenas` y `TodoLoDemas`, las
 * tarjetas dibujadas de la primera pasada. Las escenas de `dolphin noche` y de la memoria se cayeron
 * porque no hay captura real de ellas sin correr un motor.
 */
export const metadata: Metadata = metadataDePagina({
  titulo: "Dolphin, app de escritorio para Claude Code y Codex en paralelo",
  absoluto: true,
  descripcion:
    "App de escritorio gratis y open source para Windows, macOS y Linux: Claude Code, Codex y otros agentes trabajan en paralelo, cada uno en su rama.",
  ruta: "/",
  idiomas: { es: "/", en: "/en" },
  rss: { titulo: "Blog de Dolphin", ruta: "/blog/rss.xml" },
});

export default function Inicio() {
  return (
    <Escena>
      <PortadaReal />
      <Carta />
      <Ciclo />
      <Ademas />
      <ElEditor />
      <TraeTuAgente />
      <Cierre />
      <Preguntas />
      <BandaFinal />
    </Escena>
  );
}
