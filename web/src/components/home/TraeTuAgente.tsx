import { Marquesina } from "./Marquesina";
import { Revelar } from "./movimiento";
import { TituloDosTonos } from "./TituloDosTonos";

/**
 * «Traé tu agente», la sección que lista los agentes que soporta. Los logos pasan en una marquesina
 * de dos filas (`Marquesina`): arriba los diez motores del equipo (`docs/motores.md`), abajo otros
 * que la app abre en su terminal. Va sobre el lienzo claro y no en una caja negra: una docena de
 * logos son negros y ahí se perdían. La portada ya los muestra de a cinco; acá están todos.
 */
export function TraeTuAgente() {
  return (
    <section id="agentes" aria-labelledby="agentes-titulo" className="seccion relative -mt-[2px] scroll-mt-20 bg-lienzo">
      <div className="contenedor">
        <TituloDosTonos
          id="agentes-titulo"
          linea1="Con el agente"
          linea2="que ya pagás."
          bajada="Dolphin corre el CLI que tenés instalado, con tu sesión. Diez arman equipo; la app abre otros en su terminal."
        />
      </div>
      <Revelar className="mx-auto mt-12 w-full max-w-[1600px] md:mt-16">
        <Marquesina />
      </Revelar>
    </section>
  );
}
