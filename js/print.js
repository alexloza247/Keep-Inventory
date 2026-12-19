/** Aluna Inventory: hoja de inventario para imprimir. */
"use strict";

import { EXPLOSION_PRODUCTS, FLAVORS, PRODUCTS } from "./data.js";
import { esc, fmt, num } from "./utils.js";
import {
  boxesFlavorPart,
  boxesOfTypePart,
  difOf,
  explosionOf,
  flavorCellValue,
  invTotal,
  partTotal,
  partialFlavorPart,
  partialsOfTypePart,
  vaciasTotal,
} from "./calc.js";
import { printCols } from "./config.js";

/**
 * HTML de la hoja de inventario para imprimir.
 * @param {Object} rec
 * @returns {string}
 */
function printSheetHtml(rec) {
  const hdr = rec.header || {};

  const z = (v) => {
    const s = fmt(v);
    return s === "0" ? "" : s;
  };
  const kOf = (pid) => z(num(rec.kardex && rec.kardex[pid]));
  const flVal = (pid, code) => z(num(flavorCellValue(rec, pid, code)));

  const cajaCells = (mainPid, extraPid, extraIdx, flavs) => {
    const list = flavs || FLAVORS;
    return list
      .map((f, i) => {
        let boxes = [1, 2].reduce((a, part) => a + boxesFlavorPart(rec, mainPid, part, f.code), 0);
        let partials = [1, 2].reduce(
          (a, part) => a + partialFlavorPart(rec, mainPid, part, f.code),
          0
        );
        if (i === extraIdx) {
          const extraFull = [1, 2].reduce(
            (a, part) =>
              a + boxesOfTypePart(rec, extraPid, part) - partialsOfTypePart(rec, extraPid, part),
            0
          );
          const extraPart = [1, 2].reduce(
            (a, part) => a + partialsOfTypePart(rec, extraPid, part),
            0
          );
          boxes += extraFull;
          partials += extraPart;
        }
        if (boxes === 0 && partials === 0) return '<td class="num"></td>';
        return '<td class="num">' + (partials > 0 ? boxes + "-" + partials : boxes) + "</td>";
      })
      .join("");
  };
  const wT = [23, 7].concat(Array(13).fill(3.31)).concat([5, 7, 8, 7]);

  const wI = [23, 7, 40, 8, 7.5, 8, 6.5];

  const wP = [34, 8, 14, 11, 11, 11, 11];
  let h = '<div class="psheet">';

  h +=
    '<table class="phead"><tr>' +
    '<td style="width:38%"><b>SUCURSAL:</b> ' +
    esc(hdr.sucursal || "") +
    "</td>" +
    '<td style="width:38%"><b>TURNO:</b> ' +
    esc(hdr.turno || "") +
    "</td>" +
    '<td class="plogo" rowspan="2"><svg width="58" height="46" viewBox="0 0 100 78" xmlns="http://www.w3.org/2000/svg"><polygon points="3,3 97,3 50,75" fill="none" stroke="#000" stroke-width="2"/><text x="50" y="20" text-anchor="middle" font-size="10" font-weight="bold" font-family="Arial,sans-serif">FANATICOS</text><text x="50" y="33" text-anchor="middle" font-size="8" font-family="Arial,sans-serif">DE LA</text><text x="50" y="50" text-anchor="middle" font-size="12" font-weight="bold" font-family="Arial,sans-serif">PIZZA</text></svg><div class="pupd">Actualizado Junio 2025 Op</div></td></tr>' +
    "<tr><td><b>FECHA:</b> " +
    esc(hdr.fecha || "") +
    "</td><td><b>HORA:</b> " +
    esc(hdr.hora || "") +
    "</td></tr></table>";

  h +=
    '<table class="ptable">' +
    printCols(wT) +
    "<tr><th>PRODUCTOS</th><th>UM</th>" +
    "<th></th>".repeat(17) +
    "</tr>" +
    '<tr class="band"><th>CAJAS</th><th>UM</th>' +
    "<th></th>".repeat(17) +
    "</tr>";
  PRODUCTS.filter((p) => p.sec === "CAJAS").forEach((p) => {
    const cells =
      p.id === "caja-familiar-qp"
        ? cajaCells("tortilla-familiar", "tortilla-sarten", 12, FLAVORS.slice(0, 12))
        : cajaCells("tortilla-chica", "tortilla-canelo", 6, FLAVORS.slice(0, 12));
    h +=
      '<tr><td class="pn">' +
      esc(p.name) +
      '</td><td class="um">' +
      esc(p.um) +
      "</td>" +
      cells +
      '<td class="num"></td><td class="num">' +
      z(vaciasTotal(rec, p.id)) +
      '</td><td class="num">' +
      z(invTotal(rec, p.id)) +
      '</td><td class="num">' +
      kOf(p.id) +
      '</td><td class="num">' +
      fmt(difOf(rec, p.id)) +
      "</td></tr>";
  });
  h += "</table>";

  h +=
    '<table class="ptable">' +
    printCols(wT) +
    '<tr class="band"><th>TORTILLAS</th><th>UM</th>' +
    FLAVORS.map((f) => "<th>" + f.code + "</th>").join("") +
    "<th>DEV</th><th>INV</th><th>KARDEX</th><th>DIF</th></tr>";
  PRODUCTS.filter((p) => p.sec === "TORTILLAS").forEach((p) => {
    h +=
      '<tr><td class="pn">' +
      esc(p.name) +
      '</td><td class="um">' +
      esc(p.um) +
      "</td>" +
      FLAVORS.map((f) => '<td class="num">' + flVal(p.id, f.code) + "</td>").join("") +
      '<td class="num">' +
      z(num(rec.devmer && rec.devmer[p.id])) +
      '</td><td class="num"><b>' +
      z(invTotal(rec, p.id)) +
      '</b></td><td class="num">' +
      kOf(p.id) +
      '</td><td class="num">' +
      fmt(difOf(rec, p.id)) +
      "</td></tr>";
  });
  h += "</table>";

  h +=
    '<table class="ptable">' +
    printCols(wI) +
    '<tr class="band"><th>INGREDIENTES</th><th>UM</th><th></th><th>Dev/Mer</th><th>INV.</th><th>KARDEX</th><th>DIF/ T</th></tr>';
  PRODUCTS.filter((p) => p.sec === "INGREDIENTES").forEach((p) => {
    const inv = invTotal(rec, p.id);

    const exKey = EXPLOSION_PRODUCTS[p.id];
    const exVal = exKey ? num(explosionOf(rec)[exKey]) : 0;
    h +=
      '<tr><td class="pn">' +
      esc(p.name) +
      '</td><td class="um">' +
      esc(p.um) +
      "</td>" +
      '<td><span style="display:inline-block;width:33%;text-align:center">' +
      z(partTotal(rec, p.id, 1)) +
      '</span><span style="display:inline-block;width:33%;text-align:center">' +
      z(partTotal(rec, p.id, 2)) +
      '</span><span style="display:inline-block;width:33%;text-align:center">' +
      (exKey ? fmt(exVal) : "") +
      "</span></td>" +
      '<td class="num">' +
      z(num(rec.devmer && rec.devmer[p.id])) +
      '</td><td class="num"><b>' +
      z(inv) +
      '</b></td><td class="num">' +
      kOf(p.id) +
      '</td><td class="num">' +
      fmt(difOf(rec, p.id)) +
      "</td></tr>";
  });
  h += "</table>";

  /**
   * Tabla de dos secciones lado a lado para la hoja impresa.
   * @param {string} sec
   * @param {string} title
   * @param {string} invLabel
   * @param {string} kardLabel
   * @returns {*}
   */
  function pairTable(sec, title, invLabel, kardLabel) {
    let t =
      '<table class="ptable">' +
      printCols(wP) +
      '<tr class="band"><th>' +
      title +
      "</th><th>UM</th><th></th><th>Dev/Mer</th><th>" +
      invLabel +
      "</th><th>" +
      kardLabel +
      "</th><th>DIF</th></tr>";
    PRODUCTS.filter((p) => p.sec === sec).forEach((p) => {
      t +=
        '<tr><td class="pn">' +
        esc(p.name) +
        '</td><td class="um">' +
        esc(p.um) +
        '</td><td class="pp"><span class="ppf"><span>' +
        z(partTotal(rec, p.id, 1)) +
        "</span><span>" +
        z(partTotal(rec, p.id, 2)) +
        '</span></span></td><td class="num">' +
        z(num(rec.devmer && rec.devmer[p.id])) +
        '</td><td class="num"><b>' +
        z(invTotal(rec, p.id)) +
        '</b></td><td class="num">' +
        kOf(p.id) +
        '</td><td class="num">' +
        fmt(difOf(rec, p.id)) +
        "</td></tr>";
    });
    return t + "</table>";
  }
  h +=
    '<table class="ppair"><tr><td>' +
    pairTable("SALSAS", "SALSAS", "INV", "KARD") +
    "</td><td>" +
    pairTable("ADEREZOS", "ADEREZOS", "INV.", "KARDEX") +
    "</td></tr></table>";
  h +=
    '<table class="ppair"><tr><td>' +
    pairTable("REFRESCOS", "REFRESCOS", "INV", "KARD") +
    "</td><td>" +
    pairTable("DESECHABLES", "DESECHABLES", "INV", "KARDEX") +
    "</td></tr></table>";

  h +=
    '<table class="psigns"><tr>' +
    '<td><div class="ln"></div><div class="lb">Firma del Gerente</div></td>' +
    '<td><div class="ln"></div><div class="lb">Firma del Cajero</div></td>' +
    '<td><div class="ln"></div><div class="lb">Firma del Gerente de zona / Auditor</div></td>' +
    "</tr></table>";
  return h + "</div>";
}
/**
 * Dibuja la vista de impresión.
 * @param {Object} rec
 * @returns {void}
 */
function renderPrintSheet(rec) {
  const el = document.getElementById("printSheet");
  if (el) el.innerHTML = rec ? printSheetHtml(rec) : "";
}

export { printSheetHtml, renderPrintSheet };
