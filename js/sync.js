// Schickt Datum, Text und Status der heutigen Challenge an eine nicht gelistete Notiz (Gist) in deinem GitHub-Konto.
// Das Widget liest sie dort. Der Schlüssel liegt nur auf diesem Gerät und kommt nicht in die Sicherung.
const KEY = 'tages-challenge-widget', API = 'https://api.github.com/gists', FILE = 'tages-challenge.json';
export const KEY_URL = 'https://github.com/settings/personal-access-tokens/new?' + new URLSearchParams({
  name: 'Tages-Challenge Widget', description: 'Darf nur Notizen (Gists) bearbeiten', expires_in: '365', gists: 'write'
}).toString().replace(/\+/g, '%20');

let cfg = null, note = null, busy = null, onError = () => {};
try { cfg = JSON.parse(localStorage.getItem(KEY)); } catch {}
const keep = () => cfg ? localStorage.setItem(KEY, JSON.stringify(cfg)) : localStorage.removeItem(KEY);
export const info = () => cfg && { id: cfg.id, error: cfg.error || '', waiting: !!note && cfg.sent !== note };
export const listen = f => { onError = f; };
export const noteOf = (day, e) => JSON.stringify({ tag: day, status: !e?.c ? 'leer' : e.s === 'e' ? 'erledigt' : 'offen', text: e?.c?.text || '' });

async function call(token, method, path = '', body) {
  const o = { method, headers: { Authorization: 'Bearer ' + token, Accept: 'application/vnd.github+json', ...(body && { 'Content-Type': 'application/json' }) }, ...(body && { body: JSON.stringify(body) }), cache: 'no-store' };
  // keepalive: Die Meldung geht auch noch raus, wenn die App direkt nach dem Tippen geschlossen wird.
  let r; try { r = await fetch(API + path, { ...o, keepalive: true }); } catch { r = await fetch(API + path, o); }
  if (!r.ok) throw Object.assign(new Error('GitHub ' + r.status), { status: r.status });
  return r.status === 204 ? null : r.json();
}
const say = s => s === 401 ? 'Dein Schlüssel ist falsch oder abgelaufen.' : s === 403 ? 'Dein Schlüssel darf keine Notizen bearbeiten.' : s === 404 ? 'Die Notiz gibt es nicht mehr, oder dein Schlüssel darf keine Notizen bearbeiten.' : s ? 'GitHub antwortet gerade nicht richtig.' : 'Keine Verbindung zu GitHub.';

export async function connect(token) {
  token = token.trim();
  if (!/^(github_pat_|ghp_)\w{20,}$/.test(token)) throw new Error('Das sieht nicht nach einem Schlüssel aus. Er beginnt mit github_pat_.');
  const sent = note;
  try {
    // Beim Erneuern des Schlüssels bleibt die Notiz dieselbe, damit das Widget weiterläuft.
    let old = cfg?.id;
    if (old) try { await call(token, 'PATCH', '/' + old, { files: { [FILE]: { content: sent } } }); }
    catch (e) { if (e.status !== 404) throw e; old = null; }   // Notiz auf GitHub gelöscht: neue anlegen
    const id = old || (await call(token, 'POST', '', { description: 'Tages-Challenge Widget', public: false, files: { [FILE]: { content: sent } } })).id;
    cfg = { token, id, sent }; keep(); push(note);
  } catch (e) { throw new Error(say(e.status)); }
}
export async function disconnect() {
  try { await busy; await call(cfg.token, 'DELETE', '/' + cfg.id); } catch (e) { if (e.status !== 404 && e.status !== 401) throw new Error(say(e.status)); }
  cfg = null; keep();
}
// Sendet immer nur den neuesten Stand, nie zwei gleichzeitig. Ohne Internet wird es später nachgeholt.
export function push(n = note) {
  note = n;
  if (!cfg || busy || cfg.sent === note) return;
  const now = note, c = cfg; let ok = false;
  busy = call(c.token, 'PATCH', '/' + c.id, { files: { [FILE]: { content: now } } })
    .then(() => { ok = true; c.sent = now; delete c.error; }, e => { const m = [401, 403, 404].includes(e.status) ? say(e.status) : ''; if (m && c.error !== m) onError(m); if (m) c.error = m; })
    .then(() => { busy = null; if (c === cfg) { keep(); if (ok) push(); } });
}
// Sendet den Stand neu und sagt danach, ob die Verbindung noch steht.
export async function check() { if (cfg && !cfg.error) { cfg.sent = null; push(); await busy; } return info(); }
addEventListener('online', () => push());
document.addEventListener('visibilitychange', () => { if (!document.hidden) push(); });
