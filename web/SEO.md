# SEO de odolphin.tech

La estrategia para que Dolphin se encuentre: a quién le hablamos, qué búsquedas queremos ganar, qué
está hecho en el sitio y qué hay que hacer afuera. Escrita el 26/11/2026. Se revisa cada mes con
los datos de Search Console, no con intuición.

## 1. La apuesta en una línea

Ganar las búsquedas de **gente que ya usa Claude Code o Codex y choca con el límite de la
terminal** («claude code gui», «correr agentes en paralelo», «alternativa a Conductor»), con guías
que resuelven el problema de verdad y muestran la app real, en castellano y en inglés. No vamos a
ganar «AI coding assistant»: ahí están Cursor, Copilot y los dueños de los modelos.

### Lo que encontramos el 26/11 y cambia el orden de todo

1. **El nombre choca.** Buscando «odolphin.tech Dolphin desktop app AI coding agents» no aparece
   odolphin.tech: aparecen otros «Dolphin» (un constructor de apps de YC, Dolphin AI en webcatalog,
   fichas de SourceForge y Slashdot, y además el navegador y el emulador). Hay que **desambiguar
   siempre con un término fijo**: «Dolphin, la app de escritorio para Claude Code y Codex» /
   «Dolphin desktop app for coding agents». Ya está en el `<title>` de la home y de `/en`, en el
   H1 de la home (texto para lectores de pantalla y buscadores; lo visible sigue siendo
   «Dolphin») y en el JSON-LD (`alternateName` y `sameAs` al repo). Falta en el README, el
   «About» del repo y cada perfil externo: siempre la misma frase.
2. **Las comparativas que leen las IA no nos nombran.** Para «best desktop app GUI for Claude
   Code and Codex run multiple agents in parallel» salen listas de dev.to («best claude code gui
   in 2026», «best codex gui 2026»), Medium, Product Hunt (Tessera), repos de GitHub (1Code,
   FleetCode, Paradev) y el blog de Claude Code desktop. ChatGPT, Perplexity y Copilot recomiendan
   lo que esas listas y foros nombran. **Por eso lo de afuera del sitio (§8) va primero**, antes
   que el calendario de posts.
3. **ChatGPT y Copilot buscan con Bing.** Bing Webmaster Tools importa tanto como Search Console,
   y el sitio ya avisa a Bing con IndexNow en cada publicación (§6).

## 2. A quién le hablamos

| Quién | Qué le pasa | Qué busca |
|---|---|---|
| Dev que usa Claude Code a diario | tiene 3–4 terminales abiertas, no sabe cuál terminó ni qué tocó | «claude code gui», «claude code desktop app», «interfaz para claude code» |
| Dev que quiere paralelizar | dos agentes en la misma carpeta se pisan | «run multiple claude code instances», «git worktrees ai agents», «agentes en paralelo» |
| Usuario de Windows o Linux | Conductor y varias apps son sólo Mac | «conductor alternative», «conductor for windows», «claude code gui windows» |
| El que paga Claude y ChatGPT | quiere usar los dos sin dos apps | «claude code vs codex», «codex desktop app linux» |
| Hispanohablante | casi todo el contenido está en inglés | lo mismo, en castellano: compite contra muy poco |

Lo que comparten: ya tienen el CLI instalado y pagan una suscripción. Dolphin no les vende un modelo;
les ordena lo que ya pagan. Esa frase («con la sesión que ya pagás») va en todos los títulos donde
entre.

## 3. Contra quién y dónde se gana

Lo que encontramos al buscar (26/11/2026), sin herramientas de volumen:

- **Las apps oficiales** (Claude Code desktop desde el 14/04/2026, la app de Codex) se llevan las
  búsquedas de marca. No se pelean: se complementan («si usás un solo agente, la oficial alcanza»).
- **Las comparaciones las escriben los vendedores**: Conductor, Superset, Paseo, Nimbalyst, Emdash
  tienen páginas «X vs Conductor» y «best Claude Code GUI». Ninguna dice dónde pierde. Nuestra
  ventaja es la honestidad verificable (la tabla con «no» en la columna propia, igual que
  `lib/comparacion.ts`).
- **Las guías de worktrees** son posts de dev.to y blogs de vendedores que explican `git worktree`
  pero no los puertos, los `.env` ni la limpieza. Ahí se gana con profundidad.
- **En castellano casi no hay nada**: dos o tres páginas traducidas a máquina. Cada guía en
  castellano tiene chances reales de primer puesto en semanas.

Lo que Dolphin tiene y nadie más en la lista: **el portón** (la rama probada en tu máquina antes
de revisión), la memoria de correcciones que se vuelve chequeo, los bots, el VPS propio y la
interfaz en castellano. Ese es el ángulo de cada comparación.

**Nunca** se nombra a la base de la que sale el escritorio (ver `scripts/publico/prohibidos.txt`),
tampoco como competidor.

## 4. Clusters y páginas

Cada cluster tiene una página pilar y posts que la enlazan. Los volúmenes no están medidos: se
validan con Search Console a las 4–6 semanas y se reordena el calendario según lo que entra.

| Cluster | Búsquedas (es / en) | Intención | Página que la gana |
|---|---|---|---|
| **GUI para Claude Code** | interfaz gráfica claude code, claude code app escritorio / claude code gui, claude code desktop app, claude code ui windows | comercial | `/blog/claude-code-interfaz-grafica`, `/en/blog/claude-code-gui` → `/escritorio` |
| **Agentes en paralelo** | varios agentes en paralelo, git worktree agentes / run multiple ai coding agents in parallel, git worktrees ai agents | informativa → comercial | `/blog/varios-agentes-en-paralelo-git-worktrees`, `/en/blog/parallel-coding-agents-git-worktrees` → `/docs/equipo` |
| **Alternativas** | alternativas a conductor / conductor alternative, conductor for windows, open source conductor alternative | comercial, la que más convierte | `/blog/alternativas-a-conductor`, `/en/blog/conductor-alternatives` |
| **Claude Code vs Codex** | claude code vs codex, claude code o codex | comparativa | `/blog/claude-code-vs-codex` → `/docs/herramientas#comparar` |
| **Del issue al PR** | issue a pull request con IA, agente que resuelve issues de github | flujo | `/blog/de-un-issue-de-github-a-un-pr` → `/docs/porton` |
| **Calidad de lo que hacen los agentes** | revisar código de agentes de IA, tests antes de merge con IA / ai agent code review, quality gate ai agents | informativa | pendiente (ver calendario) → `/docs/porton` |
| **Marca** | dolphin app, dolphin agentes, odolphin | navegacional | `/`, `/en`, `/descargar` |

Enlazado interno: cada post enlaza a los otros del mismo cluster, a su página de la doc y a
Descargar; el pie y la barra llevan a `/blog`; `/en` lista los posts en inglés.

## 5. Idiomas: castellano y, sí, inglés

**Decisión: castellano como idioma del sitio, y una capa en inglés (`/en` y `/en/blog`).**

Por qué inglés: el volumen de estas búsquedas está casi todo en inglés, los lugares que mueven a
devs (Hacker News, Reddit, Product Hunt, las awesome-lists) son en inglés, el README del repo ya es
en inglés y la app viene en inglés y otros nueve idiomas. Sin una página en inglés, el que llegaba
desde un post caía en una home en castellano.

Por qué no traducir todo el sitio: la home, la doc y las páginas de producto se escribieron con una
voz rioplatense que es parte de la marca, y mantener dos versiones de 25 páginas de doc es trabajo
que hoy no paga. La capa en inglés es la que trae tráfico: la landing `/en` (el README hecho
página) y los posts. Si el inglés pasa a ser más de la mitad del tráfico orgánico, se traduce
`/descargar` y después la doc.

Cómo está armado:
- Los posts traducidos se enlazan entre sí con `hreflang` (en el `<head>` y en el sitemap) y con
  «Read in English / Leer en castellano». `x-default` apunta al castellano.
- El contenido en inglés va dentro de un `lang="en"`. El `<html>` sigue en `es`: separar dos
  layouts raíz moviendo todas las páginas a grupos de rutas no vale el riesgo hoy, y Google decide
  el idioma por el texto visible, no por el atributo.
- La barra y el pie siguen en castellano en las páginas en inglés (pendiente, ver §8).
- No todo post necesita traducción: se traduce lo que tiene búsqueda en inglés. «Claude Code vs
  Codex» y «del issue al PR» compiten contra cientos de posts en inglés; en castellano, contra casi
  nada.

## 6. Lo técnico (hecho el 26/11/2026)

- **Metadata completa en todas las páginas** con `metadataDePagina` (`src/lib/seo.ts`): título,
  descripción, canonical, Open Graph y tarjeta de X con imagen. Antes las páginas internas salían
  sin `og:image` ni `og:site_name` y con la tarjeta de X de la home, porque Next no mezcla
  `openGraph` entre layout y página.
- **El canonical ya no vive en el layout**: el 404 y cualquier página nueva sin canonical propio le
  decían a Google que eran la home.
- **Títulos con lo que se busca**: la home pasó de «el control de calidad de tus agentes de
  código» a «Dolphin, app de escritorio para Claude Code y Codex en paralelo».
- **Sitemap** con el blog, `/en`, `hreflang` por par de traducciones y `lastModified` sólo donde
  hay una fecha de verdad. Sin `priority`/`changefreq` (Google los ignora).
- **Datos estructurados**: `SoftwareApplication` con `@id` único (la página de descarga apunta a
  la misma app), `BlogPosting` por post (autor, fechas, imagen, traducción), `Blog` en el índice,
  `BreadcrumbList` en posts, índice y páginas de la doc, `FAQPage` ya estaba en `/preguntas`.
- **RSS** en `/blog/rss.xml` y `/en/blog/rss.xml`, anunciado en el `<head>` de la home y el blog.
- **`llms.txt`** generado desde los posts (`src/app/llms.txt/route.ts`): ninguna guía queda afuera
  por olvido. Ayuda a asistentes; Google no lo usa.
- **Tarjetas de compartir por post** (`scripts/imagenes-del-blog.mjs` → `public/blog/compartir/`).
- **IndexNow** (`scripts/indexnow.mjs`, clave en `public/<clave>.txt`): `npm run publicar` le
  avisa a Bing, Yandex, Seznam y Naver todas las direcciones del sitemap apenas sube. Si falla,
  no deshace nada y se puede reintentar a mano.
- **Desambiguación del nombre**: títulos de la home y `/en` con «app de escritorio para Claude
  Code y Codex», H1 de la home con el mismo texto para buscadores y lectores de pantalla,
  `alternateName` y `sameAs` en el JSON-LD.
- **Rendimiento**: JetBrains Mono ya no se precarga (sólo aparece en bloques de código) y
  `theme-color` coincide con el lienzo claro.
- El portón del export (`scripts/revisar-export.mjs`) sigue cortando el build si un canonical o un
  `og:url` sale con `localhost`, y lee los JSON-LD nuevos.

Pendiente técnico, en orden:
1. **Search Console y Bing Webmaster** dados de alta, con el sitemap enviado (lo hace Nico, §9).
2. La portada carga `lago.webp` y el poster del video con prioridad: medir LCP real con CrUX cuando
   haya datos y, si pasa de 2,5 s en celular, servir el poster más chico en mobile.
3. Navegación y pie en inglés para las páginas `/en` (el componente de la barra lo está tocando
   otra rama; conviene hacerlo después de mergearla).
4. Si un post se actualiza, poner `actualizado` (sale en la página, el sitemap y el JSON-LD).

## 7. Calendario de contenido (diciembre 2026 – febrero 2027)

Un post por semana, alternando idiomas según dónde hay búsqueda. Cada uno con datos que se puedan
señalar en el código o en las notas de versión, una captura real y la llamada a descargar y a
dejar una estrella. Al publicar cada uno: entrada en `src/lib/blog/index.ts`, `node
scripts/imagenes-del-blog.mjs`, y difusión (§8).

| Semana | Post | Idioma | Cluster |
|---|---|---|---|
| 1 dic | De un issue de GitHub a un PR (traducción) | en | issue → PR |
| 8 dic | Claude Code vs Codex in practice (traducción) | en | comparativa |
| 15 dic | Cómo revisar lo que escribió un agente sin leer todo el diff (el portón paso a paso) | es | calidad |
| 22 dic | Usar dos cuentas de Claude Code sin cortar el trabajo cuando se acaba el cupo | es + en | GUI |
| 5 ene | Correr agentes de código en tu VPS con la compu apagada | es + en | paralelo |
| 12 ene | Tests antes del merge: un quality gate para agentes de IA | en | calidad |
| 19 ene | Claude Code en Windows: lo que hay que saber (WSL o no, rutas, terminal) | es + en | GUI |
| 26 ene | Que el agente no repita el mismo error: convertir correcciones en chequeos | es | calidad |
| 2 feb | Gemini CLI, OpenCode y Copilot CLI: qué agentes de terminal existen y cómo probarlos | es + en | comparativa |
| 9 feb | Del pedido al equipo: partir una tarea grande entre varios agentes | es | paralelo |
| 16 feb | Bots que trabajan solos: rutinas con tope de gasto para tu repo | es | bots |
| 23 feb | Revisión mensual: qué entró por Search Console y qué se reescribe | — | — |

Las páginas de comparación, una por herramienta, van aparte del calendario (§8, «Páginas de
comparación en el sitio»): se escriben a medida que se lee cada repo, empezando por la app de
Claude Code y la de Codex.

## 8. Fuera del sitio (va primero)

Un dominio nuevo no rankea por contenido solo, y las IA que buscan en la web recomiendan lo que
nombran las listas, los foros y los repos. En orden de impacto:

1. **El repo de GitHub**: es la página de Dolphin con más autoridad. «About» con la frase fija
   («Dolphin, the desktop app for Claude Code, Codex and other coding agents, in parallel»),
   website `https://odolphin.tech`, topics (`claude-code`, `codex`, `ai-agents`,
   `coding-agents`, `git-worktree`, `desktop-app`, `electron`, `developer-tools`,
   `agent-orchestration`, `claude-code-gui`, `open-source`) y un link al blog en el README.
2. **Escribirles a los autores de las comparativas** que hoy salen para «best claude code gui» y
   «best codex gui» (las de dev.to de stravukarl, las de Medium, crystl.dev, la de autonomous.ai
   con alternativas a Conductor): un mensaje corto, con qué hace Dolphin distinto (el portón,
   Windows y Linux, MIT) y un link al repo. Pedir una fila, no una reseña.
3. **Show HN** («Show HN: Dolphin – open source desktop app to run Claude Code and Codex in
   parallel, each branch tested before review»), martes o miércoles a la mañana de EE. UU., con
   Nico contestando todo el día. El link va al repo.
4. **Reddit**: r/ClaudeAI, r/ClaudeCode, r/codex, r/ChatGPTCoding; r/LocalLLaMA sólo si hay algo
   de modelos locales (hoy no aplica: Dolphin corre CLIs de proveedores); r/devsarg y
   r/programacion en castellano. Contar el problema y la solución, no anunciar; un post por
   comunidad, separados por semanas.
5. **Posts propios en dev.to y Medium**: las guías en inglés, con `canonical_url` apuntando a
   odolphin.tech, y una propia de dev.to («I built an open source Conductor alternative for
   Windows and Linux»), que es el formato que esas listas citan.
6. **Product Hunt**: lanzamiento preparado (galería con las capturas reales, el video de la
   portada, primer comentario del autor), idealmente cuando la app salga firmada.
7. **Awesome-lists por PR**: `awesome-claude-code`, `awesome-ai-agents`, `awesome-ai-coding`,
   `awesome-electron`. Una línea honesta, en la sección que corresponda.
8. **Directorios**: openalternative.co (como alternativa a Conductor), alternativeto.net (en
   Conductor, Claude Code y Codex), There's An AI For That, Futurepedia, Toolify, LibHunt. Con la
   frase fija y el link al repo, para que el nombre quede atado a lo que es.
9. **Videos cortos** de los clips que ya existen (`public/carteles/`, `public/videos/`) en X y
   YouTube, con el link al post que explica lo mismo.

### Páginas de comparación en el sitio

Son las búsquedas que hoy no ganamos y las que más convierten. Una página por herramienta, con la
misma regla que la tabla de alternativas (cada dato sale de su sitio o su repo, con fecha, y la
columna propia también dice «no»), en `/blog/dolphin-vs-<herramienta>` y su versión en inglés:

| Orden | Contra | Por qué |
|---|---|---|
| 1 | App de escritorio de Claude Code | la búsqueda de marca más grande del cluster; ángulo: «si además usás Codex» |
| 2 | App de Codex | ídem del lado de OpenAI; ángulo: Linux y mezclar agentes |
| 3 | Nimbalyst | aparece en casi todas las listas de «best claude code gui» |
| 4 | Emdash | el open source más parecido; gana en Linear y Jira, y hay que decirlo |
| 5 | Tessera, Paradev, FleetCode, CloudCLI | salen en Product Hunt y GitHub para estas búsquedas; leer cada repo antes de escribir |

Nimbalyst, 1Code, Emdash, Claude Squad y las apps oficiales ya están en
`/blog/alternativas-a-conductor`; Tessera, Paradev, FleetCode y CloudCLI no, porque no se leyeron
todavía.

## 9. Lo que tiene que hacer Nico

- Dar de alta **Google Search Console** (propiedad de dominio, verificación por DNS en Cloudflare) y
  **Bing Webmaster Tools** (se puede importar desde Search Console; es donde buscan ChatGPT y
  Copilot); enviar `https://odolphin.tech/sitemap.xml` en los dos. IndexNow ya avisa solo al
  publicar; en Bing Webmaster se ve si llegó.
- Publicar con `npm run publicar` (pone `DOLPHIN_SITIO`; sin eso no salen canonical ni imágenes).
- Completar «About», topics y website del repo con la frase fija, y el link al blog en el README.
- Escribirles a los autores de las comparativas (§8.2): tiene que ser una persona.
- Show HN, Reddit y Product Hunt: tienen que salir de una persona, no de una cuenta de marca.
- Decidir si el autor de los posts firma como «Nico» (como está) o con nombre y apellido: el nombre
  completo suma confianza (E-E-A-T) en las comparaciones.

## 10. Cómo se mide

| Métrica | De dónde | Hoy | 3 meses | 6 meses |
|---|---|---|---|---|
| Páginas indexadas | Search Console | sin dato | todas las del sitemap | ídem |
| Impresiones orgánicas por mes | Search Console | sin dato | 5.000 | 25.000 |
| Clics orgánicos por mes | Search Console | sin dato | 300 | 1.500 |
| Búsquedas no de marca en top 10 | Search Console | 0 | 5 (las de castellano primero) | 15 |
| Visitas desde el blog que van a Descargar | panel de /admin (clics en Descargar) | sin dato | medir | 5 % |
| Estrellas en GitHub | GitHub | ver repo | +300 | +1.000 |
| Dominios que enlazan | Bing Webmaster / Search Console | casi 0 | 20 | 50 |

Los objetivos son de arranque: a las seis semanas se cambian por los que digan los datos.

## 11. Reglas para escribir un post

- **Cada dato de Dolphin se puede señalar**: en el código, en la doc (`src/lib/docs/paginas.ts`) o
  en las notas de versión (`docs/versiones/`). Si no está, no se escribe. El comentario de arriba
  de cada post dice de dónde sale lo que afirma.
- **Cada dato de otro producto sale de su sitio o su repo**, con la fecha en que se leyó, y la
  columna propia también dice «no».
- **Las imágenes de producto son capturas reales** (`public/capturas/`), nunca maquetas. Antes de
  usar una, mirarla entera: algunas viejas muestran nombres de proyectos privados.
- **Sin benchmarks inventados ni porcentajes de terceros** que no podamos reproducir.
- El título dice lo que la gente busca; la bajada contesta en dos oraciones; la descripción tiene
  140–160 caracteres.
- Primero el problema y cómo se resuelve sin Dolphin; después, cómo lo hace Dolphin. Un post que
  sólo sirve si instalás Dolphin no lo enlaza nadie.

## 12. Cómo se suma un post

1. Un archivo en `src/lib/blog/posts/<slug>.ts` (copiá uno: metadatos + bloques; los bloques son
   los de la doc más `imagen`).
2. Una línea en `TODOS` de `src/lib/blog/index.ts`.
3. `node scripts/imagenes-del-blog.mjs` para la tarjeta de compartir.
4. `npx tsc --noEmit && npm run build`: el post sale en `/blog/<slug>`, en el índice, en el RSS, en
   el sitemap y en `llms.txt` sin tocar nada más.
