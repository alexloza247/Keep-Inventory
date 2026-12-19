/** Aluna Inventory: cálculos de inventario y explosión. */
"use strict";

import { DEFAULT_RECIPES, EXPLOSION_PRODUCTS, FLAVORS, PRODUCTS, RECIPES } from "./data.js";
import { S, save, ui } from "./state.js";
import { hhmm, isoDate, num } from "./utils.js";

/**
 * Crea un borrador de inventario nuevo.
 * @returns {Object}
 */
function newDraft() {
  const now = new Date();

  return {
    header: { sucursal: "", turno: "", fecha: isoDate(now), hora: hhmm(now), hechoPor: "" },
    parts: { 1: {}, 2: {} },
    kardex: {},
    flavors: {},
    dev: {},
    devmer: {},
    createdAt: Date.now(),
    _cfg: JSON.parse(JSON.stringify(S.cfg)),
  };
}
/**
 * Registro en edición o el borrador actual.
 * @returns {Object}
 */
function currentRec() {
  return ui.histId ? S.history.find((h) => h.id === ui.histId) || null : S.draft;
}

/**
 * Configuración aplicable a un registro: en vivo para el borrador, congelada para guardados.
 * @param {Object} rec
 * @returns {Object}
 */
function cfgFor(rec) {
  if (rec && rec === S.draft) return S.cfg;
  if (rec && rec._cfg) return rec._cfg;
  return S.cfg;
}

/**
 * Convierte lo contado al cambiar el método de conteo (piezas/cajas y sueltas).
 * @returns {*}
 */
function migrateDraftCfg() {
  if (!S.draft || !S.draft.parts) return;
  let changed = false;
  ["1", "2"].forEach((part) => {
    const pp = S.draft.parts[part] || {};
    Object.keys(pp).forEach((pid) => {
      const cfg = S.cfg[pid];
      const d = pp[pid];
      if (!cfg || !d || cfg.group !== "contable" || cfg.weighBag) return;
      const has = (f) => d[f] != null && d[f] !== "";
      if (cfg.inPackage) {
        if (has("piezas") && !has("cajas") && !has("sueltas")) {
          d.sueltas = d.piezas;
          delete d.piezas;
          changed = true;
        }
      } else {
        if (!has("piezas") && (has("cajas") || has("sueltas"))) {
          d.piezas = num(d.cajas) * num(cfg.qtyPerPackage) + num(d.sueltas);
          delete d.cajas;
          delete d.sueltas;
          changed = true;
        }
      }
    });
  });
  if (changed) save();
}

/**
 * Tortillas por caja según tipo y especialidad.
 * @param {string} pid
 * @param {string} code
 * @param {Object} cfg
 * @returns {number}
 */
function tortillaPerBox(pid, code, cfg) {
  cfg = cfg || S.cfg;
  const c = cfg[pid];
  if (!c) return 0;
  return code === "C" ? num(c.qtyPerPackage) : num(c.qtyPerPackageEsp);
}
/**
 * Total de una especialidad de tortilla en una parte del conteo.
 * @param {Object} rec
 * @param {string} pid
 * @param {number} part
 * @param {string} code
 * @returns {number}
 */
function flavorPartTotal(rec, pid, part, code) {
  if (!rec) return 0;
  const d = (rec.parts[String(part)] && rec.parts[String(part)][pid]) || {};
  const fl = (d.flavors && d.flavors[code]) || {};
  return num(fl.cajas) * tortillaPerBox(pid, code, cfgFor(rec)) + num(fl.sueltas);
}
/**
 * Total de una especialidad de tortilla en ambas partes.
 * @param {Object} rec
 * @param {string} pid
 * @param {string} code
 * @returns {number}
 */
function flavorTotal(rec, pid, code) {
  return flavorPartTotal(rec, pid, 1, code) + flavorPartTotal(rec, pid, 2, code);
}

/**
 * Valor de una celda de especialidad para la hoja.
 * @param {Object} rec
 * @param {string} pid
 * @param {string} code
 * @returns {number}
 */
function flavorCellValue(rec, pid, code) {
  const stored = rec.flavors && rec.flavors[pid] ? rec.flavors[pid][code] : undefined;
  const hasFl = partHasFlavors(rec, pid, 1) || partHasFlavors(rec, pid, 2);
  if (pid === "tortilla-canelo" && !hasFl) {
    const tot = invTotal(rec, pid);
    if (tot !== 0) return code === "C" ? tot : 0;
    return stored == null || stored === "" ? 0 : stored;
  }
  return hasFl ? flavorTotal(rec, pid, code) : stored == null || stored === "" ? 0 : stored;
}
/**
 * Cajas de un tipo de tortilla en una parte del conteo.
 * @param {Object} rec
 * @param {string} pid
 * @param {number} part
 * @returns {number}
 */
function boxesPartTotal(rec, pid, part) {
  if (!rec) return 0;
  const d = (rec.parts[String(part)] && rec.parts[String(part)][pid]) || {};
  const fl = d.flavors || {};
  return FLAVORS.reduce((a, f) => a + num(fl[f.code] && fl[f.code].cajas), 0);
}
/**
 * Indica si una parte tiene conteo por especialidades.
 * @param {Object} rec
 * @param {string} pid
 * @param {number} part
 * @returns {boolean}
 */
function partHasFlavors(rec, pid, part) {
  if (!rec) return false;
  const d = rec.parts && rec.parts[String(part)] && rec.parts[String(part)][pid];
  if (!d || !d.flavors) return false;
  return FLAVORS.some((f) => {
    const x = d.flavors[f.code];
    return x && (num(x.cajas) !== 0 || num(x.sueltas) !== 0);
  });
}

/**
 * Cajas enteras y parciales de un tipo de tortilla en una parte.
 * @param {Object} rec
 * @param {string} pid
 * @param {number} part
 * @returns {*}
 */
function boxesOfTypePart(rec, pid, part) {
  if (!rec) return 0;
  const d = (rec.parts[String(part)] && rec.parts[String(part)][pid]) || {};
  if (partHasFlavors(rec, pid, part)) {
    const fl = d.flavors || {};
    return FLAVORS.reduce((a, f) => {
      const x = fl[f.code] || {};
      return a + num(x.cajas) + (num(x.sueltas) > 0 ? 1 : 0);
    }, 0);
  }

  return num(d.cajas) + (num(d.sueltas) > 0 ? 1 : 0);
}

/**
 * Total de cajas familiares según las tortillas contadas.
 * @param {Object} rec
 * @returns {number}
 */
function cajasFamiliarTotal(rec) {
  return (
    [1, 2].reduce(
      (a, part) =>
        a +
        boxesOfTypePart(rec, "tortilla-familiar", part) +
        boxesOfTypePart(rec, "tortilla-sarten", part),
      0
    ) + vaciasTotal(rec, "caja-familiar-qp")
  );
}
/**
 * Total de cajas chicas según las tortillas contadas.
 * @param {Object} rec
 * @returns {number}
 */
function cajasChicaTotal(rec) {
  return (
    [1, 2].reduce(
      (a, part) =>
        a +
        boxesOfTypePart(rec, "tortilla-chica", part) +
        boxesOfTypePart(rec, "tortilla-canelo", part),
      0
    ) + vaciasTotal(rec, "caja-chica")
  );
}

/**
 * Cajas vacías contadas en una parte.
 * @param {Object} rec
 * @param {string} pid
 * @param {number} part
 * @returns {number}
 */
function vaciasPart(rec, pid, part) {
  if (!rec) return 0;
  const d = (rec.parts[String(part)] && rec.parts[String(part)][pid]) || {};
  return num(d.vacias);
}
/**
 * Total de cajas vacías de un tamaño.
 * @param {Object} rec
 * @param {string} pid
 * @returns {number}
 */
function vaciasTotal(rec, pid) {
  return vaciasPart(rec, pid, 1) + vaciasPart(rec, pid, 2);
}

/**
 * Cajas enteras de una especialidad en una parte.
 * @param {Object} rec
 * @param {string} pid
 * @param {number} part
 * @param {string} code
 * @returns {number}
 */
function boxesFlavorPart(rec, pid, part, code) {
  if (!rec) return 0;
  const d = (rec.parts[String(part)] && rec.parts[String(part)][pid]) || {};
  if (!partHasFlavors(rec, pid, part)) return 0;
  const fl = (d.flavors && d.flavors[code]) || {};
  return num(fl.cajas);
}

/**
 * Caja parcial de una especialidad en una parte (1 si hay sueltas).
 * @param {Object} rec
 * @param {string} pid
 * @param {number} part
 * @param {string} code
 * @returns {number}
 */
function partialFlavorPart(rec, pid, part, code) {
  if (!rec) return 0;
  const d = (rec.parts[String(part)] && rec.parts[String(part)][pid]) || {};
  if (!partHasFlavors(rec, pid, part)) return 0;
  const fl = (d.flavors && d.flavors[code]) || {};
  return num(fl.sueltas) > 0 ? 1 : 0;
}

/**
 * Cajas parciales de un tipo de tortilla en una parte.
 * @param {Object} rec
 * @param {string} pid
 * @param {number} part
 * @returns {number}
 */
function partialsOfTypePart(rec, pid, part) {
  if (!rec) return 0;
  const d = (rec.parts[String(part)] && rec.parts[String(part)][pid]) || {};
  if (partHasFlavors(rec, pid, part)) {
    const fl = d.flavors || {};
    return FLAVORS.reduce((a, f) => a + (fl[f.code] && num(fl[f.code].sueltas) > 0 ? 1 : 0), 0);
  }
  return num(d.sueltas) > 0 ? 1 : 0;
}

/**
 * Tipos de bolsa configurados para un producto.
 * @param {Object} cfg
 * @returns {Array}
 */
function bagTypesOf(cfg) {
  if (cfg && Array.isArray(cfg.bagTypes)) return cfg.bagTypes;
  if (cfg && num(cfg.envSize) > 0) return [{ name: "", size: num(cfg.envSize) }];
  return [];
}
/**
 * Total contado de un producto en una parte.
 * @param {Object} rec
 * @param {string} pid
 * @param {number} part
 * @returns {number}
 */
function partTotal(rec, pid, part) {
  if (!rec) return 0;
  const cfg = cfgFor(rec)[pid];
  if (!cfg) return 0;
  const d = (rec.parts[String(part)] && rec.parts[String(part)][pid]) || {};
  const p = PRODUCTS.find((x) => x.id === pid);

  if (pid === "caja-familiar-qp")
    return (
      boxesOfTypePart(rec, "tortilla-familiar", part) +
      boxesOfTypePart(rec, "tortilla-sarten", part) +
      num(d.vacias)
    );
  if (pid === "caja-chica")
    return (
      boxesOfTypePart(rec, "tortilla-chica", part) +
      boxesOfTypePart(rec, "tortilla-canelo", part) +
      num(d.vacias)
    );

  if (p && p.sec === "TORTILLAS" && cfg.group === "contable" && cfg.inPackage) {
    if (partHasFlavors(rec, pid, part))
      return FLAVORS.reduce((a, f) => a + flavorPartTotal(rec, pid, part, f.code), 0);

    return num(d.cajas) * num(cfg.qtyPerPackage) + num(d.sueltas);
  }
  if (cfg.group === "contable") {
    if (cfg.inPackage && cfg.weighBag) {
      const wpp = num(cfg.weightPerPiece) > 0 ? num(cfg.weightPerPiece) : 0.009;
      return num(d.cajas) * num(cfg.qtyPerPackage) + Math.round(num(d.pesoBolsa) / wpp);
    }
    if (cfg.inPackage) return num(d.cajas) * num(cfg.qtyPerPackage) + num(d.sueltas);
    return num(d.piezas);
  }
  let t = 0;

  const types = bagTypesOf(cfg);
  const bolsas = Array.isArray(d.bolsas) ? d.bolsas : null;
  if (bolsas)
    types.forEach((ty, i) => {
      t += num(bolsas[i]) * num(ty.size);
    });
  else if (num(d.envases) > 0)
    t += num(d.envases) * (types.length ? num(types[0].size) : num(cfg.envSize));
  t += num(d.sueltos);

  if (Number(part) === 2 && cfg.useTare && d.bascula != null && d.bascula !== "")
    t += Math.max(0, num(d.bascula) - num(cfg.tareWeight));
  return t;
}

/**
 * Inventario total de un producto (ambas partes, devolución/merma y explosión).
 * @param {Object} rec
 * @param {string} pid
 * @returns {number}
 */
function invTotal(rec, pid) {
  let t = partTotal(rec, pid, 1) + partTotal(rec, pid, 2);
  const exKey = EXPLOSION_PRODUCTS[pid];
  if (exKey) t += num(explosionOf(rec)[exKey]);
  t += num(rec.devmer && rec.devmer[pid]);
  return t;
}
/**
 * Diferencia entre inventario y kardex de un producto.
 * @param {Object} rec
 * @param {string} pid
 * @returns {number}
 */
function difOf(rec, pid) {
  return invTotal(rec, pid) - num(rec.kardex ? rec.kardex[pid] : 0);
}

/**
 * Recetas de explosión aplicables a una configuración.
 * @param {Object} cfg
 * @returns {Object}
 */
function recipesOf(cfg) {
  cfg = cfg || S.cfg;
  const r = cfg.recipes;
  if (!r || typeof r !== "object") return JSON.parse(JSON.stringify(DEFAULT_RECIPES));
  const out = {};
  RECIPES.forEach((def) => {
    const base = DEFAULT_RECIPES[def.key];
    const q = r[def.key] && typeof r[def.key] === "object" ? r[def.key] : {};
    out[def.key] = {};
    def.fields.forEach((f) => {
      const v = q[f];
      out[def.key][f] = v != null && v !== "" && isFinite(num(v)) && num(v) >= 0 ? num(v) : base[f];
    });
  });
  return out;
}

/**
 * Totales de insumos consumidos según las tortillas contadas.
 * @param {Object} rec
 * @returns {Object}
 */
function explosionTotals(rec) {
  const r = recipesOf(cfgFor(rec));
  const rd = (v) => Math.round(v * 1000) / 1000;
  const out = {};
  RECIPES.forEach((def) => {
    const n = flavorTotal(rec, def.tortilla, def.code);
    const q = r[def.key] || {};
    def.fields.forEach((f) => {
      out[f] = (out[f] || 0) + n * num(q[f]);
    });
  });
  Object.keys(out).forEach((f) => {
    out[f] = rd(out[f]);
  });
  return out;
}

/**
 * Explosión confirmada o calculada de un inventario.
 * @param {Object} rec
 * @returns {Object}
 */
function explosionOf(rec) {
  if (rec && rec.explosion && rec.explosion.confirmed) {
    const out = {};
    Object.keys(rec.explosion).forEach((k) => {
      if (k !== "confirmed") out[k] = num(rec.explosion[k]);
    });
    return out;
  }
  return explosionTotals(rec);
}

/**
 * Desglose de la explosión por especialidad.
 * @param {Object} rec
 * @returns {*}
 */
function explosionBreakdown(rec) {
  const r = recipesOf(cfgFor(rec));
  const rd = (v) => Math.round(v * 1000) / 1000;
  const out = [];
  RECIPES.forEach((def) => {
    const n = flavorTotal(rec, def.tortilla, def.code);
    if (n <= 0) return;
    const q = r[def.key] || {};
    const vals = {};
    def.fields.forEach((f) => {
      vals[f] = rd(n * num(q[f]));
    });
    out.push({ key: def.key, label: def.label, n: n, fields: def.fields.slice(), vals: vals });
  });
  return out;
}
/**
 * Indica si un registro tiene datos capturados.
 * @param {Object} rec
 * @param {string} pid
 * @returns {boolean}
 */
function hasData(rec, pid) {
  if (invTotal(rec, pid) !== 0) return true;
  if (num(rec.kardex && rec.kardex[pid]) !== 0) return true;
  const fl = rec.flavors && rec.flavors[pid];
  if (fl && Object.keys(fl).some((k) => num(fl[k]) !== 0)) return true;
  if (num(rec.dev && rec.dev[pid]) !== 0) return true;
  if (num(rec.devmer && rec.devmer[pid]) !== 0) return true;
  return false;
}
/**
 * Cantidad de productos con conteo en una parte.
 * @param {Object} rec
 * @param {number} part
 * @returns {number}
 */
function countedInPart(rec, part) {
  let n = 0;
  PRODUCTS.forEach((p) => {
    if (partTotal(rec, p.id, part) !== 0) n++;
  });
  return n;
}
("use strict");

const scrollPos = {};

export {
  newDraft,
  currentRec,
  cfgFor,
  migrateDraftCfg,
  tortillaPerBox,
  flavorPartTotal,
  flavorTotal,
  flavorCellValue,
  boxesPartTotal,
  partHasFlavors,
  boxesOfTypePart,
  cajasFamiliarTotal,
  cajasChicaTotal,
  vaciasPart,
  vaciasTotal,
  boxesFlavorPart,
  partialFlavorPart,
  partialsOfTypePart,
  bagTypesOf,
  partTotal,
  invTotal,
  difOf,
  recipesOf,
  explosionTotals,
  explosionOf,
  explosionBreakdown,
  hasData,
  countedInPart,
  scrollPos,
};
