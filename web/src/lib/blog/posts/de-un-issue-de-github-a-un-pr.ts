import { AUTORES, type Post } from "../tipos";

/**
 * Apunta a «de un issue a un pull request con IA», «agente de IA que resuelve issues de GitHub»,
 * «automatizar issues de GitHub con Claude Code». El recorrido es el del video de la portada
 * (home/videos.ts) y el ciclo de la home (home/Ciclo.tsx); lo de `gh auth login` sale de los textos
 * de la app (escritorio/src/renderer/src/i18n); el portón, de lib/docs/paginas.ts.
 */
const post: Post = {
  slug: "de-un-issue-de-github-a-un-pr",
  idioma: "es",
  titulo: "De un issue de GitHub a un pull request con un agente de código, paso a paso",
  tituloCorto: "De un issue de GitHub a un PR con un agente",
  descripcion:
    "Cómo pasar de un issue de GitHub a un PR revisable con Claude Code o Codex: escribir el issue, darle su rama al agente y probarla antes de mirarla.",
  bajada:
    "El agente no es lo difícil: lo difícil es que el issue diga lo suficiente, que el trabajo quede en su propia rama y que lo que te llega a revisión ya compile y pase los tests. Este es el recorrido completo, con lo que conviene hacer en cada paso.",
  fecha: "2026-11-26",
  autor: AUTORES.nico,
  etiqueta: "flujo",
  busquedas: ["issue de GitHub a pull request con IA", "agente que resuelve issues de GitHub", "automatizar issues con Claude Code", "Codex pull request"],
  imagen: {
    src: "/capturas/app-12-11/pr.webp",
    alt: "La tarjeta del PR 214 en Dolphin: la rama, +86 −21 en cuatro archivos, nueve checks que pasaron y uno corriendo, esperando revisión.",
    ancho: 800,
    alto: 556,
    etiqueta: "Dolphin · Pull request",
  },
  compartir: "/blog/compartir/de-un-issue-de-github-a-un-pr.png",
  bloques: [
    {
      t: "p",
      texto:
        "Pegarle un issue a un agente en la terminal y pedirle «resolvé esto» funciona a veces. Cuando no funciona, casi siempre es por una de tres razones: el issue no decía qué era terminar, el agente trabajó sobre tu rama y ahora tenés cambios mezclados, o lo que entregó no compila y te enterás al abrir el diff. El recorrido de abajo ataca las tres.",
    },
    { t: "h2", texto: "1. Escribí el issue para que lo lea un agente", id: "el-issue" },
    {
      t: "p",
      texto:
        "Un agente no puede preguntarte en el pasillo qué quisiste decir. Lo que más cambia el resultado es que el issue tenga:",
    },
    {
      t: "lista",
      items: [
        "Qué pasa hoy y qué tendría que pasar, con un ejemplo concreto: «el cupón DESC10 sobre $1.000 deja el total en $1.000; tendría que dar $900».",
        "Cómo se sabe que está terminado: qué test tiene que pasar, qué pantalla tiene que mostrar qué.",
        "Dónde mirar, si lo sabés: el archivo o el módulo. Le ahorra al agente la mitad de la exploración, y a vos la mitad del costo.",
        "Qué no tocar: «no cambies la API pública», «sin dependencias nuevas».",
      ],
    },
    {
      t: "imagen",
      src: "/capturas/app-12-11/issue.webp",
      alt: "La tarjeta del issue 198 en Dolphin, con sus etiquetas, el hito y el PR que lo va a cerrar.",
      ancho: 800,
      alto: 404,
      etiqueta: "Dolphin · Tareas · Issue",
      epigrafe: "En Tareas, cada issue muestra sus etiquetas, su hito y el PR que lo va a cerrar.",
    },
    { t: "h2", texto: "2. Una rama propia para el agente", id: "la-rama" },
    {
      t: "p",
      texto:
        "Nunca en tu rama de trabajo. El agente tiene que escribir en una rama nueva, en su propia carpeta (un git worktree), así podés seguir trabajando mientras tanto y descartar todo si sale mal. Si vas a arrancar más de un issue a la vez, es obligatorio: está explicado en [varios agentes en paralelo con git worktrees](/blog/varios-agentes-en-paralelo-git-worktrees).",
    },
    {
      t: "p",
      texto:
        "En Dolphin este paso es un botón. En Tareas aparecen los issues del repo; «Comenzar» abre un espacio de trabajo con su rama, elegís el agente —Claude Code, Codex u otro— y se abre su chat con el issue ya cargado. Dolphin usa tu cuenta de GitHub a través de su CLI: si no la conectaste, `gh auth login` una vez en la terminal.",
    },
    { t: "h2", texto: "3. Mientras trabaja, no lo interrumpas: encolá", id: "mientras-trabaja" },
    {
      t: "p",
      texto:
        "Siempre se te ocurre algo cuando el agente ya arrancó. Cortarlo a mitad de un cambio deja archivos a medias. En el chat de Dolphin lo que escribís mientras el agente trabaja queda en cola: espera a que termine el turno, y si es urgente lo mandás ya, o lo borrás si ya no hace falta. Si el agente necesita un permiso o te hace una pregunta, la isla —una pastilla arriba de la pantalla— te avisa aunque estés en otra app.",
    },
    { t: "h2", texto: "4. Que la rama se pruebe antes de que la mires", id: "probar" },
    {
      t: "p",
      texto:
        "«Listo, ya está» es lo que dice todo agente al terminar, compile o no. Antes de gastar tu atención en un diff, la rama tiene que pasar lo mismo que le pedirías a un compañero: tipos, tests, linter. Hacelo a mano o con el CI, pero que sea antes de revisar, no después.",
    },
    {
      t: "p",
      texto:
        "En Dolphin eso es el portón: ocho fases ordenadas por costo. Primero lo gratis —que la rama no toque la configuración que el repo ejecuta solo, tus reglas de siempre, tus scripts de typecheck, test y lint, la app usada en pantalla— y al final lo que cuesta, otro modelo leyendo el diff contra la tarea. Lo que falla vuelve al agente con el motivo exacto, corrige en su misma sesión y la fase se vuelve a correr.",
    },
    {
      t: "imagen",
      src: "/capturas/app-12-11/porton-reboto.webp",
      alt: "El portón de Dolphin cortado en test: cinco fases en verde, test en rojo con el motivo y dos fases que no llegaron a correr.",
      ancho: 872,
      alto: 290,
      etiqueta: "Dolphin · Portón",
      epigrafe: "Una rama cortada en test: la falla vuelve al agente con la aserción que se rompió, y las fases caras ni corren.",
    },
    { t: "h2", texto: "5. El PR, y el merge lo hacés vos", id: "el-pr" },
    {
      t: "p",
      texto:
        "Cuando la rama pasa, revisás qué cambió el agente y abrís el pull request desde la app; queda esperando tu revisión con sus checks a la vista. Dolphin no escribe nada directo en tu rama: el merge es tuyo. Cada espacio de trabajo muestra su PR, su issue y los puertos que tiene abiertos, y si el agente nombra un issue o un PR en el chat, tocarlo lo abre en Tareas, adentro de la app.",
    },
    { t: "h2", texto: "Lo mismo desde la terminal", id: "terminal" },
    {
      t: "p",
      texto:
        "Si preferís la CLI, `dolphin sembrar` hace el mismo recorrido con una tarea escrita: una rama, el agente que elijas y las verificaciones que le pases. Con `dolphin bug` va un paso más allá: primero un agente escribe una prueba que reproduce el bug y Dolphin comprueba que falla hoy; si no falla, no lo arregla a ciegas.",
    },
    {
      t: "codigo",
      titulo: "terminal",
      codigo:
        'dolphin sembrar --tarea "el total del carrito cobra el IVA dos veces" --verificar typecheck,test --agente claude\ndolphin bug --que "el cupón del 10 % no descuenta nada"',
    },
    {
      t: "nota",
      texto:
        "¿Querés verlo antes de instalar nada en tu repo? `dolphin --demo` corre el recorrido entero con un agente de mentira, sin gastar un token. Cómo instalar la CLI está en [la doc](/docs/instalacion).",
    },
  ],
};

export default post;
