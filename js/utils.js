/** Aluna Inventory: utilidades de formato y DOM. */
"use strict";

import { show } from "./count.js";

/**
 * Convierte un valor a número; devuelve 0 si no es válido.
 * @param {*} v
 * @returns {number}
 */
function num(v) {
  const n = parseFloat(v);
  return isNaN(n) ? 0 : n;
}
/**
 * Formatea un número para mostrarlo en pantalla.
 * @param {number} n
 * @returns {string}
 */
function fmt(n) {
  if (!isFinite(n)) n = 0;
  const r = Math.round(n * 1000) / 1000;
  return String(r);
}
/**
 * Fecha en formato ISO (YYYY-MM-DD).
 * @param {Date} d
 * @returns {string}
 */
function isoDate(d) {
  return (
    d.getFullYear() +
    "-" +
    String(d.getMonth() + 1).padStart(2, "0") +
    "-" +
    String(d.getDate()).padStart(2, "0")
  );
}
/**
 * Hora en formato 24 h (HH:MM).
 * @param {Date} d
 * @returns {string}
 */
function hhmm(d) {
  return String(d.getHours()).padStart(2, "0") + ":" + String(d.getMinutes()).padStart(2, "0");
}

const DIAS_SEMANA = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"];
const MESES = [
  "enero",
  "febrero",
  "marzo",
  "abril",
  "mayo",
  "junio",
  "julio",
  "agosto",
  "septiembre",
  "octubre",
  "noviembre",
  "diciembre",
];
/**
 * Fecha larga en español a partir de una fecha ISO.
 * @param {string} iso
 * @returns {string}
 */
function fechaLarga(iso) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || "");
  if (!m) return iso || "Sin fecha";
  const d = new Date(+m[1], +m[2] - 1, +m[3]);
  const dia = DIAS_SEMANA[d.getDay()];
  return (
    dia.charAt(0).toUpperCase() +
    dia.slice(1) +
    " " +
    d.getDate() +
    " de " +
    MESES[d.getMonth()] +
    " de " +
    d.getFullYear()
  );
}

/**
 * Convierte una hora 24 h a formato 12 h.
 * @param {*} hhmm
 * @returns {string}
 */
function hora12(hhmm) {
  const m = /^(\d{1,2}):(\d{2})/.exec(hhmm || "");
  if (!m) return hhmm || "";
  let h = parseInt(m[1], 10);
  const ap = h >= 12 ? "pm" : "am";
  h = h % 12;
  if (h === 0) h = 12;
  return h + ":" + m[2] + " " + ap;
}
/**
 * Escapa texto para insertarlo en HTML.
 * @param {string} s
 * @returns {string}
 */
function esc(s) {
  return String(s == null ? "" : s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}
/**
 * Muestra un aviso breve en pantalla.
 * @param {string} msg
 * @returns {void}
 */
function toast(msg) {
  const t = document.getElementById("toast");
  t.textContent = msg;
  t.classList.add("show");
  clearTimeout(toast._t);
  toast._t = setTimeout(() => t.classList.remove("show"), 2600);
}

/**
 * Indica si el plugin nativo de impresión está disponible.
 * @returns {boolean}
 */
function hasCapPrintSheet() {
  try {
    var C = window.Capacitor;
    return !!(C && C.Plugins && C.Plugins.PrintSheet && C.Plugins.PrintSheet.print);
  } catch (e) {
    return false;
  }
}
/**
 * Imprime la hoja con el diálogo nativo del sistema.
 * @param {string} jobName
 * @returns {void}
 */
function printSheetNative(jobName) {
  if (hasCapPrintSheet()) {
    var p = window.Capacitor.Plugins.PrintSheet.print(jobName ? { jobName: jobName } : undefined);
    if (p && p.catch)
      p.catch(function () {
        toast("No se pudo abrir la impresión");
      });
  } else {
    window.print();
  }
}

export {
  num,
  fmt,
  isoDate,
  hhmm,
  fechaLarga,
  hora12,
  esc,
  toast,
  hasCapPrintSheet,
  printSheetNative,
  DIAS_SEMANA,
  MESES,
};
