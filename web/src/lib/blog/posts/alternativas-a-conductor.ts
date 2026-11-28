import { AUTORES, type Post } from "../tipos";

/**
 * Apunta a «alternativas a Conductor», «Conductor para Windows», «apps para correr agentes en
 * paralelo». Lo de los otros sale de sus sitios y repos públicos, leídos el 26/11/2026
 * (conductor.build, github.com/Nimbalyst/nimbalyst, github.com/21st-dev/1Code, github.com/generalaction/emdash, github.com/smtg-ai/claude-squad, el anuncio de
 * la app de escritorio de Claude Code del 14/04/2026). Si alguno cambia, esta tabla se corrige: es
 * la regla de lib/comparacion.ts, cada «sí» tiene que poder señalarse.
 */
const post: Post = {
  slug: "alternativas-a-conductor",
  idioma: "es",
  titulo: "Alternativas a Conductor para correr agentes de código en paralelo (comparación honesta)",
  tituloCorto: "Alternativas a Conductor, comparadas con honestidad",
  descripcion:
    "Alternativas a Conductor para Windows, Linux y macOS: las apps de Claude Code y Codex, Emdash, Claude Squad y Dolphin, con lo que cada una hace mejor.",
  bajada:
    "Conductor corre sólo en Mac y no es open source. Si usás Windows o Linux, o querés poder leer el código de la herramienta que maneja tus agentes, hay opciones. Cada una gana en algo distinto; esta tabla dice en qué, incluida la columna propia.",
  fecha: "2026-11-26",
  autor: AUTORES.nico,
  etiqueta: "comparaciones",
  busquedas: ["alternativas a Conductor", "Conductor para Windows", "app para correr agentes de código en paralelo", "alternativa open source a Conductor"],
  imagen: {
    src: "/capturas/app-12-11/porton-paso.webp",
    alt: "El portón de Dolphin con las ocho fases en verde: la rama pasó todas antes de llegar a revisión.",
    ancho: 872,
    alto: 258,
    etiqueta: "Dolphin · Portón",
  },
  compartir: "/blog/compartir/alternativas-a-conductor.png",
  traduccion: "conductor-alternatives",
  bloques: [
    {
      t: "p",
      texto:
        "[Conductor](https://www.conductor.build/) popularizó una idea simple: en vez de una terminal por agente, una app donde cada agente trabaja en una copia aislada del repo y vos mirás a todos. Funciona bien, y si tenés una Mac es una opción seria. Las razones para buscar otra suelen ser tres: no tenés Mac, querés una herramienta open source, o necesitás algo que Conductor no hace.",
    },
    {
      t: "nota",
      texto:
        "Dolphin es una de las opciones de esta lista, y la escribimos nosotros. Por eso cada dato de los demás sale de su sitio o su repositorio público, leído el 26 de noviembre de 2026, y la columna de Dolphin también dice «no».",
    },
    { t: "h2", texto: "La tabla corta", id: "tabla" },
    {
      t: "tabla",
      columnas: ["", "Sistemas", "Código", "Agentes", "Lo que la distingue"],
      filas: [
        ["Conductor", "macOS", "cerrado", "Claude Code, Codex, Cursor", "la primera y la más pulida en Mac"],
        ["App de Claude Code", "macOS, Windows", "cerrado", "sólo Claude", "la oficial: sin instalar nada más si ya pagás Claude"],
        ["App de Codex", "macOS, Windows", "cerrado", "sólo Codex", "la oficial de OpenAI, con su sandbox"],
        ["Emdash", "macOS, Windows, Linux", "Apache-2.0", "más de veinte, detectados solos", "issues de GitHub, Linear, Jira y otros; proyectos remotos por SSH"],
        ["Nimbalyst", "macOS, Windows, Linux", "MIT", "Claude Code y Codex; OpenCode y Copilot en alfa", "editor de markdown, maquetas y diagramas al lado del agente"],
        ["1Code", "macOS, Windows, Linux, web", "Apache-2.0", "Claude Code, Codex y más", "agentes en sandboxes en la nube; repo archivado desde julio de 2026"],
        ["Claude Squad", "terminal (tmux)", "AGPL-3.0", "Claude Code, Codex, Gemini, Aider y cualquier comando", "liviano: una TUI, sin app"],
        ["Dolphin", "Windows, macOS, Linux", "MIT", "diez en equipo, más de treinta en su terminal", "el portón: cada rama probada antes de revisión"],
      ],
    },
    { t: "h2", texto: "Las apps oficiales: si usás un solo agente", id: "oficiales" },
    {
      t: "p",
      texto:
        "Anthropic rediseñó la app de escritorio de Claude Code en abril de 2026 para trabajar con varias sesiones a la vez, con una barra lateral, terminal y editor integrados; está en los planes Pro, Max, Ultra, Team y Enterprise. OpenAI tiene la suya para Codex. Si trabajás con un solo agente, son lo más directo: no hay nada que configurar y las mantiene quien hace el modelo. Lo que no hacen es mezclar: la de Claude no abre Codex y la de Codex no abre Claude.",
    },
    { t: "h2", texto: "Emdash: si tus tareas viven en Linear o Jira", id: "emdash" },
    {
      t: "p",
      texto:
        "[Emdash](https://github.com/generalaction/emdash) es open source (Apache-2.0), corre en los tres sistemas y detecta solo más de veinte agentes de terminal. Cada tarea va en su worktree con su rama, y tiene revisión de diff, PR y checks de CI adentro. Donde le gana a Dolphin sin discusión es en los gestores de tareas: trae issues de GitHub, Linear, Jira, GitLab y varios más, y abre proyectos remotos por SSH. Si tu equipo vive en Linear, empezá por ahí.",
    },
    { t: "h2", texto: "Nimbalyst y 1Code: si querés editor o nube", id: "nimbalyst-1code" },
    {
      t: "p",
      texto:
        "[Nimbalyst](https://github.com/Nimbalyst/nimbalyst) (MIT, los tres sistemas) corre Claude Code y Codex, cada sesión en su worktree, y su fuerte es lo que pone al lado: un editor visual de markdown, maquetas con anotaciones, diagramas Mermaid y Excalidraw, y una revisión en rojo y verde donde aceptás o rechazás cada cambio del agente. Si tu trabajo es tanto documento como código, miralo. [1Code](https://github.com/21st-dev/1Code) (Apache-2.0) suma agentes en sandboxes en la nube que siguen con la compu dormida y automatizaciones desde GitHub, Linear o Slack, pero su repositorio está archivado desde julio de 2026: no recibe cambios.",
    },
    { t: "h2", texto: "Claude Squad: si no querés una app", id: "claude-squad" },
    {
      t: "p",
      texto:
        "[Claude Squad](https://github.com/smtg-ai/claude-squad) es una interfaz de terminal: una sesión de tmux y un git worktree por agente, y un menú para pasar de una a otra. Corre Claude Code, Codex, Gemini, Aider o cualquier programa que le pases. Necesita tmux y el CLI de GitHub. Es la opción más liviana si ya vivís en la terminal; no tiene editor, tablero ni revisión gráfica.",
    },
    { t: "h2", texto: "Dolphin: si querés que la rama llegue probada", id: "dolphin" },
    {
      t: "p",
      texto:
        "Dolphin hace lo que todos los de esta lista —cada tarea en su worktree, varios agentes a la vez, del issue al PR— y lo que lo distingue es [el portón](/docs/porton): la rama se prueba en tu máquina antes de que la mires, no después en el CI. Antes de que una rama llegue a revisión pasa por ocho fases ordenadas por costo: la configuración que el repo ejecuta solo, tu política, la seguridad, tu memoria de correcciones, tus scripts de tipos, tests y lint, la app usada en pantalla, un juez que la mira andando y otro modelo que lee el diff contra la tarea. Lo que falla vuelve al agente con el motivo, y vos sólo mirás lo que pasó.",
    },
    {
      t: "lista",
      items: [
        "Lo que le corregís a un agente se vuelve un chequeo: con un patrón, el portón lo verifica gratis en cada rama de ahí en adelante.",
        "Corre con la suscripción que ya pagás (el CLI de Claude Code, Codex u otro, con tu sesión) y no hay cuenta de Dolphin: tu repo no sube a ningún servidor nuestro.",
        "Puede mandar el trabajo a tu propio VPS por SSH y seguir con la compu cerrada, y avisa antes de que a la máquina se le acabe la RAM.",
        "Trae bots con rutina y tope de gasto, que te hablan por Telegram.",
        "La interfaz está en castellano, inglés y nueve idiomas más.",
      ],
    },
    { t: "h2", texto: "Cuándo no elegir Dolphin", id: "cuando-no" },
    {
      t: "lista",
      items: [
        "Si tus tareas están en Linear o Jira: Dolphin trae issues sólo de GitHub.",
        "Si necesitás que varias personas compartan el mismo tablero: todavía no se puede.",
        "Si querés una app firmada y con soporte con contrato: los instaladores todavía no están firmados y no hay a quién llamar.",
        "Si usás un solo agente en una sola tarea a la vez: la app oficial de tu agente te alcanza.",
      ],
    },
    {
      t: "p",
      texto:
        "Si nada de eso te frena, probalo con un issue real. Es gratis, el código está a la vista y [la descarga](/descargar) tarda menos que leer esta tabla.",
    },
  ],
};

export default post;
