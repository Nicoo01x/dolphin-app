"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";

/**
 * Un comando para copiar: la caja con el `$`, el texto entero (en el celular baja de renglón en vez
 * de cortarse) y un botón que confirma con un tilde o avisa si el portapapeles no dejó.
 *
 * Adaptado de «Copy Button» de 21st.dev (ncdai/copy-button): los tres estados (copiar, copiado,
 * no se pudo) y el ícono que cambia con un fundido y un poco de escala y desenfoque. Lo que se le
 * sacó: el sonido, la vibración y las dependencias (lucide, Radix, cva); los íconos son trazos de
 * 16 px como el resto de la web y el botón es una pill tonal con la presión de la casa.
 */
type Estado = "quieto" | "copiado" | "error";

export function ChipComando({ comando, className = "" }: { readonly comando: string; readonly className?: string }) {
  const [estado, setEstado] = useState<Estado>("quieto");
  const reloj = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => {
    if (reloj.current) clearTimeout(reloj.current);
  }, []);

  const copiar = async () => {
    try {
      await navigator.clipboard.writeText(comando);
      setEstado("copiado");
    } catch {
      // Sin portapapeles (http, permisos): el comando sigue a la vista para copiarlo a mano.
      setEstado("error");
    }
    if (reloj.current) clearTimeout(reloj.current);
    reloj.current = setTimeout(() => setEstado("quieto"), 1600);
  };

  const etiqueta = estado === "copiado" ? "Copiado" : estado === "error" ? "No se pudo copiar" : "Copiar el comando";

  return (
    <div className={`flex items-center gap-3 rounded-[16px] bg-lienzo-3 py-2 pr-2 pl-4 ${className}`}>
      <code className="min-w-0 flex-1 font-codigo text-[13px] leading-[1.6] [overflow-wrap:anywhere] text-espuma">
        <span className="select-none text-apagado">$ </span>
        {comando}
      </code>
      <button
        type="button"
        onClick={copiar}
        aria-label={etiqueta}
        title={etiqueta}
        className="relative grid size-10 flex-none cursor-pointer place-items-center rounded-full bg-lienzo-4 text-tinta transition-[background-color,transform] duration-[140ms] hover:text-espuma active:scale-[0.94]"
      >
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.span
            key={estado}
            initial={{ opacity: 0, scale: 0.6, filter: "blur(4px)" }}
            animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
            exit={{ opacity: 0, scale: 0.6, filter: "blur(4px)" }}
            transition={{ duration: 0.18, ease: [0.2, 0.7, 0.2, 1] }}
            className="grid place-items-center"
          >
            {estado === "copiado" ? <IconoTilde /> : estado === "error" ? <IconoCruz /> : <IconoCopiar />}
          </motion.span>
        </AnimatePresence>
      </button>
      <span aria-live="polite" className="sr-only">
        {estado === "copiado" ? "Comando copiado" : estado === "error" ? "No se pudo copiar el comando" : ""}
      </span>
    </div>
  );
}

function Trazo({ children }: { readonly children: React.ReactNode }) {
  return (
    <svg aria-hidden viewBox="0 0 16 16" className="size-4" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round">
      {children}
    </svg>
  );
}

function IconoCopiar() {
  return (
    <Trazo>
      <rect x="5.5" y="5.5" width="8" height="8" rx="2" />
      <path d="M10.5 3.5v-.5a1.5 1.5 0 0 0-1.5-1.5H4A1.5 1.5 0 0 0 2.5 3v5A1.5 1.5 0 0 0 4 9.5h.5" />
    </Trazo>
  );
}

function IconoTilde() {
  return (
    <Trazo>
      <path d="m3.5 8.5 3 3 6-7" />
    </Trazo>
  );
}

function IconoCruz() {
  return (
    <Trazo>
      <path d="m4.5 4.5 7 7M11.5 4.5l-7 7" />
    </Trazo>
  );
}
