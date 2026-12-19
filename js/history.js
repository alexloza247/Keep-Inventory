/** Aluna Inventory: historial de inventarios. */
"use strict";

import { PRODUCTS } from "./data.js";
import { S, save, ui } from "./state.js";
import { MESES, esc, fechaLarga, hora12, toast } from "./utils.js";
import { invTotal } from "./calc.js";
import { show, showConfirmModal, showInfoModal } from "./count.js";
import { editHist } from "./sheet.js";
import { sbReady, syncBranch, syncDeleteRecord } from "./sync.js";
import { lockCheckOther, refreshHistoryLocks } from "./lock.js";
import { syncUser } from "./sync.js";
import { lockUnsupported } from "./lock.js";

/**
 * Dibuja el historial de inventarios.
 * @returns {void}
 */
function renderHistory() {
  const el = document.getElementById("view-history");
  let h = "<h2>Historial</h2>";
  if (!S.history.length) {
    h +=
      '<div class="card"><p class="muted">Aún no hay inventarios guardados. Cuando termines un conteo, guárdalo desde la <b>Hoja final</b>.</p></div>';
  }

  const groups = {};
  const order = [];
  S.history.forEach((rec) => {
    const mk = ((rec.header && rec.header.fecha) || "").slice(0, 7) || "sin-fecha";
    if (!groups[mk]) {
      groups[mk] = [];
      order.push(mk);
    }
    groups[mk].push(rec);
  });
  order.sort((a, b) => b.localeCompare(a));
  order.forEach((mk) => {
    const recs = groups[mk]
      .slice()
      .sort((a, b) =>
        (
          ((b.header && b.header.fecha) || "") +
          " " +
          ((b.header && b.header.hora) || "")
        ).localeCompare(
          ((a.header && a.header.fecha) || "") + " " + ((a.header && a.header.hora) || "")
        )
      );
    const mm = /^(\d{4})-(\d{2})$/.exec(mk);
    const mLabel = mm
      ? MESES[parseInt(mm[2], 10) - 1].charAt(0).toUpperCase() +
        MESES[parseInt(mm[2], 10) - 1].slice(1) +
        " " +
        mm[1]
      : "Sin fecha";
    h +=
      '<h3 class="sec">' +
      esc(mLabel) +
      " · " +
      recs.length +
      " inventario" +
      (recs.length === 1 ? "" : "s") +
      "</h3>";
    recs.forEach((rec) => {
      const hdr = rec.header || {};
      const counted = PRODUCTS.filter((p) => invTotal(rec, p.id) !== 0).length;
      const f1 = fechaLarga(hdr.fecha);
      const h12 = hora12(hdr.hora);
      const quien = hdr.hechoPor || rec._by || "";
      h +=
        '<div class="hist-item" data-hist-id="' +
        rec.id +
        '"><b>' +
        esc(f1) +
        (h12 ? " · " + esc(h12) : "") +
        "</b><br>" +
        '<span class="muted">' +
        esc(hdr.sucursal || "Sin sucursal") +
        " · " +
        counted +
        " productos con inventario</span>" +
        (quien ? '<br><span class="muted">Realizado por ' + esc(quien) + "</span>" : "") +
        '<div class="row" style="margin-top:8px"><button class="btn small primary" data-view-hist="' +
        rec.id +
        '">Ver hoja</button>' +
        '<button class="btn small secondary" data-edit-hist="' +
        rec.id +
        '">Editar</button>' +
        '<button class="btn small ghost" data-del-hist="' +
        rec.id +
        '">Borrar</button></div></div>';
    });
  });
  el.innerHTML = h;
  el.querySelectorAll("[data-view-hist]").forEach((b) =>
    b.addEventListener("click", () => {
      ui.histId = b.dataset.viewHist;
      show("sheet");
    })
  );
  el.querySelectorAll("[data-edit-hist]").forEach((b) =>
    b.addEventListener("click", () => {
      editHist(b.dataset.editHist);
    })
  );
  el.querySelectorAll("[data-del-hist]").forEach((b) =>
    b.addEventListener("click", () => {
      deleteHistGuarded(b.dataset.delHist);
    })
  );
  refreshHistoryLocks();
}

/**
 * Verifica el candado antes de borrar un inventario.
 * @param {string} id
 * @returns {void}
 */
function deleteHistGuarded(id) {
  const rec = S.history.find((r) => r.id === id);
  if (!rec) return;
  if (!syncUser || !sbReady() || lockUnsupported) {
    confirmDeleteHist(id);
    return;
  }
  lockCheckOther(
    (rec.header && rec.header.sucursal) || syncBranch(),
    (rec.header && rec.header.fecha) || ""
  ).then((holder) => {
    if (holder) {
      showInfoModal(
        "Inventario en edición",
        (holder || "Otra persona") +
          " lo está editando ahora mismo, así que no se puede borrar. Espera a que termine y lo guarde."
      );
      return;
    }
    confirmDeleteHist(id);
  });
}
/**
 * Pide confirmación y borra un inventario del historial.
 * @param {string} id
 * @returns {void}
 */
function confirmDeleteHist(id) {
  showConfirmModal("Borrar inventario", "¿Borrar este inventario guardado?", () => {
    S.history = S.history.filter((r) => r.id !== id);
    save();
    renderHistory();
    toast("Inventario borrado");
    syncDeleteRecord(id);
  });
}

const CFG_PREFIX = "QUESIHELPER-CONFIG:";
/**
 * Codifica texto en base64 compatible con Unicode.
 * @param {string} str
 * @returns {string}
 */
function b64encode(str) {
  return btoa(
    encodeURIComponent(str).replace(/%([0-9A-F]{2})/g, function (m, p) {
      return String.fromCharCode(parseInt(p, 16));
    })
  );
}
/**
 * Decodifica texto base64 compatible con Unicode.
 * @param {*} b64
 * @returns {string}
 */
function b64decode(b64) {
  return decodeURIComponent(
    atob(b64)
      .split("")
      .map(function (c) {
        return "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2);
      })
      .join("")
  );
}

export { renderHistory, deleteHistGuarded, confirmDeleteHist, b64encode, b64decode, CFG_PREFIX };
