/**
 * Texto estático por ruta, escrito dentro de `<div id="root">` en el build.
 *
 * Los lectores web de los asistentes (Claude, ChatGPT, Perplexity) y algunos
 * buscadores descargan el HTML sin ejecutar JavaScript y se quedan con el texto
 * del cuerpo. Con un `#root` vacío no encontraban ni un precio: el único rastro
 * era el JSON-LD, que va en un `<script>` y esos lectores descartan.
 *
 * No es SSR ni hidratación: `createRoot` (main.tsx) vacía el contenedor al
 * montar y pinta la app encima, así que esto no tiene que coincidir con el
 * árbol de React. Mientras el JS carga va oculto con una regla de
 * `index.html` (`.seo-static`), que `<noscript>` revierte. Se oculta por
 * hoja de estilos y no con `hidden` ni `style="display:none"`: los
 * extractores de texto (Readability y compañía) sí miran esos dos y tirarían
 * el bloque entero.
 *
 * Mismas reglas que `jsonld.ts`: solo castellano y **ningún dato inventado** —
 * todo sale de `src/data`, `es.ts` y `routes.ts`. Lo que aparece aquí es lo
 * mismo que la app enseña en esa ruta, no texto escrito para bots.
 */

import { es } from "../i18n/ui/es";
import { ACTIVITIES, LEVEL_LABELS, type Activity } from "../data/activities";
import { TARIFFS, type Tariff } from "../data/tariffs";
import { LEVELS } from "../data/levels";
import { bookingHref } from "../data/booking";
import { EMAIL, PHONE } from "./jsonld";
import { findRoute } from "./routes";

/** Escapa texto para el cuerpo HTML y quita las `**negritas**` de los diccionarios. */
function text(value: string): string {
  return value
    .replace(/\*\*/g, "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function list(items: string[]): string {
  return `<ul>${items.map((i) => `<li>${i}</li>`).join("")}</ul>`;
}

function paragraphs(content: string | string[]): string {
  const lines = Array.isArray(content) ? content : [content];
  return lines.map((l) => `<p>${text(l)}</p>`).join("");
}

/** "64€ / hora" — mismo formato que `formatPrice`. */
function price(t: Tariff): string {
  return t.priceNote ? `${t.price} ${t.priceNote}` : t.price;
}

function tariffsOf(slug: string): Tariff[] {
  return TARIFFS.filter((t) => t.slug === slug);
}

/** Una línea por fila de tarifa: "Safari 3h: 180€ (extra 5€ / persona y hora, Máximo 6 personas)". */
function tariffLine(t: Tariff): string {
  const extra = t.extra ? `extra ${t.extra}, ` : "";
  return text(`${t.title}: ${price(t)} (${extra}${t.maxPeople})`);
}

function tariffTable(): string {
  const head = [es.tarifas.colExperience, es.tarifas.colPrice, es.tarifas.colExtra]
    .map((c) => `<th>${text(c)}</th>`)
    .join("");
  const rows = TARIFFS.map(
    (t) =>
      `<tr><td><a href="${bookingHref(t)}">${text(t.title)}</a></td>` +
      `<td>${text(price(t))}</td>` +
      `<td>${text(t.extra ?? "—")} · ${text(t.maxPeople)}</td></tr>`,
  ).join("");
  return (
    `<table><thead><tr>${head}</tr></thead><tbody>${rows}</tbody></table>` +
    `<p>${text(es.tarifas.includes)}</p><p>${text(es.tarifas.note)}</p>`
  );
}

/** Resumen de una experiencia para listados: nombre enlazado, niveles, aforo y precios. */
function activityItem(a: Activity): string {
  const levels = a.levels.map((l) => LEVEL_LABELS[l]).join(", ");
  const prices = tariffsOf(a.slug).map((t) => `${t.title} ${price(t)}`).join(" · ");
  return (
    `<a href="${bookingHref(a)}">${text(a.title)}</a> — ` +
    text(`${a.summary.duration} · ${a.summary.people} personas · ${levels} · ${prices}`)
  );
}

function catalogue(): string {
  return `<h2>Experiencias</h2>${list(ACTIVITIES.map(activityItem))}`;
}

function experience(a: Activity): string {
  const levels = a.levels.map((l) => LEVEL_LABELS[l]).join(", ");
  const features = a.features
    .map((f) => `<h3>${text(f.title)}</h3>${paragraphs(f.desc)}`)
    .join("");
  const info = a.info
    .map((i) => `<h3>${text(i.label)}</h3>${paragraphs(i.content)}`)
    .join("");
  return (
    (a.subtitle ? `<p>${text(a.subtitle)}</p>` : "") +
    list([
      text(`Duración: ${a.summary.duration}`),
      text(`Personas: ${a.summary.people}`),
      text(`Niveles: ${levels}`),
    ]) +
    `<h2>Precio</h2>${list(tariffsOf(a.slug).map(tariffLine))}` +
    `<p><a href="/tarifas">Todas las tarifas</a></p>` +
    features +
    info +
    `<h2>${text(a.cta.headline)}</h2><p>${text(a.cta.subline)}</p>` +
    `<p><a href="${bookingHref(a)}">${text(a.cta.buttonText)}</a></p>`
  );
}

function faq(): string {
  return Object.values(es.faq.items)
    .map((item) => `<h2>${text(item.q)}</h2>${paragraphs(item.a)}`)
    .join("");
}

function levels(): string {
  const rows = LEVELS.map(
    (l) =>
      `<tr><td>${text(l.code)}</td><td>${text(l.description)}</td>` +
      `<td>${text(l.reference)}</td><td>${text(LEVEL_LABELS[l.tier])}</td></tr>`,
  ).join("");
  return (
    `<table><thead><tr><th>Código</th><th>${text(es.niveles.colDescription)}</th>` +
    `<th>${text(es.niveles.colReference)}</th><th>${text(es.niveles.colLevel)}</th></tr></thead>` +
    `<tbody>${rows}</tbody></table>` +
    `<h2>${text(es.niveles.matchTitle)}</h2>${catalogue()}`
  );
}

/** Cuerpo propio de cada ruta, además del titular y la descripción comunes. */
function contentFor(path: string): string {
  if (path === "/" || path === "/reservas") return catalogue();
  if (path === "/tarifas") return tariffTable();
  if (path === "/faq") return faq();
  if (path === "/niveles") return levels();
  if (path.startsWith("/reservas/")) {
    const slug = path.slice("/reservas/".length);
    const activity = ACTIVITIES.find((a) => a.slug === slug);
    return activity ? experience(activity) : "";
  }
  return "";
}

const NAV: [string, string][] = [
  ["/", "Inicio"],
  ["/reservas", "Reservas"],
  ["/tarifas", "Tarifas"],
  ["/niveles", "Niveles"],
  ["/nosotros", "Nosotros"],
  ["/faq", "Preguntas frecuentes"],
];

/**
 * HTML del bloque estático de una ruta, o `null` si la ruta no está en
 * `ROUTES`. El titular es el `<title>` sin la coletilla "| Kaiten…", que ya
 * va en el `<head>`.
 */
export function staticBodyFor(path: string): string | null {
  const route = findRoute(path);
  if (!route) return null;

  const heading = route.title.replace(/\s*[|—]\s*Kaiten.*$/, "") || "Kaiten";
  const nav = NAV.map(([href, label]) => `<a href="${href}">${label}</a>`).join(" · ");

  return (
    `<div class="seo-static">` +
    `<header><p>Kaiten — escuela de esquí en Baqueira Beret</p><nav>${nav}</nav></header>` +
    `<main><h1>${text(heading)}</h1><p>${text(route.description)}</p>${contentFor(path)}</main>` +
    `<footer><p>Contacto: <a href="tel:${PHONE}">${PHONE}</a> · ` +
    `<a href="mailto:${EMAIL}">${EMAIL}</a> · Punto de encuentro: Baqueira 1800, ` +
    `a la salida del telecabina</p></footer>` +
    `</div>`
  );
}
