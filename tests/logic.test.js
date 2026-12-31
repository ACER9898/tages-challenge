import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { rules, draw, fits, todayOf, need, dim, key, parse, newState, cleanState, remove, begin } from '../js/logic.js';

const pool = JSON.parse(readFileSync(new URL('../challenges.json', import.meta.url)));
const at = (y, m, d) => ({ M: y * 12 + m - 1, d });
const mk = (start, days) => ({ v: 1, start, days });
const fill = (S, y, m, from, to, s = 'e') => { for (let d = from; d <= to; d++) S.days[key(y * 12 + m - 1, d)] = { s, c: null }; return S; };

test('Challenges: 400 Stück, eindeutig, höchstens 20 Minuten', () => {
  assert.equal(pool.length, 400);
  assert.equal(new Set(pool.map(c => c.id)).size, 400);
  assert.equal(new Set(pool.map(c => c.text)).size, 400);
  assert.ok(pool.every(c => c.text && (c.dauer ?? 1) <= 20));
  assert.ok(pool.every(c => [undefined, 'tag', 'abend'].includes(c.zeit)));
  const n = {}; pool.forEach(c => n[c.kategorie] = (n[c.kategorie] || 0) + 1);
  assert.ok(Math.max(...Object.values(n)) <= 60);
});
test('90 % je Monatslänge', () => {
  assert.deepEqual([[2027, 2], [2028, 2], [2027, 4], [2027, 1]].map(([y, m]) => [dim(at(y, m, 1).M), need(at(y, m, 1).M)]), [[28, 26], [29, 27], [30, 27], [31, 28]]);
});
test('24 erledigt und 3 gerettet schalten einen Monat mit 30 Tagen frei', () => {
  const S = fill(mk('2027-04-01', {}), 2027, 4, 1, 24), T = at(2027, 4, 30), R = rules(S, T);
  fill(S, 2027, 4, 25, 26, 'r'); assert.equal(R.unlocked(T.M), false);
  fill(S, 2027, 4, 27, 27, 'r'); assert.equal(R.unlocked(T.M), true);
  assert.equal(R.left(T.M), 0); assert.equal(R.canSave(T.M, 28), false);
});
test('Rettungen gelten nur für den eigenen Monat und bis Ende des Folgemonats', () => {
  const S = fill(mk('2027-05-01', {}), 2027, 5, 1, 20), may = at(2027, 5, 1).M;
  assert.equal(rules(S, at(2027, 6, 30)).canSave(may, 25), true);
  assert.equal(rules(S, at(2027, 7, 1)).canSave(may, 25), false);
  fill(S, 2027, 5, 21, 23, 'r');
  const R = rules(S, at(2027, 6, 10));
  assert.equal(R.canSave(may, 25), false);
  assert.equal(R.canSave(may + 1, 3), true);
});
test('Dezember lässt sich im Januar retten', () => {
  const S = mk('2026-12-01', {}), R = rules(S, at(2027, 1, 5));
  assert.equal(R.canSave(at(2026, 12, 1).M, 24), true);
});
test('Streak: heute offen bricht nicht, Lücke bricht, Rettung verbindet, auch über Neujahr', () => {
  const S = fill(mk('2026-12-28', {}), 2026, 12, 28, 31), T = at(2027, 1, 4);
  fill(S, 2027, 1, 2, 3);
  const R = rules(S, T);
  assert.deepEqual(R.streak(), { cur: 2, best: 4 });
  S.days['2027-01-01'] = { s: 'r', c: null };
  assert.deepEqual(R.streak(), { cur: 7, best: 7 });
  S.days['2027-01-04'] = { s: 'e', c: null };
  assert.equal(R.streak().cur, 8);
});
test('Tage vor dem Start und in der Zukunft zählen nicht', () => {
  const R = rules(newState(at(2026, 12, 30)), at(2026, 12, 30)), M = at(2026, 12, 1).M;
  assert.equal(R.status(M, 29), null); assert.equal(R.status(M, 30), 'o'); assert.equal(R.status(M, 31), null);
  assert.equal(R.missed(M), 0); assert.equal(R.canSave(M, 30), false);
});
test('Skip bevorzugt kürzere und wiederholt nichts', () => {
  const S = mk('2027-01-01', {}), t = '2027-01-01', old = pool.find(c => c.dauer === 20);
  for (let i = 0; i < 200; i++) assert.ok(draw(pool, S, t, old).dauer < 20);
});
test('100 ganze Jahre mit 35 Skips: keine Challenge doppelt', () => { for (let run = 0; run < 100; run++) {
  const S = mk('2027-01-01', {}), seen = new Set(); let skips = 0;
  for (let i = 0; i < 365; i++) {
    const t = new Date(Date.UTC(2027, 0, 1 + i)).toISOString().slice(0, 10);
    let c = draw(pool, S, t); S.days[t] = { s: 'o', c, k: [] };
    if (skips < 35 && i % 10 === 0) { skips++; assert.ok(!seen.has(c.id)); seen.add(c.id); S.days[t].k.push(c.id); c = draw(pool, S, t, c); S.days[t].c = c; }
    assert.ok(!seen.has(c.id)); seen.add(c.id); S.days[t].s = 'e';
  }
  assert.equal(seen.size, 365 + skips);
} });
test('Uhrzeit bestimmt, was gezogen wird, auch nach Skip', () => {
  const S = mk('2027-01-01', {}), t = '2027-01-01', old = pool.find(c => c.dauer === 20);
  for (let h = 0; h < 24; h++) for (let i = 0; i < 300; i++) for (const o of [null, old]) {
    const c = draw(pool, S, t, o, h);
    if (h >= 17 || h < 5) assert.notEqual(c.zeit, 'tag');
    if (h >= 21 || h < 5) assert.ok(!c.zeit && c.dauer <= 10);
  }
  assert.ok(pool.filter(c => fits(c, 23)).length >= 280);
});
test('Zwei Jahre nur um 23 Uhr: immer passend, Wiederholung frühestens nach 200 Tagen', () => {
  const S = mk('2027-01-01', {}), last = {};
  for (let i = 0; i < 730; i++) {
    const t = new Date(Date.UTC(2027, 0, 1 + i)).toISOString().slice(0, 10), c = draw(pool, S, t, null, 23);
    assert.ok(fits(c, 23)); assert.ok(!(c.id in last) || i - last[c.id] > 200);
    last[c.id] = i; S.days[t] = { s: 'e', c };
  }
});
test('Der Tag endet um 3 Uhr nachts', () => {
  const k = (t, S) => { const x = todayOf(t, S); return key(x.M, x.d); };
  assert.equal(k(new Date(2027, 0, 1, 2, 59)), '2026-12-31'); assert.equal(k(new Date(2027, 0, 1, 3, 0)), '2027-01-01');
  assert.equal(k(new Date(2027, 0, 1, 1), mk('2026-12-30', { '2027-01-01': { s: 'o', c: null } })), '2027-01-01');
  assert.equal(k(new Date(2027, 0, 1, 1), mk('2027-01-01', {})), '2027-01-01');
});
test('Topf leer: geskippte kommen vor erledigten zurück', () => {
  const p = pool.slice(0, 3), S = mk('2027-01-01', { '2027-01-01': { s: 'e', c: p[0], k: [p[1].id] }, '2027-01-02': { s: 'e', c: p[2] } });
  assert.equal(draw(p, S, '2027-01-03').id, p[1].id);
  S.days['2027-01-03'] = { s: 'e', c: p[1] };
  assert.ok(draw(p, S, '2027-01-04'));
});
test('Sicherung wird geprüft', () => {
  const S = mk('2027-01-01', { '2027-01-01': { s: 'e', c: pool[0], k: ['c002'], p: true } });
  assert.deepEqual(cleanState(JSON.parse(JSON.stringify(S))), S);
  assert.equal(cleanState({ foo: 1 }), null); assert.equal(cleanState({ start: '2027-01-01', days: { x: { s: 'e' } } }), null);
  assert.equal(key(parse('2027-12-31').M, 31), '2027-12-31');
});

test('Eintrag löschen: Tag offen, Challenge wieder im Topf, Rettung wieder frei', () => {
  const c = pool[0], S = mk('2027-01-01', {
    '2027-01-01': { s: 'e', c }, '2027-01-02': { s: 'e', c: pool[1], k: ['q'] }, '2027-01-03': { s: 'r', c: null }, '2027-01-04': { s: 'r', c: pool[2] }, '2027-01-05': { s: 'e', c: pool[3] } });
  const T = at(2027, 1, 5), now = '2027-01-05', R = rules(S, T);
  assert.equal(R.streak().cur, 5);
  remove(S, '2027-01-01', now); assert.equal(S.days['2027-01-01'], undefined); assert.equal(R.status(T.M, 1), 'o');
  assert.equal(draw([c], S, now).id, c.id);
  remove(S, '2027-01-02', now); assert.deepEqual(S.days['2027-01-02'], { s: 'o', c: null, k: ['q'] });
  remove(S, '2027-01-03', now); remove(S, '2027-01-04', now);
  assert.equal(R.left(T.M), 3); assert.equal(S.days['2027-01-04'].c.id, pool[2].id);
  assert.equal(R.streak().cur, 1);
  remove(S, now, now); assert.equal(S.days[now].s, 'o'); assert.equal(S.days[now].c.id, pool[3].id);
  assert.ok(cleanState(S));
});

test('Probetage: Neustart am 1. Januar 2027 direkt ab Mitternacht', () => {
  const S = mk('2026-12-30', { '2026-12-30': { s: 'e', c: pool[0] }, '2026-12-31': { s: 'e', c: pool[1] } });
  assert.equal(begin(S, new Date(2026, 11, 31, 23, 59)).start, '2026-12-30');
  const t = new Date(2027, 0, 1, 0, 5), T = todayOf(t, begin(S, t)), R = rules(S, T);
  assert.equal(R.now, '2027-01-01'); assert.deepEqual(R.streak(), { cur: 0, best: 0 }); assert.equal(R.savable(T.M - 1), 0); assert.equal(Object.keys(S.days).length, 2);
  assert.equal(begin(mk('2026-11-20', {}), t).start, '2026-11-20'); assert.equal(begin(null, t), null);
});
