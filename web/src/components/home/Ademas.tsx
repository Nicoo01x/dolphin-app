import type { ReactNode } from "react";
import { CAPTURAS, type Captura } from "./capturas";
import { Lamina, PAISAJES, type Paisaje } from "./Lamina";
import { Marco } from "./Marco";
import { FASES_DEL_PORTON } from "@/lib/porton-demo";
import { MOTORES, OTROS } from "./Marquesina";
import { Escalonado, Hoja, Paso } from "./movimiento";
import { Odometro } from "./Odometro";
import { TituloDosTonos } from "./TituloDosTonos";
import { VIDEOS, type Video } from "./videos";
import { VideoReal } from "./VideoReal";

/**
 * «Todo a la vista» (26/11/2026): una grilla de tamaños mezclados que junta lo que antes eran dos
 * secciones, «Nuevo en la 1.7» e «Y además», y las intercala con dos cifras que entran girando.
 * Va en una banda tonal que sube como una hoja sobre la anterior.
 *
 * Cada celda con imagen es un recorte real de la app sobre su óleo (los clips bajan recién al
 * entrar en vista); las cifras son las dos que definen el producto: cuántos agentes arman equipo y
 * cuántas fases tiene el portón. El Ctrl+K de la 1.7 no está acá porque tiene su propia sección
 * (el editor), y una misma pieza dos veces en la página es ruido.
 *
 * De dónde sale cada clip: `public/videos/app-12-11/LEEME.md`; cada captura:
 * `public/capturas/app-12-11/LEEME.md`.
 */
type Pieza = { readonly video: Video } | { readonly captura: Captura; readonly ancho?: number };

interface ConImagen {
  readonly tipo: "imagen";
  readonly titulo: string;
  readonly linea: ReactNode;
  readonly pieza: Pieza;
  readonly paisaje: Paisaje;
  readonly foco: string;
  /** Las columnas que ocupa en tablet (de 2) y en escritorio (de 12). */
  readonly ancho: string;
  readonly alto: string;
}

interface Cifra {
  readonly tipo: "cifra";
  readonly valor: number;
  readonly linea: ReactNode;
  /** Lo que la cifra cuenta, dibujado: los diez logos, las ocho fases. */
  readonly grafico: "agentes" | "fases";
  readonly ancho: string;
}

const CELDAS: readonly (ConImagen | Cifra)[] = [
  {
    tipo: "imagen",
    titulo: "El chat, con la terminal al lado",
    linea: "Le pedís en un chat y al lado corre tu PowerShell: los tests se ponen rojos mientras escribe y terminan en verde.",
    pieza: { video: VIDEOS.chatTerminal },
    paisaje: PAISAJES.lago,
    foco: "50% 60%",
    ancho: "md:col-span-2 lg:col-span-8",
    alto: "h-[300px] sm:h-[440px]",
  },
  {
    tipo: "cifra",
    valor: 10,
    grafico: "agentes",
    linea: (
      <>
        agentes arman equipo: Claude Code, Codex, Gemini CLI y siete más. Otros {OTROS.length} se abren en su terminal.
      </>
    ),
    ancho: "lg:col-span-4",
  },
  {
    tipo: "cifra",
    valor: 8,
    grafico: "fases",
    linea: "fases del portón antes de que una rama toque la tuya. Lo gratis corre primero; lo que rebota vuelve con el motivo.",
    ancho: "lg:col-span-4",
  },
  {
    tipo: "imagen",
    titulo: "Delfines: tus bots, a la vista",
    linea: "Cada bot con su estado, cuándo le toca, cuánto gastó este mes contra su tope y qué dijo la última vez. Nuevo en la 1.7.",
    pieza: { captura: CAPTURAS.delfines, ancho: 640 },
    paisaje: PAISAJES.desfiladero,
    foco: "50% 40%",
    ancho: "md:col-span-2 lg:col-span-8",
    alto: "h-[300px] sm:h-[400px]",
  },
  {
    tipo: "imagen",
    titulo: "Un agente por rama",
    linea: "Cada tarea en su espacio: mientras uno trabaja, mirás lo que entregaron los otros.",
    pieza: { video: VIDEOS.varios },
    paisaje: PAISAJES.andes,
    foco: "70% 50%",
    ancho: "lg:col-span-4",
    alto: "h-[300px]",
  },
  {
    tipo: "imagen",
    titulo: "Correr en tu servidor",
    linea: "El bot pasa a tu VPS y sigue andando con la compu apagada. Antes revisa que el servidor tenga lo necesario.",
    pieza: { captura: CAPTURAS.llevarAlServidor, ancho: 300 },
    paisaje: PAISAJES.delaware,
    foco: "40% 50%",
    ancho: "lg:col-span-4",
    alto: "h-[300px]",
  },
  {
    tipo: "imagen",
    titulo: "Avisa antes de quedarse sin RAM",
    linea: "Te dice qué espacio pesa más y ofrece seguirlo en tu servidor. Mientras tanto, los chats quietos se duermen antes.",
    pieza: { captura: CAPTURAS.pocaRam, ancho: 340 },
    paisaje: PAISAJES.merced,
    foco: "70% 50%",
    ancho: "lg:col-span-4",
    alto: "h-[300px]",
  },
  {
    tipo: "imagen",
    titulo: "Revisiones y puertos",
    linea: "Al pasar por un espacio ves su PR, su issue y los puertos que tiene abiertos.",
    pieza: { captura: CAPTURAS.revisiones },
    paisaje: PAISAJES.meandro,
    foco: "75% 50%",
    ancho: "lg:col-span-6",
    alto: "h-[300px] sm:h-[340px]",
  },
  {
    tipo: "imagen",
    titulo: "El issue y su PR",
    linea: "La tarjeta del issue dice en qué hito está y qué PR lo va a cerrar.",
    pieza: { captura: CAPTURAS.issue },
    paisaje: PAISAJES.lagoQuieto,
    foco: "25% 50%",
    ancho: "md:col-span-2 lg:col-span-6",
    alto: "h-[300px] sm:h-[340px]",
  },
];

function CeldaConImagen({ celda }: { readonly celda: ConImagen }) {
  return (
    <>
      <Lamina
        paisaje={celda.paisaje}
        foco={celda.foco}
        className={`mx-0! rounded-none! p-5! sm:p-8! [&>div]:h-full [&>div]:items-center ${celda.alto}`}
      >
        {"video" in celda.pieza ? (
          <VideoReal video={celda.pieza.video} modo="clip" ancho={celda.ancho.includes("col-span-8") ? 640 : 420} className="w-full flex-none" />
        ) : (
          <Marco captura={celda.pieza.captura} ancho={celda.pieza.ancho} className="w-full flex-none" />
        )}
      </Lamina>
      <div className="px-6 pt-5 pb-6">
        <h3 className="text-[17px] leading-[1.3] font-medium tracking-[-0.014em] text-espuma">{celda.titulo}</h3>
        <p className="mt-1.5 max-w-[52ch] text-[15px] leading-[1.5] text-tenue">{celda.linea}</p>
      </div>
    </>
  );
}

/**
 * La cifra con su texto, juntos arriba, y abajo lo que cuenta dibujado: los diez logos de los
 * agentes que arman equipo, o las ocho fases del portón en su orden (las dos últimas, las que
 * cuestan plata, en otro tono). La tarjeta se estira al alto de su vecina; el dibujo es lo que
 * ocupa ese alto, en vez de un hueco entre el número y su texto.
 */
function CeldaCifra({ celda }: { readonly celda: Cifra }) {
  return (
    <div className="flex h-full flex-col justify-between gap-8 p-6 sm:p-8">
      <div className="flex flex-col gap-3">
        <Odometro valor={celda.valor} className="cifra" />
        <p className="max-w-[34ch] text-[17px] leading-[1.45] tracking-[-0.012em] text-tinta">{celda.linea}</p>
      </div>
      {celda.grafico === "agentes" ? <LogosDeAgentes /> : <FasesDelPorton />}
    </div>
  );
}

function LogosDeAgentes() {
  return (
    <ul aria-hidden className="grid grid-cols-5 gap-2">
      {MOTORES.map((a) => (
        <li key={a.nombre} title={a.nombre} className="grid aspect-square place-items-center rounded-[14px] bg-lienzo-2">
          <img src={`/agentes/${a.logo}`} width={24} height={24} alt="" loading="lazy" decoding="async" className="size-6 object-contain" />
        </li>
      ))}
    </ul>
  );
}

function FasesDelPorton() {
  return (
    <ol aria-hidden className="grid grid-cols-2 gap-1.5">
      {FASES_DEL_PORTON.map((f, i) => (
        <li
          key={f.nombre}
          className={`flex items-center gap-2 rounded-[12px] px-3 py-2 text-[13px] ${f.paga ? "bg-lienzo-3 text-tinta" : "bg-lienzo-2 text-tenue"}`}
        >
          {/* El número de orden se esconde entre 1024 y 1280: la columna es angosta y no entraba «configuración». */}
          <span className="font-medium tabular-nums text-apagado lg:hidden xl:inline">{i + 1}</span>
          <span className="truncate">{f.nombre}</span>
        </li>
      ))}
    </ol>
  );
}

export function Ademas() {
  return (
    <Hoja id="ademas" etiquetadaPor="ademas-titulo" className="seccion scroll-mt-20 bg-lienzo-2" fondoDeArriba="var(--color-lienzo)">
      <div className="contenedor">
        <TituloDosTonos
          id="ademas-titulo"
          linea1="Todo a la vista"
          linea2="mientras trabajan."
          bajada={
            <>
              Lo nuevo de la 1.7: Delfines para tus bots, correr en tu servidor y el aviso antes de quedarte sin RAM.{" "}
              <a href="/novedades" className="text-tinta underline decoration-espuma/30 underline-offset-[3px] transition-colors hover:text-espuma">
                Todo lo que cambió
              </a>
            </>
          }
        />
        <Escalonado como="ul" className="mt-12 grid gap-4 md:mt-16 md:grid-cols-2 lg:grid-cols-12 lg:gap-6">
          {CELDAS.map((celda) => (
            <Paso
              key={celda.tipo === "cifra" ? `cifra-${celda.valor}` : celda.titulo}
              como="li"
              className={`overflow-hidden rounded-[24px] bg-lienzo ${celda.ancho}`}
            >
              {celda.tipo === "cifra" ? <CeldaCifra celda={celda} /> : <CeldaConImagen celda={celda} />}
            </Paso>
          ))}
        </Escalonado>
      </div>
    </Hoja>
  );
}
