// Spielregeln ohne Oberfläche. Monate zählen als eine Zahl: Jahr * 12 + Monat (0 bis 11).
export const RETTUNGEN = 3;
export const QUOTE = 0.9;

const p2 = n => String(n).padStart(2, '0');
export const key = (M, d) => `${Math.floor(M / 12)}-${p2(M % 12 + 1)}-${p2(d)}`;
export const parse = k => { const [y, m, d] = k.split('-').map(Number); return { M: y * 12 + m - 1, d }; };
// Der Tag endet erst um 3 Uhr nachts. Gibt es für das Kalenderdatum schon einen Eintrag (oder den Start), gilt dieses.
export const TAGESENDE = 3;
const dayOf = t => ({ M: t.getFullYear() * 12 + t.getMonth(), d: t.getDate() });
export function todayOf(t = new Date(), S = null) {
  const cal = dayOf(t), k = key(cal.M, cal.d);
  if (t.getHours() >= TAGESENDE || S && (S.start === k || S.days[k])) return cal;
  return dayOf(new Date(t.getFullYear(), t.getMonth(), t.getDate() - 1));
}
// Passt eine Challenge zur Stunde? 5 bis 17 Uhr alles, bis 21 Uhr nichts mit zeit "tag",
// danach nur, was jederzeit geht und höchstens 10 Minuten dauert.
export const fits = (c, h) => h >= 5 && h < 17 || (h >= 17 && h < 21 ? c.zeit !== 'tag' : !c.zeit && (c.dauer || 99) <= 10);
export const dim = M => new Date(Math.floor(M / 12), M % 12 + 1, 0).getDate();
export const weekday = (M, d) => new Date(Math.floor(M / 12), M % 12, d).getDay();
export const need = M => Math.ceil(dim(M) * QUOTE - 1e-9);
export const newState = T => ({ v: 1, start: key(T.M, T.d), days: {} });

// Richtig los geht es am 1. Januar 2027: Wer an den zwei Probetagen davor angefangen hat, startet dann bei null.
// Die Einträge der Probetage bleiben gespeichert, zählen aber nicht mehr.
export const LOS = '2027-01-01';
export function begin(S, t = new Date()) {
  const c = dayOf(t);
  if (S && S.start >= '2026-12-30' && S.start < LOS && key(c.M, c.d) >= LOS) S.start = LOS;
  return S;
}

// Alle Regeln für einen Stand S und den heutigen Tag T.
// Eintrag: { s: 'o' offen | 'e' erledigt | 'r' gerettet, c: Challenge, k: geskippte IDs, p: Foto vorhanden }
export function rules(S, T) {
  const start = parse(S.start), now = key(T.M, T.d);
  const entry = (M, d) => S.days[key(M, d)];
  // null = liegt vor dem Start oder in der Zukunft
  const status = (M, d) => { const k = key(M, d); return k < S.start || k > now ? null : S.days[k]?.s || 'o'; };
  const count = (M, s) => { let n = 0; for (let d = 1; d <= dim(M); d++) { const x = status(M, d); if (x && s.includes(x)) n++; } return n; };
  const filled = M => count(M, 'er');
  const unlocked = M => filled(M) >= need(M);
  const left = M => Math.max(0, RETTUNGEN - count(M, 'r'));
  const inTime = M => M === T.M || M === T.M - 1; // laufender Monat und Vormonat
  const missed = M => count(M, 'o') - (M === T.M && status(T.M, T.d) === 'o' ? 1 : 0);
  const savable = M => inTime(M) ? Math.min(left(M), missed(M)) : 0;
  const canSave = (M, d) => inTime(M) && left(M) > 0 && status(M, d) === 'o' && key(M, d) !== now;
  const reachable = M => M === T.M - 1 && !unlocked(M) && filled(M) + savable(M) >= need(M);
  const streak = () => {
    let cur = 0, best = 0;
    for (let M = start.M; M <= T.M; M++) for (let d = 1; d <= dim(M); d++) {
      const s = status(M, d);
      if (!s) continue;
      if (s !== 'o') best = Math.max(best, ++cur);
      else if (key(M, d) !== now) cur = 0; // heute darf noch offen sein
    }
    return { cur, best };
  };
  return { start, now, entry, status, count, filled, unlocked, left, inTime, missed, savable, canSave, reachable, streak };
}

// Zieht eine Challenge. Erledigte und geskippte kommen nicht wieder, solange der Topf reicht.
// Nach einem Skip (old = geskippte Challenge) wird eine kürzere bevorzugt, sonst eine gleich lange.
// Ist zur Stunde h nichts Neues mehr da, kommen geskippte zurück, ganz zuletzt die am längsten erledigten.
export function draw(pool, S, today, old = null, h = 12, rnd = Math.random) {
  const done = new Map(), skipped = new Set(), mine = new Set(S.days[today]?.k || []);
  if (old) mine.add(old.id);
  for (const [k, e] of Object.entries(S.days)) {
    if (e.s === 'e' && k !== today) done.set(e.c?.id, k);
    (e.k || []).forEach(i => skipped.add(i));
  }
  const rest = pool.filter(c => fits(c, h) && !mine.has(c.id));
  const oldest = rest.filter(c => done.has(c.id)).sort((a, b) => done.get(a.id) < done.get(b.id) ? -1 : 1).slice(0, 30);
  const fresh = rest.filter(c => !done.has(c.id) && !skipped.has(c.id));
  const again = rest.filter(c => !done.has(c.id) && skipped.has(c.id));
  const max = old ? old.dauer || 99 : 0;
  const short = l => l.filter(c => c.dauer && c.dauer < max);
  const equal = l => l.filter(c => c.dauer && c.dauer === max);
  const from = [...(old ? [short(fresh), equal(fresh)] : []), fresh, short(again), again, oldest, pool].find(l => l.length);
  return from[Math.floor(rnd() * from.length)];
}

// Nimmt einen Eintrag zurück. Heute: wieder offen, die Challenge bleibt. Gerettet: wieder offen, die Rettung ist wieder frei.
// Sonst wird der Tag geleert und seine Challenge kann wieder gezogen werden. Geskippte IDs bleiben gemerkt.
export function remove(S, k, now) {
  const e = S.days[k]; if (!e) return;
  if (k === now || e.s === 'r') { S.days[k] = { ...e, s: 'o' }; if (k !== now && !e.c && !e.k) delete S.days[k]; }
  else if (e.k) S.days[k] = { s: 'o', c: null, k: e.k };
  else delete S.days[k];
}

// Prüft eine Sicherung und gibt einen sauberen Stand zurück, sonst null.
export function cleanState(x) {
  const date = /^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/;
  if (!x || typeof x !== 'object' || !date.test(x.start) || !x.days || typeof x.days !== 'object') return null;
  const days = {};
  for (const [k, e] of Object.entries(x.days)) {
    if (!date.test(k) || !e || !['o', 'e', 'r'].includes(e.s)) return null;
    const c = e.c && typeof e.c.text === 'string' ? {
      id: String(e.c.id), text: e.c.text, ...(+e.c.dauer > 0 && { dauer: +e.c.dauer }),
      ...(e.c.kategorie && { kategorie: String(e.c.kategorie) }), ...(e.c.hinweis && { hinweis: String(e.c.hinweis) })
    } : null;
    days[k] = { s: e.s, c, ...(Array.isArray(e.k) && e.k.length && { k: e.k.map(String) }), ...(e.p && { p: true }) };
  }
  return { v: 1, start: x.start, days };
}
