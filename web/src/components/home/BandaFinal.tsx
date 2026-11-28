import { BotonEstrella } from "../Estrella";
import { Revelar } from "./movimiento";

/**
 * La banda de cierre, justo antes del pie: el titular grande a la izquierda y, a la derecha, el
 * pedido de una estrella con los dos botones. Es donde quedó el pedido de estrella que antes vivía
 * en el bloque de instalación (Nico, 26/11/2026: «si te gusta Dolphin, dejá una estrellita en
 * GitHub»): al final de la página, quien llegó hasta acá es quien más probablemente la deje.
 */
export function BandaFinal() {
  // `relative` y 2 px encima de las preguntas: la hoja de arriba, que se movió, deja en su borde de
  // abajo una raya de un píxel al rasterizarse en pantallas con escala fraccionaria, y esta banda la tapa.
  return (
    <section aria-labelledby="final-titulo" className="relative -mt-[2px] bg-lienzo pt-[calc(var(--ritmo)*0.75)] pb-[var(--ritmo)]">
      <div className="contenedor grid gap-y-8 lg:grid-cols-12 lg:items-center lg:gap-x-8">
        <Revelar className="lg:col-span-7">
          <h2 id="final-titulo" className="titulo-portada">
            <span className="block">Tus agentes,</span>
            <span className="tono-2 block">en manada.</span>
          </h2>
        </Revelar>
        <Revelar retraso={0.07} className="lg:col-span-5">
          <p className="bajada max-w-[42ch]">
            ¿Te gusta Dolphin? Dejale una estrella en GitHub: es gratis, tarda un segundo y hace que más gente lo encuentre.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <a href="#instalar" className="boton-pill h-11 px-5">
              Descargar
            </a>
            <BotonEstrella />
          </div>
        </Revelar>
      </div>
    </section>
  );
}
