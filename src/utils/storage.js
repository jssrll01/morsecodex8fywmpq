const PREFIX = 'codex:';
export const STORAGE_EVENT = 'codex:storage';
const mem = new Map();
let ok = true;
try { localStorage.setItem('__codex_t', '1'); localStorage.removeItem('__codex_t'); } catch (e) { ok = false; }

export const storageAvailable = () => ok;

function rawGet(k) {
  try { if (ok) return localStorage.getItem(PREFIX + k); } catch (e) { /* fall through */ }
  return mem.has(k) ? mem.get(k) : null;
}

function rawSet(k, v) {
  if (ok) {
    try { localStorage.setItem(PREFIX + k, v); return true; } catch (e) { window.dispatchEvent(new Event('codex:quota')); return false; }
  }
  mem.set(k, v);
  return true;
}

export function read(k, fallback) {
  const r = rawGet(k);
  if (r == null) return fallback;
  try { return JSON.parse(r); } catch (e) { return fallback; }
}

export const write = (k, v) => rawSet(k, JSON.stringify(v));

export function remove(k) {
  try { if (ok) localStorage.removeItem(PREFIX + k); } catch (e) { /* ignore */ }
  mem.delete(k);
}

export const emit = (key) => window.dispatchEvent(new CustomEvent(STORAGE_EVENT, { detail: { key } }));

export function listKeys() {
  const out = [];
  if (ok) {
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && k.indexOf(PREFIX) === 0) out.push(k.slice(PREFIX.length));
    }
  } else mem.forEach((_, k) => out.push(k));
  return out;
}

export function usage() {
  let bytes = 0;
  const keys = listKeys();
  keys.forEach((k) => { const v = rawGet(k) || ''; bytes += (k.length + PREFIX.length + v.length) * 2; });
  return { bytes, items: keys.length, limit: 5 * 1024 * 1024 };
}

export function exportAll() {
  const data = {};
  listKeys().forEach((k) => { data[k] = read(k, null); });
  return { app: 'morse-codex', version: 1, exportedAt: new Date().toISOString(), data };
}

export function importAll(obj) {
  if (!obj || obj.app !== 'morse-codex' || typeof obj.data !== 'object' || !obj.data) throw new Error('Not a Morse Codex backup file');
  let n = 0;
  Object.entries(obj.data).forEach(([k, v]) => { if (write(k, v)) n++; });
  emit('*');
  return n;
}

export function clearAll() {
  listKeys().forEach((k) => remove(k));
  emit('*');
}
