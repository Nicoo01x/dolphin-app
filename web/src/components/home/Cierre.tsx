"use client";

import { useEffect, useState } from "react";
import { INSTALAR, REPO } from "@/lib/contenido";
import { contarDescarga } from "@/lib/contador";
import { INSTALADORES, RELEASES, SISTEMAS, sistemaDelNavegador, type Sistema } from "@/lib/descargas";
import { CAPTURAS } from "./capturas";
import { ChipComando } from "./ChipComando";
import { Lamina, PAISAJES } from "./Lamina";
import { Marco } from "./Marco";
import { Hoja, Revelar } from "./movimiento";
import { useOnda } from "./Onda";
import { Segmentado } from "./Segmentado";

/**
 * La descarga (26/11/2026): una banda oscura que sube como una hoja sobre la página clara. Es la
 * ancla `#instalar` de la barra y de la portada.
 *
 * A la izquierda, el selector de sistema (ya elegido con el de quien visita), el botón grande, cómo
 * abrirlo la primera vez (los instaladores todavía no están firmados), la alternativa del mismo
 * sistema y el comando para instalarlo desde el código. A la derecha, la app que se descarga: el
 * inicio de verdad, sobre su óleo.
 *
 * El sistema se lee recién en el navegador: el HTML sale con Windows (el export es estático) y se
 * corrige al montar. «Descargar para macOS» y «para Windows» miden casi lo mismo: nada salta.
 */
const NOMBRES: Readonly<Record<Sistema, string>> = { windows: "Windows", macos: "macOS", linux: "Linux" };

export function Cierre() {
  const [sistema, setSistema] = useState<Sistema>("windows");
  const onda = useOnda<HTMLAnchorElement>();

  useEffect(() => {
    const datos = (navigator as Navigator & { userAgentData?: { platform?: string } }).userAgentData;
    setSistema(sistemaDelNavegador(navigator.userAgent, datos?.platform ?? navigator.platform));
  }, []);

  const elegido = INSTALADORES[sistema];

  return (
    <Hoja id="instalar" etiquetadaPor="cierre-titulo" oscura className="seccion scroll-mt-24" fondoDeArriba="var(--color-lienzo)">
      <div className="contenedor">
        <div className="grid gap-x-8 gap-y-14 lg:grid-cols-12 lg:items-center">
          <div className="min-w-0 lg:col-span-6">
            <Revelar>
              <h2 id="cierre-titulo" className="titulo-seccion">
                <span className="block">Descargalo.</span>
                <span className="tono-2 block">Es gratis y es tuyo.</span>
              </h2>
              <p className="bajada mt-5 max-w-[44ch]">
                Un instalador para tu sistema. Los agentes los ponés vos: Claude Code, Codex o el CLI que ya usás, con tu sesión.
              </p>
            </Revelar>

            <Revelar retraso={0.07} className="mt-9">
              <Segmentado
                id="sistema"
                etiqueta="Sistema"
                opciones={SISTEMAS.map((s) => ({ valor: s, nombre: NOMBRES[s] }))}
                elegida={sistema}
                onElegir={setSistema}
              />
              <div className="mt-5">
                <a
                  href={elegido.url}
                  download
                  onClick={() => contarDescarga(elegido.sistema)}
                  className="boton-pill relative h-14 overflow-hidden px-7 text-[17px]"
                  {...onda.manejadores}
                >
                  {onda.capa}
                  <IconoBajar />
                  Descargar para {elegido.nombre}
                </a>
              </div>
              <p className="mt-4 max-w-[52ch] text-[14px] leading-[1.5] text-tenue">
                Todavía sin firmar. {elegido.sinFirma.replace(/`/g, "")}
              </p>
              <p className="mt-1.5 text-[14px] text-tenue">
                <a href={RELEASES} className="text-tinta underline decoration-espuma/30 underline-offset-[3px] transition-colors hover:text-espuma">
                  Todas las versiones
                </a>
                {" · "}
                <a href={REPO} className="text-tinta underline decoration-espuma/30 underline-offset-[3px] transition-colors hover:text-espuma">
                  El código, en GitHub
                </a>
              </p>
            </Revelar>

            <Revelar retraso={0.14} className="mt-10">
              <h3 className="text-[16px] leading-[1.3] font-medium tracking-[-0.012em] text-espuma">O desde el código</h3>
              <p className="mt-1.5 mb-4 max-w-[52ch] text-[14px] leading-[1.5] text-tenue">
                Para la terminal y la CLI sin la app. Necesita Node 22.12 y git; después,{" "}
                <code className="font-codigo text-[0.92em] text-espuma">dolphin --demo</code> lo muestra entero con un agente de mentira.
              </p>
              <ChipComando comando={INSTALAR.comando} className="max-w-[620px]" />
              <p className="mt-2.5 text-[13px] text-apagado">{INSTALAR.sistemas}</p>
            </Revelar>
          </div>

          <Revelar retraso={0.1} className="min-w-0 lg:col-span-6">
            <Lamina paisaje={PAISAJES.andes} foco="40% 50%" className="min-h-[360px] md:min-h-[560px]">
              <Marco captura={CAPTURAS.inicio} ancho={720} className="w-full" />
            </Lamina>
          </Revelar>
        </div>
      </div>
    </Hoja>
  );
}

function IconoBajar() {
  return (
    <svg aria-hidden viewBox="0 0 16 16" className="size-[18px]" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <path d="M8 2.5v8M4.5 7.5 8 11l3.5-3.5M3 13.5h10" />
    </svg>
  );
}
