#!/usr/bin/env node
// Le avisa a los buscadores que usan IndexNow (Bing, que es donde buscan ChatGPT y Copilot, y
// también Yandex, Seznam y Naver) que el sitio cambió, con todas las direcciones del sitemap del
// export. Google no usa IndexNow: para Google está el sitemap y Search Console.
//
//   node scripts/indexnow.mjs [--sitio https://odolphin.tech] [--prueba]
//
// Lo corre `scripts/publicar.mjs` después de subir, y no corta nada si falla: es un aviso, no una
// condición para publicar. La clave es pública a propósito: IndexNow comprueba que el sitio es
// nuestro bajando `/<clave>.txt`, que está en public/ y sale en el export.

import { readdirSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const raiz = fileURLToPath(new URL("..", import.meta.url));
const args = process.argv.slice(2);
const valor = (nombre, defecto) => {
  const i = args.indexOf(`--${nombre}`);
  return i >= 0 && args[i + 1] ? args[i + 1] : defecto;
};
const sitio = valor("sitio", "https://odolphin.tech").replace(/\/$/, "");
const prueba = args.includes("--prueba");

const clave = readdirSync(`${raiz}public`).find((a) => /^[a-f0-9]{32}\.txt$/.test(a))?.replace(/\.txt$/, "");
if (!clave) {
  console.error("  IndexNow: no hay clave en public/ (un <32 hex>.txt con la clave adentro).");
  process.exit(1);
}

const sitemap = readFileSync(`${raiz}out/sitemap.xml`, "utf8");
const direcciones = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]).filter((u) => u.startsWith(sitio));
if (direcciones.length === 0) {
  console.error(`  IndexNow: el sitemap de out/ no tiene direcciones de ${sitio}. ¿Se construyó con DOLPHIN_SITIO?`);
  process.exit(1);
}

const cuerpo = { host: new URL(sitio).host, key: clave, keyLocation: `${sitio}/${clave}.txt`, urlList: direcciones };
if (prueba) {
  console.log(`  IndexNow (ensayo): ${direcciones.length} direcciones, clave en ${cuerpo.keyLocation}. No se mandó nada.`);
  process.exit(0);
}

const respuesta = await fetch("https://api.indexnow.org/indexnow", {
  method: "POST",
  headers: { "Content-Type": "application/json; charset=utf-8" },
  body: JSON.stringify(cuerpo),
});
// 200 y 202 son «recibido»; 403 es que la clave no se pudo bajar del sitio (¿se publicó?).
if (respuesta.status === 200 || respuesta.status === 202) {
  console.log(`  IndexNow: ${direcciones.length} direcciones avisadas (${respuesta.status}).`);
} else {
  console.error(`  IndexNow contestó ${respuesta.status}: ${(await respuesta.text()).slice(0, 200)}`);
  process.exit(1);
}
