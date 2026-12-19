/** Aluna Inventory: vista de conteo y pasos del inventario. */
"use strict";

import { EXPLOSION_PRODUCTS, PRODUCTS, RECIPE_FIELDS, SECTIONS, flavorsOf } from "./data.js";
import { S, save, ui } from "./state.js";
import { esc, fechaLarga, fmt, hhmm, hora12, isoDate, num } from "./utils.js";
import {
  bagTypesOf,
  boxesPartTotal,
  cajasChicaTotal,
  cajasFamiliarTotal,
  cfgFor,
  countedInPart,
  difOf,
  explosionBreakdown,
  explosionOf,
  explosionTotals,
  flavorCellValue,
  flavorPartTotal,
  invTotal,
  migrateDraftCfg,
  partTotal,
  scrollPos,
  tortillaPerBox,
  vaciasTotal,
} from "./calc.js";
import { renderSheet, saveToHistory } from "./sheet.js";
import { renderHistory } from "./history.js";
import { cfgActive, confirmCfgExit, normText, renderConfig, setCfgBaseline } from "./config.js";
import { showGuide } from "./sync.js";
import { lockBadgeHtml, lockRelease, startNewInventory } from "./lock.js";

/**
 * Muestra una vista principal y actualiza la navegación.
 * @param {*} view
 * @returns {void}
 */
function show(view) {
  const prevIdx = ["count", "sheet", "history", "config"].indexOf(ui.view);
  const nextIdx = ["count", "sheet", "history", "config"].indexOf(view);
  scrollPos[ui.view] = window.scrollY;
  ui.view = view;
  document
    .querySelectorAll("#nav button")
    .forEach((b) => b.classList.toggle("on", b.dataset.view === view));
  ["count", "sheet", "history", "config"].forEach((v) => {
    document.getElementById("view-" + v).hidden = v !== view;
  });
  if (view === "count") renderCount();
  if (view === "sheet") renderSheet();
  if (view === "history") renderHistory();
  if (view === "config") {
    setCfgBaseline();
    renderConfig();
  }
  const viewEl = document.getElementById("view-" + view);
  if (viewEl) {
    viewEl.classList.remove("view-anim-fwd", "view-anim-back");
    void viewEl.offsetWidth;
    viewEl.classList.add(nextIdx >= prevIdx ? "view-anim-fwd" : "view-anim-back");
  }

  updateQuickNav();
  window.scrollTo(0, scrollPos[view] || 0);
  updateThumb();
}

document.getElementById("nav").addEventListener("click", (e) => {
  const b = e.target.closest("button[data-view]");
  if (!b) return;

  if (b.dataset.view === ui.view) {
    window.scrollTo({ top: 0, behavior: "smooth" });
    return;
  }
  confirmCfgExit(() => show(b.dataset.view));
});

/**
 * Enlaza el botón de descartar borrador.
 * @returns {void}
 */
function bindDiscard() {
  const b = document.getElementById("btn-discard");
  if (b)
    b.addEventListener("click", () => {
      showConfirmModal(
        "Descartar borrador",
        "¿Descartar el borrador? Se perderá el conteo sin guardar.",
        () => {
          S.draft = null;
          save();
          lockRelease();
          show("count");
        }
      );
    });
}

const quicknavEl = document.getElementById("quicknav");

/**
 * Actualiza la visibilidad de la navegación rápida.
 * @returns {void}
 */
function updateQuickNav() {
  document.getElementById("quicknav").hidden = !(ui.view === "count" && S.draft);
}
const sliderEl = document.getElementById("scrollslider");
const thumbEl = document.getElementById("scroll-thumb");
/**
 * Desplazamiento máximo de la página.
 * @returns {number}
 */
function maxScroll() {
  return Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
}
/**
 * Actualiza la posición del indicador del slider de secciones.
 * @returns {void}
 */
function updateThumb() {
  const ms = maxScroll();
  const range = Math.max(0, sliderEl.clientHeight - thumbEl.offsetHeight);
  const ratio = ms > 0 ? window.scrollY / ms : 0;
  thumbEl.style.top = Math.round(ratio * range) + "px";
}

/**
 * Ajusta la posición del encabezado de conteo bajo la barra superior.
 * @returns {void}
 */
function updateCountHeadTop() {
  const ch = document.getElementById("count-head");
  if (!ch) return;
  const top = document.getElementById("topbar");
  document.documentElement.style.setProperty(
    "--count-head-top",
    (top ? top.offsetHeight : 0) + "px"
  );
}

/**
 * Posiciones de las secciones del conteo para el slider.
 * @returns {Array}
 */
function sectionStops() {
  const top = document.getElementById("topbar");
  const ch = document.getElementById("count-head");
  const off = (top ? top.offsetHeight : 0) + (ch ? ch.offsetHeight : 0);
  const ms = maxScroll();
  return Array.from(document.querySelectorAll("#view-count h3.sec")).map((h) => ({
    name: h.textContent.trim(),
    y: Math.max(0, Math.min(ms, h.offsetTop - off)),
  }));
}
/**
 * Sección más cercana a la posición actual de desplazamiento.
 * @param {*} y
 * @returns {number}
 */
function nearestStop(y) {
  const stops = sectionStops();
  if (!stops.length) return y;
  let best = stops[0],
    bd = Math.abs(y - stops[0].y);
  stops.forEach((s) => {
    const d = Math.abs(y - s.y);
    if (d < bd) {
      bd = d;
      best = s;
    }
  });
  return best.y;
}
window.addEventListener("scroll", updateThumb, { passive: true });
window.addEventListener("resize", updateThumb);
window.addEventListener("resize", updateCountHeadTop);
document
  .getElementById("btn-scroll-top")
  .addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));
document
  .getElementById("btn-scroll-bottom")
  .addEventListener("click", () => window.scrollTo({ top: maxScroll(), behavior: "smooth" }));
let dragStartY = 0,
  dragStartScroll = 0,
  dragging = false;
thumbEl.addEventListener("pointerdown", (e) => {
  dragging = true;
  dragStartY = e.clientY;
  dragStartScroll = window.scrollY;
  if (e.pointerId != null && thumbEl.setPointerCapture) {
    try {
      thumbEl.setPointerCapture(e.pointerId);
    } catch (_) {}
  }
  e.preventDefault();
});
thumbEl.addEventListener("pointermove", (e) => {
  if (!dragging) return;
  const ms = maxScroll();
  const range = Math.max(1, sliderEl.clientHeight - thumbEl.offsetHeight);
  let y = dragStartScroll + (e.clientY - dragStartY) * (ms / range);
  y = Math.max(0, Math.min(ms, y));
  if (ui.part !== 3) y = nearestStop(y);
  window.scrollTo(0, y);
});
thumbEl.addEventListener("pointerup", () => {
  dragging = false;
});
thumbEl.addEventListener("pointercancel", () => {
  dragging = false;
});

const devOpen = new Set();

const tortOpen = new Set();
/**
 * Especialidades de tortilla con conteo capturado.
 * @param {Object} rec
 * @param {string} pid
 * @param {number} part
 * @returns {*}
 */
function tortFlavorsDone(rec, pid, part) {
  const d = (rec.parts[String(part)] && rec.parts[String(part)][pid]) || {};
  const fl = d.flavors || {};
  return flavorsOf(pid).filter((f) => {
    const v = fl[f.code] || {};
    return (v.cajas != null && v.cajas !== "") || (v.sueltas != null && v.sueltas !== "");
  }).length;
}
/**
 * Texto resumen del conteo de un tipo de tortilla.
 * @param {string} pid
 * @param {number} part
 * @returns {string}
 */
function tortCountText(pid, part) {
  if (pid === "tortilla-canelo") return "Solo cajas y sueltas";
  return tortFlavorsDone(S.draft, pid, part) + "/" + flavorsOf(pid).length + " especialidades";
}
/**
 * HTML del renglón de devolución/merma de un producto.
 * @param {string} pid
 * @returns {string}
 */
function devRowHtml(pid) {
  const p = PRODUCTS.find((x) => x.id === pid);
  if (!p) return "";
  const dm = S.draft.devmer && S.draft.devmer[pid];
  const open = num(dm) !== 0 || devOpen.has(pid);
  return (
    '<div class="devrow"><label class="check"><input type="checkbox" data-devcheck="' +
    pid +
    '"' +
    (open ? " checked" : "") +
    "> ¿Devolución / merma?</label>" +
    '<label class="devqty"' +
    (open ? "" : " hidden") +
    ">Cantidad devuelta (" +
    esc(p.um) +
    ')<input type="number" min="0" step="0.001" inputmode="decimal" data-devqty="' +
    pid +
    '" value="' +
    esc(dm == null ? "" : dm) +
    '"></label></div>'
  );
}
/**
 * HTML de los campos de conteo de un producto.
 * @param {string} pid
 * @param {number} part
 * @returns {string}
 */
function countInputsHtml(pid, part) {
  const fullCfg = cfgFor(S.draft);
  const cfg = fullCfg[pid];
  const d = (S.draft.parts[String(part)] && S.draft.parts[String(part)][pid]) || {};
  const v = (f) => esc(d[f] == null ? "" : d[f]);
  const p = PRODUCTS.find((x) => x.id === pid);

  if (pid === "caja-familiar-qp" || pid === "caja-chica") {
    const which =
      pid === "caja-familiar-qp"
        ? "Tortilla Familiar y Tortilla Sartén"
        : "Tortilla Chica y Tortilla Canelo";
    const label = pid === "caja-familiar-qp" ? "Cajas vacías familiares" : "Cajas vacías chicas";
    return (
      '<div class="fields"><label>' +
      label +
      '<input type="number" min="0" step="1" inputmode="numeric" data-pid="' +
      pid +
      '" data-field="vacias" data-part="' +
      part +
      '" value="' +
      v("vacias") +
      '"></label></div>' +
      '<div class="hint">Se calcula sola de las tortillas (' +
      which +
      ') de ambas partes, más las cajas vacías. Total: <b data-cajas-tot="' +
      pid +
      '">' +
      fmt(invTotal(S.draft, pid)) +
      "</b> cajas.</div>"
    );
  }

  if (
    p &&
    p.sec === "TORTILLAS" &&
    cfg.group === "contable" &&
    cfg.inPackage &&
    pid !== "tortilla-canelo"
  ) {
    let h = '<div class="flv-grid">';
    flavorsOf(pid).forEach((f) => {
      const fl = (d.flavors && d.flavors[f.code]) || {};
      const pb = tortillaPerBox(pid, f.code, fullCfg);
      h +=
        '<div class="flv-row"><span class="flv-name"><b>' +
        f.code +
        "</b> " +
        esc(f.name) +
        ' <span class="um">×' +
        fmt(pb) +
        "</span></span>" +
        '<label>Cajas<input type="number" min="0" step="1" inputmode="numeric" data-pid="' +
        pid +
        '" data-flavor="' +
        f.code +
        '" data-field="cajas" data-part="' +
        part +
        '" value="' +
        esc(fl.cajas == null ? "" : fl.cajas) +
        '"></label>' +
        '<label>Sueltas<input type="number" min="0" step="1" inputmode="numeric" data-pid="' +
        pid +
        '" data-flavor="' +
        f.code +
        '" data-field="sueltas" data-part="' +
        part +
        '" value="' +
        esc(fl.sueltas == null ? "" : fl.sueltas) +
        '"></label>' +
        '<span class="flv-tot" data-flv-tot="' +
        pid +
        ":" +
        f.code +
        '">' +
        fmt(flavorPartTotal(S.draft, pid, part, f.code)) +
        "</span></div>";
    });
    h +=
      '</div><div class="hint"><b data-boxes-tot="' +
      pid +
      '">' +
      boxesPartTotal(S.draft, pid, part) +
      "</b> cajas en esta parte · Sin quesear ×" +
      fmt(tortillaPerBox(pid, "C", fullCfg)) +
      " por caja; con especialidad ×" +
      fmt(tortillaPerBox(pid, "Q", fullCfg)) +
      " por caja. Cada caja es de una sola especialidad.</div>";
    return h;
  }

  if (cfg.group === "contable" && cfg.inPackage && cfg.weighBag) {
    const qpp = num(cfg.qtyPerPackage);
    const wpp = num(cfg.weightPerPiece) > 0 ? num(cfg.weightPerPiece) : 0.009;
    return (
      '<div class="fields">' +
      "<label>Cajas (de " +
      fmt(qpp) +
      ' sobres)<input type="number" min="0" step="1" inputmode="numeric" data-pid="' +
      pid +
      '" data-field="cajas" data-part="' +
      part +
      '" value="' +
      v("cajas") +
      '"></label>' +
      '<label>Peso del paquete suelto (kg)<input type="number" min="0" step="0.001" inputmode="decimal" data-pid="' +
      pid +
      '" data-field="pesoBolsa" data-part="' +
      part +
      '" value="' +
      v("pesoBolsa") +
      '"></label>' +
      "</div>" +
      '<div class="hint">Total: <b data-weigh-tot="' +
      pid +
      '">' +
      fmt(partTotal(S.draft, pid, part)) +
      "</b> sobres = cajas × " +
      fmt(qpp) +
      " + peso / " +
      fmt(wpp) +
      " kg (redondeado).</div>"
    );
  }
  if (cfg.group === "contable" && cfg.inPackage) {
    const noQty = num(cfg.qtyPerPackage) <= 0;
    return (
      '<div class="fields">' +
      "<label>Cajas / paquetes" +
      (noQty ? ' <span class="hint">(configura la cantidad por paquete)</span>' : "") +
      '<input type="number" min="0" step="1" inputmode="numeric" data-pid="' +
      pid +
      '" data-field="cajas" data-part="' +
      part +
      '" value="' +
      v("cajas") +
      '" ' +
      (noQty ? "disabled" : "") +
      ">" +
      (noQty ? "" : "") +
      "</label>" +
      '<label>Sueltas<input type="number" min="0" step="1" inputmode="numeric" data-pid="' +
      pid +
      '" data-field="sueltas" data-part="' +
      part +
      '" value="' +
      v("sueltas") +
      '"></label>' +
      "</div>" +
      '<div class="hint">Total: ' +
      num(cfg.qtyPerPackage) +
      " por caja × cajas + sueltas.</div>"
    );
  }
  if (cfg.group === "contable") {
    return (
      '<div class="fields"><label>Piezas<input type="number" min="0" step="1" inputmode="numeric" data-pid="' +
      pid +
      '" data-field="piezas" data-part="' +
      part +
      '" value="' +
      v("piezas") +
      '"></label></div>'
    );
  }
  const types = bagTypesOf(cfg);
  const unit = cfg.envUnit || "kg";
  const hasBags = types.some((t) => num(t.size) > 0);
  let h = '<div class="fields">';
  types.forEach((ty, i) => {
    const label = ty.name ? esc(ty.name) : "de " + fmt(num(ty.size)) + " " + unit;
    const val = Array.isArray(d.bolsas) ? (d.bolsas[i] == null ? "" : d.bolsas[i]) : "";
    h +=
      "<label>Paquetes " +
      label +
      '<input type="number" min="0" step="1" inputmode="numeric" data-pid="' +
      pid +
      '" data-field="bolsas" data-bag-idx="' +
      i +
      '" data-part="' +
      part +
      '" value="' +
      esc(val) +
      '" ' +
      (num(ty.size) <= 0 ? "disabled" : "") +
      ">" +
      "</label>";
  });
  h +=
    '<label>Kg sueltos (opcional)<input type="number" min="0" step="0.001" inputmode="decimal" data-pid="' +
    pid +
    '" data-field="sueltos" data-part="' +
    part +
    '" value="' +
    v("sueltos") +
    '"></label>';
  if (cfg.useTare && Number(part) === 2) {
    h +=
      '<label>Peso en báscula (con recipiente)<input type="number" min="0" step="0.001" inputmode="decimal" data-pid="' +
      pid +
      '" data-field="bascula" data-part="' +
      part +
      '" value="' +
      v("bascula") +
      '"></label>';
  }
  h += "</div>";
  let hintTxt = "Total: ";
  if (types.length)
    hintTxt +=
      types
        .map((ty) => {
          const nm = ty.name ? ty.name : "paquetes de " + fmt(num(ty.size)) + " " + unit;
          return nm + " × su peso";
        })
        .join(" + ") + " + kg sueltos";
  else hintTxt += "kg sueltos";
  if (cfg.useTare) {
    if (Number(part) === 2)
      hintTxt += " + (báscula − recipiente " + fmt(num(cfg.tareWeight)) + " kg)";
    else hintTxt += " · La báscula con recipiente se pesa solo en cocina";
  }
  h += '<div class="hint">' + hintTxt + ".</div>";
  if (!hasBags)
    h +=
      '<div class="hint">Configura los tipos de paquete en Configuración para poder contar paquetes.</div>';
  return h;
}

/**
 * HTML de las pestañas de pasos del conteo.
 * @param {boolean} on
 * @returns {string}
 */
function partTabsHtml(on) {
  const btn = (n, label) =>
    '<button data-part="' +
    n +
    '" class="' +
    (on === n ? "on" : "") +
    '"><span class="ptn">' +
    n +
    '</span><span class="ptt">' +
    label +
    "</span></button>";
  return (
    btn(1, "Cuarto frío") +
    btn(2, "Cocina") +
    btn(3, "Explosión") +
    btn(4, "Kardex") +
    btn(5, "Final")
  );
}

/**
 * Reinicia la animación de transición entre pasos.
 * @returns {void}
 */
function stepAnim() {
  const el = document.getElementById("view-count");
  el.classList.remove("step-anim");
  void el.offsetWidth;
  el.classList.add("step-anim");
}

/**
 * Mensaje asociado a cada paso del conteo.
 * @param {number} part
 * @returns {string}
 */
function stepMsg(part) {
  return (
    {
      1: "Trasladando al cuarto frío",
      2: "Trasladando a la cocina",
      3: "Calculando explosión",
      4: "Trasladando al kardex",
      5: "Revisando final",
    }[part] || ""
  );
}
let _lastStepPart = null;
/**
 * Muestra el mensaje de transición de paso.
 * @param {string} msg
 * @param {*} dir
 * @returns {void}
 */
function showStepOverlay(msg, dir) {
  const ov = document.getElementById("step-overlay");
  const m = document.getElementById("step-overlay-msg");
  if (!ov || !m) return;
  m.textContent = msg || "";
  const dd = ov.querySelector(".step-dots");
  if (dd) {
    dd.classList.remove("dir-left", "dir-right");
    void dd.offsetWidth;
    dd.classList.add(dir === "left" ? "dir-left" : "dir-right");
  }
  const tabs =
    document.querySelector("#count-head .parttabs") || document.getElementById("count-head");
  if (tabs) {
    try {
      const r = tabs.getBoundingClientRect();
      ov.style.top = Math.max(0, Math.round(r.bottom)) + "px";
    } catch (e) {}
  }
  ov.hidden = false;
  clearTimeout(showStepOverlay._t);
  showStepOverlay._t = setTimeout(() => {
    ov.hidden = true;
  }, 950);
}
/**
 * Ejecuta la transición visual al cambiar de paso.
 * @param {number} part
 * @returns {void}
 */
function stepTransition(part) {
  const msg = stepMsg(part);
  if (!msg) return;
  const dir = _lastStepPart != null && part < _lastStepPart ? "left" : "right";
  _lastStepPart = part;
  showStepOverlay(msg, dir);
}
/**
 * Dibuja la vista de conteo según el paso actual.
 * @returns {void}
 */
function renderCount() {
  migrateDraftCfg();
  const el = document.getElementById("view-count");
  updateQuickNav();
  if (S.draft) {
    S.draft._part = ui.part;
  }
  if (!S.draft) {
    devOpen.clear();
    tortOpen.clear();
    el.innerHTML =
      "<h2>Nuevo inventario del día</h2>" +
      '<div class="card">' +
      '<label class="f">Sucursal</label><input type="text" id="h-sucursal" placeholder="Viene de tu cuenta" value="' +
      esc(S.prefs.sucursal) +
      '" readonly>' +
      '<label class="f">Turno</label><input type="text" id="h-turno" placeholder="Ej. Matutino" value="' +
      esc(S.prefs.turno) +
      '">' +
      '<label class="f">Hecho por</label><input type="text" id="h-hechopor" placeholder="Ej. Juan" value="' +
      esc(S.prefs.hechoPor || "") +
      '">' +
      '<div class="grid2"><div><label class="f">Fecha</label><input type="date" id="h-fecha" value="' +
      esc(isoDate(new Date())) +
      '"></div>' +
      '<div><label class="f">Hora</label><input type="time" id="h-hora" value="' +
      esc(hhmm(new Date())) +
      '"></div></div>' +
      '<button class="btn primary" id="btn-start">Empezar conteo → Cuarto frío</button>' +
      '<p class="note">Antes de contar, revisa en <b>Configuración</b> que cada insumo tenga su método de conteo (paquetes, pesar paquete, envases y recipientes).</p></div>';
    document.getElementById("btn-start").addEventListener("click", () => {
      const suc = document.getElementById("h-sucursal").value.trim();
      const tur = document.getElementById("h-turno").value.trim();

      if (!S.prefs.sucursal && suc) S.prefs.sucursal = suc;
      if (!S.prefs.turno && tur) S.prefs.turno = tur;

      const hp = document.getElementById("h-hechopor").value.trim();
      S.prefs.hechoPor = hp;
      startNewInventory(
        suc,
        tur,
        hp,
        document.getElementById("h-fecha").value || isoDate(new Date()),
        document.getElementById("h-hora").value || hhmm(new Date())
      );
    });
    if (!S.prefs.guideSeen) showGuide(0);
    updateThumb();
    return;
  }
  const part = ui.part;

  if (part === 3) {
    renderExplosion();
    return;
  }
  if (part === 4) {
    renderKardex();
    return;
  }
  if (part === 5) {
    renderConfirmacion();
    return;
  }
  const partName = part === 1 ? "Cuarto frío" : "Cocina";
  const unconfigured = PRODUCTS.filter(
    (p) =>
      cfgActive(p.id) &&
      S.cfg[p.id].group === "nocontable" &&
      !bagTypesOf(S.cfg[p.id]).some((t) => num(t.size) > 0)
  ).length;
  let h =
    '<div id="count-head"><div class="count-head-row"><h2>Conteo · ' +
    partName +
    '</h2><button class="btn ghost btn-discard-top" id="btn-discard">Descartar borrador</button></div>' +
    '<div class="parttabs">' +
    partTabsHtml(part) +
    "</div>" +
    '<p class="muted">' +
    esc(S.draft.header.sucursal || "Sin sucursal") +
    " · " +
    esc(fechaLarga(S.draft.header.fecha)) +
    (S.draft.header.hora ? " · " + esc(hora12(S.draft.header.hora)) : "") +
    (S.draft.header.turno ? " · " + esc(S.draft.header.turno) : "") +
    (S.draft.header.hechoPor ? " · por " + esc(S.draft.header.hechoPor) : "") +
    ' · <span id="count-progress"></span>' +
    lockBadgeHtml() +
    "</p>" +
    '<div class="secchips">' +
    SECTIONS.map(
      (s, i) => '<button class="secchip" data-secjump="' + i + '">' + esc(s) + "</button>"
    ).join("") +
    "</div></div>" +
    '<div class="card" style="background:#ffffff;border:2px solid #FFB65E"><p style="margin:0;font-weight:700;color:#00729B">Anota aquí todo lo que hay en el ' +
    (part === 1 ? "cuarto frío" : "área de la cocina") +
    ", insumo por insumo.</p></div>" +
    (unconfigured
      ? '<p class="hint">⚠️ ' +
        unconfigured +
        " insumo(s) sin tamaño de envase — configúralos en Configuración para poder contar paquetes.</p>"
      : "") +
    '<div id="count-list">';
  SECTIONS.forEach((sec) => {
    h += '<h3 class="sec" data-resumen-sec="' + sec + '">' + sec + "</h3>";
    let list = PRODUCTS.filter((p) => p.sec === sec && cfgActive(p.id));

    if (sec === "TORTILLAS") {
      const order = ["tortilla-familiar", "tortilla-chica", "tortilla-sarten", "tortilla-canelo"];
      list = list.slice().sort((a, b) => order.indexOf(a.id) - order.indexOf(b.id));
    }
    list.forEach((p) => {
      if (p.sec === "TORTILLAS") {
        const open = tortOpen.has(p.id);
        h +=
          '<div class="prod" data-prod="' +
          p.id +
          '"><div class="prod-head tort-head" data-tort-toggle="' +
          p.id +
          '"><span><b>' +
          esc(p.name) +
          '</b> <span class="um">' +
          esc(p.um) +
          '</span><span class="tort-count" data-tort-count="' +
          p.id +
          '">' +
          tortCountText(p.id, part) +
          '</span></span><span class="tort-right"><span class="tot" data-tot="' +
          p.id +
          '">' +
          fmt(partTotal(S.draft, p.id, part)) +
          " <small>" +
          esc(p.um) +
          '</small></span><span class="tort-chev">' +
          (open ? "▾" : "▸") +
          "</span></span></div>" +
          '<div class="tort-body"' +
          (open ? "" : " hidden") +
          ">" +
          countInputsHtml(p.id, part) +
          devRowHtml(p.id) +
          "</div></div>";
      } else {
        h +=
          '<div class="prod" data-prod="' +
          p.id +
          '"><div class="prod-head"><span><b>' +
          esc(p.name) +
          '</b> <span class="um">' +
          esc(p.um) +
          '</span></span><span class="tot" data-tot="' +
          p.id +
          '">' +
          fmt(partTotal(S.draft, p.id, part)) +
          " <small>" +
          esc(p.um) +
          "</small></span></div>" +
          countInputsHtml(p.id, part) +
          devRowHtml(p.id) +
          "</div>";
      }
    });
  });
  h += "</div>";
  if (part === 1)
    h += '<button class="btn primary" id="btn-next-part">Siguiente: Cocina →</button>';
  else h += '<button class="btn primary" id="btn-to-explosion">Siguiente: Explosión →</button>';
  h += '<button class="btn secondary" id="btn-view-sheet">Ver hoja (con lo que llevo)</button>';
  el.innerHTML = h;
  updateCountHeadTop();
  el.querySelectorAll("[data-tort-toggle]").forEach((hd) =>
    hd.addEventListener("click", () => {
      const pid = hd.dataset.tortToggle;
      if (tortOpen.has(pid)) tortOpen.delete(pid);
      else tortOpen.add(pid);
      renderCount();
    })
  );
  el.querySelectorAll(".parttabs button").forEach((b) =>
    b.addEventListener("click", () => {
      const np = parseInt(b.dataset.part, 10);
      if (np !== ui.part) {
        ui.part = np;
        renderCount();
        stepAnim();
        stepTransition(np);
      }
    })
  );
  el.querySelectorAll("[data-secjump]").forEach((b) =>
    b.addEventListener("click", () => {
      const st = sectionStops()[parseInt(b.dataset.secjump, 10)];
      if (st) window.scrollTo({ top: st.y, behavior: "smooth" });
    })
  );
  const nb = document.getElementById("btn-next-part");
  if (nb)
    nb.addEventListener("click", () => {
      ui.part = 2;
      save();
      renderCount();
      stepAnim();
      stepTransition(2);
      window.scrollTo(0, 0);
    });
  const te = document.getElementById("btn-to-explosion");
  if (te)
    te.addEventListener("click", () => {
      ui.part = 3;
      save();
      renderCount();
      stepAnim();
      stepTransition(3);
      window.scrollTo(0, 0);
    });
  document.getElementById("btn-view-sheet").addEventListener("click", () => {
    ui.histId = null;
    save();
    show("sheet");
  });
  document.getElementById("btn-discard").addEventListener("click", () => {
    showConfirmModal(
      "Descartar borrador",
      "¿Descartar el borrador de este conteo? Se pierde lo capturado.",
      () => {
        S.draft = null;
        save();
        lockRelease();
        renderCount();
      }
    );
  });
  updateCountProgress();
  updateThumb();
}
/**
 * Actualiza el contador de productos contados.
 * @returns {void}
 */
function updateCountProgress() {
  const el = document.getElementById("count-progress");
  if (!el || !S.draft) return;
  const part = ui.part;
  el.textContent =
    "Contados en esta parte: " + countedInPart(S.draft, part) + "/" + PRODUCTS.length;
  document.querySelectorAll("[data-tot]").forEach((sp) => {
    const pid = sp.dataset.tot;
    const p = PRODUCTS.find((x) => x.id === pid);
    sp.innerHTML = fmt(partTotal(S.draft, pid, part)) + " <small>" + esc(p.um) + "</small>";
  });
  document.querySelectorAll("[data-tort-count]").forEach((sp) => {
    sp.textContent = tortCountText(sp.dataset.tortCount, part);
  });
  document.querySelectorAll("[data-flv-tot]").forEach((sp) => {
    const i = sp.dataset.flvTot.indexOf(":");
    const pid = sp.dataset.flvTot.slice(0, i),
      code = sp.dataset.flvTot.slice(i + 1);
    sp.textContent = fmt(flavorPartTotal(S.draft, pid, part, code));
  });
  document.querySelectorAll("[data-boxes-tot]").forEach((sp) => {
    sp.textContent = boxesPartTotal(S.draft, sp.dataset.boxesTot, part);
  });
  document.querySelectorAll("[data-cajas-tot]").forEach((sp) => {
    sp.textContent = fmt(invTotal(S.draft, sp.dataset.cajasTot));
  });
  document.querySelectorAll("[data-weigh-tot]").forEach((sp) => {
    sp.textContent = fmt(partTotal(S.draft, sp.dataset.weighTot, part));
  });
}

/**
 * Dibuja el paso de explosión.
 * @returns {void}
 */
function renderExplosion() {
  const el = document.getElementById("view-count");
  const rec = S.draft;
  const tot = explosionTotals(rec);
  const brk = explosionBreakdown(rec);
  const stored = rec.explosion && rec.explosion.confirmed ? rec.explosion : null;
  const differs =
    stored && Object.keys(tot).some((f) => Math.abs(num(stored[f]) - tot[f]) > 0.0005);
  const countedHtml = brk.length
    ? brk.map((b) => esc(b.label) + " ×" + fmt(b.n)).join(" · ")
    : "Sin pizzas con receta contadas.";
  const totRows = Object.keys(RECIPE_FIELDS)
    .filter((f) => num(tot[f]) > 0)
    .map(
      (f, i) =>
        '<div class="prod-head"' +
        (i === 0 ? ' style="margin-top:8px"' : "") +
        "><span><b>" +
        esc(RECIPE_FIELDS[f]) +
        '</b> <span class="um">KG</span></span><span class="tot" data-expl-tot="' +
        f +
        '">' +
        fmt(tot[f]) +
        " <small>kg</small></span></div>"
    )
    .join("");
  const brkHtml = brk.length
    ? '<div class="card"><p class="muted"><b>Por pizza</b></p>' +
      brk
        .map((b) => {
          return (
            '<div class="expl-brk" data-expl-brk="' +
            b.key +
            '"><div class="prod-head"><span><b>' +
            esc(b.label) +
            '</b> <span class="um">' +
            fmt(b.n) +
            " pizza" +
            (b.n === 1 ? "" : "s") +
            "</span></span></div>" +
            b.fields
              .map(
                (f) =>
                  '<div class="prod-head"><span>' +
                  RECIPE_FIELDS[f] +
                  ' <span class="um">KG</span></span><span class="tot">' +
                  fmt(b.vals[f]) +
                  " <small>kg</small></span></div>"
              )
              .join("") +
            "</div>"
          );
        })
        .join("") +
      "</div>"
    : "";
  const hdrE = S.draft.header || {};
  let h =
    '<div id="count-head"><div class="count-head-row"><h2>Explosión</h2><button class="btn ghost btn-discard-top" id="btn-discard">Descartar borrador</button></div>' +
    '<div class="parttabs">' +
    partTabsHtml(3) +
    "</div>" +
    '<p class="muted">' +
    esc(hdrE.sucursal || "Sin sucursal") +
    " · " +
    esc(fechaLarga(hdrE.fecha || "")) +
    (hdrE.hora ? " · " + esc(hora12(hdrE.hora)) : "") +
    (hdrE.turno ? " · " + esc(hdrE.turno) : "") +
    (hdrE.hechoPor ? " · por " + esc(hdrE.hechoPor) : "") +
    "</p></div>" +
    '<div class="card" style="background:#ffffff;border:2px solid #FFB65E"><p style="margin:0;font-weight:700;color:#00729B">Insumos que se usaron para las pizzas que quedaron en el inventario, según las recetas. Ya viene calculado: solo léelo y confírmalo.</p></div>' +
    '<div class="card"><p class="muted" style="margin:0"><b>Pizzas contadas</b><br>' +
    countedHtml +
    "</p></div>" +
    brkHtml +
    '<div class="card"><p class="muted"><b>Total</b></p>' +
    (totRows || '<p class="muted">Sin insumos: no hay pizzas con receta contadas.</p>') +
    "</div>" +
    (differs
      ? '<p class="hint">⚠️ Cambiaste el conteo (o una receta) después de confirmar: al confirmar de nuevo se actualiza con los valores de arriba.</p>'
      : "") +
    (stored && !differs ? '<p class="note">Ya confirmada con estos valores.</p>' : "") +
    '<button class="btn primary" id="btn-confirm-explosion">✓ Confirmar explosión</button>' +
    '<button class="btn secondary" id="btn-back-part2">← Volver a contar (Cocina)</button>';
  el.innerHTML = h;
  updateCountHeadTop();
  el.querySelectorAll(".parttabs button").forEach((b) =>
    b.addEventListener("click", () => {
      const np = parseInt(b.dataset.part, 10);
      if (np !== ui.part) {
        ui.part = np;
        renderCount();
        stepAnim();
        stepTransition(np);
      }
    })
  );
  document.getElementById("btn-confirm-explosion").addEventListener("click", () => {
    S.draft.explosion = { ...tot, confirmed: true };
    save();
    ui.part = 4;
    renderCount();
    stepAnim();
    stepTransition(4);
    window.scrollTo(0, 0);
  });
  document.getElementById("btn-back-part2").addEventListener("click", () => {
    ui.part = 2;
    renderCount();
    stepAnim();
    stepTransition(2);
    window.scrollTo(0, 0);
  });
  bindDiscard();
  updateThumb();
}

/**
 * Dibuja el paso de kardex.
 * @returns {void}
 */
function renderKardex() {
  const el = document.getElementById("view-count");
  const rec = S.draft;
  let h =
    '<div id="count-head"><div class="count-head-row"><h2>Confirmar Kardex</h2><button class="btn ghost btn-discard-top" id="btn-discard">Descartar borrador</button></div>' +
    '<div class="parttabs">' +
    partTabsHtml(4) +
    "</div>" +
    '<p class="muted">' +
    esc(rec.header.sucursal || "Sin sucursal") +
    " · " +
    esc(fechaLarga(rec.header.fecha)) +
    (rec.header.hora ? " · " + esc(hora12(rec.header.hora)) : "") +
    (rec.header.turno ? " · " + esc(rec.header.turno) : "") +
    (rec.header.hechoPor ? " · por " + esc(rec.header.hechoPor) : "") +
    "</p>" +
    '<div class="secchips">' +
    SECTIONS.map(
      (s, i) => '<button class="secchip" data-secjump="' + i + '">' + esc(s) + "</button>"
    ).join("") +
    "</div></div>" +
    '<div class="card" style="background:#ffffff;border:2px solid #FFB65E"><p style="margin:0;font-weight:700;color:#00729B">Escribe el kardex de cada producto (lo que marca el sistema).<br>El DIF se calcula solo: INV − KARDEX.</p></div>' +
    '<div id="kardex-list">';
  SECTIONS.forEach((sec) => {
    h += '<h3 class="sec" data-resumen-sec="' + sec + '">' + sec + "</h3>";
    let list = PRODUCTS.filter((p) => p.sec === sec && cfgActive(p.id));
    if (sec === "TORTILLAS") {
      const order = ["tortilla-familiar", "tortilla-chica", "tortilla-sarten", "tortilla-canelo"];
      list = list.slice().sort((a, b) => order.indexOf(a.id) - order.indexOf(b.id));
    }
    list.forEach((p) => {
      const k = num(rec.kardex && rec.kardex[p.id]);
      h +=
        '<div class="prod" data-prod="' +
        p.id +
        '"><div class="prod-head"><span><b>' +
        esc(p.name) +
        '</b> <span class="um">' +
        esc(p.um) +
        '</span></span><span class="tot">' +
        fmt(invTotal(rec, p.id)) +
        " <small>" +
        esc(p.um) +
        "</small></span></div>" +
        '<div class="fields"><label>Kardex<input type="number" step="0.001" inputmode="decimal" data-kardex="' +
        p.id +
        '" value="' +
        (k === 0 ? "" : esc(fmt(k))) +
        '"></label>' +
        '<label>DIF<span class="tot" data-kdif="' +
        p.id +
        '">' +
        fmt(difOf(rec, p.id)) +
        "</span></label></div></div>";
    });
  });
  h +=
    "</div>" +
    '<button class="btn primary" id="btn-to-confirm">Siguiente: Final →</button>' +
    '<button class="btn secondary" id="btn-view-sheet-kardex">Ver hoja final →</button>' +
    '<button class="btn secondary" id="btn-back-explosion">← Volver a Explosión</button>';
  el.innerHTML = h;
  updateCountHeadTop();
  el.querySelectorAll(".parttabs button").forEach((b) =>
    b.addEventListener("click", () => {
      const np = parseInt(b.dataset.part, 10);
      if (np !== ui.part) {
        ui.part = np;
        renderCount();
        stepAnim();
        stepTransition(np);
      }
    })
  );
  el.querySelectorAll("[data-secjump]").forEach((b) =>
    b.addEventListener("click", () => {
      const st = sectionStops()[parseInt(b.dataset.secjump, 10)];
      if (st) window.scrollTo({ top: st.y, behavior: "smooth" });
    })
  );
  document.getElementById("btn-to-confirm").addEventListener("click", () => {
    save();
    ui.part = 5;
    renderCount();
    stepAnim();
    stepTransition(5);
    window.scrollTo(0, 0);
  });
  document.getElementById("btn-view-sheet-kardex").addEventListener("click", () => {
    ui.histId = null;
    save();
    show("sheet");
  });
  document.getElementById("btn-back-explosion").addEventListener("click", () => {
    ui.part = 3;
    renderCount();
    stepAnim();
    stepTransition(3);
    window.scrollTo(0, 0);
  });
  bindDiscard();
  updateThumb();
}

/**
 * Pasos del conteo que aún no están terminados.
 * @param {Object} rec
 * @returns {Array}
 */
function missingSteps(rec) {
  const miss = [];
  if (countedInPart(rec, 1) === 0) miss.push("Cuarto frío");
  if (countedInPart(rec, 2) === 0) miss.push("Cocina");
  if (!(rec.explosion && rec.explosion.confirmed)) miss.push("Explosión");
  if (!PRODUCTS.some((p) => num(rec.kardex && rec.kardex[p.id]) !== 0)) miss.push("Kardex");
  return miss;
}

/**
 * Avisa los pasos sin terminar antes de guardar.
 * @param {Array} miss
 * @param {*} onContinue
 * @returns {void}
 */
function showStepWarning(miss, onContinue) {
  const old = document.getElementById("step-warning");
  if (old) old.remove();
  const d = document.createElement("div");
  d.id = "step-warning";
  d.className = "modal-bg";
  const txt =
    miss.length === 1
      ? "Aún no se ha realizado el paso " + miss[0] + ", ¿estás seguro de continuar?"
      : "Aún no se han realizado los pasos: " + miss.join(", ") + ". ¿Estás seguro de continuar?";
  d.innerHTML =
    '<div class="modal"><h3>⚠️ Paso sin realizar</h3><p class="muted">' +
    esc(txt) +
    "</p>" +
    '<button class="btn primary" id="warn-continue">Continuar de todos modos</button>' +
    '<button class="btn secondary" id="warn-back">Volver a revisar</button></div>';
  document.body.appendChild(d);
  document.getElementById("warn-continue").addEventListener("click", () => {
    d.remove();
    onContinue();
  });
  document.getElementById("warn-back").addEventListener("click", () => {
    d.remove();
  });
}

/**
 * Modal de confirmación con acción al aceptar.
 * @param {string} title
 * @param {string} msg
 * @param {*} onConfirm
 * @returns {void}
 */
function showConfirmModal(title, msg, onConfirm) {
  const old = document.getElementById("confirm-modal");
  if (old) old.remove();
  const d = document.createElement("div");
  d.id = "confirm-modal";
  d.className = "modal-bg";
  d.innerHTML =
    '<div class="modal"><h3>' +
    esc(title) +
    '</h3><p class="muted">' +
    esc(msg) +
    '</p><button class="btn primary" id="confirm-yes">Confirmar</button><button class="btn secondary" id="confirm-no">Cancelar</button></div>';
  document.body.appendChild(d);
  document.getElementById("confirm-yes").addEventListener("click", () => {
    d.remove();
    onConfirm();
  });
  document.getElementById("confirm-no").addEventListener("click", () => {
    d.remove();
  });
}

/**
 * Modal informativo de solo lectura.
 * @param {string} title
 * @param {string} msg
 * @returns {void}
 */
function showInfoModal(title, msg) {
  const old = document.getElementById("info-modal");
  if (old) old.remove();
  const d = document.createElement("div");
  d.id = "info-modal";
  d.className = "modal-bg";
  d.innerHTML =
    '<div class="modal"><h3>' +
    esc(title) +
    '</h3><p class="muted">' +
    esc(msg) +
    '</p><button class="btn primary" id="info-ok">Entendido</button></div>';
  document.body.appendChild(d);
  document.getElementById("info-ok").addEventListener("click", () => {
    d.remove();
  });
}

/**
 * Dibuja el paso final de revisión y guardado.
 * @returns {void}
 */
function renderConfirmacion() {
  const el = document.getElementById("view-count");
  const rec = S.draft;
  const hdr = rec.header || {};
  const c1 = countedInPart(rec, 1),
    c2 = countedInPart(rec, 2);
  const exOk = !!(rec.explosion && rec.explosion.confirmed);
  const kardDone = PRODUCTS.some((p) => num(rec.kardex && rec.kardex[p.id]) !== 0);
  const miss = missingSteps(rec);
  const chk = (ok) => (ok ? '<span class="chk ok">✓</span>' : '<span class="chk no">○</span>');
  let h =
    '<div id="count-head"><div class="count-head-row"><h2>Final</h2><button class="btn ghost btn-discard-top" id="btn-discard">Descartar borrador</button></div>' +
    '<div class="parttabs">' +
    partTabsHtml(5) +
    "</div>" +
    '<div class="card" style="background:#ffffff;border:2px solid #FFB65E"><p style="margin:0;font-weight:700;color:#00729B">Revisa que todo esté terminado y corrige aquí la fecha, la hora y quién hizo el inventario si algo se llenó mal al empezar.</p></div></div>' +
    '<div class="card"><p class="muted"><b>Pasos terminados</b></p>' +
    '<div class="chk-row">' +
    chk(c1 > 0) +
    "<span><b>Cuarto frío</b> · " +
    c1 +
    "/" +
    PRODUCTS.length +
    " productos con conteo</span></div>" +
    '<div class="chk-row">' +
    chk(c2 > 0) +
    "<span><b>Cocina</b> · " +
    c2 +
    "/" +
    PRODUCTS.length +
    " productos con conteo</span></div>" +
    '<div class="chk-row">' +
    chk(exOk) +
    "<span><b>Explosión</b>" +
    (exOk ? " · confirmada" : " · sin confirmar") +
    "</span></div>" +
    '<div class="chk-row">' +
    chk(kardDone) +
    "<span><b>Kardex</b>" +
    (kardDone ? " · con valores capturados" : " · sin capturar") +
    "</span></div>" +
    "</div>" +
    '<div class="card"><p class="muted"><b>Datos del inventario</b></p>' +
    '<label class="f">Fecha</label><input type="date" id="c-fecha" value="' +
    esc(hdr.fecha || isoDate(new Date())) +
    '">' +
    '<label class="f">Hora</label><input type="time" id="c-hora" value="' +
    esc(hdr.hora || hhmm(new Date())) +
    '">' +
    '<label class="f">Hecho por</label><input type="text" id="c-hechopor" placeholder="Ej. Juan" value="' +
    esc(hdr.hechoPor || "") +
    '">' +
    '<p class="note">La sucursal y el turno vienen de tu cuenta y no se cambian aquí. La fecha, la hora y el Hecho por se guardan solos al escribirlos.</p></div>' +
    '<button class="btn primary" id="btn-view-sheet-confirm">💾 ' +
    (S.draft && S.draft._editId ? "Guardar cambios" : "Guardar en el historial") +
    "</button>" +
    '<button class="btn secondary" id="btn-back-kardex">← Volver a Kardex</button>';
  el.innerHTML = h;
  updateCountHeadTop();
  el.querySelectorAll(".parttabs button").forEach((b) =>
    b.addEventListener("click", () => {
      const np = parseInt(b.dataset.part, 10);
      if (np !== ui.part) {
        ui.part = np;
        renderCount();
        stepAnim();
        stepTransition(np);
      }
    })
  );
  document.getElementById("btn-view-sheet-confirm").addEventListener("click", () => {
    S.draft.header.fecha = document.getElementById("c-fecha").value || isoDate(new Date());
    S.draft.header.hora = document.getElementById("c-hora").value || hhmm(new Date());
    const hp = document.getElementById("c-hechopor").value.trim();
    S.draft.header.hechoPor = hp;
    S.prefs.hechoPor = hp;
    save();
    const isEdit = !!(S.draft && S.draft._editId);
    const go = () =>
      showConfirmModal(
        isEdit ? "Guardar cambios" : "Guardar en el historial",
        isEdit
          ? "¿Guardar los cambios en este inventario?"
          : "¿Guardar este inventario en el historial?",
        saveToHistory
      );
    if (miss.length) showStepWarning(miss, go);
    else go();
  });
  document.getElementById("btn-back-kardex").addEventListener("click", () => {
    ui.part = 4;
    renderCount();
    stepAnim();
    stepTransition(4);
    window.scrollTo(0, 0);
  });
  bindDiscard();
  updateThumb();
}
document.getElementById("view-count").addEventListener("input", (e) => {
  if (
    S.draft &&
    (e.target.id === "c-fecha" || e.target.id === "c-hora" || e.target.id === "c-hechopor")
  ) {
    if (e.target.id === "c-fecha" && e.target.value) S.draft.header.fecha = e.target.value;
    if (e.target.id === "c-hora" && e.target.value) S.draft.header.hora = e.target.value;
    if (e.target.id === "c-hechopor") {
      S.draft.header.hechoPor = e.target.value.trim();
      S.prefs.hechoPor = S.draft.header.hechoPor;
    }
    save();
    return;
  }
  const kinp = e.target.closest("input[data-kardex]");
  if (kinp && S.draft) {
    if (!S.draft.kardex) S.draft.kardex = {};
    S.draft.kardex[kinp.dataset.kardex] = kinp.value;
    save();
    const pid = kinp.dataset.kardex;
    const cell = document.querySelector('[data-kdif="' + pid + '"]');
    if (cell) cell.textContent = fmt(difOf(S.draft, pid));
    return;
  }
  const inp = e.target.closest("input[data-pid]");
  if (!inp || !S.draft) return;
  const pid = inp.dataset.pid,
    field = inp.dataset.field,
    part = inp.dataset.part;
  if (!S.draft.parts[part]) S.draft.parts[part] = {};
  if (!S.draft.parts[part][pid]) S.draft.parts[part][pid] = {};
  if (inp.dataset.flavor) {
    if (!S.draft.parts[part][pid].flavors) S.draft.parts[part][pid].flavors = {};
    if (!S.draft.parts[part][pid].flavors[inp.dataset.flavor])
      S.draft.parts[part][pid].flavors[inp.dataset.flavor] = {};
    S.draft.parts[part][pid].flavors[inp.dataset.flavor][field] = inp.value;
  } else if (inp.dataset.bagIdx != null) {
    if (!Array.isArray(S.draft.parts[part][pid].bolsas)) S.draft.parts[part][pid].bolsas = [];
    S.draft.parts[part][pid].bolsas[parseInt(inp.dataset.bagIdx, 10)] = inp.value;
  } else {
    S.draft.parts[part][pid][field] = inp.value;
  }
  save();
  updateCountProgress();
});

document.getElementById("view-count").addEventListener("change", (e) => {
  const cb = e.target.closest("input[data-devcheck]");
  if (!cb || !S.draft) return;
  const pid = cb.dataset.devcheck;
  const row = cb.closest(".devrow");
  const qty = row ? row.querySelector("[data-devqty]") : null;
  const wrap = qty ? qty.closest(".devqty") : null;
  if (cb.checked) {
    devOpen.add(pid);
    if (wrap) {
      wrap.hidden = false;
      qty.focus();
    }
  } else {
    devOpen.delete(pid);
    if (!S.draft.devmer) S.draft.devmer = {};
    S.draft.devmer[pid] = "";
    if (wrap) wrap.hidden = true;
    if (qty) qty.value = "";
    save();
  }
});

document.getElementById("view-count").addEventListener("input", (e) => {
  const inp = e.target.closest("input[data-devqty]");
  if (!inp || !S.draft) return;
  if (!S.draft.devmer) S.draft.devmer = {};
  S.draft.devmer[inp.dataset.devqty] = inp.value;
  save();
});

/**
 * HTML del resumen de un inventario.
 * @param {Object} rec
 * @returns {string}
 */
function resumenHtml(rec) {
  const line = (label, val, hl, strong) => {
    return (
      '<div class="resumen-line' +
      (hl ? " hl" : "") +
      '"><span>' +
      esc(label) +
      '</span><span class="resumen-val">' +
      (strong || hl ? "<b>" + esc(val) + "</b>" : esc(val)) +
      "</span></div>"
    );
  };
  const dmOf = (pid) => {
    const v = rec.devmer && rec.devmer[pid] != null ? rec.devmer[pid] : "";
    return v === "" ? "0" : fmt(num(v));
  };
  const kardOf = (pid) => {
    const k = num(rec.kardex && rec.kardex[pid]);
    return k === 0 ? "0" : fmt(k);
  };
  let h = "";
  SECTIONS.forEach((sec) => {
    h += '<h3 class="sec" data-resumen-sec="' + sec + '">' + sec + "</h3>";
    PRODUCTS.filter((p) => p.sec === sec).forEach((p) => {
      const inv = invTotal(rec, p.id);
      h +=
        '<div class="prod resumen-prod" data-row="' +
        p.id +
        '" data-name="' +
        esc(p.name) +
        '"><div class="prod-head"><span><b>' +
        esc(p.name) +
        '</b> <span class="um">' +
        esc(p.um) +
        '</span></span></div><div class="resumen-lines">';
      if (sec === "CAJAS") {
        const vac = vaciasTotal(rec, p.id);
        const conTort =
          (p.id === "caja-familiar-qp" ? cajasFamiliarTotal(rec) : cajasChicaTotal(rec)) - vac;
        h += line("Vacías", fmt(vac));
        h += line("Con tortillas", fmt(conTort));
      }
      if (sec === "TORTILLAS" && p.id !== "tortilla-canelo") {
        flavorsOf(p.id).forEach((f) => {
          h += line(f.code + " · " + f.name, fmt(num(flavorCellValue(rec, p.id, f.code))));
        });
      }

      if (sec !== "CAJAS" && (sec !== "TORTILLAS" || p.id === "tortilla-canelo")) {
        h += line("Cuarto frío", fmt(partTotal(rec, p.id, 1)));
        h += line("Cocina", fmt(partTotal(rec, p.id, 2)));
        const exKey = EXPLOSION_PRODUCTS[p.id];
        if (exKey) h += line("Explosión", fmt(num(explosionOf(rec)[exKey])));
      }
      h += line("Devolución/Merma", dmOf(p.id));
      h += line("Inventario", fmt(inv), true);
      h += line("Kardex", kardOf(p.id), true);
      h += line("DIF", fmt(difOf(rec, p.id)), true, true);
      h += "</div></div>";
    });
  });
  return h;
}
/**
 * Filtra los renglones del resumen según la búsqueda.
 * @returns {void}
 */
function applyResumenSearch() {
  const el = document.getElementById("view-sheet");
  if (!el) return;
  const q = normText(ui.resumenSearch || "");
  const si = document.getElementById("resumen-search");
  if (si && si.value !== (ui.resumenSearch || "")) si.value = ui.resumenSearch || "";
  let visible = 0;
  el.querySelectorAll(".resumen-prod").forEach((div) => {
    const name = div.dataset.name || "";
    const match = q === "" || normText(name).includes(q);
    div.hidden = !match;
    if (match) visible++;
  });
  el.querySelectorAll("h3.sec[data-resumen-sec]").forEach((head) => {
    const sec = head.dataset.resumenSec;

    const any = [...el.querySelectorAll(".resumen-prod")].some((d) => {
      if (d.hidden) return false;
      const pid = d.dataset.row;
      const prod = PRODUCTS.find((x) => x.id === pid);
      return prod && prod.sec === sec;
    });
    head.hidden = q !== "" && !any;
  });
  const nr = document.getElementById("resumen-no-results");
  if (nr) nr.hidden = !(q !== "" && visible === 0);
}

export {
  show,
  bindDiscard,
  updateQuickNav,
  maxScroll,
  updateThumb,
  updateCountHeadTop,
  sectionStops,
  nearestStop,
  tortFlavorsDone,
  tortCountText,
  devRowHtml,
  countInputsHtml,
  partTabsHtml,
  stepAnim,
  stepMsg,
  showStepOverlay,
  stepTransition,
  renderCount,
  updateCountProgress,
  renderExplosion,
  renderKardex,
  missingSteps,
  showStepWarning,
  showConfirmModal,
  showInfoModal,
  renderConfirmacion,
  resumenHtml,
  applyResumenSearch,
  quicknavEl,
  sliderEl,
  thumbEl,
  dragStartY,
  devOpen,
  tortOpen,
  _lastStepPart,
};
