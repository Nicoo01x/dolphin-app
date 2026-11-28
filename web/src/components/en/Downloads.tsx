"use client";

import { contarDescarga } from "@/lib/contador";
import { INSTALADORES, SISTEMAS } from "@/lib/descargas";

/** What to do the first time, since the installers aren't signed yet (same facts as lib/descargas.ts). */
const FIRST_RUN = {
  windows: "If SmartScreen stops it: More info → Run anyway.",
  macos: "Apple Silicon. For Intel Macs, get dolphin-macos-x64.dmg from the releases page. First launch: right-click the app → Open.",
  linux: "Make it executable (chmod +x dolphin-linux.AppImage) and open it. .deb and .rpm are on the releases page.",
} as const;

/**
 * The three installers for the English page, counted like the Spanish download button
 * (home/Descargar.tsx) so the admin panel sees English downloads too.
 */
export function Downloads() {
  return (
    <ul className="grid gap-px bg-espuma/10 md:grid-cols-3">
      {SISTEMAS.map((s) => {
        const i = INSTALADORES[s];
        return (
          <li key={s} className="bg-lienzo py-6 md:px-6 md:first:pl-0 md:last:pr-0">
            <a href={i.url} download onClick={() => contarDescarga(s)} className="boton-pill h-11 px-5">
              <svg aria-hidden viewBox="0 0 16 16" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                <path d="M8 2.5v8M4.5 7.5 8 11l3.5-3.5M3 13.5h10" />
              </svg>
              Download for {i.nombre}
            </a>
            <p className="mt-3 font-codigo text-[12px] text-apagado [overflow-wrap:anywhere]">{i.archivo}</p>
            <p className="mt-1.5 text-[14px] leading-relaxed text-tenue">{FIRST_RUN[s]}</p>
          </li>
        );
      })}
    </ul>
  );
}
