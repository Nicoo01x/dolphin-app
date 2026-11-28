"use client";

import { AnimatePresence, motion } from "motion/react";
import { useCallback, useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Segmentado } from "./home/Segmentado";
import { markdownDeLaPagina } from "@/lib/markdown-de-la-pagina";

/**
 * «Persona / Agente», al pie de todas las páginas: en «Agente» la página se muestra como Markdown,
 * el mismo contenido en orden de lectura y sin diseño, con un botón para copiarlo entero. Sirve
 * para pegarle la página a un agente sin que tenga que limpiar el HTML.
 *
 * No es una ventana encima de la página: es otra forma de ver la página. Mientras está prendida, lo
 * de siempre se esconde (`html[data-vista="agente"]` en globals.css) y queda sólo la vista de texto,
 * con el mismo selector abajo para volver. Escape también vuelve.
 */
type Vista = "persona" | "agente";

export function VistaAgente() {
  const [vista, setVista] = useState<Vista>("persona");
  const [texto, setTexto] = useState("");
  const [montado, setMontado] = useState(false);
  useEffect(() => setMontado(true), []);

  const elegir = useCallback((v: Vista) => {
    if (v === "agente") {
      const main = document.getElementById("contenido");
      setTexto(main ? markdownDeLaPagina(main) : "");
      document.documentElement.dataset.vista = "agente";
      window.scrollTo(0, 0);
    } else {
      delete document.documentElement.dataset.vista;
    }
    setVista(v);
  }, []);

  useEffect(() => {
    if (vista !== "agente") return;
    const tecla = (e: KeyboardEvent) => {
      if (e.key === "Escape") elegir("persona");
    };
    window.addEventListener("keydown", tecla);
    return () => window.removeEventListener("keydown", tecla);
  }, [vista, elegir]);

  useEffect(() => () => {
    delete document.documentElement.dataset.vista;
  }, []);

  const selector = (id: string) => (
    <Segmentado
      id={id}
      etiqueta="Cómo ver la página"
      opciones={[
        { valor: "persona", nombre: "Persona" },
        { valor: "agente", nombre: "Agente" },
      ]}
      elegida={vista}
      onElegir={elegir}
    />
  );

  return (
    <>
      {selector("vista-pie")}
      {montado && vista === "agente"
        ? createPortal(<PaginaEnMarkdown texto={texto}>{selector("vista-agente")}</PaginaEnMarkdown>, document.body)
        : null}
    </>
  );
}

function PaginaEnMarkdown({ texto, children }: { readonly texto: string; readonly children: React.ReactNode }) {
  const [copiado, setCopiado] = useState<"no" | "si" | "error">("no");
  const copiar = async () => {
    try {
      await navigator.clipboard.writeText(texto);
      setCopiado("si");
    } catch {
      setCopiado("error");
    }
    setTimeout(() => setCopiado("no"), 1600);
  };
  return (
    <div className="vista-agente zona-oscura min-h-svh px-4 pt-10 pb-32">
      <div className="mx-auto max-w-[720px]">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0">
            <h1 className="text-[17px] font-medium text-espuma">{document.title}</h1>
            <p className="mt-1 font-codigo text-[13px] [overflow-wrap:anywhere] text-apagado">{window.location.href}</p>
            <p className="mt-2 max-w-[52ch] text-[14px] leading-[1.5] text-tenue">
              La página en Markdown, para agentes: el mismo contenido que la versión con diseño, en orden de lectura.
            </p>
          </div>
          <button type="button" onClick={copiar} className="boton-pill relative flex-none cursor-pointer overflow-hidden">
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.span
                key={copiado}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.18 }}
              >
                {copiado === "si" ? "Copiado" : copiado === "error" ? "No se pudo copiar" : "Copiar como Markdown"}
              </motion.span>
            </AnimatePresence>
          </button>
        </div>
        <pre className="mt-8 rounded-[20px] bg-lienzo-2 p-5 font-codigo text-[13px] leading-[1.7] whitespace-pre-wrap text-tinta [overflow-wrap:anywhere] sm:p-7">
          {texto}
        </pre>
      </div>
      <div className="fixed inset-x-0 bottom-6 z-10 flex justify-center">
        <div className="rounded-full bg-lienzo-2 p-1 shadow-[0_0_0_1px_rgb(255_255_255/0.06),0_12px_32px_-8px_rgb(0_0_0/0.6)]">{children}</div>
      </div>
    </div>
  );
}
