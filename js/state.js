/** Aluna Inventory: estado global, persistencia y migraciones. */
"use strict";

import {
  DEFAULT_RECIPES,
  FLAVORS,
  LS,
  NO_CHICA_CODES,
  PRODUCTS,
  RECIPES,
  TORTILLA_PER_BOX_ESP,
  defaultCfg,
} from "./data.js";
import { num } from "./utils.js";
import { updateCountHeadTop } from "./count.js";

let S = {
  cfg: defaultCfg(),
  cfgTs: 0,
  cfgDirty: false,
  cfgPending: false,
  cfgBaseTs: 0,
  cfgPendingBase: null,
  history: [],
  draft: null,
  prefs: { sucursal: "", turno: "1 y 2", fontSize: "normal", hechoPor: "", guideSeen: 0 },
};
let ui = {
  view: "count",
  part: 1,
  histId: null,
  cfgTab: "general",
  cfgSearch: "",
  cfgRecipeSearch: "",
  resumenSearch: "",
};
/**
 * Carga el estado guardado y aplica migraciones de compatibilidad.
 * @returns {*}
 */
function load() {
  try {
    const raw = localStorage.getItem(LS);
    if (raw) {
      const d = JSON.parse(raw);
      if (d && typeof d === "object") {
        if (d.cfg) S.cfg = Object.assign(defaultCfg(), d.cfg);
        if (d.cfgTs) S.cfgTs = d.cfgTs;
        S.cfgDirty = !!d.cfgDirty;
        S.cfgPending = !!d.cfgPending;
        if (d.cfgBaseTs) S.cfgBaseTs = d.cfgBaseTs;
        if (d.cfgPendingBase) S.cfgPendingBase = d.cfgPendingBase;
        if (Array.isArray(d.history)) S.history = d.history;
        if (d.draft) S.draft = d.draft;
        if (d.prefs) {
          S.prefs.sucursal = d.prefs.sucursal || "";
          S.prefs.turno = d.prefs.turno || "1 y 2";
          S.prefs.hechoPor = d.prefs.hechoPor || "";
          const fs = ["chico", "normal", "grande", "muygrande"];
          S.prefs.fontSize = fs.includes(d.prefs.fontSize) ? d.prefs.fontSize : "normal";
          S.prefs.guideSeen = d.prefs.guideSeen ? 1 : 0;
        }
      }
    }
  } catch (e) {}
  compatCfg();
  compatDraftCanelo();
  compatNoChica();
}

/**
 * Migra el conteo del canelo al formato simple (cajas y sueltas).
 * @param {Object} rec
 * @returns {*}
 */
function migrateCaneloRecord(rec) {
  if (!rec || !rec.parts) return;
  ["1", "2"].forEach((part) => {
    const d = rec.parts[part] && rec.parts[part]["tortilla-canelo"];
    if (!d || !d.flavors) return;
    const fl = d.flavors;
    let cajas = num(fl["C"] && fl["C"].cajas);
    let sueltas = num(fl["C"] && fl["C"].sueltas);
    FLAVORS.forEach((f) => {
      if (f.code === "C") return;
      const x = fl[f.code] || {};
      sueltas += num(x.cajas) * 1 + num(x.sueltas);
    });
    d.cajas = cajas;
    d.sueltas = sueltas;
    delete d.flavors;
  });
}
/**
 * Aplica la migración del canelo al borrador actual.
 * @returns {*}
 */
function compatDraftCanelo() {
  migrateCaneloRecord(S.draft);
}

/**
 * Elimina especialidades combinadas de la tortilla chica en registros viejos.
 * @param {Object} rec
 * @returns {*}
 */
function migrateNoChicaRecord(rec) {
  if (!rec || !rec.parts) return;
  ["1", "2"].forEach((part) => {
    const d = rec.parts[part] && rec.parts[part]["tortilla-chica"];
    if (!d || !d.flavors) return;
    NO_CHICA_CODES.forEach((c) => {
      delete d.flavors[c];
    });
  });
}
/**
 * Aplica la limpieza de combinadas chicas al estado cargado.
 * @returns {*}
 */
function compatNoChica() {
  migrateNoChicaRecord(S.draft);
  if (Array.isArray(S.history)) S.history.forEach(migrateNoChicaRecord);
}

/**
 * Normaliza la configuración y rellena campos faltantes con valores por defecto.
 * @returns {*}
 */
function compatCfg() {
  PRODUCTS.forEach((p) => {
    if (S.cfg[p.id] && S.cfg[p.id].active === undefined) S.cfg[p.id].active = true;
    if (
      p.sec === "TORTILLAS" &&
      p.id !== "tortilla-canelo" &&
      S.cfg[p.id] &&
      S.cfg[p.id].inPackage &&
      S.cfg[p.id].qtyPerPackageEsp == null
    )
      S.cfg[p.id].qtyPerPackageEsp = TORTILLA_PER_BOX_ESP[p.id];
  });

  if (S.cfg["tortilla-canelo"]) delete S.cfg["tortilla-canelo"].qtyPerPackageEsp;

  PRODUCTS.forEach((p) => {
    const c = S.cfg[p.id];
    if (c && c.group === "nocontable" && !Array.isArray(c.bagTypes)) {
      c.bagTypes = num(c.envSize) > 0 ? [{ name: "", size: num(c.envSize) }] : [];
    }
  });

  if (S.cfg["tortilla-chica"] && num(S.cfg["tortilla-chica"].qtyPerPackage) === 3)
    S.cfg["tortilla-chica"].qtyPerPackage = 2;

  ["salsa-habanera-sobre", "salsa-tradicional-sobre"].forEach((id) => {
    const c = S.cfg[id];
    if (c && c.group === "contable" && !c.weighBag) {
      c.inPackage = true;
      c.qtyPerPackage = 500;
      c.weighBag = true;
      c.weightPerPiece = 0.009;
    }
    if (c && c.weighBag) {
      if (!c.inPackage) c.inPackage = true;
      if (num(c.weightPerPiece) <= 0) c.weightPerPiece = 0.009;
    }
  });

  if (!S.cfg.recipes || typeof S.cfg.recipes !== "object")
    S.cfg.recipes = JSON.parse(JSON.stringify(DEFAULT_RECIPES));
  RECIPES.forEach((def) => {
    const base = DEFAULT_RECIPES[def.key];
    let q = S.cfg.recipes[def.key];
    if (!q || typeof q !== "object") q = S.cfg.recipes[def.key] = {};
    def.fields.forEach((f) => {
      const v = q[f];
      q[f] = v != null && v !== "" && isFinite(num(v)) && num(v) >= 0 ? num(v) : base[f];
    });
  });
}
/**
 * Persiste el estado en almacenamiento local.
 * @returns {void}
 */
function save() {
  try {
    localStorage.setItem(LS, JSON.stringify(S));
  } catch (e) {}
}

const FONT_SIZES = { chico: "Chico", normal: "Normal", grande: "Grande", muygrande: "Muy grande" };
/**
 * Aplica el tamaño de letra elegido a la interfaz.
 * @returns {void}
 */
function applyFontSize() {
  const fs = FONT_SIZES[S.prefs.fontSize] ? S.prefs.fontSize : "normal";
  const de = document.documentElement;
  de.classList.toggle("fs-chico", fs === "chico");
  de.classList.toggle("fs-grande", fs === "grande");
  de.classList.toggle("fs-muygrande", fs === "muygrande");
  updateCountHeadTop();
}

export {
  load,
  migrateCaneloRecord,
  compatDraftCanelo,
  migrateNoChicaRecord,
  compatNoChica,
  compatCfg,
  save,
  applyFontSize,
  S,
  ui,
  FONT_SIZES,
};
