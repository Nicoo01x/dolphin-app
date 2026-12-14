# Dolphin

Dolphin es un entorno para trabajar con agentes de código: espacios de trabajo, agentes en terminal
y en chat, sesiones sin proyecto, cambios, navegador y automatizaciones. Está en castellano y
pensado para correr en Windows sin Docker. Este archivo cuenta cómo levantarlo.

## Cómo levantarlo en Windows

### Qué hace falta

- [bun](https://bun.sh) 1.4.5 o más nuevo.
- Git.
- PostgreSQL 18 corriendo como servicio en `localhost:5432`, con el usuario `postgres` en
  autenticación `trust` para conexiones locales (`pg_hba.conf`). No hace falta Docker: un proxy
  local hace de Neon.
- Los agentes que quieras usar, instalados y en el `PATH` (Claude Code, Codex, OpenCode…). El
  selector de modelos muestra atenuados los que no encuentra.

### La primera vez

```sh
bun install
bun run dolphin:setup
```

`dolphin:setup` crea `.env` desde `.env.local.example` con los puertos locales, crea la base
`dolphin` (en UTC, como Neon), corre las migraciones, siembra la cuenta de desarrollo
(`packages/auth/src/seed-dev.ts`), renombra la organización y los estados del tablero a Dolphin,
abre todas las funciones pagas y deja el chat como forma de abrir los agentes. Se puede volver a
correr: no pisa nada que ya esté.

Opciones: `--base 47100` (primer puerto), `--database dolphin`, `--pg-port 5432`.

### Todos los días

```sh
bun run dolphin:dev    # proxy de la base → API → relay → app de escritorio
bun run dolphin:stop   # desde otra terminal, o Ctrl+C en la primera
```

| Servicio | Puerto |
| --- | --- |
| Proxy de la base (Neon local) | 47110 |
| API | 47101 |
| Vite del escritorio | 47105 |
| Relay | 47113 |
| CDP del renderer | 9333 (`DOLPHIN_CDP_PORT=off` lo apaga) |

La primera vez la app pide entrar: usá la cuenta que sembró `dolphin:setup`.
`bun run dolphin:check-login` prueba ese login contra la API local y muestra solo los códigos de
respuesta.

`dolphin:stop` solo frena los procesos que anotó `dolphin:dev` en
`dolphin-dev-data/dolphin-dev.json`; no toca ningún otro `node.exe` ni `bun.exe` de la máquina.

### Probar la interfaz sin tocarla a mano

`bun scripts/dolphin/cdp.ts` habla con el renderer por CDP: `eval "<js>"`, `shot <archivo.png>`,
`click "<texto>"`, `type "<texto>"`, `key Enter|Escape|Tab|ArrowUp…`, `console`.

## Lo que todavía no anda

- Automatizaciones: la máquina tiene que estar registrada como host de la organización. Se activa
  desde Ajustes → Acceso remoto.
- La prueba `animation-guard` de `apps/desktop` falla en Windows con `EMFILE` (abre demasiados
  archivos a la vez); en Linux y en la CI pasa.
