import type Lenis from "lenis";

/**
 * Llevar la página a una altura. Con el scroll suave prendido lo hace Lenis, que es quien maneja la
 * rueda: un `window.scrollTo` suave por debajo de Lenis pelea con su inercia y la página tiembla.
 * Sin Lenis (movimiento reducido, o antes de montar) salta derecho.
 */
let lenis: Lenis | null = null;

export function registrarLenis(instancia: Lenis | null): void {
  lenis = instancia;
}

export function desplazarA(y: number): void {
  const destino = Math.max(0, Math.round(y));
  if (lenis) {
    lenis.scrollTo(destino, { duration: 0.9, easing: (t) => 1 - Math.pow(1 - t, 4) });
    return;
  }
  const quieto = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  window.scrollTo({ top: destino, behavior: quieto ? "auto" : "smooth" });
}
