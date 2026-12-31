// Speichert alles nur auf diesem Gerät: Einträge in localStorage, Fotos in IndexedDB.
import { cleanState } from './logic.js';
const KEY = 'tages-challenge';

export function load() {
  let raw = null;
  try { raw = localStorage.getItem(KEY); } catch { return null; }
  if (!raw) return null;
  try { const s = cleanState(JSON.parse(raw)); if (s) return s; } catch {}
  localStorage.setItem(KEY + '-defekt', raw); // nie still wegwerfen
  return null;
}
export const save = S => localStorage.setItem(KEY, JSON.stringify(S));

let dbp;
const db = () => dbp ||= new Promise((ok, no) => {
  const r = indexedDB.open(KEY, 1);
  r.onupgradeneeded = () => r.result.createObjectStore('fotos');
  r.onsuccess = () => ok(r.result);
  r.onerror = () => { dbp = null; no(r.error); };
});
const tx = async (mode, fn) => {
  const d = await db();
  return new Promise((ok, no) => { const t = d.transaction('fotos', mode), r = fn(t.objectStore('fotos')); t.oncomplete = () => ok(r?.result); t.onerror = t.onabort = () => no(t.error); });
};
export const putPhoto = (day, blob) => tx('readwrite', s => s.put(blob, day));
export const getPhoto = day => tx('readonly', s => s.get(day));
export const dropPhoto = day => tx('readwrite', s => s.delete(day));
export const photoDays = () => tx('readonly', s => s.getAllKeys());
// Ersetzt alle Fotos in einem Schritt: entweder klappt alles oder nichts ändert sich.
export const replacePhotos = list => tx('readwrite', s => { s.clear(); list.forEach(([k, b]) => s.put(b, k)); });

// Verkleinert ein Foto auf höchstens 1400 px, damit der Speicher nicht vollläuft.
export async function shrink(file) {
  const url = URL.createObjectURL(file);
  try {
    const img = new Image(); img.src = url; await img.decode();
    const f = Math.min(1, 1400 / Math.max(img.naturalWidth, img.naturalHeight)), c = document.createElement('canvas');
    c.width = Math.round(img.naturalWidth * f); c.height = Math.round(img.naturalHeight * f);
    c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
    const b = await new Promise(r => c.toBlob(r, 'image/jpeg', .82));
    if (!b) throw new Error('Foto nicht lesbar');
    return b;
  } finally { URL.revokeObjectURL(url); }
}
export const toDataURL = b => new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = no; r.readAsDataURL(b); });
export const fromDataURL = u => { const [h, d] = u.split(','), m = /^data:(image\/[\w+.-]+);base64$/.exec(h); if (!m) throw new Error('Foto defekt'); return new Blob([Uint8Array.from(atob(d), c => c.charCodeAt(0))], { type: m[1] }); };
