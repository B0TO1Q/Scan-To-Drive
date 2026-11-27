// OFFLINE DEMO backend: same functions as firebase.js, but everything is saved in this
// browser only (localStorage). Used when Firebase can't be reached, or when a page is
// opened with ?demo=1 on the end. Tabs in the same browser stay in sync with each other.
// You shouldn't need to edit this file.

export * from "./helpers.js?v=11";
export const LOCAL = true;

const KEY = "s2d_local_db";
let store = load();
const listeners = new Set();

function load() { try { return JSON.parse(localStorage.getItem(KEY) || "{}"); } catch { return {}; } }
function persist() {
  try { localStorage.setItem(KEY, JSON.stringify(store)); }
  catch (e) { console.warn("Offline demo storage is full", e); }
  notify();
}
function notify() { listeners.forEach((f) => { try { f(); } catch (e) { console.error(e); } }); }
// Another tab changed something: reload and update this tab
window.addEventListener("storage", (e) => { if (e.key === KEY) { store = load(); notify(); } });

// ---------- auth ----------
export const db = {};
export const auth = { currentUser: null, _cbs: [] };
function setUser(u) { auth.currentUser = u; auth._cbs.forEach((cb) => cb(u)); }
export function onAuthStateChanged(a, cb) { a._cbs.push(cb); setTimeout(() => cb(a.currentUser), 0); return () => {}; }
export async function signInAnonymously() {
  let id = localStorage.getItem("s2d_local_uid");
  if (!id) { id = "local-" + Math.random().toString(36).slice(2, 10); localStorage.setItem("s2d_local_uid", id); }
  setUser({ uid: id, isAnonymous: true });
}
export async function signInWithEmailAndPassword() { const e = new Error("offline"); e.code = "auth/offline-demo"; throw e; }
export async function signOut() { setUser(null); }

// ---------- data ----------
export const doc = (_db, ...p) => ({ path: p.join("/"), id: p[p.length - 1] });
export const collection = (_db, ...p) => ({ path: p.join("/"), coll: true });
export const query = (c, ...mods) => ({ ...c, mods });
export const orderBy = (field, dir = "asc") => ({ ob: field, dir });
export const limit = (n) => ({ lim: n });
export const serverTimestamp = () => ({ __ts: 1 });
export const increment = (n) => ({ __inc: n });
export const arrayUnion = (...items) => ({ __union: items });

function apply(target, fields) {
  for (const [k, v] of Object.entries(fields)) {
    const parts = k.split(".");
    let o = target;
    while (parts.length > 1) { const p = parts.shift(); o[p] = o[p] && typeof o[p] === "object" ? o[p] : {}; o = o[p]; }
    const key = parts[0];
    if (v && v.__ts) o[key] = { __t: Date.now() };
    else if (v && v.__inc) o[key] = (Number(o[key]) || 0) + v.__inc;
    else if (v && v.__union) o[key] = (Array.isArray(o[key]) ? o[key] : []).concat(v.__union);
    else o[key] = v;
  }
  return target;
}
const revive = (obj) => JSON.parse(JSON.stringify(obj), (k, v) => (v && typeof v === "object" && "__t" in v ? { toMillis: () => v.__t } : v));
const snap = (path) => ({ id: path.split("/").pop(), exists: () => !!store[path], data: () => (store[path] ? revive(store[path]) : undefined) });
const millis = (v) => (v && v.__t) || (typeof v === "number" ? v : 0);

export async function getDoc(ref) { return snap(ref.path); }
export async function getDocs(q) {
  const depth = q.path.split("/").length + 1;
  let paths = Object.keys(store).filter((p) => p.startsWith(q.path + "/") && p.split("/").length === depth);
  for (const m of q.mods || []) {
    if (m.ob) paths.sort((a, b) => (millis(store[a][m.ob]) - millis(store[b][m.ob])) * (m.dir === "desc" ? -1 : 1));
    if (m.lim) paths = paths.slice(0, m.lim);
  }
  return { docs: paths.map(snap) };
}
export async function addDoc(c, data) {
  const id = Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  store[c.path + "/" + id] = apply({}, data); persist();
  return { id };
}
export async function setDoc(ref, data, opts) {
  store[ref.path] = apply(opts && opts.merge ? (store[ref.path] || {}) : {}, data); persist();
}
export async function updateDoc(ref, data) {
  if (!store[ref.path]) { const e = new Error("Not found"); e.code = "not-found"; throw e; }
  apply(store[ref.path], data); persist();
}
export async function deleteDoc(ref) {
  Object.keys(store).forEach((p) => { if (p === ref.path || p.startsWith(ref.path + "/")) delete store[p]; });
  persist();
}
export function onSnapshot(ref, cb) {
  const run = () => (ref.coll ? getDocs(ref).then(cb) : cb(snap(ref.path)));
  listeners.add(run);
  setTimeout(run, 0);
  return () => listeners.delete(run);
}
