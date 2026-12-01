// js/utils.js — utilidades compartidas

const HTML_ESCAPES = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;"
};

// Escapa texto del usuario antes de insertarlo en plantillas con innerHTML
// (sirve tanto para contenido de elementos como para valores de atributos).
export function escapeHtml(value) {
  if (value === null || value === undefined) return "";
  return String(value).replace(/[&<>"']/g, ch => HTML_ESCAPES[ch]);
}

// Las vistas reciben el elemento donde se pintan. También se acepta un id por compatibilidad.
export function resolveContainer(target) {
  return typeof target === "string" ? document.getElementById(target) : target;
}

// Aviso de error para acciones sin formulario propio (eliminar, pausar, etc.)
export function notifyError(err) {
  alert(err?.message || "Ocurrió un error. Inténtalo de nuevo.");
}

// Fecha de hoy "AAAA-MM-DD" en la hora del dispositivo. toISOString() usa UTC y, de noche en Colombia (UTC-5), ya devuelve el día siguiente.
export function todayLocal(date = new Date()) {
  const pad = (n) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

// "2026-11-03" -> "3 nov". Se arma con partes numéricas para que la zona horaria no mueva el día.
export function formatShortDate(isoDate) {
  const [year, month, day] = String(isoDate || "").split("-").map(Number);
  if (!year || !month || !day) return escapeHtml(isoDate);
  return new Date(year, month - 1, day).toLocaleDateString("es-CO", { day: "numeric", month: "short" }).replace(" de ", " ").replace(".", "");
}
