import type { ReactNode } from "react";
import { Revelar } from "./movimiento";

/**
 * La cabecera de cada sección de la home: el título en dos tonos a la izquierda (la primera línea
 * dice qué, la segunda lo completa más liviana) y la bajada a la derecha, alineada a la derecha y
 * apoyada en la base del título. En el celular van una debajo de la otra, las dos a la izquierda.
 */
export function TituloDosTonos({
  id,
  linea1,
  linea2,
  bajada,
  className = "",
}: {
  readonly id: string;
  readonly linea1: ReactNode;
  readonly linea2?: ReactNode;
  readonly bajada?: ReactNode;
  readonly className?: string;
}) {
  return (
    <div className={`grid gap-y-5 lg:grid-cols-12 lg:items-end lg:gap-x-8 ${className}`}>
      <Revelar className="lg:col-span-7">
        <h2 id={id} className="titulo-seccion">
          <span className="block">{linea1}</span>
          {linea2 ? <span className="tono-2 block">{linea2}</span> : null}
        </h2>
      </Revelar>
      {bajada ? (
        <Revelar retraso={0.07} className="lg:col-span-5 lg:justify-self-end lg:text-right">
          <div className="bajada max-w-[44ch]">{bajada}</div>
        </Revelar>
      ) : null}
    </div>
  );
}
