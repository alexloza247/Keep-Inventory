/** Aluna Inventory: configuración de productos y recetas. */
"use strict";

import {
  DEFAULT_RECIPES,
  PRODUCTS,
  RECIPES,
  RECIPE_FIELDS,
  TORTILLA_PER_BOX_ESP,
  defaultCfg,
} from "./data.js";
import { FONT_SIZES, S, applyFontSize, compatCfg, save, ui } from "./state.js";
import { esc, num, toast } from "./utils.js";
import { bagTypesOf, recipesOf } from "./calc.js";
import { showConfirmModal } from "./count.js";
import { copyText } from "./sheet.js";
import { CFG_PREFIX, b64decode, b64encode } from "./history.js";
import { bindSyncSection, commitCfg, syncPullConfig, syncSectionHtml, touchCfg } from "./sync.js";

/**
 * Genera el texto para compartir la configuración.
 * @returns {string}
 */
function exportCfgText() {
  return CFG_PREFIX + b64encode(JSON.stringify({ v: 1, cfg: S.cfg }));
}
/**
 * Comparte la configuración de la sucursal.
 * @returns {void}
 */
function shareCfg() {
  const t = exportCfgText();
  const ta = document.getElementById("cfg-export-text");
  if (ta) ta.value = t;
  if (navigator.share) {
    navigator.share({ title: "Configuración Aluna Inventory", text: t }).catch(() => {});
  } else {
    copyText(t, "Configuración copiada — pégala en WhatsApp");
  }
}

/**
 * Valida y limpia una configuración importada.
 * @param {string} raw
 * @returns {Object}
 */
function cleanCfg(raw) {
  if (!raw || typeof raw !== "object") return null;
  const cfgObj = raw.cfg && typeof raw.cfg === "object" ? raw.cfg : raw;
  const out = {};
  let any = false;
  PRODUCTS.forEach((p) => {
    const c = cfgObj[p.id];
    if (!c || typeof c !== "object") return;
    any = true;
    const d = {};
    if (c.group === "contable" || c.group === "nocontable") d.group = c.group;
    if (typeof c.inPackage === "boolean") d.inPackage = c.inPackage;
    if (typeof c.useTare === "boolean") d.useTare = c.useTare;
    if (typeof c.weighBag === "boolean") d.weighBag = c.weighBag;
    if (typeof c.active === "boolean") d.active = c.active;

    ["qtyPerPackage", "qtyPerPackageEsp", "envSize", "tareWeight", "weightPerPiece"].forEach(
      (f) => {
        if (!(f in c)) return;
        if (c[f] == null) d[f] = null;
        else {
          const n = parseFloat(c[f]);
          if (isFinite(n)) d[f] = n;
        }
      }
    );
    if (c.envUnit === "kg" || c.envUnit === "l" || c.envUnit === "porción") d.envUnit = c.envUnit;
    if (Array.isArray(c.bagTypes)) {
      d.bagTypes = c.bagTypes
        .filter((t) => t && typeof t === "object")
        .map((t) => ({
          name: typeof t.name === "string" ? t.name.slice(0, 30) : "",
          size: t.size == null ? null : isFinite(parseFloat(t.size)) ? parseFloat(t.size) : null,
        }));
    }
    out[p.id] = d;
  });
  return any ? out : null;
}

/**
 * Valida y limpia recetas importadas.
 * @param {string} raw
 * @returns {Object}
 */
function cleanRecipes(raw) {
  if (!raw || typeof raw !== "object") return null;
  const cfgObj = raw.cfg && typeof raw.cfg === "object" ? raw.cfg : raw;
  const r = cfgObj.recipes;
  if (!r || typeof r !== "object") return null;
  const out = {};
  let any = false;
  RECIPES.forEach((def) => {
    const q = r[def.key];
    if (!q || typeof q !== "object") return;
    const d = {};
    def.fields.forEach((f) => {
      const v = q[f];
      if (v != null && v !== "" && isFinite(num(v)) && num(v) >= 0) {
        d[f] = num(v);
        any = true;
      }
    });
    if (Object.keys(d).length) out[def.key] = d;
  });
  return any ? out : null;
}
/**
 * Importa una configuración compartida.
 * @returns {void}
 */
function importCfg() {
  const ta = document.getElementById("cfg-import-text");
  const msg = document.getElementById("cfg-import-msg");
  const say = (t, ok) => {
    if (msg) {
      msg.textContent = t;
      msg.style.color = ok ? "#15803d" : "#F54C1C";
    }
  };
  if (!ta) return;
  const raw = ta.value.trim();
  if (raw.indexOf(CFG_PREFIX) !== 0) {
    say(
      "Ese texto no es una configuración de Aluna Inventory. Pega el texto completo que empieza con " +
        CFG_PREFIX
    );
    return;
  }
  let parsed;
  try {
    parsed = JSON.parse(b64decode(raw.slice(CFG_PREFIX.length).replace(/\s+/g, "")));
  } catch (e) {
    say(
      "No se pudo leer la configuración: el texto está incompleto o dañado. Revisa que lo hayas pegado completo."
    );
    return;
  }
  const cleaned = cleanCfg(parsed);
  const cleanedRecipes = cleanRecipes(parsed);
  if (!cleaned && !cleanedRecipes) {
    say("La configuración no trae ningún insumo conocido. No se cambió nada.");
    return;
  }
  showConfirmModal(
    "Importar configuración",
    "¿Reemplazar la configuración actual con la importada? Se borra lo que tengas configurado.",
    () => {
      const base = defaultCfg();
      if (cleaned)
        PRODUCTS.forEach((p) => {
          if (cleaned[p.id]) Object.assign(base[p.id], cleaned[p.id]);
        });
      if (cleanedRecipes) {
        RECIPES.forEach((def) => {
          if (cleanedRecipes[def.key])
            Object.assign(base.recipes[def.key], cleanedRecipes[def.key]);
        });
      }
      S.cfg = base;
      compatCfg();
      touchCfg();
      renderConfig();
      toast("Configuración importada");
    }
  );
}

/**
 * Valores por defecto de un grupo de productos.
 * @param {*} group
 * @returns {string}
 */
function cfgGroupDefaults(group) {
  if (group === "contable")
    return {
      group: "contable",
      active: true,
      inPackage: false,
      qtyPerPackage: null,
      qtyPerPackageEsp: null,
      weighBag: false,
      weightPerPiece: null,
      envSize: null,
      envUnit: "kg",
      useTare: false,
      tareWeight: null,
    };
  return {
    group: "nocontable",
    active: true,
    inPackage: false,
    qtyPerPackage: null,
    qtyPerPackageEsp: null,
    bagTypes: [],
    envSize: null,
    envUnit: "kg",
    useTare: false,
    tareWeight: null,
  };
}

/**
 * Indica si un producto está activo en la configuración.
 * @param {string} pid
 * @returns {boolean}
 */
function cfgActive(pid) {
  const c = S.cfg[pid];
  return !c || c.active !== false;
}

/**
 * HTML de la configuración de recetas.
 * @returns {string}
 */
function recipesConfigHtml() {
  const r = recipesOf();
  let h =
    '<h3 class="sec">Explosión / Recetas</h3>' +
    '<div class="card"><p class="muted">Por cada pizza, cuántos insumos se gastan (en kilogramos). La explosión usa estas recetas para calcular los insumos de las tortillas contadas.</p></div>' +
    '<div style="margin:10px 0 4px"><input type="search" id="cfg-recipe-search" placeholder="🔍 Buscar receta..." value="' +
    esc(ui.cfgRecipeSearch || "") +
    '" autocomplete="off" style="width:100%;padding:10px 12px;font-size:calc(15px * var(--fs));border:1px solid #BBD2D7;border-radius:10px;background:#fff;color:#000B3D"></div>' +
    '<p id="cfg-recipe-no-results" class="note" hidden>Sin resultados</p>';
  RECIPES.forEach((def) => {
    h +=
      '<div class="cfg-prod" data-recipe-card="' +
      def.key +
      '"><div class="row"><span><b>' +
      esc(def.label) +
      '</b> <span class="um">por pizza</span></span></div><div class="fields">';
    def.fields.forEach((f) => {
      h +=
        "<label>" +
        esc(RECIPE_FIELDS[f]) +
        ' (kg)<input type="number" min="0" step="0.001" inputmode="decimal" data-recipe="' +
        def.key +
        '" data-recipe-field="' +
        f +
        '" value="' +
        esc(r[def.key][f] == null ? "" : r[def.key][f]) +
        '"></label>';
    });
    h += "</div></div>";
  });
  return h;
}

/**
 * Normaliza texto para búsquedas sin acentos ni mayúsculas.
 * @param {string} s
 * @returns {string}
 */
function normText(s) {
  return (s || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "")
    .replace(/(.)\1+/g, "$1");
}

/**
 * Filtra la lista de productos en configuración.
 * @returns {void}
 */
function applyCfgSearch() {
  const el = document.getElementById("view-config");
  if (!el) return;
  const q = normText(ui.cfgSearch || "");
  const si = document.getElementById("cfg-search");
  if (si && si.value !== (ui.cfgSearch || "")) si.value = ui.cfgSearch || "";
  let visible = 0;
  el.querySelectorAll(".cfg-prod[data-cfg]").forEach((div) => {
    const p = PRODUCTS.find((x) => x.id === div.dataset.cfg);
    const match = q === "" || (p && normText(p.name).includes(q));
    div.hidden = !match;
    if (match) visible++;
  });
  ["contable", "nocontable"].forEach((g) => {
    const head = el.querySelector('h3.sec[data-cfg-group="' + g + '"]');
    if (!head) return;
    const any = [...el.querySelectorAll(".cfg-prod[data-cfg]")].some(
      (d) => !d.hidden && S.cfg[d.dataset.cfg] && S.cfg[d.dataset.cfg].group === g
    );
    head.hidden = q !== "" && !any;
  });
  const nr = document.getElementById("cfg-no-results");
  if (nr) nr.hidden = !(q !== "" && visible === 0);
}

/**
 * Filtra la lista de recetas en configuración.
 * @returns {void}
 */
function applyRecipeSearch() {
  const el = document.getElementById("view-config");
  if (!el) return;
  const q = normText(ui.cfgRecipeSearch || "");
  const si = document.getElementById("cfg-recipe-search");
  if (si && si.value !== (ui.cfgRecipeSearch || "")) si.value = ui.cfgRecipeSearch || "";
  let visible = 0;
  el.querySelectorAll(".cfg-prod[data-recipe-card]").forEach((div) => {
    const def = RECIPES.find((x) => x.key === div.dataset.recipeCard);
    const match = q === "" || (def && normText(def.label).includes(q));
    div.hidden = !match;
    if (match) visible++;
  });
  const nr = document.getElementById("cfg-recipe-no-results");
  if (nr) nr.hidden = !(q !== "" && visible === 0);
}

let cfgBaseline = null;
/**
 * Guarda la base de comparación de la configuración.
 * @returns {void}
 */
function setCfgBaseline() {
  cfgBaseline = JSON.stringify(S.cfg);
}
/**
 * Indica si la configuración tiene cambios sin guardar.
 * @returns {boolean}
 */
function cfgChanged() {
  return cfgBaseline !== null && JSON.stringify(S.cfg) !== cfgBaseline;
}
/**
 * Pide confirmación antes de guardar la configuración.
 * @param {*} onSave
 * @param {*} onDiscard
 * @returns {void}
 */
function showCfgConfirm(onSave, onDiscard) {
  const old = document.getElementById("cfg-confirm-modal");
  if (old) old.remove();
  const d = document.createElement("div");
  d.id = "cfg-confirm-modal";
  d.className = "modal-bg";
  d.innerHTML =
    '<div class="modal"><h3>Cambios en configuración</h3><p class="muted">Hiciste cambios en Inventario o Explosión. ¿Guardar o descartar?</p><button class="btn primary" id="cfg-save-btn">Guardar cambios</button><button class="btn secondary" id="cfg-discard-btn">Descartar cambios</button><button class="btn ghost" id="cfg-stay-btn">Seguir editando</button></div>';
  document.body.appendChild(d);
  document.getElementById("cfg-save-btn").addEventListener("click", () => {
    d.remove();
    onSave();
  });
  document.getElementById("cfg-discard-btn").addEventListener("click", () => {
    d.remove();
    onDiscard();
  });
  document.getElementById("cfg-stay-btn").addEventListener("click", () => {
    d.remove();
  });
}
/**
 * Confirma la salida de configuración con cambios pendientes.
 * @param {*} onProceed
 * @returns {void}
 */
function confirmCfgExit(onProceed) {
  if (ui.view !== "config" || !cfgChanged()) {
    onProceed();
    return;
  }
  showCfgConfirm(
    () => {
      commitCfg().then((res) => {
        if (res && res.ok)
          toast(
            res.merged
              ? "Configuración guardada y combinada con la de tu sucursal"
              : "Configuración guardada y subida"
          );
        else toast("Configuración guardada en este teléfono; se subirá cuando haya conexión");
      });
      onProceed();
    },
    () => {
      S.cfg = JSON.parse(cfgBaseline);
      S.cfgDirty = false;
      save();
      toast("Cambios descartados");
      onProceed();
      syncPullConfig();
    }
  );
}

/**
 * Dibuja la vista de configuración.
 * @returns {void}
 */
function renderConfig() {
  const el = document.getElementById("view-config");
  const tab = ui.cfgTab || "general";
  const fsCur = FONT_SIZES[S.prefs.fontSize] ? S.prefs.fontSize : "normal";
  let h =
    "<h2>Configuración</h2>" +
    '<div class="parttabs cfgtabs">' +
    '<button data-cfgtab="general" class="' +
    (tab === "general" ? "on" : "") +
    '">General</button>' +
    '<button data-cfgtab="inventario" class="' +
    (tab === "inventario" ? "on" : "") +
    '">Inventario</button>' +
    '<button data-cfgtab="explosion" class="' +
    (tab === "explosion" ? "on" : "") +
    '">Explosión</button>' +
    '<button data-cfgtab="sync" class="' +
    (tab === "sync" ? "on" : "") +
    '">Sincronización</button>' +
    "</div>";
  if (tab === "general") {
    h +=
      '<h3 class="sec">Sucursal y turno</h3>' +
      '<div class="card">' +
      '<label class="f">Sucursal</label><input type="text" id="pref-sucursal" value="' +
      esc(S.prefs.sucursal) +
      '" readonly>' +
      '<label class="f">Turno</label><input type="text" id="pref-turno" data-pref="turno" placeholder="Ej. Matutino" value="' +
      esc(S.prefs.turno) +
      '"></div>' +
      '<h3 class="sec">Tamaño de letra</h3>' +
      '<div class="card"><p class="muted">Cambia el tamaño de todas las letras dentro de la aplicación.</p>' +
      '<div class="parttabs">' +
      ["chico", "normal", "grande", "muygrande"]
        .map(
          (k) =>
            '<button data-fontsize="' +
            k +
            '" class="' +
            (fsCur === k ? "on" : "") +
            '">' +
            FONT_SIZES[k] +
            "</button>"
        )
        .join("") +
      "</div></div>";
  } else if (tab === "sync") {
    h += syncSectionHtml();
  } else if (tab === "explosion") {
    h += recipesConfigHtml();
  } else {
    h +=
      '<div style="margin:10px 0 4px"><input type="search" id="cfg-search" placeholder="🔍 Buscar insumo..." value="' +
      esc(ui.cfgSearch || "") +
      '" autocomplete="off" style="width:100%;padding:10px 12px;font-size:calc(15px * var(--fs));border:1px solid #BBD2D7;border-radius:10px;background:#fff;color:#000B3D"></div>' +
      '<p id="cfg-no-results" class="note" hidden>Sin resultados</p>';
    ["contable", "nocontable"].forEach((group) => {
      const list = PRODUCTS.filter((p) => S.cfg[p.id].group === group);
      h +=
        '<h3 class="sec" data-cfg-group="' +
        group +
        '">' +
        (group === "contable" ? "Contables" : "No contables") +
        " (" +
        list.length +
        ")</h3>";
      list.forEach((p) => {
        const c = S.cfg[p.id];
        h +=
          '<div class="cfg-prod" data-cfg="' +
          p.id +
          '"><div class="row"><span><b>' +
          esc(p.name) +
          '</b> <span class="um">' +
          esc(p.um) +
          "</span></span></div>";
        if (!cfgActive(p.id)) {
          h +=
            '<p class="note">Desactivado: no aparece en el conteo, en el Kardex ni en Faltantes. La hojita (Resumen y PDF) sigue mostrando el producto como siempre.</p>';
        } else if (p.id === "caja-familiar-qp" || p.id === "caja-chica") {
          h +=
            '<p class="note">Se calcula sola de las tortillas: ' +
            (p.id === "caja-familiar-qp"
              ? "suma de las cajas de Tortilla Familiar y Tortilla Sartén"
              : "suma de las cajas de Tortilla Chica y Tortilla Canelo") +
            " de ambas partes (una caja con sueltas cuenta como caja), más las cajas vacías que se piden en el conteo. No se cuenta a mano (salvo las vacías).</p>";
        } else if (group === "contable") {
          h +=
            '<label class="check"><input type="checkbox" data-cfg-field="inPackage" data-pid="' +
            p.id +
            '" ' +
            (c.inPackage ? "checked" : "") +
            "> Viene en paquete</label>";
          if (c.inPackage) {
            if (p.id === "tortilla-canelo") {
              h +=
                '<label class="f">Tortillas por caja</label><input type="number" min="1" step="1" inputmode="numeric" data-cfg-field="qtyPerPackage" data-pid="' +
                p.id +
                '" value="' +
                esc(c.qtyPerPackage == null ? "" : c.qtyPerPackage) +
                '">' +
                '<p class="note">El canelo es un postre: solo se cuentan por cajas y sueltas.</p>';
            } else if (p.sec === "TORTILLAS") {
              h +=
                '<div class="grid2"><div><label class="f">Por paquete · Sin quesear (C)</label><input type="number" min="1" step="1" inputmode="numeric" data-cfg-field="qtyPerPackage" data-pid="' +
                p.id +
                '" value="' +
                esc(c.qtyPerPackage == null ? "" : c.qtyPerPackage) +
                '"></div>' +
                '<div><label class="f">Por paquete · Con especialidad</label><input type="number" min="1" step="1" inputmode="numeric" data-cfg-field="qtyPerPackageEsp" data-pid="' +
                p.id +
                '" value="' +
                esc(c.qtyPerPackageEsp == null ? "" : c.qtyPerPackageEsp) +
                '"></div></div>' +
                '<p class="note">Cada caja es de una sola especialidad.</p>';
            } else {
              h +=
                '<label class="f">' +
                (c.weighBag ? "Sobres por caja" : "Cantidad por paquete") +
                '</label><input type="number" min="1" step="1" inputmode="numeric" data-cfg-field="qtyPerPackage" data-pid="' +
                p.id +
                '" value="' +
                esc(c.qtyPerPackage == null ? "" : c.qtyPerPackage) +
                '">';
              h +=
                '<label class="check"><input type="checkbox" data-cfg-field="weighBag" data-pid="' +
                p.id +
                '" ' +
                (c.weighBag ? "checked" : "") +
                "> El paquete suelto se pesa (no se cuenta pieza por pieza)</label>";
              if (c.weighBag) {
                h +=
                  '<label class="f">Peso por pieza (kg)</label><input type="number" min="0" step="0.001" inputmode="decimal" data-cfg-field="weightPerPiece" data-pid="' +
                  p.id +
                  '" value="' +
                  esc(c.weightPerPiece == null ? "" : c.weightPerPiece) +
                  '">' +
                  '<p class="note">Total = cajas × sobres por caja + peso del paquete suelto / peso por pieza (redondeado a piezas enteras). Ej. un sobre pesa 0.009 kg (9 g).</p>';
              }
            }
          }
        } else {
          const types = bagTypesOf(c);
          h += '<label class="f">Tipos de paquete (peso por paquete)</label>';
          types.forEach((ty, i) => {
            h +=
              '<div class="grid2" style="margin-top:6px"><div><input type="text" placeholder="Nombre (opcional)" data-cfg-field="bagTypeName" data-bag-idx="' +
              i +
              '" data-pid="' +
              p.id +
              '" value="' +
              esc(ty.name || "") +
              '"></div>' +
              '<div style="display:flex;gap:6px"><input type="number" min="0" step="0.001" inputmode="decimal" data-cfg-field="bagTypeSize" data-bag-idx="' +
              i +
              '" data-pid="' +
              p.id +
              '" value="' +
              esc(ty.size == null ? "" : ty.size) +
              '" style="flex:1;min-width:0">' +
              '<button class="btn small ghost" data-del-bag="' +
              p.id +
              ":" +
              i +
              '">✕</button></div></div>';
          });
          h +=
            '<button class="btn small secondary" data-add-bag="' +
            p.id +
            '" style="margin-top:6px">+ Agregar tipo de paquete</button>';
          h +=
            '<label class="f">Unidad</label><select data-cfg-field="envUnit" data-pid="' +
            p.id +
            '">' +
            ["kg", "l", "porción"]
              .map(
                (u) =>
                  '<option value="' +
                  u +
                  '" ' +
                  (c.envUnit === u ? "selected" : "") +
                  ">" +
                  u +
                  "</option>"
              )
              .join("") +
            "</select>" +
            '<label class="check"><input type="checkbox" data-cfg-field="useTare" data-pid="' +
            p.id +
            '" ' +
            (c.useTare ? "checked" : "") +
            "> Agregar peso del recipiente</label>";
          if (c.useTare) {
            h +=
              '<label class="f">Peso del recipiente (kg)</label><input type="number" min="0" step="0.001" inputmode="decimal" data-cfg-field="tareWeight" data-pid="' +
              p.id +
              '" value="' +
              esc(c.tareWeight == null ? "" : c.tareWeight) +
              '">';
          }
        }
        h +=
          '<div class="row" style="margin-top:10px;justify-content:center;gap:20px"><button class="btn small ghost" data-move="' +
          p.id +
          '">→ ' +
          (group === "contable" ? "No contables" : "Contables") +
          "</button>" +
          '<label class="check" style="margin:0;white-space:nowrap"><input type="checkbox" data-cfg-field="active" data-pid="' +
          p.id +
          '" ' +
          (cfgActive(p.id) ? "checked" : "") +
          "> Activo</label></div>" +
          "</div>";
      });
    });
    h += '<button class="btn secondary" id="btn-reset-cfg">Restablecer valores iniciales</button>';
  }
  el.innerHTML = h;
  el.querySelectorAll("[data-cfgtab]").forEach((b) =>
    b.addEventListener("click", () => {
      const go = () => {
        ui.cfgTab = b.dataset.cfgtab;
        renderConfig();
      };
      if ((tab === "inventario" || tab === "explosion") && cfgChanged()) {
        confirmCfgExit(go);
      } else go();
    })
  );

  el.querySelectorAll("[data-fontsize]").forEach((b) =>
    b.addEventListener("click", () => {
      S.prefs.fontSize = b.dataset.fontsize;
      save();
      applyFontSize();
      renderConfig();
    })
  );
  bindSyncSection();
  el.querySelectorAll("[data-move]").forEach((b) =>
    b.addEventListener("click", () => {
      const pid = b.dataset.move;
      const ng = S.cfg[pid].group === "contable" ? "nocontable" : "contable";
      const prod = PRODUCTS.find((p) => p.id === pid);
      showConfirmModal(
        "Cambiar grupo",
        "⚠️ Mover '" +
          (prod ? prod.name : pid) +
          "' de " +
          (ng === "contable" ? "No contables a Contables" : "Contables a No contables") +
          " reinicia su método de conteo. ¿Continuar?",
        () => {
          const keepUnit = S.cfg[pid].envUnit;
          const keepActive = S.cfg[pid].active !== false;
          S.cfg[pid] = cfgGroupDefaults(ng);
          S.cfg[pid].active = keepActive;
          if (ng === "nocontable") S.cfg[pid].envUnit = keepUnit || "kg";
          touchCfg();
          renderConfig();
          toast("Insumo movido a " + (ng === "contable" ? "Contables" : "No contables"));
        }
      );
    })
  );
  el.querySelectorAll("[data-add-bag]").forEach((b) =>
    b.addEventListener("click", () => {
      const pid = b.dataset.addBag;
      if (!Array.isArray(S.cfg[pid].bagTypes)) S.cfg[pid].bagTypes = [];
      S.cfg[pid].bagTypes.push({ name: "", size: null });
      touchCfg();
      renderConfig();
    })
  );
  el.querySelectorAll("[data-del-bag]").forEach((b) =>
    b.addEventListener("click", () => {
      const parts = b.dataset.delBag.split(":");
      const pid = parts[0],
        idx = parseInt(parts[1], 10);
      if (Array.isArray(S.cfg[pid].bagTypes)) S.cfg[pid].bagTypes.splice(idx, 1);
      touchCfg();
      renderConfig();
    })
  );
  const rb = document.getElementById("btn-reset-cfg");
  if (rb)
    rb.addEventListener("click", () => {
      showConfirmModal(
        "Restablecer configuración",
        "¿Restablecer todos los insumos a los valores iniciales?",
        () => {
          S.cfg = defaultCfg();
          touchCfg();
          renderConfig();
          toast("Configuración restablecida");
        }
      );
    });
  const bsc = document.getElementById("btn-share-cfg");
  if (bsc) bsc.addEventListener("click", shareCfg);
  const bic = document.getElementById("btn-import-cfg");
  if (bic) bic.addEventListener("click", importCfg);

  const si = document.getElementById("cfg-search");
  if (si)
    si.addEventListener("input", () => {
      ui.cfgSearch = si.value;
      applyCfgSearch();
    });
  applyCfgSearch();
  const srs = document.getElementById("cfg-recipe-search");
  if (srs)
    srs.addEventListener("input", () => {
      ui.cfgRecipeSearch = srs.value;
      applyRecipeSearch();
    });
  applyRecipeSearch();
}
document.getElementById("view-config").addEventListener("input", (e) => {
  const pref = e.target.closest("[data-pref]");
  if (pref) {
    S.prefs[pref.dataset.pref] = pref.value;
    save();
    return;
  }

  const rp = e.target.closest("[data-recipe]");
  if (rp) {
    if (!S.cfg.recipes || typeof S.cfg.recipes !== "object")
      S.cfg.recipes = JSON.parse(JSON.stringify(DEFAULT_RECIPES));
    const key = rp.dataset.recipe,
      f = rp.dataset.recipeField;
    if (!S.cfg.recipes[key] || typeof S.cfg.recipes[key] !== "object")
      S.cfg.recipes[key] = JSON.parse(JSON.stringify(DEFAULT_RECIPES[key]));
    const v = rp.value === "" ? null : parseFloat(rp.value);
    S.cfg.recipes[key][f] = v != null && isFinite(v) && v >= 0 ? v : null;
    touchCfg();
    return;
  }
  const inp = e.target.closest("[data-cfg-field]");
  if (!inp) return;
  const pid = inp.dataset.pid,
    f = inp.dataset.cfgField;
  if (f === "bagTypeName" || f === "bagTypeSize") {
    const idx = parseInt(inp.dataset.bagIdx, 10);
    const types = S.cfg[pid].bagTypes;
    if (!Array.isArray(types) || !types[idx]) return;
    if (f === "bagTypeName") types[idx].name = inp.value;
    else types[idx].size = inp.value === "" ? null : inp.value;
    touchCfg();
    return;
  }
  if (f === "inPackage" || f === "useTare" || f === "weighBag" || f === "active") {
    S.cfg[pid][f] = inp.checked;
    if (f === "inPackage" && inp.checked) {
      if (S.cfg[pid].qtyPerPackage == null) S.cfg[pid].qtyPerPackage = 1;
      const pp = PRODUCTS.find((x) => x.id === pid);
      if (
        pp &&
        pp.sec === "TORTILLAS" &&
        pid !== "tortilla-canelo" &&
        S.cfg[pid].qtyPerPackageEsp == null
      )
        S.cfg[pid].qtyPerPackageEsp = TORTILLA_PER_BOX_ESP[pid];
    }
    if (f === "inPackage" && !inp.checked) S.cfg[pid].weighBag = false;
    if (f === "useTare" && inp.checked && S.cfg[pid].tareWeight == null) S.cfg[pid].tareWeight = 0;
    if (f === "weighBag" && inp.checked && num(S.cfg[pid].weightPerPiece) <= 0)
      S.cfg[pid].weightPerPiece = 0.009;
    touchCfg();
    renderConfig();
  } else if (f === "envUnit") {
    S.cfg[pid][f] = inp.value;
    touchCfg();
  } else {
    S.cfg[pid][f] = inp.value === "" ? null : inp.value;
    touchCfg();
  }
});
document.getElementById("view-config").addEventListener("change", (e) => {
  const inp = e.target.closest("[data-cfg-field]");
  if (!inp) return;
  if (
    inp.dataset.cfgField === "inPackage" ||
    inp.dataset.cfgField === "useTare" ||
    inp.dataset.cfgField === "weighBag" ||
    inp.dataset.cfgField === "active"
  ) {
    S.cfg[inp.dataset.pid][inp.dataset.cfgField] = inp.checked;
    if (
      inp.dataset.cfgField === "weighBag" &&
      inp.checked &&
      num(S.cfg[inp.dataset.pid].weightPerPiece) <= 0
    )
      S.cfg[inp.dataset.pid].weightPerPiece = 0.009;
    touchCfg();
    renderConfig();
  } else if (inp.dataset.cfgField === "envUnit") {
    S.cfg[inp.dataset.pid].envUnit = inp.value;
    touchCfg();
  }
});

/**
 * Columnas de la hoja impresa.
 * @param {Array} widths
 * @returns {void}
 */
function printCols(widths) {
  return (
    "<colgroup>" + widths.map((w) => '<col style="width:' + w + '%">').join("") + "</colgroup>"
  );
}

export {
  exportCfgText,
  shareCfg,
  cleanCfg,
  cleanRecipes,
  importCfg,
  cfgGroupDefaults,
  cfgActive,
  recipesConfigHtml,
  normText,
  applyCfgSearch,
  applyRecipeSearch,
  setCfgBaseline,
  cfgChanged,
  showCfgConfirm,
  confirmCfgExit,
  renderConfig,
  printCols,
  cfgBaseline,
};
