import { AUTORES, type Post } from "../tipos";

/**
 * Apunta a «interfaz gráfica para Claude Code», «Claude Code app de escritorio», «claude code gui».
 * Lo que dice de Dolphin sale de web/src/app/escritorio/page.tsx (SOLO_ACA), lib/preguntas.ts y
 * docs/motores.md. Si eso cambia, esto se revisa.
 */
const post: Post = {
  slug: "claude-code-interfaz-grafica",
  idioma: "es",
  titulo: "Claude Code con interfaz gráfica: una app de escritorio sin perder la terminal",
  tituloCorto: "Claude Code con interfaz gráfica, sin perder la terminal",
  descripcion:
    "Cómo usar Claude Code desde una app de escritorio sin dejar el CLI de verdad: qué pedirle a una interfaz gráfica, las opciones que hay y cómo se arma en cinco minutos.",
  bajada:
    "Claude Code es un CLI y eso es lo que lo hace bueno. Lo que le falta a la terminal es ver: varias sesiones a la vez, qué archivos tocó, cuánto contexto le queda. Una interfaz gráfica que valga la pena agrega eso sin reemplazar el CLI.",
  fecha: "2026-11-26",
  autor: AUTORES.nico,
  etiqueta: "guias",
  busquedas: ["interfaz gráfica para Claude Code", "Claude Code app de escritorio", "claude code gui", "Claude Code en Windows"],
  imagen: {
    src: "/capturas/escritorio-chat.webp",
    alt: "El chat de Dolphin sobre Claude Code: arriba el modelo, que te está esperando, cuánto queda de la semana y el contexto; en el medio una pregunta del agente con dos opciones; a la derecha el historial de sesiones.",
    ancho: 1891,
    alto: 606,
    etiqueta: "Dolphin · Claude Code",
  },
  compartir: "/blog/compartir/claude-code-interfaz-grafica.png",
  traduccion: "claude-code-gui",
  bloques: [
    {
      t: "p",
      texto:
        "Claude Code vive en la terminal a propósito: lee tu repo, corre tus comandos, usa tus hooks y tus skills, y se maneja con el teclado. Nadie que lo use en serio quiere cambiar eso. Lo que molesta aparece a la segunda o tercera sesión: tenés cuatro pestañas de terminal, no sabés cuál terminó, cuál te está esperando con una pregunta y cuál se quedó sin contexto. Los archivos que tocó los ves recién cuando hacés `git diff`.",
    },
    {
      t: "p",
      texto:
        "Una interfaz gráfica para Claude Code sirve si resuelve eso y nada más: que veas lo que la terminal esconde, sin cambiarte el agente por otro.",
    },
    { t: "h2", texto: "Qué pedirle a una interfaz para Claude Code", id: "que-pedirle" },
    {
      t: "lista",
      items: [
        "Que corra el CLI de verdad. Hay apps que reimplementan el agente contra la API: se ven parecidas, pero pierden tus comandos, tus hooks y tu configuración, y te cobran por token aparte de lo que ya pagás.",
        "Que use tu sesión. Si tenés Claude Pro o Max, la interfaz tiene que andar con esa suscripción, sin pedirte una clave de API.",
        "Que aguante varias sesiones a la vez sin que se pisen. Dos agentes en la misma carpeta se sobrescriben archivos; cada uno tiene que trabajar en su propia rama (más sobre esto en [la guía de worktrees](/blog/varios-agentes-en-paralelo-git-worktrees)).",
        "Que te muestre qué cambió antes de que lo aceptes: el diff, los archivos, el PR.",
        "Que tu código no salga de tu máquina más de lo que ya sale cuando usás el CLI solo.",
      ],
    },
    { t: "h2", texto: "Las opciones que hay hoy", id: "opciones" },
    {
      t: "p",
      texto:
        "A noviembre de 2026 hay tres familias. La app oficial de escritorio de Claude Code, de Anthropic, que muestra varias sesiones en una barra lateral y trae terminal y editor integrados: es la opción más directa si sólo usás Claude. Los envoltorios de una sola sesión, que le ponen un chat lindo al CLI pero no están pensados para trabajo en paralelo. Y los orquestadores, que abren varios agentes —Claude Code, Codex y otros— cada uno en su worktree, con tablero y revisión: ahí están Conductor (sólo macOS), Emdash y Dolphin. La comparación honesta, con lo que cada uno hace mejor, está en [alternativas a Conductor](/blog/alternativas-a-conductor).",
    },
    { t: "h2", texto: "Cómo se ve en Dolphin", id: "en-dolphin" },
    {
      t: "p",
      texto:
        "En Dolphin abrís Claude Code y no ves una terminal: ves un chat, con el CLI interactivo de verdad corriendo abajo. Arriba está el modelo, en qué anda el agente, cuánto te queda del plan y cuánto contexto lleva usado. Cuando el agente te hace una pregunta, aparece con sus opciones como botones; si preferís la terminal, está al lado.",
    },
    {
      t: "imagen",
      src: "/capturas/app-12-11/cola.webp",
      alt: "Tres mensajes en cola para el agente, cada uno con su botón para mandarlo ya y para borrarlo.",
      ancho: 1024,
      alto: 276,
      etiqueta: "Dolphin · Chat · En cola",
      epigrafe: "Lo que escribís mientras el agente trabaja queda en cola: lo mandás ya o lo borrás, sin cortarle el turno.",
    },
    {
      t: "lista",
      items: [
        "Los archivos que el agente escribe se abren a la derecha en modo cambios, sin robarte el foco.",
        "La isla: una pastilla arriba de la pantalla, encima de cualquier app, que dice qué agente te necesita o terminó. Le respondés desde ahí.",
        "Dictado con un modelo de voz que corre en tu compu, y Ctrl+K en el editor para pedir un cambio sobre una selección, que vuelve como diff antes de aplicarse.",
        "Si tenés varias cuentas de Claude y una se queda sin cupo, pasa sola a la siguiente.",
      ],
    },
    {
      t: "p",
      texto:
        "Y como el chat es sólo la cara, el mismo lugar abre Codex, Gemini CLI, OpenCode, Copilot CLI, Cursor, Droid, Amp, Qwen Code o Antigravity, y más de treinta agentes en su terminal. Es lo que hace que valga la pena tener una app y no una pestaña más.",
    },
    { t: "h2", texto: "Armarlo en cinco minutos", id: "armarlo" },
    {
      t: "ruta",
      pasos: [
        {
          titulo: "Instalá Claude Code e iniciá sesión",
          texto:
            "Dolphin no trae un modelo: corre el CLI que ya tenés. Instalalo con [la guía oficial](https://code.claude.com/docs) y abrilo una vez en la terminal para iniciar sesión con tu cuenta.",
          codigo: "claude",
        },
        {
          titulo: "Bajá Dolphin",
          texto:
            "Hay instalador para Windows, macOS (Apple Silicon e Intel) y Linux en [Descargar](/descargar). Todavía no está firmado: en Windows, SmartScreen pide «Más información» → «Ejecutar de todas formas» la primera vez.",
        },
        {
          titulo: "Abrí tu repo",
          texto: "Elegís la carpeta del proyecto. Dolphin encuentra los CLI que tenés en el PATH; desde la terminal, `dolphin motores` muestra cuáles vio.",
        },
        {
          titulo: "Pedile algo",
          texto:
            "Escribí la tarea, elegí Claude y el agente arranca en un espacio con su propia rama. Si el pedido viene de un issue de GitHub, es un botón: está contado en [del issue al PR](/blog/de-un-issue-de-github-a-un-pr).",
        },
      ],
    },
    { t: "h2", texto: "Lo que no hace", id: "lo-que-no-hace" },
    {
      t: "p",
      texto:
        "Para que nadie se lleve una sorpresa: Dolphin no tiene modelo propio ni cuenta propia, así que sin un CLI instalado y con sesión no hace nada. Los instaladores no están firmados todavía. No hay app para el celular. Y si sólo usás Claude, en una sola tarea a la vez, la terminal sola o la app oficial te alcanzan: Dolphin empieza a pagar cuando hay más de un agente o más de una tarea corriendo.",
    },
    {
      t: "nota",
      texto:
        "Todo lo que se ve en las capturas es la app de verdad sobre un proyecto de ejemplo. El código está en [GitHub](https://github.com/Nicoo01x/dolphin-app), con licencia MIT.",
    },
  ],
};

export default post;
