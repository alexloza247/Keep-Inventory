/** Aluna Inventory: candado de edición simultánea. */
"use strict";

import { S, save, ui } from "./state.js";
import { toast } from "./utils.js";
import { newDraft } from "./calc.js";
import { renderCount, showInfoModal, stepAnim, stepTransition } from "./count.js";
import { sb, sbReady, syncBranch, syncName, syncUserLabel } from "./sync.js";

const LOCK_TABLE = "inventory_locks";
const LOCK_HEARTBEAT_MS = 30000;
const LOCK_STALE_MS = 180000;
const LOCK_TOKEN_LS = "quesihelper_lock_token";
const LOCK_LS = "quesihelper_lock";
let myLock = null;
let lockTimer = null;
let lockUnsupported = false;
let lockBeatBound = false;

/**
 * Identificador de este dispositivo para el candado de edición.
 * @returns {string}
 */
function lockToken() {
  try {
    let t = localStorage.getItem(LOCK_TOKEN_LS);
    if (!t) {
      t = "tok-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 10);
      localStorage.setItem(LOCK_TOKEN_LS, t);
    }
    return t;
  } catch (e) {
    return "tok-mem-" + Math.random().toString(36).slice(2, 10);
  }
}
/**
 * Nombre de quien tiene el candado.
 * @returns {string}
 */
function lockHolderName() {
  return (
    (S.draft && S.draft.header && S.draft.header.hechoPor) ||
    S.prefs.hechoPor ||
    syncName() ||
    syncUserLabel() ||
    ""
  ).trim();
}
/**
 * Indica si un candado sigue vigente.
 * @param {Object} row
 * @returns {boolean}
 */
function lockFresh(row) {
  if (!row || !row.updated_at) return false;
  return Date.now() - Date.parse(row.updated_at) < LOCK_STALE_MS;
}
/**
 * Indica si el candado pertenece a este dispositivo.
 * @param {Object} row
 * @returns {boolean}
 */
function lockIsMine(row) {
  return !!row && row.token === lockToken();
}
/**
 * Detecta si falta la tabla de candados en el servidor.
 * @param {Event} e
 * @returns {boolean}
 */
function lockTableMissing(e) {
  if (!e) return false;
  const code = e.code || "";
  if (code === "42P01" || code === "PGRST205") return true;
  const m = String(e.message || "");
  return /does not exist/i.test(m) && /inventory_locks/i.test(m);
}
/**
 * Guarda el estado local del candado.
 * @returns {void}
 */
function lockStore() {
  try {
    if (myLock) localStorage.setItem(LOCK_LS, JSON.stringify(myLock));
    else localStorage.removeItem(LOCK_LS);
  } catch (e) {}
}
/**
 * Estado local del candado actual.
 * @returns {Object}
 */
function lockState() {
  return { myLock: myLock, unsupported: lockUnsupported };
}
/**
 * Lee el candado de una sucursal y fecha.
 * @param {string} branch
 * @param {string} fecha
 * @returns {Promise<void>}
 */
async function lockRead(branch, fecha) {
  if (!sbReady() || !syncUser || lockUnsupported || !branch || !fecha) return null;
  try {
    const { data, error } = await sb()
      .from(LOCK_TABLE)
      .select("*")
      .eq("branch", branch)
      .eq("fecha", fecha)
      .maybeSingle();
    if (error) throw error;
    return data || null;
  } catch (e) {
    if (lockTableMissing(e)) {
      lockUnsupported = true;
      console.warn("candado: falta la tabla inventory_locks (corre el SQL)");
    } else console.warn("candado: no se pudo leer", e);
    return null;
  }
}

/**
 * Toma el candado de edición de un inventario.
 * @param {string} branch
 * @param {string} fecha
 * @param {Object} holder
 * @returns {Promise<void>}
 */
async function lockAcquire(branch, fecha, holder) {
  branch = (branch || "").trim();
  fecha = (fecha || "").trim();
  if (!branch || !fecha) return { ok: true };
  if (myLock && myLock.branch === branch && myLock.fecha === fecha) return { ok: true };
  if (!sbReady() || !syncUser || lockUnsupported) return { ok: true };
  try {
    const row = await lockRead(branch, fecha);
    if (row && lockFresh(row) && !lockIsMine(row))
      return { ok: false, holder: row.holder || "Otra persona" };
    const now = new Date().toISOString();
    const { error } = await sb()
      .from(LOCK_TABLE)
      .upsert(
        {
          branch: branch,
          fecha: fecha,
          holder: holder || "Alguien",
          token: lockToken(),
          updated_at: now,
        },
        { onConflict: "branch,fecha" }
      );
    if (error) throw error;

    const check = await lockRead(branch, fecha);
    if (check && !lockIsMine(check)) return { ok: false, holder: check.holder || "Otra persona" };
    myLock = { branch: branch, fecha: fecha };
    lockStore();
    lockStartHeartbeat();
    return { ok: true };
  } catch (e) {
    if (lockTableMissing(e)) lockUnsupported = true;
    console.warn("candado: no se pudo tomar", e);
    return { ok: true };
  }
}
/**
 * Libera el candado de edición.
 * @returns {Promise<void>}
 */
async function lockRelease() {
  const lk = myLock;
  lockStopHeartbeat();
  myLock = null;
  lockStore();
  if (!lk || !syncUser || !sbReady() || lockUnsupported) return;
  try {
    await sb()
      .from(LOCK_TABLE)
      .delete()
      .eq("branch", lk.branch)
      .eq("fecha", lk.fecha)
      .eq("token", lockToken());
  } catch (e) {
    console.warn("candado: no se pudo soltar", e);
  }
}
/**
 * Inicia la renovación periódica del candado.
 * @returns {void}
 */
function lockStartHeartbeat() {
  lockStopHeartbeat();
  lockTimer = setInterval(() => {
    lockHeartbeat();
  }, LOCK_HEARTBEAT_MS);
  if (!lockBeatBound) {
    lockBeatBound = true;
    document.addEventListener("visibilitychange", () => {
      if (!document.hidden) lockHeartbeat();
    });
  }
}
/**
 * Detiene la renovación periódica del candado.
 * @returns {void}
 */
function lockStopHeartbeat() {
  if (lockTimer) {
    clearInterval(lockTimer);
    lockTimer = null;
  }
}
/**
 * Renueva el candado mientras se edita.
 * @returns {Promise<void>}
 */
async function lockHeartbeat() {
  if (!myLock || !syncUser || !sbReady() || lockUnsupported) return;
  try {
    const { data, error } = await sb()
      .from(LOCK_TABLE)
      .update({ updated_at: new Date().toISOString() })
      .eq("branch", myLock.branch)
      .eq("fecha", myLock.fecha)
      .eq("token", lockToken());
    if (error) throw error;

    if (!data || !data.length) {
      lockStopHeartbeat();
      myLock = null;
      lockStore();
      toast("El candado de este inventario se perdió — otra persona puede estar editándolo");
    }
  } catch (e) {
    console.warn("candado: heartbeat", e);
  }
}

/**
 * Verifica si otra persona tiene el candado.
 * @param {string} branch
 * @param {string} fecha
 * @returns {Promise<void>}
 */
async function lockCheckOther(branch, fecha) {
  const row = await lockRead(branch, fecha);
  if (row && lockFresh(row) && !lockIsMine(row)) return row.holder || "Otra persona";
  return null;
}

/**
 * Verifica el candado antes de guardar.
 * @param {string} branch
 * @param {string} fecha
 * @returns {Promise<void>}
 */
async function lockVerifyBeforeSave(branch, fecha) {
  if (!syncUser || !sbReady() || lockUnsupported) return { ok: true };
  const holder = await lockCheckOther(branch, fecha);
  if (holder) return { ok: false, holder: holder };
  return { ok: true };
}

/**
 * Reacciona a cambios remotos del candado.
 * @param {*} payload
 * @returns {void}
 */
function lockOnRemoteEvent(payload) {
  try {
    const row = payload && payload.new;
    if (!row || row.branch !== syncBranch()) return;
    if (!S.draft) return;
    const f = S.draft.header && S.draft.header.fecha;
    if (!f || row.fecha !== f) return;
    if (row.token === lockToken()) return;
    if (!lockFresh(row)) return;
    toast((row.holder || "Otra persona") + " empezó a editar el inventario de hoy");
  } catch (e) {}
}

/**
 * HTML del indicador de candado activo.
 * @returns {string}
 */
function lockBadgeHtml() {
  if (!myLock || !S.draft) return "";
  const f = S.draft.header && S.draft.header.fecha;
  if (!f || myLock.fecha !== f) return "";
  return ' · <span class="lock-on">🔒 Candado activo</span>';
}

/**
 * Recupera el candado del borrador al reabrir la app.
 * @returns {void}
 */
function lockRestore() {
  try {
    const raw = localStorage.getItem(LOCK_LS);
    if (!raw) return;
    const lk = JSON.parse(raw);
    if (!lk || !lk.branch || !lk.fecha) return;
    if (S.draft && S.draft.header && S.draft.header.fecha === lk.fecha) {
      myLock = lk;
      lockStartHeartbeat();
    } else localStorage.removeItem(LOCK_LS);
  } catch (e) {}
}

/**
 * Actualiza los indicadores de candado en el historial.
 * @returns {Promise<void>}
 */
async function refreshHistoryLocks() {
  if (!syncUser || !sbReady() || lockUnsupported || !S.history.length) return;
  try {
    const { data, error } = await sb().from(LOCK_TABLE).select("*").eq("branch", syncBranch());
    if (error) throw error;
    const byFecha = {};
    (data || []).forEach((r) => {
      if (r && lockFresh(r) && !lockIsMine(r)) byFecha[r.fecha] = r.holder || "Otra persona";
    });
    S.history.forEach((rec) => {
      const f = rec.header && rec.header.fecha;
      const holder = f && byFecha[f];
      const item = document.querySelector('[data-hist-id="' + rec.id + '"]');
      if (!item) return;
      let b = item.querySelector(".lock-badge");
      if (holder) {
        if (!b) {
          b = document.createElement("span");
          b.className = "lock-badge";
          item.insertBefore(b, item.querySelector(".row") || null);
        }
        b.textContent = "🔒 " + holder + " lo está editando";
      } else if (b) b.remove();
    });
  } catch (e) {
    if (lockTableMissing(e)) lockUnsupported = true;
  }
}

/**
 * Inicia un inventario nuevo verificando el candado.
 * @param {*} suc
 * @param {*} tur
 * @param {*} hp
 * @param {string} fecha
 * @param {string} hora
 * @returns {void}
 */
function startNewInventory(suc, tur, hp, fecha, hora) {
  startNewInventoryLocked(suc, tur, hp, fecha, hora);
}

/**
 * Toma el candado y crea el borrador nuevo.
 * @param {*} suc
 * @param {*} tur
 * @param {*} hp
 * @param {string} fecha
 * @param {string} hora
 * @returns {void}
 */
function startNewInventoryLocked(suc, tur, hp, fecha, hora) {
  if (!syncUser || !sbReady() || lockUnsupported) {
    createNewDraft(suc, tur, hp, fecha, hora);
    return;
  }
  lockAcquire(suc, fecha, hp).then((lk) => {
    if (!lk.ok) {
      showInfoModal(
        "Inventario en edición",
        (lk.holder || "Otra persona") +
          " lo está editando ahora mismo. Espera a que termine y lo guarde."
      );
      return;
    }
    createNewDraft(suc, tur, hp, fecha, hora);
  });
}
/**
 * Crea el borrador y entra al conteo.
 * @param {*} suc
 * @param {*} tur
 * @param {*} hp
 * @param {string} fecha
 * @param {string} hora
 * @returns {void}
 */
function createNewDraft(suc, tur, hp, fecha, hora) {
  S.draft = newDraft();
  S.draft.header.sucursal = suc;
  S.draft.header.turno = tur;
  S.draft.header.hechoPor = hp;
  S.draft.header.fecha = fecha;
  S.draft.header.hora = hora;
  ui.part = 1;
  save();
  renderCount();
  stepAnim();
  stepTransition(1);
}

export {
  lockUnsupported,
  lockToken,
  lockHolderName,
  lockFresh,
  lockIsMine,
  lockTableMissing,
  lockStore,
  lockState,
  lockRead,
  lockAcquire,
  lockRelease,
  lockStartHeartbeat,
  lockStopHeartbeat,
  lockHeartbeat,
  lockCheckOther,
  lockVerifyBeforeSave,
  lockOnRemoteEvent,
  lockBadgeHtml,
  lockRestore,
  refreshHistoryLocks,
  startNewInventory,
  startNewInventoryLocked,
  createNewDraft,
};
