/** Aluna Inventory: hoja resumen, guardado y exportación. */
"use strict";

import { EXPLOSION_PRODUCTS, PRODUCTS, SECTIONS } from "./data.js";
import { S, save, ui } from "./state.js";
import {
  esc,
  fechaLarga,
  fmt,
  hasCapPrintSheet,
  hora12,
  isoDate,
  num,
  printSheetNative,
  toast,
} from "./utils.js";
import {
  currentRec,
  difOf,
  explosionOf,
  hasData,
  invTotal,
  migrateDraftCfg,
  partTotal,
  scrollPos,
} from "./calc.js";
import {
  applyResumenSearch,
  missingSteps,
  resumenHtml,
  show,
  showConfirmModal,
  showInfoModal,
  showStepWarning,
} from "./count.js";
import { cfgActive } from "./config.js";
import { renderPrintSheet } from "./print.js";
import { sbReady, syncBranch, syncPushRecord } from "./sync.js";
import { lockAcquire, lockHolderName, lockRelease, lockVerifyBeforeSave } from "./lock.js";
import { syncUser } from "./sync.js";
import { lockUnsupported } from "./lock.js";

/**
 * Dibuja la vista de hoja/resumen del borrador.
 * @returns {void}
 */
function renderSheet() {
  migrateDraftCfg();
  const el = document.getElementById("view-sheet");
  const rec = currentRec();
  if (!rec) {
    el.innerHTML =
      '<h2>Resumen</h2><div class="card"><p class="muted">Aún no hay un conteo. Ve a <b>Contar</b> para empezar el inventario del día.</p><button class="btn primary" id="btn-goto-count">Ir a contar</button></div>';
    document.getElementById("btn-goto-count").addEventListener("click", () => show("count"));
    return;
  }
  const readonly = !!ui.histId;
  const editing = !!(S.draft && S.draft._editId);
  const hdr = rec.header || {};

  const faltantes = PRODUCTS.filter((pr) => {
    if (!cfgActive(pr.id)) return false;
    let tt = partTotal(rec, pr.id, 1) + partTotal(rec, pr.id, 2);
    const exKey = EXPLOSION_PRODUCTS[pr.id];
    if (exKey) tt += num(explosionOf(rec)[exKey]);
    return tt === 0;
  });
  const faltantesHtml =
    '<div class="card" style="border:1px solid #F54C1C;background:#FFF1E6"><h3 style="margin:0 0 8px;color:#F54C1C">Faltantes (no hay en el inventario)</h3>' +
    (faltantes.length
      ? '<ul style="margin:0;padding-left:18px">' +
        faltantes.map((pr) => "<li>" + esc(pr.name) + "</li>").join("") +
        "</ul>"
      : '<p class="muted" style="margin:0">No hay faltantes, todo tiene inventario.</p>') +
    "</div>";
  let h =
    "<h2>Resumen" +
    (readonly ? " · guardado" : editing ? " · editando" : "") +
    "</h2>" +
    '<button class="btn primary" id="btn-print-share">🖨️ Imprimir / Compartir PDF</button>' +
    (!readonly
      ? '<button class="btn primary" id="btn-save-history">💾 ' +
        (editing ? "Guardar cambios" : "Guardar en historial") +
        "</button>"
      : "") +
    (editing && !readonly
      ? '<button class="btn ghost" id="btn-cancel-edit">Cancelar edición</button>'
      : "") +
    '<div class="card"><p class="muted" style="margin:0"><b>' +
    esc(hdr.sucursal || "Sin sucursal") +
    '</b></p><p class="muted" style="margin:4px 0 0">' +
    esc(fechaLarga(hdr.fecha || "")) +
    (hdr.hora ? " · " + esc(hora12(hdr.hora)) : "") +
    (hdr.turno ? " · " + esc(hdr.turno) : "") +
    "</p>" +
    (hdr.hechoPor
      ? '<p class="muted" style="margin:4px 0 0">Realizado por ' + esc(hdr.hechoPor) + "</p>"
      : "") +
    "</div>" +
    faltantesHtml +
    '<div style="margin:10px 0 4px"><input type="search" id="resumen-search" placeholder="🔍 Buscar producto..." value="' +
    esc(ui.resumenSearch || "") +
    '" autocomplete="off" style="width:100%;padding:10px 12px;font-size:calc(15px * var(--fs));border:1px solid #BBD2D7;border-radius:10px;background:#fff;color:#000B3D"></div>' +
    '<p class="note" id="resumen-no-results" hidden>Sin resultados para esa búsqueda.</p>' +
    '<div class="secchips" style="margin:8px 0">' +
    SECTIONS.map(
      (s) => '<button class="secchip" data-resumen-jump="' + esc(s) + '">' + esc(s) + "</button>"
    ).join("") +
    "</div>" +
    resumenHtml(rec);
  if (readonly)
    h += '<button class="btn ghost" id="btn-back-history">← Volver al historial</button>';
  else h += '<button class="btn ghost" id="btn-back-count">← Volver al conteo</button>';
  el.innerHTML = h;
  renderPrintSheet(rec);
  const rsi = document.getElementById("resumen-search");
  if (rsi)
    rsi.addEventListener("input", () => {
      ui.resumenSearch = rsi.value;
      applyResumenSearch();
    });
  applyResumenSearch();
  el.querySelectorAll("[data-resumen-jump]").forEach((b) =>
    b.addEventListener("click", () => {
      const sec = b.dataset.resumenJump;
      const head = el.querySelector('h3.sec[data-resumen-sec="' + sec + '"]');
      if (!head) return;
      const top = document.getElementById("topbar");
      const off = top ? top.offsetHeight : 0;
      window.scrollTo({ top: Math.max(0, head.offsetTop - off - 8), behavior: "smooth" });
    })
  );
  const sh = document.getElementById("btn-save-history");
  if (sh)
    sh.addEventListener("click", () => {
      const isEdit = !!(S.draft && S.draft._editId);
      const go = () =>
        showConfirmModal(
          isEdit ? "Guardar cambios" : "Guardar en historial",
          isEdit
            ? "¿Guardar los cambios en este inventario?"
            : "¿Guardar este inventario en el historial?",
          saveToHistory
        );

      const miss = S.draft ? missingSteps(S.draft) : [];
      if (miss.length) showStepWarning(miss, go);
      else go();
    });
  const ce = document.getElementById("btn-cancel-edit");
  if (ce)
    ce.addEventListener("click", () => {
      showConfirmModal("Cancelar edición", "¿Cancelar la edición? Se perderán los cambios.", () => {
        S.draft = null;
        save();
        lockRelease();
        show("history");
        toast("Edición cancelada");
      });
    });
  document.getElementById("btn-print-share").addEventListener("click", () => {
    if (hasCapPrintSheet()) {
      renderPrintSheet(currentRec());
      const rec = currentRec();
      const hdr = rec.header || {};
      const fechaRaw = (hdr.fecha || "").replace(/[^0-9-]/g, "");
      const fp = fechaRaw.split("-");
      const fechaFmt =
        fp.length === 3 ? fp[2] + "-" + fp[1] + "-" + fp[0] : fechaRaw || "inventario";
      const sucursalName =
        (hdr.sucursal || "Inventario").replace(/[^A-Za-z0-9\u00C0-\u017F -]/g, "").trim() ||
        "Inventario";
      printSheetNative(sucursalName + "_" + fechaFmt);
    } else {
      exportPdf(currentRec());
    }
  });
  const bk = document.getElementById("btn-back-history");
  if (bk)
    bk.addEventListener("click", () => {
      ui.histId = null;
      show("history");
    });
  const bc = document.getElementById("btn-back-count");
  if (bc) bc.addEventListener("click", () => show("count"));
}
document.getElementById("view-sheet").addEventListener("input", (e) => {
  const inp = e.target;
  if (ui.histId || !S.draft) return;
  if (inp.dataset.kardex != null) {
    if (!S.draft.kardex) S.draft.kardex = {};
    S.draft.kardex[inp.dataset.kardex] = inp.value;
    save();
    const pid = inp.dataset.kardex;
    const cell = document.querySelector('[data-dif="' + pid + '"]');
    if (cell) cell.innerHTML = "<b>" + fmt(difOf(S.draft, pid)) + "</b>";
  } else if (inp.dataset.dev != null) {
    if (!S.draft.dev) S.draft.dev = {};
    S.draft.dev[inp.dataset.dev] = inp.value;
    save();
  } else if (inp.dataset.devmer != null) {
    if (!S.draft.devmer) S.draft.devmer = {};
    S.draft.devmer[inp.dataset.devmer] = inp.value;
    save();

    const pid = inp.dataset.devmer;
    const invCell = document.querySelector('[data-inv="' + pid + '"]');
    if (invCell) invCell.innerHTML = "<b>" + fmt(invTotal(S.draft, pid)) + "</b>";
    const cell = document.querySelector('[data-dif="' + pid + '"]');
    if (cell) cell.innerHTML = "<b>" + fmt(difOf(S.draft, pid)) + "</b>";
  }
});

/**
 * Indica si el borrador tiene datos capturados.
 * @param {Date} d
 * @returns {boolean}
 */
function draftHasData(d) {
  if (!d) return false;
  return PRODUCTS.some((p) => hasData(d, p.id));
}

/**
 * Inicia la edición de un inventario del historial.
 * @param {string} id
 * @returns {void}
 */
function editHist(id) {
  const rec = S.history.find((r) => r.id === id);
  if (!rec) return;
  if (S.draft && draftHasData(S.draft)) {
    showConfirmModal(
      "Conteo sin terminar",
      "¿Quieres guardarlo en el historial antes de editar esta hoja?",
      () => {
        Promise.resolve(saveToHistory()).then(() => {
          startEditHist(id);
        });
      }
    );
    return;
  }
  startEditHist(id);
}

/**
 * Verifica el candado antes de editar un inventario guardado.
 * @param {string} id
 * @returns {void}
 */
function startEditHist(id) {
  const rec = S.history.find((r) => r.id === id);
  if (!rec) return;
  if (!syncUser || !sbReady() || lockUnsupported) {
    doEditHist(id);
    return;
  }
  lockAcquire(
    (rec.header && rec.header.sucursal) || syncBranch(),
    (rec.header && rec.header.fecha) || isoDate(new Date()),
    lockHolderName()
  ).then((lk) => {
    if (!lk.ok) {
      showInfoModal(
        "Inventario en edición",
        (lk.holder || "Otra persona") +
          " lo está editando ahora mismo. Espera a que termine y lo guarde."
      );
      return;
    }
    doEditHist(id);
  });
}
/**
 * Carga un inventario guardado como borrador editable.
 * @param {string} id
 * @returns {void}
 */
function doEditHist(id) {
  const rec = S.history.find((r) => r.id === id);
  if (!rec) return;
  const clone = JSON.parse(JSON.stringify(rec));
  clone._editId = rec.id;
  S.draft = clone;
  ui.histId = null;

  ui.part = 1;
  scrollPos.count = 0;
  save();
  show("count");
}
/**
 * Guarda el borrador en el historial verificando el candado.
 * @returns {void}
 */
function saveToHistory() {
  if (!syncUser || !sbReady() || lockUnsupported) return saveToHistoryNow();
  return saveToHistoryLocked();
}
/**
 * Verifica el candado y guarda el inventario.
 * @returns {Promise<void>}
 */
async function saveToHistoryLocked() {
  if (!S.draft) return;
  const hdr = S.draft.header || {};
  const v = await lockVerifyBeforeSave(
    hdr.sucursal || syncBranch(),
    hdr.fecha || isoDate(new Date())
  );
  if (!v.ok) {
    showInfoModal(
      "Inventario en edición",
      (v.holder || "Otra persona") +
        " lo está editando ahora mismo, así que no se guardó encima. Espera a que termine y vuelve a intentar."
    );
    return;
  }
  saveToHistoryNow();
  lockRelease();
}
/**
 * Guarda el inventario en el historial y sincroniza.
 * @returns {void}
 */
function saveToHistoryNow() {
  if (!S.draft) return;
  const rec = JSON.parse(JSON.stringify(S.draft));
  const editId = rec._editId || null;
  delete rec._editId;
  rec.savedAt = Date.now();

  rec._cfg = JSON.parse(JSON.stringify(S.cfg));

  const idx = editId ? S.history.findIndex((r) => r.id === editId) : -1;
  if (idx >= 0) {
    rec.id = editId;
    if (S.history[idx]._by) rec._by = S.history[idx]._by;
    S.history[idx] = rec;
    S.draft = null;
    save();
    syncPushRecord(rec);
    toast("Inventario actualizado");
    show("history");
    return;
  }
  rec.id = "inv-" + Date.now();
  rec.savedAt = Date.now();
  if (rec.header && rec.header.hechoPor) rec._by = rec.header.hechoPor;
  S.history.unshift(rec);
  S.draft = null;
  save();
  syncPushRecord(rec);
  toast("Inventario guardado en el historial");
  show("history");
}

/**
 * Guarda un archivo generado (descarga o plugin nativo).
 * @param {Blob} blob
 * @param {string} filename
 * @returns {void}
 */
function saveFileBlob(blob, filename) {
  try {
    var C = window.Capacitor;
    if (C && C.Plugins && C.Plugins.BackupDownload && C.Plugins.BackupDownload.save) {
      var fr = new FileReader();
      fr.onload = function () {
        var b64 = String(fr.result).split(",")[1] || "";
        C.Plugins.BackupDownload.save({
          filename: filename,
          data: b64,
          mime: blob.type || "application/octet-stream",
          base64: true,
          folder: "Aluna Inventory",
        })
          .then(() => toast("Archivo guardado"))
          .catch(() => {
            downloadBlobFallback(blob, filename);
          });
      };
      fr.readAsDataURL(blob);
      return;
    }
  } catch (e) {}
  downloadBlobFallback(blob, filename);
}
/**
 * Descarga un archivo con el método del navegador.
 * @param {Blob} blob
 * @param {string} filename
 * @returns {void}
 */
function downloadBlobFallback(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  setTimeout(() => {
    try {
      URL.revokeObjectURL(url);
    } catch (e) {}
    a.remove();
  }, 500);
  toast("Archivo descargado");
}
/**
 * Exporta el inventario a Excel.
 * @param {Object} rec
 * @returns {void}
 */
function exportExcel(rec) {
  if (!rec) {
    toast("No hay inventario para exportar");
    return;
  }
  const hdr = rec.header || {};
  const escX = (s) =>
    String(s == null ? "" : s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  const sheetHtml = printSheetHtml(rec);
  const html =
    '<html xmlns:x="urn:schemas-microsoft-com:office:excel"><head><meta charset="utf-8"><style>' +
    "table{border-collapse:collapse}td,th{border:1px solid #000;padding:3px 5px;font-family:Arial,sans-serif;font-size:11pt}" +
    ".band th{background:#d9d9d9;font-weight:bold;text-align:center}" +
    ".num{text-align:right}.pn{text-align:left}.um{text-align:center}" +
    ".psheet{border:2px solid #000;padding:6px}" +
    "</style></head><body>" +
    "<h2>Aluna Inventory — Inventario del día</h2>" +
    "<p>Sucursal: " +
    escX(hdr.sucursal || "") +
    " | Turno: " +
    escX(hdr.turno || "") +
    " | Fecha: " +
    escX(hdr.fecha || "") +
    " " +
    escX(hdr.hora || "") +
    (hdr.hechoPor ? " | Hecho por: " + escX(hdr.hechoPor) : "") +
    "</p>" +
    sheetHtml +
    "</body></html>";
  const blob = new Blob([html], { type: "application/vnd.ms-excel;charset=utf-8" });
  const fecha = (hdr.fecha || "inventario").replace(/[^0-9-]/g, "") || "inventario";
  saveFileBlob(blob, "keep-inventory-" + fecha + ".xls");
}
/**
 * Carga la librería de generación de PDF.
 * @returns {*}
 */
function loadHtml2Pdf() {
  return new Promise((resolve, reject) => {
    if (window.html2pdf) return resolve(window.html2pdf);
    const s = document.createElement("script");
    s.src = "https://cdnjs.cloudflare.com/ajax/libs/html2pdf.js/0.10.1/html2pdf.bundle.min.js";
    s.onload = () => resolve(window.html2pdf);
    s.onerror = () => reject(new Error("no cdn"));
    document.head.appendChild(s);
  });
}
/**
 * Genera el PDF de la hoja de inventario.
 * @param {Object} rec
 * @returns {Promise<void>}
 */
async function exportPdf(rec) {
  if (!rec) {
    toast("No hay inventario para exportar");
    return;
  }

  if (hasCapPrintSheet()) {
    renderPrintSheet(rec);
    const hdr2 = rec.header || {};
    const fechaRaw2 = (hdr2.fecha || "").replace(/[^0-9-]/g, "");
    const fp2 = fechaRaw2.split("-");
    const fechaFmt2 =
      fp2.length === 3 ? fp2[2] + "-" + fp2[1] + "-" + fp2[0] : fechaRaw2 || "inventario";
    const sucursalName2 =
      (hdr2.sucursal || "Inventario").replace(/[^A-Za-z0-9\u00C0-\u017F -]/g, "").trim() ||
      "Inventario";
    toast('Abriendo impresión — elige "Guardar como PDF"');
    printSheetNative(sucursalName2 + "_" + fechaFmt2);
    return;
  }
  toast("Generando PDF…");
  try {
    const html2pdf = await loadHtml2Pdf();
    if (!html2pdf) throw new Error("html2pdf no disponible");
    renderPrintSheet(rec);
    const src = document.getElementById("printSheet");
    if (!src) throw new Error("No hay hoja para imprimir");
    const oldStyle = src.getAttribute("style") || "";
    src.style.cssText =
      "display:block!important;position:fixed;left:0;top:0;width:794px;background:#fff;color:#000;z-index:9999;overflow:visible";
    await new Promise((r) => setTimeout(r, 150));
    const hdr = rec.header || {};
    const fechaRaw = (hdr.fecha || "").replace(/[^0-9-]/g, "");
    const fechaParts = fechaRaw.split("-");
    const fechaFmt =
      fechaParts.length === 3
        ? fechaParts[2] + "-" + fechaParts[1] + "-" + fechaParts[0]
        : fechaRaw || "inventario";
    const sucursalName =
      (hdr.sucursal || "Inventario").replace(/[^A-Za-z0-9\u00C0-\u017F -]/g, "").trim() ||
      "Inventario";
    const fname = sucursalName + "_" + fechaFmt + ".pdf";
    const opt = {
      margin: 8,
      filename: fname,
      image: { type: "jpeg", quality: 0.92 },
      html2canvas: { scale: 2, useCORS: true, windowWidth: 794, scrollY: 0 },
      jsPDF: { unit: "mm", format: "letter", orientation: "portrait" },
    };
    const blob = await html2pdf().set(opt).from(src).outputPdf("blob");
    src.setAttribute("style", oldStyle);

    if (
      window.Capacitor &&
      window.Capacitor.Plugins &&
      window.Capacitor.Plugins.BackupDownload &&
      window.Capacitor.Plugins.BackupDownload.shareFile
    ) {
      try {
        const buf = await blob.arrayBuffer();
        const bytes = new Uint8Array(buf);
        let bin = "";
        for (let i = 0; i < bytes.length; i += 8192) {
          bin += String.fromCharCode.apply(null, bytes.subarray(i, i + 8192));
        }
        const b64 = btoa(bin);
        await window.Capacitor.Plugins.BackupDownload.shareFile({
          filename: fname,
          data: b64,
          mime: "application/pdf",
          base64: true,
        });
        toast("PDF compartido");
        return;
      } catch (e) {
        console.warn("native share", e);
        toast("No se pudo compartir (" + (e.message || e) + ") — se descargó el PDF");
      }
    }
    const file = new File([blob], fname, { type: "application/pdf" });
    if (navigator.share) {
      try {
        await navigator.share({ files: [file] });
        toast("PDF compartido");
        return;
      } catch (e) {
        if (e && e.name === "AbortError") return;
        console.warn("share pdf", e);
        toast("No se pudo compartir (" + (e.message || e.name) + ") — se descargó el PDF");
      }
    } else {
      toast("Tu navegador no tiene menú para compartir — se descargó el PDF");
    }
    saveFileBlob(blob, fname);
  } catch (e) {
    console.warn("exportPdf", e);
    toast("Error al generar PDF: " + (e.message || e));
    renderPrintSheet(currentRec());
    printSheetNative();
  }
}

/**
 * Versión en texto plano de la hoja para compartir.
 * @param {Object} rec
 * @returns {string}
 */
function sheetText(rec) {
  if (!rec) return "";
  const hdr = rec.header || {};
  const L = [];
  L.push("🍕 INVENTARIO DEL DÍA — Fanáticos de la Pizza");
  L.push("Sucursal: " + (hdr.sucursal || "-") + " | Turno: " + (hdr.turno || "-"));
  L.push("Fecha: " + (hdr.fecha || "-") + " | Hora: " + (hdr.hora || "-"));
  if (hdr.hechoPor) L.push("Hecho por: " + hdr.hechoPor);
  SECTIONS.forEach((sec) => {
    const rows = PRODUCTS.filter((p) => p.sec === sec && hasData(rec, p.id));
    if (!rows.length) return;
    L.push("");
    L.push("— " + sec + " —");
    rows.forEach((p) => {
      const inv = invTotal(rec, p.id);
      const k = num(rec.kardex && rec.kardex[p.id]);
      if (sec === "CAJAS") {
        const vac = vaciasTotal(rec, p.id);
        const dm = num(rec.devmer && rec.devmer[p.id]);
        L.push(
          p.name +
            ": INV " +
            fmt(inv) +
            (vac > 0 ? " (" + fmt(vac) + " vacía" + (vac === 1 ? "" : "s") + ")" : "") +
            (dm !== 0 ? " + Dev/Mer " + fmt(dm) : "") +
            " | KARD " +
            fmt(k) +
            " | DIF " +
            fmt(inv - k)
        );
      } else if (sec === "INGREDIENTES") {
        const um = (p.um || "").toLowerCase();

        const exKey = EXPLOSION_PRODUCTS[p.id];
        const exVal = exKey ? num(explosionOf(rec)[exKey]) : 0;
        const dm = num(rec.devmer && rec.devmer[p.id]);
        let det =
          "CF " +
          fmt(partTotal(rec, p.id, 1)) +
          " " +
          um +
          " + Coc " +
          fmt(partTotal(rec, p.id, 2)) +
          " " +
          um;
        if (exVal !== 0) det += " + Expl " + fmt(exVal) + " " + um;
        if (dm !== 0) det += " + Dev/Mer " + fmt(dm) + " " + um;
        L.push(
          p.name +
            ": " +
            det +
            " = " +
            fmt(inv) +
            " " +
            um +
            " | KARD " +
            fmt(k) +
            " | DIF " +
            fmt(inv - k)
        );
      } else {
        const dm = num(rec.devmer && rec.devmer[p.id]);
        L.push(
          p.name +
            ": INV " +
            fmt(inv) +
            (dm !== 0 ? " + Dev/Mer " + fmt(dm) : "") +
            " | KARD " +
            fmt(k) +
            " | DIF " +
            fmt(inv - k)
        );
      }
    });
  });
  return L.join("\n");
}
/**
 * Copia texto al portapapeles.
 * @param {*} t
 * @param {string} msg
 * @returns {void}
 */
function copyText(t, msg) {
  const done = () => toast(msg || "Copiado");
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard
      .writeText(t)
      .then(done)
      .catch(() => fallbackCopy(t, done));
  } else fallbackCopy(t, done);
}
/**
 * Método alterno de copiado al portapapeles.
 * @param {*} t
 * @param {*} done
 * @returns {void}
 */
function fallbackCopy(t, done) {
  const ta = document.createElement("textarea");
  ta.value = t;
  document.body.appendChild(ta);
  ta.select();
  try {
    document.execCommand("copy");
    done();
  } catch (e) {
    toast("No se pudo copiar");
  }
  ta.remove();
}

export {
  renderSheet,
  draftHasData,
  editHist,
  startEditHist,
  doEditHist,
  saveToHistory,
  saveToHistoryLocked,
  saveToHistoryNow,
  saveFileBlob,
  downloadBlobFallback,
  exportExcel,
  loadHtml2Pdf,
  exportPdf,
  sheetText,
  copyText,
  fallbackCopy,
};
