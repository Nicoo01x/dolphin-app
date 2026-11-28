import { AUTORES, type Post } from "../tipos";

/**
 * Apunta a «varios agentes en paralelo», «git worktree agentes», «correr Claude Code en paralelo».
 * Lo de Dolphin sale de la doc «La flota» y «Doctor» (lib/docs/paginas.ts: equipo, herramientas) y
 * de la captura de revisiones (dos puertos en vivo por espacio). Los comandos de git son los de git.
 */
const post: Post = {
  slug: "varios-agentes-en-paralelo-git-worktrees",
  idioma: "es",
  titulo: "Cómo correr varios agentes de código en paralelo con git worktrees sin que se pisen",
  tituloCorto: "Varios agentes en paralelo con git worktrees",
  descripcion:
    "Cómo correr Claude Code, Codex u otros agentes en paralelo con git worktrees: los comandos y lo que el worktree no resuelve (puertos, .env, dependencias).",
  bajada:
    "Una tarea, una rama, un worktree, un agente. Con eso dos agentes dejan de sobrescribirse archivos. Lo que el worktree no arregla solo son los puertos, los .env, las dependencias y la limpieza: eso es lo que hay que resolver a mano o con una herramienta.",
  fecha: "2026-11-26",
  autor: AUTORES.nico,
  etiqueta: "guias",
  busquedas: ["varios agentes de código en paralelo", "git worktree agentes de IA", "correr Claude Code en paralelo", "git worktree tutorial"],
  imagen: {
    src: "/capturas/app-12-11/tablero-arrastre.webp",
    alt: "El tablero de Dolphin a mitad de un arrastre: la tarjeta «Paginar la lista de pedidos» va de Para hacer a Haciendo, donde ya trabajan otros agentes.",
    ancho: 1500,
    alto: 530,
    etiqueta: "Dolphin · Tablero",
  },
  compartir: "/blog/compartir/varios-agentes-en-paralelo-git-worktrees.png",
  traduccion: "parallel-coding-agents-git-worktrees",
  bloques: [
    {
      t: "p",
      texto:
        "El primer intento de todo el mundo es abrir dos terminales en la misma carpeta y largar dos agentes. Funciona diez minutos. Después uno corre los tests mientras el otro tiene un archivo a medio escribir, los dos editan el mismo `package.json`, git se queja de un `index.lock`, y al final tenés una sola rama con dos tareas mezcladas que nadie puede revisar por separado.",
    },
    {
      t: "p",
      texto:
        "El problema no es el agente: es que comparten la carpeta de trabajo. La solución existe en git desde la versión 2.5 y se llama worktree.",
    },
    { t: "h2", texto: "Qué es un worktree", id: "que-es" },
    {
      t: "p",
      texto:
        "Un worktree es otra carpeta de trabajo del mismo repositorio, con su propia rama sacada. Comparte el historial y los objetos con el repo original —no es un clon, no duplica `.git`—, pero tiene sus propios archivos y su propio índice. Lo que un agente escribe en un worktree no existe en el otro hasta que se mergea.",
    },
    {
      t: "codigo",
      titulo: "terminal",
      codigo:
        "# una carpeta y una rama nueva por tarea\ngit worktree add ../tienda-cupones -b agente/cupones\ngit worktree add ../tienda-csv -b agente/exportar-csv\n\n# cuáles hay\ngit worktree list\n\n# cuando la rama ya se mergeó\ngit worktree remove ../tienda-cupones\ngit worktree prune",
    },
    {
      t: "p",
      texto:
        "La regla que funciona es una sola: una tarea, una rama, un worktree, una sesión de agente. Abrís el agente adentro de cada carpeta (`cd ../tienda-cupones && claude`) y cada uno trabaja en su mundo.",
    },
    { t: "h2", texto: "Lo que el worktree no resuelve", id: "lo-que-no-resuelve" },
    {
      t: "p",
      texto:
        "El worktree separa los archivos versionados. Todo lo demás lo siguen compartiendo, y ahí es donde aparecen los errores raros:",
    },
    {
      t: "lista",
      items: [
        "Los puertos. Los dos agentes levantan la app para probarla y los dos quieren el 3000. El segundo falla, o peor, prueba contra la app del primero y te dice que anda.",
        "Los `.env`. No están en git, así que un worktree nuevo arranca sin ellos y la app no levanta. Hay que copiarlos.",
        "Las dependencias. `node_modules` tampoco está en git. Instalar en cada worktree es lento y ocupa disco; enlazar el del repo principal es rápido, pero si una tarea agrega una dependencia, la ven todas.",
        "La base de datos. Si las dos ramas corren migraciones contra la misma base local, se rompen entre sí.",
        "Los conflictos. No desaparecen: se mudan al momento del merge. Es mejor —ahí git los ve—, pero si dos tareas tocan el mismo archivo conviene saberlo antes.",
        "La limpieza. Los worktrees de tareas abandonadas quedan ocupando disco y ramas, y si borrás la carpeta a mano git los sigue recordando hasta un `git worktree prune`.",
      ],
    },
    { t: "h2", texto: "La receta a mano", id: "a-mano" },
    {
      t: "p",
      texto: "Si querés hacerlo sin ninguna herramienta, esto alcanza para dos o tres agentes:",
    },
    {
      t: "codigo",
      titulo: "terminal",
      codigo:
        "git worktree add ../tienda-cupones -b agente/cupones\ncp .env ../tienda-cupones/\ncd ../tienda-cupones\nnpm install\nPORT=3101 npm run dev &     # un puerto distinto por worktree\nclaude                      # o codex, gemini, opencode…",
    },
    {
      t: "p",
      texto:
        "Anotá qué puerto le diste a cada uno, decile al agente cuál es (si no, va a probar en el 3000), y cuando termine revisá la rama con `git diff main...agente/cupones` antes de mergear. Con más de tres tareas, llevar esa cuenta a mano es justo el tipo de trabajo que se olvida.",
    },
    { t: "h2", texto: "Lo mismo, sin llevar la cuenta", id: "con-dolphin" },
    {
      t: "p",
      texto:
        "Esto es lo que Dolphin hace por cada tarea: le abre un worktree con su rama, le da su propio puerto y su base, enlaza las dependencias y copia los `.env`, así dos agentes levantan la app a la vez sin pisarse. Si dos van a tocar el mismo archivo, te avisa antes de integrar.",
    },
    {
      t: "imagen",
      src: "/capturas/app-12-11/revisiones.webp",
      alt: "La ventanita de un espacio de trabajo de Dolphin: su PR, su issue y dos puertos en vivo, node en el 3104 y postgres en el 5434.",
      ancho: 748,
      alto: 568,
      etiqueta: "Dolphin · Un espacio de trabajo",
      epigrafe: "Cada espacio muestra su PR, su issue y los puertos que tiene abiertos: acá node en el 3104 y postgres en el 5434.",
    },
    {
      t: "p",
      texto:
        "Desde la app, cada issue que arrancás con «Comenzar» o cada tarjeta que soltás en Haciendo abre su espacio. Desde la terminal, `dolphin cola` trabaja varias tareas que no tienen nada que ver entre sí, cada una en su rama, y las entrega de a una; si dos chocan, la segunda se vuelve a sembrar encima de la primera.",
    },
    {
      t: "codigo",
      titulo: "terminal",
      codigo:
        'dolphin cola --tarea "que el carrito acepte cupones" --tarea "exportar pedidos a CSV" --agente claude\ndolphin cola --archivo tareas.txt --concurrencia 2',
    },
    {
      t: "p",
      texto:
        "Y para la limpieza, `dolphin doctor` busca worktrees que dejó una corrida cortada, worktrees que git recuerda sin carpeta, ramas que ya están en la tuya y `node_modules` enlazados a nada. Corre solo al abrir un proyecto y avisa únicamente si arregló algo; con `--solo-mirar` dice qué arreglaría sin tocar nada.",
    },
    { t: "h2", texto: "Antes de mergear: probar cada rama", id: "probar" },
    {
      t: "p",
      texto:
        "Correr agentes en paralelo multiplica las ramas que tenés que revisar. Lo que más tiempo ahorra no es el paralelismo, es no abrir una rama que no compila. En Dolphin cada rama pasa por [el portón](/docs/porton) antes de llegar a revisión: tus tipos, tus tests y tu linter primero, que son gratis, y la revisión de otro modelo al final. Lo que falla vuelve al agente con el motivo exacto.",
    },
    {
      t: "nota",
      texto:
        "¿Cuántos agentes a la vez? Depende más de tu máquina y de tu cupo que de la herramienta. Cada agente que levanta la app ocupa memoria; si a la compu le queda poca, Dolphin avisa antes de que se cuelgue y ofrece mandar el espacio más pesado a tu servidor.",
    },
  ],
};

export default post;
