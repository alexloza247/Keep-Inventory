/** Aluna Inventory: autenticación y sincronización con Supabase. */
"use strict";

import { PRODUCTS, defaultCfg } from "./data.js";
import { S, compatCfg, migrateNoChicaRecord, save, ui } from "./state.js";
import { esc, fechaLarga, hora12, num, toast } from "./utils.js";
import { difOf, invTotal, migrateDraftCfg, partTotal } from "./calc.js";
import { renderCount, show, showConfirmModal, showInfoModal } from "./count.js";
import { draftHasData, renderSheet } from "./sheet.js";
import { renderHistory } from "./history.js";
import { cfgBaseline, cfgChanged, normText, renderConfig, setCfgBaseline } from "./config.js";
import { printSheetHtml } from "./print.js";
import { lockOnRemoteEvent, lockRelease } from "./lock.js";

const SUPABASE_URL = "https://edbkdmyiydnscvkenplp.supabase.co";
const SUPABASE_KEY = "sb_publishable_B96vKWPFFVNNc6J5WTJbHQ_h-MaMjLR";
const SYNC_LS = "quesihelper_sync";
let syncClient = null;
let syncUser = null;
let syncProfile = null;
let syncChannel = null;
let syncSubBranch = "";
let syncStatus = "off";
let syncBusy = false;

/**
 * Indica si el cliente de Supabase está disponible.
 * @returns {boolean}
 */
function sbReady() {
  return !!(window.supabase && window.supabase.createClient);
}
/**
 * Devuelve el cliente de Supabase.
 * @returns {Object}
 */
function sb() {
  if (!syncClient && sbReady()) {
    syncClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY, {
      auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: false },
    });
  }
  return syncClient;
}
/**
 * Carga el perfil de sincronización guardado.
 * @returns {void}
 */
function syncLoadProfile() {
  try {
    syncProfile = JSON.parse(localStorage.getItem(SYNC_LS)) || null;
  } catch (e) {
    syncProfile = null;
  }
}
/**
 * Guarda el perfil de sincronización.
 * @returns {void}
 */
function saveSyncProfile() {
  try {
    if (syncProfile) localStorage.setItem(SYNC_LS, JSON.stringify(syncProfile));
    else localStorage.removeItem(SYNC_LS);
  } catch (e) {}
}
/**
 * Sucursal asociada a la cuenta actual.
 * @returns {void}
 */
function syncBranch() {
  return ((syncProfile && syncProfile.branch) || S.prefs.sucursal || "").trim();
}
const SYNC_USER_DOMAIN = "keepinventory.local";

/**
 * Convierte el usuario al correo interno de acceso.
 * @param {*} u
 * @returns {void}
 */
function syncEmailFromUser(u) {
  const raw = (u || "").trim();
  if (!raw) return "";
  if (raw.indexOf("@") >= 0) return raw.toLowerCase();
  const s = raw
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9._-]+/g, ".");
  const clean = s.replace(/^\.+|\.+$/g, "").replace(/\.+/g, ".");
  if (!clean) return null;
  return clean + "@" + SYNC_USER_DOMAIN;
}
/**
 * Etiqueta del usuario en sesión.
 * @returns {string}
 */
function syncUserLabel() {
  const e = (syncUser && syncUser.email) || "";
  const suf = "@" + SYNC_USER_DOMAIN;
  return e.endsWith(suf) ? e.slice(0, -suf.length) : e;
}
/**
 * Nombre visible del usuario en sesión.
 * @returns {string}
 */
function syncName() {
  return (syncProfile && syncProfile.name) || "";
}
/**
 * Actualiza el estado de sincronización en pantalla.
 * @returns {void}
 */
function renderSyncStatus() {
  const el = document.getElementById("sync-status");
  if (el) el.textContent = syncStatusText();
}
/**
 * Redibuja configuración si está visible.
 * @returns {void}
 */
function renderConfigIfVisible() {
  if (ui.view === "config") renderConfig();
}
/**
 * Texto del estado de sincronización.
 * @returns {string}
 */
function syncStatusText() {
  if (!sbReady())
    return "La librería de sincronización no cargó (¿sin internet?). La app sigue funcionando local.";
  if (!syncUser) return "Sin sesión: inicia sesión para sincronizar.";
  if (syncStatus === "syncing") return "Sincronizando…";
  if (syncStatus === "offline") return "Sin conexión: se sincronizará cuando haya internet.";
  if (syncStatus === "needbranch")
    return "Configura tu sucursal en Configuración para sincronizar.";
  const branch = syncBranch();
  if (!branch) return "Configura tu sucursal en Configuración para sincronizar.";
  return "Conectado · sucursal «" + branch + "» — los inventarios se comparten en tiempo real.";
}

const LOGIN_DAY_LS = "quesihelper.loginDay";
/**
 * Día de operación actual (de 3:00 am a 3:00 am).
 * @param {Date} d
 * @returns {*}
 */
function appDay(d) {
  const x = new Date(d || Date.now());
  if (x.getHours() < 3) x.setDate(x.getDate() - 1);
  return (
    x.getFullYear() +
    "-" +
    String(x.getMonth() + 1).padStart(2, "0") +
    "-" +
    String(x.getDate()).padStart(2, "0")
  );
}
/**
 * Guarda el día de operación de la sesión.
 * @returns {void}
 */
function saveLoginDay() {
  try {
    localStorage.setItem(LOGIN_DAY_LS, appDay());
  } catch (e) {}
}
/**
 * Indica si la sesión venció por cambio de día.
 * @returns {boolean}
 */
function loginDayExpired() {
  try {
    const ld = localStorage.getItem(LOGIN_DAY_LS);
    if (!ld) {
      saveLoginDay();
      return false;
    }
    return ld !== appDay();
  } catch (e) {
    return false;
  }
}

/**
 * Cierra la sesión si venció el día de operación.
 * @returns {Promise<void>}
 */
async function checkLoginDay() {
  if (!syncUser) return;
  if (!loginDayExpired()) return;
  if (S.draft && draftHasData(S.draft)) return;
  toast("Son las 3:00 am — sesión cerrada, inicia sesión de nuevo");
  await syncSignOut();
}
/**
 * HTML de la sección de sincronización.
 * @returns {string}
 */
function syncSectionHtml() {
  let h =
    '<h3 class="sec">Sincronización</h3><div class="card">' +
    '<p class="muted">Con la cuenta de la sucursal, los inventarios se comparten en tiempo real entre los teléfonos del equipo. El inicio de sesión es obligatorio para usar la app.</p>' +
    '<p class="note" id="sync-status">' +
    esc(syncStatusText()) +
    "</p>";
  if (!sbReady()) {
    h += "</div>";
    return h;
  }
  if (!syncUser) {
    h +=
      '<label class="f">Usuario</label><input type="text" id="sync-user" autocomplete="username">' +
      '<label class="f">Contraseña</label>' +
      '<div class="pw-field"><input type="password" id="sync-pass" autocomplete="current-password"><button class="pw-eye" id="btn-sync-eye" type="button">Ver</button></div>' +
      '<div class="row" style="margin-top:10px"><button class="btn primary" id="btn-sync-submit">Iniciar sesión</button></div>' +
      '<p class="note" style="margin-top:8px">Tu gerente te da el usuario y la contraseña de la sucursal.</p>';
  } else {
    h +=
      '<p class="muted">Sesión: <b>' +
      esc(syncName() || syncUserLabel() || "") +
      "</b>" +
      (syncBranch() ? " · Sucursal: <b>" + esc(syncBranch()) + "</b>" : "") +
      "</p>" +
      '<div class="row"><button class="btn secondary" id="btn-sync-now">Sincronizar ahora</button><button class="btn ghost" id="btn-sync-signout">Cerrar sesión</button></div>' +
      '<p class="note" style="margin-top:8px">La sesión se cierra sola a las 3:00 am; cada día hay que volver a iniciar sesión.</p>';
  }
  h += "</div>";
  return h;
}
/**
 * Enlaza los controles de la sección de sincronización.
 * @returns {void}
 */
function bindSyncSection() {
  const sbm = document.getElementById("btn-sync-submit");
  if (sbm) sbm.addEventListener("click", syncSignIn);
  const eye = document.getElementById("btn-sync-eye");
  if (eye)
    eye.addEventListener("click", () => {
      const pi = document.getElementById("sync-pass");
      if (!pi) return;
      const show = pi.type === "password";
      pi.type = show ? "text" : "password";
      eye.textContent = show ? "Ocultar" : "Ver";
    });
  const sn = document.getElementById("btn-sync-now");
  if (sn)
    sn.addEventListener("click", () => {
      syncReconcile();
      toast("Sincronizando…");
    });
  const so = document.getElementById("btn-sync-signout");
  if (so) so.addEventListener("click", syncSignOut);
  const vc = document.getElementById("view-config");
  if (vc && !vc.dataset.syncEnterBound) {
    vc.dataset.syncEnterBound = "1";
    vc.addEventListener("keydown", (e) => {
      if (e.key !== "Enter") return;
      const id = e.target && e.target.id;
      if (id === "sync-user" || id === "sync-pass") {
        e.preventDefault();
        syncSignIn();
      }
    });
  }
}
/**
 * Asegura que exista la fila de perfil del usuario.
 * @returns {Promise<void>}
 */
async function syncEnsureProfileRow() {
  if (!syncUser) return;
  const branch = syncBranch();
  if (!branch) return;
  try {
    const { data: existing } = await sb()
      .from("profiles")
      .select("id,branch")
      .eq("id", syncUser.id)
      .maybeSingle();
    if (existing && existing.branch) return;
    const { error } = await sb()
      .from("profiles")
      .upsert(
        {
          id: syncUser.id,
          email: syncUser.email || null,
          name: syncName() || syncUserLabel() || "Empleado",
          branch: branch,
        },
        { onConflict: "id" }
      );
    if (error) throw error;
  } catch (e) {
    console.warn("sync profile", e);
  }
}
/**
 * Sube un inventario a la nube.
 * @param {Object} rec
 * @returns {Promise<void>}
 */
async function syncPushRecord(rec) {
  if (!syncUser || !rec || !rec.id) return false;
  const branch = syncBranch() || (rec.header && rec.header.sucursal) || "";
  if (!branch) return false;
  const name = syncName();
  const hechoPor = (rec.header && rec.header.hechoPor) || "";
  const displayName = hechoPor || name || "";
  if (!rec._by && displayName) rec._by = displayName;
  try {
    try {
      if (!rec._cfg) rec._cfg = JSON.parse(JSON.stringify(S.cfg));
      rec._totals = {};
      PRODUCTS.forEach((pr) => {
        rec._totals[pr.id] = {
          inv: invTotal(rec, pr.id),
          dif: difOf(rec, pr.id),
          cf: partTotal(rec, pr.id, 1),
          cocina: partTotal(rec, pr.id, 2),
          kardex: num(rec.kardex && rec.kardex[pr.id]),
          devmer: num(rec.devmer && rec.devmer[pr.id]),
        };
      });
    } catch (e) {}
    const { error } = await sb()
      .from("inventories")
      .upsert(
        {
          id: rec.id,
          branch: branch,
          user_id: syncUser.id,
          user_name: displayName || null,
          fecha: (rec.header && rec.header.fecha) || null,
          data: rec,
          updated_at: new Date(num(rec.savedAt) || Date.now()).toISOString(),
        },
        { onConflict: "id" }
      );
    if (error) throw error;

    try {
      if (typeof html2pdf !== "undefined") {
        const wrap = document.createElement("div");
        wrap.id = "pdf-wrap";
        wrap.innerHTML = printSheetHtml(rec);
        wrap.style.cssText = "position:fixed;left:-9999px;top:0;width:794px;background:#fff";
        document.body.appendChild(wrap);
        const pdfBlob = await html2pdf()
          .set({
            margin: 8,
            filename: "tmp.pdf",
            image: { type: "jpeg", quality: 0.98 },
            html2canvas: { scale: 2, useCORS: true },
            jsPDF: { unit: "mm", format: "letter", orientation: "portrait" },
          })
          .from(wrap)
          .outputPdf("blob");
        document.body.removeChild(wrap);
        const pdfPath =
          branch + "/" + ((rec.header && rec.header.fecha) || "sin-fecha") + "_" + rec.id + ".pdf";
        const { error: upErr } = await sb()
          .storage.from("inventory-pdfs")
          .upload(pdfPath, pdfBlob, { contentType: "application/pdf", upsert: true });
        if (!upErr) {
          const { data: pub } = sb().storage.from("inventory-pdfs").getPublicUrl(pdfPath);
          await sb().from("inventories").update({ pdf_url: pub.publicUrl }).eq("id", rec.id);
        }
      }
    } catch (e) {
      console.warn("pdf upload", e);
    }
    syncStatus = "online";
    renderSyncStatus();
    return true;
  } catch (e) {
    syncStatus = "offline";
    renderSyncStatus();
    console.warn("sync push", e);
    return false;
  }
}
/**
 * Elimina un inventario de la nube.
 * @param {string} id
 * @returns {Promise<void>}
 */
async function syncDeleteRecord(id) {
  if (!syncUser || !id) return;
  try {
    const { error } = await sb().from("inventories").delete().eq("id", id);
    if (error) throw error;
  } catch (e) {
    console.warn("sync delete", e);
  }
}

/**
 * Representación estable de un objeto para compararlo.
 * @param {*} v
 * @returns {string}
 */
function stableStr(v) {
  if (v === null || typeof v !== "object") return JSON.stringify(v);
  if (Array.isArray(v)) return "[" + v.map(stableStr).join(",") + "]";
  return (
    "{" +
    Object.keys(v)
      .sort()
      .map((k) => JSON.stringify(k) + ":" + stableStr(v[k]))
      .join(",") +
    "}"
  );
}
/**
 * Marca la configuración como modificada localmente.
 * @returns {void}
 */
function touchCfg() {
  S.cfgDirty = true;
  save();
}

/**
 * Guarda la configuración y la sube a la nube.
 * @returns {Promise<void>}
 */
async function commitCfg() {
  S.cfgPendingBase = cfgBaseline;
  S.cfgPending = true;
  S.cfgDirty = false;
  cfgBaseline = JSON.stringify(S.cfg);
  save();
  return pushCfgChecked();
}

/**
 * Combina cambios locales de configuración sobre la versión de la nube.
 * @param {*} remoteCfg
 * @param {*} localCfg
 * @param {*} baseCfg
 * @returns {Object}
 */
function mergeCfg(remoteCfg, localCfg, baseCfg) {
  const merged = JSON.parse(JSON.stringify(remoteCfg || {}));
  const base = baseCfg || {};
  Object.keys(localCfg || {}).forEach((k) => {
    if (k === "recipes") {
      merged.recipes = merged.recipes || {};
      const baseRecipes = base.recipes || {};
      Object.keys(localCfg.recipes || {}).forEach((rk) => {
        if (stableStr(localCfg.recipes[rk]) !== stableStr(baseRecipes[rk]))
          merged.recipes[rk] = JSON.parse(JSON.stringify(localCfg.recipes[rk]));
      });
    } else if (stableStr(localCfg[k]) !== stableStr(base[k])) {
      merged[k] = JSON.parse(JSON.stringify(localCfg[k]));
    }
  });
  return merged;
}
/**
 * Sube la configuración combinando si la nube cambió.
 * @returns {Promise<*>}
 */
async function pushCfgChecked() {
  if (!syncUser) return { ok: false };
  const branch = syncBranch();
  if (!branch) return { ok: false };
  try {
    const { data: row, error: selErr } = await sb()
      .from("branch_configs")
      .select("*")
      .eq("branch", branch)
      .maybeSingle();
    if (selErr) throw selErr;
    let merged = false;
    if (row) {
      const remoteTs = Date.parse(row.updated_at) || 0;
      if (remoteTs > num(S.cfgBaseTs) && stableStr(row.config) !== stableStr(S.cfg)) {
        let base = null;
        try {
          base = S.cfgPendingBase ? JSON.parse(S.cfgPendingBase) : null;
        } catch (e) {}
        S.cfg = mergeCfg(row.config, S.cfg, base);
        compatCfg();
        merged = true;
      }
    }
    const now = new Date().toISOString();
    const { error } = await sb()
      .from("branch_configs")
      .upsert(
        {
          branch: branch,
          config: S.cfg,
          updated_by: syncUser.id,
          updated_by_name: syncName() || null,
          updated_at: now,
        },
        { onConflict: "branch" }
      );
    if (error) throw error;
    S.cfgPending = false;
    S.cfgPendingBase = null;
    S.cfgDirty = false;
    S.cfgTs = Date.now();
    S.cfgBaseTs = Date.parse(now);
    if (ui.view === "config") setCfgBaseline();
    save();
    syncStatus = "online";
    renderSyncStatus();
    if (merged && ui.view === "config") renderConfig();
    return { ok: true, merged: merged };
  } catch (e) {
    syncStatus = "offline";
    renderSyncStatus();
    console.warn("sync cfg push", e);
    save();
    return { ok: false };
  }
}
/**
 * Sube la configuración de la sucursal.
 * @returns {Promise<void>}
 */
async function syncPushConfig() {
  const res = await pushCfgChecked();
  return !!(res && res.ok);
}
/**
 * Aplica la configuración recibida de la nube.
 * @param {Object} row
 * @returns {void}
 */
function applyRemoteConfig(row) {
  S.cfg = row.config;
  const remoteTs = Date.parse(row.updated_at) || Date.now();
  S.cfgTs = remoteTs;
  S.cfgBaseTs = remoteTs;
  S.cfgPending = false;
  S.cfgPendingBase = null;
  S.cfgDirty = false;
  compatCfg();
  migrateDraftCfg();
  if (ui.view === "config") setCfgBaseline();
  save();
  if (ui.view === "config") renderConfig();
  else if (ui.view === "count" && S.draft) renderCount();
  else if (ui.view === "sheet" && S.draft && !ui.histId) renderSheet();
  toast("Configuración actualizada desde tu sucursal");
}
/**
 * Descarga la configuración de la sucursal y reconcilia cambios.
 * @returns {Promise<void>}
 */
async function syncPullConfig() {
  if (!syncUser) return;
  const branch = syncBranch();
  if (!branch) return;

  if (cfgChanged()) return;

  if (S.cfgPending || S.cfgDirty) {
    if (!S.cfgPending) {
      S.cfgPending = true;
      if (!S.cfgPendingBase) S.cfgPendingBase = cfgBaseline;
      S.cfgDirty = false;
      save();
    }
    await pushCfgChecked();
    return;
  }
  try {
    const { data: row, error } = await sb()
      .from("branch_configs")
      .select("*")
      .eq("branch", branch)
      .maybeSingle();
    if (error) throw error;
    if (!row) {
      S.cfgPending = true;
      save();
      await pushCfgChecked();
      return;
    }
    const remoteTs = Date.parse(row.updated_at) || 0;
    if (stableStr(row.config) === stableStr(S.cfg)) {
      S.cfgBaseTs = remoteTs;
      save();
      return;
    }
    if (remoteTs > num(S.cfgBaseTs)) applyRemoteConfig(row);
    else {
      S.cfgPending = true;
      save();
      await pushCfgChecked();
    }
  } catch (e) {
    console.warn("sync cfg pull", e);
  }
}

/**
 * Fusiona inventarios de la nube con el historial local.
 * @param {Array<Object>} rows
 * @param {Object} opts
 * @returns {*}
 */
function mergeRemoteRows(rows, opts) {
  const backfill = !!(opts && opts.backfill);
  let changed = false;
  const toPush = [];
  const remoteIds = {};
  const localById = {};
  S.history.forEach((r) => {
    localById[r.id] = r;
  });
  (rows || []).forEach((row) => {
    if (!row || !row.id) return;
    remoteIds[row.id] = true;
    const rec = row.data;
    if (!rec || typeof rec !== "object" || Array.isArray(rec)) return;
    rec.id = row.id;
    migrateNoChicaRecord(rec);
    const remoteTime = Date.parse(row.updated_at) || num(rec.savedAt) || 0;
    const local = localById[row.id];
    if (!local) {
      if (!rec.savedAt) rec.savedAt = remoteTime;
      S.history.push(rec);
      changed = true;
    } else if (remoteTime > num(local.savedAt)) {
      S.history[S.history.indexOf(local)] = rec;
      changed = true;
    } else if (num(local.savedAt) > remoteTime) {
      toPush.push(local);
    }
  });
  if (backfill) {
    S.history.forEach((r) => {
      if (!remoteIds[r.id]) toPush.push(r);
    });
  }
  if (changed) {
    S.history.sort((a, b) =>
      (
        ((b.header && b.header.fecha) || "") +
        " " +
        ((b.header && b.header.hora) || "")
      ).localeCompare(
        ((a.header && a.header.fecha) || "") + " " + ((a.header && a.header.hora) || "")
      )
    );
    save();
  }
  return { changed: changed, toPush: toPush };
}
/**
 * Reconcilia el historial local con la nube.
 * @returns {Promise<void>}
 */
async function syncReconcile() {
  if (syncBusy || !syncUser) return;
  syncBusy = true;
  syncStatus = "syncing";
  renderSyncStatus();
  try {
    if (!syncBranch()) await syncFetchProfile();
    else applyProfileBranch(syncProfile && syncProfile.branch);
    await syncEnsureProfileRow();
    const branch = syncBranch();
    if (!branch) {
      syncStatus = "needbranch";
      return;
    }
    const { data, error } = await sb().from("inventories").select("*").eq("branch", branch);
    if (error) throw error;
    const res = mergeRemoteRows(data || [], { backfill: true });
    for (const rec of res.toPush) {
      await syncPushRecord(rec);
    }
    await syncPullConfig();
    syncStatus = "online";
    if (res.changed && ui.view === "history") renderHistory();
  } catch (e) {
    syncStatus = "offline";
    console.warn("sync reconcile", e);
  } finally {
    syncBusy = false;
    renderSyncStatus();
  }
}
/**
 * Cancela las suscripciones en tiempo real.
 * @returns {void}
 */
function syncUnsubscribe() {
  if (syncChannel) {
    try {
      sb().removeChannel(syncChannel);
    } catch (e) {}
    syncChannel = null;
  }
  syncSubBranch = "";
}
/**
 * Suscribe los cambios en tiempo real de la sucursal.
 * @returns {void}
 */
function syncSubscribe() {
  syncUnsubscribe();
  if (!syncUser) return;
  const branch = syncBranch();
  if (!branch) return;
  syncSubBranch = branch;
  syncChannel = sb()
    .channel("qh-inventories")
    .on("postgres_changes", { event: "*", schema: "public", table: "inventories" }, (payload) => {
      if (payload.eventType === "DELETE") {
        const id = payload.old && payload.old.id;
        if (id) {
          const before = S.history.length;
          S.history = S.history.filter((r) => r.id !== id);
          if (S.history.length !== before) {
            save();
            if (ui.view === "history") renderHistory();
          }

          if (S.draft && S.draft._editId === id) {
            showInfoModal(
              "Inventario borrado",
              "Otra persona borró este inventario mientras lo editabas. Si lo guardas, quedará como un inventario nuevo."
            );
          }
        }
        return;
      }
      const row = payload.new;
      if (row && row.id && row.branch === syncBranch()) {
        const res = mergeRemoteRows([row], { backfill: false });
        if (res.changed && ui.view === "history") renderHistory();
      }
    })
    .on(
      "postgres_changes",
      { event: "*", schema: "public", table: "branch_configs" },
      (payload) => {
        const row = payload.new;
        if (row && row.branch === syncBranch()) {
          if (cfgChanged() || S.cfgPending || S.cfgDirty) return;
          const remoteTs = Date.parse(row.updated_at) || 0;
          if (remoteTs > num(S.cfgBaseTs) && stableStr(row.config) !== stableStr(S.cfg))
            applyRemoteConfig(row);
        }
      }
    )
    .on(
      "postgres_changes",
      { event: "*", schema: "public", table: "inventory_locks" },
      (payload) => {
        lockOnRemoteEvent(payload);
      }
    )
    .subscribe();
}

/**
 * Ejecuta una promesa con tiempo máximo de espera.
 * @param {*} promise
 * @param {*} ms
 * @param {string} msg
 * @returns {*}
 */
function withTimeout(promise, ms, msg) {
  let t;
  const timeout = new Promise((_, rej) => {
    t = setTimeout(() => rej(new Error(msg || "Tiempo agotado")), ms);
  });
  return Promise.race([promise, timeout]).finally(() => clearTimeout(t));
}
/**
 * Inicia sesión con usuario y contraseña.
 * @param {*} userRaw
 * @param {Array} pass
 * @param {*} btn
 * @returns {Promise<void>}
 */
async function syncSignIn(userRaw, pass, btn) {
  if (userRaw === undefined) userRaw = (document.getElementById("sync-user") || {}).value || "";
  if (pass === undefined) pass = (document.getElementById("sync-pass") || {}).value || "";
  const gateStatus = document.getElementById("gate-status");
  if (gateStatus) gateStatus.textContent = "";
  if (!userRaw || !pass) {
    const m = "Escribe usuario y contraseña";
    toast(m);
    if (gateStatus) {
      gateStatus.textContent = m;
      gateStatus.style.color = "#F54C1C";
    }
    return;
  }
  const email = syncEmailFromUser(userRaw);
  if (!email) {
    const m = "Escribe un usuario válido";
    toast(m);
    if (gateStatus) {
      gateStatus.textContent = m;
      gateStatus.style.color = "#F54C1C";
    }
    return;
  }
  if (!btn) btn = document.getElementById("btn-sync-submit");
  if (btn) {
    btn.disabled = true;
    btn.textContent = "Un momento…";
  }
  try {
    const { data, error } = await withTimeout(
      sb().auth.signInWithPassword({ email: email, password: pass }),
      25000,
      "La conexión tardó demasiado. Intenta de nuevo."
    );
    if (error) throw error;
    syncUser = data.session.user;
    const { data: prof } = await withTimeout(
      sb().from("profiles").select("*").eq("id", syncUser.id).maybeSingle(),
      15000,
      "La conexión tardó demasiado. Intenta de nuevo."
    );
    if (prof) {
      syncProfile = { id: prof.id, email: prof.email, name: prof.name, branch: prof.branch };
    } else if (syncProfile && syncProfile.name) {
      syncProfile.id = syncUser.id;
      syncProfile.email = email;
    } else {
      syncProfile = { id: syncUser.id, email: email, name: "", branch: syncBranch() };
    }
    saveSyncProfile();
    saveLoginDay();

    applyProfileBranch(syncProfile && syncProfile.branch);

    hideLoginGate();
    toast("Sesión iniciada — sincronizando");
    showDraftResume();
    renderConfig();
    syncEnsureProfileRow().catch(() => {});
    syncReconcile().catch(() => {});
    syncSubscribe();
  } catch (e) {
    const m = "Usuario o contraseña incorrectos. Intenta de nuevo.";
    toast(m);
    const gs = document.getElementById("gate-status");
    if (gs) {
      gs.textContent = m;
      gs.style.color = "#F54C1C";
    }
  } finally {
    if (btn) {
      btn.disabled = false;
      btn.textContent = "Iniciar sesión";
    }
  }
}
/**
 * Cierra la sesión y limpia los datos del usuario.
 * @param {boolean} keepDraft
 * @returns {Promise<void>}
 */
async function syncSignOut(keepDraft) {
  lockRelease();
  try {
    await sb().auth.signOut();
  } catch (e) {}
  syncUser = null;
  syncBusy = false;
  syncUnsubscribe();
  syncProfile = null;
  saveSyncProfile();
  syncStatus = "off";

  try {
    const draftGuardado = keepDraft ? S.draft : null;
    const cfgGuardada = keepDraft
      ? {
          cfg: S.cfg,
          cfgTs: S.cfgTs,
          cfgDirty: S.cfgDirty,
          cfgPending: S.cfgPending,
          cfgBaseTs: S.cfgBaseTs,
          cfgPendingBase: S.cfgPendingBase,
        }
      : null;
    S.history = [];
    S.draft = draftGuardado;
    if (cfgGuardada) {
      S.cfg = cfgGuardada.cfg;
      S.cfgTs = cfgGuardada.cfgTs;
      S.cfgDirty = cfgGuardada.cfgDirty;
      S.cfgPending = cfgGuardada.cfgPending;
      S.cfgBaseTs = cfgGuardada.cfgBaseTs;
      S.cfgPendingBase = cfgGuardada.cfgPendingBase;
    } else {
      S.cfg = defaultCfg();
      S.cfgTs = 0;
      S.cfgDirty = false;
      S.cfgPending = false;
      S.cfgBaseTs = 0;
      S.cfgPendingBase = null;
    }

    S.prefs = {
      sucursal: "",
      turno: "Matutino",
      hechoPor: "",
      guideSeen: S.prefs.guideSeen || 0,
      fontSize: S.prefs.fontSize || "normal",
    };
    ui.histId = null;
    ui.view = "count";
    ui.part = 0;
    localStorage.removeItem("quesihelper.history");
    if (!keepDraft) localStorage.removeItem("quesihelper.draft");
    localStorage.removeItem("quesihelper.cfg");
    localStorage.removeItem("quesihelper.cfgTs");
    localStorage.removeItem("quesihelper.prefs");
    localStorage.removeItem(LOGIN_DAY_LS);
    save();
  } catch (e) {}
  toast(keepDraft ? "La sesión venció — inicia sesión de nuevo" : "Sesión cerrada");
  renderConfig();
  showLoginGate();
}

/**
 * Aplica la sucursal del perfil al estado local.
 * @param {string} branch
 * @returns {void}
 */
function applyProfileBranch(branch) {
  if (!branch || S.prefs.sucursal === branch) return;
  S.prefs.sucursal = branch;
  save();
  if (ui.view === "count" && !S.draft) renderCount();
}

/**
 * Obtiene el perfil del usuario desde el servidor.
 * @returns {Promise<void>}
 */
async function syncFetchProfile() {
  if (!syncUser) return false;
  try {
    const { data: prof } = await sb()
      .from("profiles")
      .select("*")
      .eq("id", syncUser.id)
      .maybeSingle();
    if (prof) {
      syncProfile = { id: prof.id, email: prof.email, name: prof.name, branch: prof.branch };
      saveSyncProfile();
      applyProfileBranch(prof.branch);
      return true;
    }
  } catch (e) {
    console.warn("sync profile fetch", e);
  }
  return false;
}

/**
 * Muestra la pantalla de inicio de sesión.
 * @returns {void}
 */
function showLoginGate() {
  if (!sbReady()) return;

  const dm = document.getElementById("draft-resume");
  if (dm) dm.remove();
  const g = document.getElementById("login-gate");
  if (g) g.hidden = false;
}
/**
 * Oculta la pantalla de inicio de sesión.
 * @returns {void}
 */
function hideLoginGate() {
  const g = document.getElementById("login-gate");
  if (g) g.hidden = true;
}
/**
 * Procesa el inicio de sesión desde la pantalla de acceso.
 * @returns {void}
 */
function gateSignIn() {
  const u = (document.getElementById("gate-user") || {}).value || "";
  const p = (document.getElementById("gate-pass") || {}).value || "";
  syncSignIn(u, p, document.getElementById("btn-gate-login"));
}
/**
 * Inicializa la sincronización y restaura la sesión.
 * @returns {Promise<void>}
 */
async function initSync() {
  syncLoadProfile();
  if (!sbReady()) {
    syncStatus = "off";
    showDraftResume();
    return;
  }
  try {
    const client = sb();
    client.auth.onAuthStateChange((event) => {
      if (event === "SIGNED_OUT") {
        syncUser = null;
        syncBusy = false;
        syncUnsubscribe();
        syncStatus = "off";
        renderConfigIfVisible();
        showLoginGate();
      }
    });
    const { data } = await client.auth.getSession();
    if (data && data.session && data.session.user) {
      syncUser = data.session.user;
      if (loginDayExpired()) {
        await syncSignOut(true);
        return;
      }
      const { data: prof } = await client
        .from("profiles")
        .select("*")
        .eq("id", syncUser.id)
        .maybeSingle();
      if (prof) {
        syncProfile = { id: prof.id, email: prof.email, name: prof.name, branch: prof.branch };
        saveSyncProfile();
        applyProfileBranch(prof.branch);
      } else if (syncProfile && !syncProfile.id) {
        syncProfile.id = syncUser.id;
        saveSyncProfile();
      }
      await syncEnsureProfileRow();
      await syncReconcile();
      syncSubscribe();
      showDraftResume();
    } else {
      showLoginGate();
    }
  } catch (e) {
    syncStatus = "offline";
    console.warn("initSync", e);
    showDraftResume();
  }
}
window.addEventListener("online", () => {
  if (syncUser) syncReconcile();
});

setInterval(() => {
  checkLoginDay();
}, 60000);
document.addEventListener("visibilitychange", () => {
  if (!document.hidden) checkLoginDay();
});
window.addEventListener("beforeunload", (e) => {
  if (cfgChanged()) {
    e.preventDefault();
    e.returnValue = "";
  }
});

window.addEventListener("beforeunload", () => {
  lockRelease();
});

const GUIDE_STEPS = [
  {
    t: "Cuenta en dos partes",
    d: "Primero anotas los insumos de cuarto frío y después los de cocina, bodega, etc. Cada parte tiene sus productos.",
  },
  {
    t: "Llena tarjeta por tarjeta",
    d: "Cada tarjeta es un producto: escribe las cantidades en sus campos. Si algo se devolvió o se echó a perder, marca '¿Devolución / merma?' y anota cuánto fue.",
  },
  {
    t: "Cada insumo se cuenta distinto",
    d: "Según el insumo, anotas paquetes y sueltos, o pesas el recipiente. Cada tarjeta te pide justo lo que necesita.",
  },
  {
    t: "La explosión se calcula sola",
    d: "La explosión saca sola los insumos que se gastaron en las pizzas que contaste. Tú solo revisas las cantidades y la confirmas.",
  },
  {
    t: "Revisar y guardar",
    d: "Verifica los datos con los que se guardará el inventario y guarda el inventario del día.",
  },
];
/**
 * Cierra la guía inicial.
 * @returns {void}
 */
function closeGuide() {
  const m = document.getElementById("guide-modal");
  if (m) m.remove();
  if (!S.prefs.guideSeen) {
    S.prefs.guideSeen = 1;
    save();
  }
}
/**
 * Muestra la guía inicial de uso.
 * @param {*} step
 * @returns {void}
 */
function showGuide(step) {
  const old = document.getElementById("guide-modal");
  if (old) old.remove();
  const st = GUIDE_STEPS[step];
  const last = step === GUIDE_STEPS.length - 1;
  const d = document.createElement("div");
  d.id = "guide-modal";
  d.className = "modal-bg";
  d.innerHTML =
    '<div class="modal">' +
    '<p class="muted" style="margin:0">Paso ' +
    (step + 1) +
    " de " +
    GUIDE_STEPS.length +
    "</p>" +
    "<h3>" +
    esc(st.t) +
    '</h3><p class="muted">' +
    esc(st.d) +
    "</p>" +
    '<div class="guide-dots">' +
    GUIDE_STEPS.map((_, i) => '<span class="' + (i === step ? "on" : "") + '">●</span>').join("") +
    "</div>" +
    '<div class="guide-btns">' +
    (step > 0 ? '<button class="btn secondary" id="guide-back">← Atrás</button>' : "") +
    '<button class="btn primary" id="guide-next">' +
    (last ? "Empezar a contar" : "Siguiente →") +
    "</button></div>" +
    (last ? "" : '<button class="btn ghost" id="guide-skip">Saltar guía</button>') +
    "</div>";
  document.body.appendChild(d);
  const sk = document.getElementById("guide-skip");
  if (sk) sk.addEventListener("click", closeGuide);
  const bk = document.getElementById("guide-back");
  if (bk) bk.addEventListener("click", () => showGuide(step - 1));
  document.getElementById("guide-next").addEventListener("click", () => {
    if (last) closeGuide();
    else showGuide(step + 1);
  });
}
/**
 * Ofrece reanudar el borrador guardado tras iniciar sesión.
 * @returns {void}
 */
function showDraftResume() {
  if (!S.draft || !draftHasData(S.draft) || S.draft._editId) return;

  const gate = document.getElementById("login-gate");
  if (gate && !gate.hidden) return;
  const hdr = S.draft.header || {};

  const branch = (syncProfile && syncProfile.branch) || "";
  if (branch && hdr.sucursal && normText(branch) !== normText(hdr.sucursal)) return;
  const old = document.getElementById("draft-resume");
  if (old) old.remove();
  const fecha = fechaLarga(hdr.fecha || "");
  const hora = hora12(hdr.hora || "");
  const info =
    (fecha || "") +
    (hora ? " · " + hora : "") +
    (hdr.sucursal ? " · " + hdr.sucursal : "") +
    (hdr.hechoPor ? " · por " + hdr.hechoPor : "");
  const partNames = { 1: "Cuarto frío", 2: "Cocina", 3: "Explosión", 4: "Kardex", 5: "Final" };
  const partName = partNames[S.draft._part || ui.part] || "";
  const d = document.createElement("div");
  d.id = "draft-resume";
  d.className = "modal-bg";
  d.innerHTML =
    '<div class="modal"><h3>Borrador guardado</h3><p class="muted">Quedó guardado un borrador del inventario de <b>' +
    esc(info) +
    "</b>" +
    (partName ? " (paso: " + esc(partName) + ")" : "") +
    '.</p><p class="muted">¿Quieres reanudarlo o descartarlo?</p><button class="btn primary" id="draft-resume-btn">Reanudar</button><button class="btn secondary" id="draft-discard-btn">Descartar borrador</button></div>';
  document.body.appendChild(d);
  document.getElementById("draft-resume-btn").addEventListener("click", () => {
    if (!S.draft) {
      d.remove();
      return;
    }
    ui.part = S.draft._part || 1;
    d.remove();
    show("count");
  });
  document.getElementById("draft-discard-btn").addEventListener("click", () => {
    showConfirmModal(
      "Descartar borrador",
      "¿Descartar el borrador? Se perderá el conteo sin guardar.",
      () => {
        S.draft = null;
        save();
        lockRelease();
        d.remove();
        show("count");
      }
    );
  });
}

export {
  syncUser,
  sbReady,
  sb,
  syncLoadProfile,
  saveSyncProfile,
  syncBranch,
  syncEmailFromUser,
  syncUserLabel,
  syncName,
  renderSyncStatus,
  renderConfigIfVisible,
  syncStatusText,
  appDay,
  saveLoginDay,
  loginDayExpired,
  checkLoginDay,
  syncSectionHtml,
  bindSyncSection,
  syncEnsureProfileRow,
  syncPushRecord,
  syncDeleteRecord,
  stableStr,
  touchCfg,
  commitCfg,
  mergeCfg,
  pushCfgChecked,
  syncPushConfig,
  applyRemoteConfig,
  syncPullConfig,
  mergeRemoteRows,
  syncReconcile,
  syncUnsubscribe,
  syncSubscribe,
  withTimeout,
  syncSignIn,
  syncSignOut,
  applyProfileBranch,
  syncFetchProfile,
  showLoginGate,
  hideLoginGate,
  gateSignIn,
  initSync,
  closeGuide,
  showGuide,
  showDraftResume,
  SYNC_USER_DOMAIN,
  LOGIN_DAY_LS,
  GUIDE_STEPS,
};
