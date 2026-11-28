import { AUTORES, type Post } from "../tipos";

/**
 * Apunta a «Claude Code vs Codex», «Claude Code o Codex», «diferencias entre Claude Code y Codex».
 * A propósito sin benchmarks: los números que circulan cambian con cada modelo y casi todos son de
 * quien vende uno de los dos. Lo de Dolphin sale de docs/motores.md (qué se mide de cada uno),
 * lib/docs/paginas.ts («Comparar motores») y lib/comparacion.ts (qué modelo escribe y cuál prueba).
 */
const post: Post = {
  slug: "claude-code-vs-codex",
  idioma: "es",
  titulo: "Claude Code vs Codex en la práctica: cómo elegir con tu propio repo",
  tituloCorto: "Claude Code vs Codex en la práctica",
  descripcion:
    "Claude Code o Codex: qué tienen en común, en qué se diferencian de verdad y cómo compararlos con la misma tarea en tu repo, en dos ramas y con las mismas pruebas.",
  bajada:
    "Los dos leen tu repo, editan archivos y corren comandos desde la terminal. Cuál anda mejor depende de tu código y de la tarea más que de cualquier ranking. La forma honesta de elegir es darles la misma tarea a los dos y mirar qué rama pasa tus pruebas.",
  fecha: "2026-11-26",
  autor: AUTORES.nico,
  etiqueta: "comparaciones",
  busquedas: ["Claude Code vs Codex", "Claude Code o Codex", "diferencias Claude Code Codex", "comparar agentes de código"],
  imagen: {
    src: "/capturas/app-12-11/inicio.webp",
    alt: "El inicio de Dolphin: dos agentes corriendo, uno que necesita permiso, el tablero de la tienda de ejemplo con sus cinco columnas y el cuadro para pedir una tarea.",
    ancho: 2560,
    alto: 1656,
    etiqueta: "Dolphin · Inicio",
  },
  compartir: "/blog/compartir/claude-code-vs-codex.png",
  bloques: [
    {
      t: "p",
      texto:
        "Buscás «Claude Code vs Codex» y encontrás tablas con porcentajes de benchmarks, cada una con un ganador distinto. Casi todas tienen dos problemas: miden con el modelo de hace tres meses, y miden repos que no son el tuyo. Lo que sí sirve saber es en qué se parecen, en qué no, y cómo probarlos en tu código sin gastar una tarde.",
    },
    { t: "h2", texto: "En qué se parecen", id: "parecidos" },
    {
      t: "p",
      texto:
        "Claude Code (de Anthropic) y Codex (de OpenAI) son agentes de terminal: los abrís en la carpeta del proyecto, les pedís algo en lenguaje natural y leen archivos, los editan y corren comandos hasta terminar. Los dos se pueden usar con la suscripción de su empresa o con una clave de API, los dos tienen su propia app de escritorio, los dos hablan MCP para conectarse con otras herramientas, y los dos leen un archivo de instrucciones del repo para saber cómo trabajar en él.",
    },
    { t: "h2", texto: "En qué se diferencian de verdad", id: "diferencias" },
    {
      t: "tabla",
      columnas: ["", "Claude Code", "Codex"],
      filas: [
        ["Quién lo hace", "Anthropic", "OpenAI"],
        ["Modelos", "los de Claude", "los de OpenAI"],
        ["Cómo se paga", "plan de Claude (Pro, Max…) o API", "plan de ChatGPT o API"],
        ["El archivo de instrucciones", "`CLAUDE.md`", "`AGENTS.md`"],
        ["Para extenderlo", "hooks, skills, subagentes, comandos y MCP", "MCP y su configuración"],
        ["El código del CLI", "cerrado", "abierto (Apache-2.0)"],
      ],
    },
    {
      t: "p",
      texto:
        "Si usás los dos en el mismo repo, el detalle práctico que más se olvida es el de las instrucciones: Claude lee `CLAUDE.md` y Codex lee `AGENTS.md`. Mantené una sola fuente —por ejemplo, las reglas en `AGENTS.md` y en `CLAUDE.md` una línea `@AGENTS.md` que la importa— y los dos van a respetar lo mismo.",
    },
    {
      t: "p",
      texto:
        "La otra diferencia que se nota es qué te dicen de lo que gastaron. Dolphin lee lo que cada CLI informa: de Claude Code, el costo en dólares, los tokens, los turnos y la sesión; de Codex, los tokens de cada turno y el motivo si un turno falla. Por eso en una cosecha de Dolphin una rama de Claude dice cuánto costó y una de Codex dice cuántos tokens usó.",
    },
    { t: "h2", texto: "La única comparación que vale: tu repo", id: "tu-repo" },
    {
      t: "p",
      texto:
        "Elegí una tarea real y chica —un bug con su reproducción, un endpoint nuevo, una pantalla— y dásela a los dos con el mismo texto. Cada uno en su rama, para que no se pisen, y al final las dos ramas pasan por las mismas pruebas. Lo que mirás no es quién escribió más lindo, es: ¿pasa los tests? ¿cuántos archivos tocó? ¿agregó dependencias? ¿cuánto costó?",
    },
    {
      t: "codigo",
      titulo: "a mano, con dos worktrees",
      codigo:
        'git worktree add ../prueba-claude -b prueba/claude\ngit worktree add ../prueba-codex -b prueba/codex\n\n(cd ../prueba-claude && claude -p "agregá un buscador a la lista de pedidos")\n(cd ../prueba-codex && codex exec "agregá un buscador a la lista de pedidos")\n\n(cd ../prueba-claude && npm test) ; (cd ../prueba-codex && npm test)\ngit diff --stat main...prueba/claude\ngit diff --stat main...prueba/codex',
    },
    {
      t: "p",
      texto:
        "En Dolphin eso es un comando. `dolphin comparar` le da la misma tarea a Claude, Codex y Antigravity a la vez (o a los que elijas), cada uno en su rama y con el portón, y al final arma una página con las apps lado a lado: el video de cada una andando, si pasó, cuánto tocó y cuánto costó. `/elegir 2` mergea esa rama y tira las otras.",
    },
    {
      t: "codigo",
      titulo: "terminal",
      codigo: 'dolphin comparar --tarea "un buscador en la lista de pedidos" --motores claude,codex',
    },
    { t: "h2", texto: "No hace falta casarse con uno", id: "los-dos" },
    {
      t: "p",
      texto:
        "La pregunta «¿cuál uso?» supone que hay que elegir uno. En la práctica, mucha gente tiene los dos planes o va a terminar teniéndolos, y lo útil es repartir:",
    },
    {
      t: "lista",
      items: [
        "Uno escribe y el otro revisa. En el portón de Dolphin elegís qué modelo escribe y cuál lee el diff contra la tarea: un revisor que no es el autor ve cosas que el autor no ve.",
        "Uno sigue cuando el otro se queda sin cupo. Si un plan llega al límite a mitad de la semana, la tarea siguiente va con el otro motor sin cambiar de herramienta.",
        "Tareas distintas a la vez. En la app podés darle «Comenzar» a un issue con Claude y a otro con Codex, y los dos trabajan al mismo tiempo, cada uno en su rama.",
        "Delegar desde el chat. Desde una charla con Claude podés pedirle «pasale esto a Codex», y la tarea se abre como otro agente que ves trabajar.",
      ],
    },
    {
      t: "nota",
      texto:
        "Dolphin abre diez motores en equipo (Claude Code, Codex, Antigravity, Gemini CLI, OpenCode, Copilot CLI, Cursor, Droid, Amp y Qwen Code) y más de treinta en su terminal. Cuáles se probaron corriéndolos y cuáles sólo según su documentación está escrito en [los motores](https://github.com/Nicoo01x/dolphin-app/blob/master/docs/motores.md).",
    },
  ],
};

export default post;
