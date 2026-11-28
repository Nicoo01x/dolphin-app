/**
 * La página que se está viendo, pasada a Markdown: lo que muestra la vista «Agente» del pie, para
 * que un agente (o quien quiera pegarla en un chat) tenga el mismo contenido sin el diseño.
 *
 * Recorre el DOM en orden de lectura y se queda con lo que una persona lee: títulos, párrafos,
 * listas, enlaces, imágenes con su texto alternativo, código y las preguntas. Lo que no se lee no
 * entra: lo marcado `aria-hidden`, lo que no se dibuja (`display: none`, como la versión de celular
 * de una sección cuando se mira en escritorio), los scripts y los dibujos SVG. El texto «solo para
 * lectores de pantalla» sí entra, porque es contenido: el titular completo, el valor de una cifra.
 */
const SALTEAR = new Set(["SCRIPT", "STYLE", "NOSCRIPT", "SVG", "VIDEO", "TEMPLATE", "IFRAME", "CANVAS"]);
const BLOQUES = new Set(["P", "DIV", "SECTION", "ARTICLE", "HEADER", "FOOTER", "NAV", "MAIN", "UL", "OL", "LI", "BLOCKQUOTE", "FIGURE", "FIGCAPTION", "DETAILS", "SUMMARY", "H1", "H2", "H3", "H4", "H5", "H6", "PRE", "TABLE", "TR"]);

function absoluta(href: string): string {
  try {
    return new URL(href, window.location.href).href;
  } catch {
    return href;
  }
}

function seVe(el: Element): boolean {
  if (el.getAttribute("aria-hidden") === "true" || el.hasAttribute("hidden")) return false;
  // Los selectores (sistema, Persona / Agente) son controles, no contenido.
  if (el.getAttribute("role") === "radiogroup") return false;
  const estilo = window.getComputedStyle(el);
  return estilo.display !== "none" && estilo.visibility !== "hidden";
}

/** El texto en línea de un elemento, con enlaces, código y énfasis en Markdown. */
function enLinea(nodo: Node): string {
  if (nodo.nodeType === Node.TEXT_NODE) return (nodo.textContent ?? "").replace(/\s+/g, " ");
  if (nodo.nodeType !== Node.ELEMENT_NODE) return "";
  const el = nodo as Element;
  if (SALTEAR.has(el.tagName.toUpperCase()) || !seVe(el)) return "";
  const adentro = Array.from(el.childNodes).map(enLinea).join("");
  switch (el.tagName) {
    case "A": {
      const href = el.getAttribute("href");
      const texto = adentro.trim();
      return href && texto ? `[${texto}](${absoluta(href)})` : adentro;
    }
    case "CODE":
      return adentro.trim() ? `\`${adentro.trim()}\`` : "";
    case "STRONG":
    case "B":
      return adentro.trim() ? `**${adentro.trim()}**` : "";
    case "EM":
    case "I":
      return adentro.trim() ? `*${adentro.trim()}*` : "";
    case "IMG": {
      const alt = el.getAttribute("alt");
      const src = el.getAttribute("src");
      return alt && src ? `![${alt}](${absoluta(src)})` : "";
    }
    case "BR":
      return "\n";
    default: {
      // Un renglón propio (un span en bloque dentro de un título, por ejemplo) se separa con un
      // espacio: si no, «a la vez.» y «Cada uno» quedarían pegados.
      const d = window.getComputedStyle(el).display;
      return /^(block|flex|grid|list-item|table)/.test(d) ? ` ${adentro} ` : adentro;
    }
  }
}

function tieneBloques(el: Element): boolean {
  return Array.from(el.children).some((h) => BLOQUES.has(h.tagName) && seVe(h));
}

function bloques(el: Element, salida: string[], profundidadDeLista = 0): void {
  if (SALTEAR.has(el.tagName.toUpperCase()) || !seVe(el)) return;
  const linea = (t: string) => {
    const limpio = t.replace(/[ \t]+/g, " ").replace(/ *\n */g, "\n").trim();
    if (limpio) salida.push(limpio);
  };
  const etiqueta = el.tagName;
  if (/^H[1-6]$/.test(etiqueta)) {
    linea(`${"#".repeat(Number(etiqueta[1]))} ${enLinea(el).replace(/\s+/g, " ").trim()}`);
    return;
  }
  if (etiqueta === "PRE") {
    salida.push("```\n" + (el.textContent ?? "").trim() + "\n```");
    return;
  }
  if (etiqueta === "DETAILS") {
    const resumen = el.querySelector(":scope > summary");
    if (resumen) linea(`### ${enLinea(resumen).trim()}`);
    for (const hijo of Array.from(el.children)) {
      if (hijo.tagName !== "SUMMARY") {
        // Cerrado, el contenido no se dibuja, pero es la respuesta: entra igual.
        for (const p of Array.from(hijo.querySelectorAll("p, li"))) linea(enLinea(p));
        if (!hijo.querySelector("p, li")) linea(enLinea(hijo));
      }
    }
    return;
  }
  if (etiqueta === "UL" || etiqueta === "OL") {
    Array.from(el.children).forEach((li, i) => {
      if (li.tagName !== "LI" || !seVe(li)) return;
      const marca = etiqueta === "OL" ? `${i + 1}.` : "-";
      const sangria = "  ".repeat(profundidadDeLista);
      if (tieneBloques(li)) {
        const sub: string[] = [];
        for (const hijo of Array.from(li.childNodes)) {
          if (hijo.nodeType === Node.ELEMENT_NODE) bloques(hijo as Element, sub, profundidadDeLista + 1);
          else linea(enLinea(hijo));
        }
        const texto = sub.join(" ").trim();
        if (texto) salida.push(`${sangria}${marca} ${texto}`);
      } else {
        const texto = enLinea(li).trim();
        if (texto) salida.push(`${sangria}${marca} ${texto}`);
      }
    });
    return;
  }
  if (!tieneBloques(el)) {
    linea(enLinea(el));
    return;
  }
  // Un contenedor: sus bloques, y el texto suelto entre ellos como párrafos propios.
  let suelto = "";
  for (const hijo of Array.from(el.childNodes)) {
    if (hijo.nodeType === Node.ELEMENT_NODE && BLOQUES.has((hijo as Element).tagName)) {
      linea(suelto);
      suelto = "";
      bloques(hijo as Element, salida, profundidadDeLista);
    } else {
      suelto += enLinea(hijo);
    }
  }
  linea(suelto);
}

export function markdownDeLaPagina(raiz: Element): string {
  const salida: string[] = [];
  bloques(raiz, salida);
  // Sin repetidos seguidos (el mismo título en dos versiones de una sección, por ejemplo).
  const unico = salida.filter((t, i) => t !== salida[i - 1]);
  return unico.join("\n\n") + "\n";
}
