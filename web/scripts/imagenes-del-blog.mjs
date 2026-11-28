#!/usr/bin/env node
// Arma la tarjeta de compartir de cada post (public/blog/compartir/<slug>.png, 1200×630): el
// título del post sobre el negro de la app y la captura del post asomando abajo, como og.png
// (scripts/imagen-para-compartir.mjs). Es lo que se ve al pegar el link en X, LinkedIn, Slack o
// WhatsApp, y Google la puede usar en Discover.
//
//   node scripts/imagenes-del-blog.mjs            # sólo las que faltan
//   node scripts/imagenes-del-blog.mjs --todas    # las rehace todas
//
// Se corre a mano al sumar un post; los PNG quedan commiteados (el build no los regenera). Lee los
// posts de src/lib/blog/posts/*.ts con una expresión regular y no importándolos: son TypeScript y
// este script corre con node pelado.

import { existsSync, mkdirSync, readdirSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const raiz = fileURLToPath(new URL("..", import.meta.url));
const POSTS = `${raiz}src/lib/blog/posts/`;
const SALIDA = `${raiz}public/blog/compartir/`;
const ANCHO = 1200;
const ALTO = 630;
const todas = process.argv.includes("--todas");

/** El primer valor de texto de una propiedad: `titulo: "…"`. */
function campo(fuente, nombre) {
  const m = new RegExp(`\\n  ${nombre}: "((?:[^"\\\\]|\\\\.)*)"`).exec(fuente);
  return m ? JSON.parse(`"${m[1]}"`) : undefined;
}

function escaparXml(texto) {
  return texto.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

/** Parte el título en renglones de a lo sumo `max` caracteres, sin cortar palabras. */
function renglones(texto, max) {
  const salida = [];
  let actual = "";
  for (const palabra of texto.split(" ")) {
    if ((actual + " " + palabra).trim().length > max && actual) {
      salida.push(actual);
      actual = palabra;
    } else actual = (actual + " " + palabra).trim();
  }
  if (actual) salida.push(actual);
  return salida;
}

mkdirSync(SALIDA, { recursive: true });

for (const archivo of readdirSync(POSTS).filter((a) => a.endsWith(".ts"))) {
  const fuente = readFileSync(`${POSTS}${archivo}`, "utf8");
  const slug = campo(fuente, "slug");
  const titulo = campo(fuente, "tituloCorto") ?? campo(fuente, "titulo");
  const captura = /\n    src: "([^"]+)"/.exec(fuente)?.[1];
  if (!slug || !titulo || !captura) {
    console.error(`  ${archivo}: no encontré slug, título o captura`);
    process.exitCode = 1;
    continue;
  }
  const destino = `${SALIDA}${slug}.png`;
  if (existsSync(destino) && !todas) continue;

  // Hasta tres renglones de 52 px; si no entra, el cuerpo baja a 44.
  let cuerpo = 54;
  let lineas = renglones(titulo, 34);
  if (lineas.length > 3) {
    cuerpo = 46;
    lineas = renglones(titulo, 40);
  }
  const alto = Math.round(cuerpo * 1.12);
  const arriba = 150;
  const texto = Buffer.from(`
<svg width="${ANCHO}" height="${ALTO}" xmlns="http://www.w3.org/2000/svg">
  <style>.t { font-family: 'Segoe UI', 'Helvetica Neue', Arial, sans-serif; fill: #f7f8f8; }</style>
  <text x="64" y="86" class="t" font-size="22" font-weight="600" fill-opacity="0.62">Dolphin · Blog</text>
  ${lineas
    .map((l, i) => `<text x="64" y="${arriba + i * alto}" class="t" font-size="${cuerpo}" font-weight="600" letter-spacing="-1">${escaparXml(l)}</text>`)
    .join("\n  ")}
  <text x="${ANCHO - 64}" y="86" class="t" font-size="20" text-anchor="end" fill-opacity="0.5">odolphin.tech</text>
</svg>`);

  // La captura entra por abajo, a lo ancho, con las esquinas de arriba redondeadas y cortada por el
  // borde: se lee como «la app sigue», no como una miniatura pegada.
  const desdeArriba = arriba + lineas.length * alto + 8;
  const visible = ALTO - desdeArriba;
  const anchoCaptura = ANCHO - 128;
  const base = await sharp(`${raiz}public${captura}`).resize({ width: anchoCaptura }).toBuffer({ resolveWithObject: true });
  const altoCaptura = Math.min(base.info.height, visible);
  const recorte = await sharp(base.data)
    .extract({ left: 0, top: 0, width: anchoCaptura, height: altoCaptura })
    .composite([
      {
        input: Buffer.from(
          `<svg width="${anchoCaptura}" height="${altoCaptura}"><rect width="${anchoCaptura}" height="${altoCaptura + 40}" rx="16" ry="16"/></svg>`,
        ),
        blend: "dest-in",
      },
    ])
    .png()
    .toBuffer();

  await sharp({ create: { width: ANCHO, height: ALTO, channels: 4, background: "#07090c" } })
    .composite([
      { input: recorte, left: 64, top: ALTO - altoCaptura },
      { input: texto, left: 0, top: 0 },
    ])
    .png({ compressionLevel: 9, palette: true, quality: 90 })
    .toFile(destino);
  console.log(`  ${slug}.png`);
}
