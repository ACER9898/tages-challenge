import { rules, draw as pull, remove, begin, key, parse, todayOf, dim, weekday, need, newState, cleanState } from './logic.js';
import { MC, I, cubes, flame, mini, scene, pieces, nextId } from './art.js';
import * as store from './store.js';
import * as sync from './sync.js';

const $ = i => document.getElementById(i);
const MN = 'Januar Februar März April Mai Juni Juli August September Oktober November Dezember'.split(' ');
const WD = 'Sonntag Montag Dienstag Mittwoch Donnerstag Freitag Samstag'.split(' ');
const GO = ['Los geht’s', 'Jetzt ziehen', 'Überrasch mich', 'Zieh deine Challenge', 'Bereit? Dann los', 'Was kommt heute?', 'Einmal drehen, bitte', 'Heutige Challenge ziehen', 'Und heute?', 'Lass es drehen'];
const NAME = { e: 'Erledigt', r: 'Gerettet', o: 'Offen' };
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const mn = M => MN[M % 12], yr = M => Math.floor(M / 12), tage = n => n === 1 ? 'Tag' : 'Tage';

const [POOL, PICS] = await Promise.all(['challenges.json', 'bilder.json'].map(f => fetch(f).then(r => r.json())));
let S = begin(store.load()), had = !!S, T = todayOf(new Date(), S); S ||= newState(T);
let R = rules(S, T), tab = 0, cm = T.M, gy = yr(T.M), anim = '', undo = null, toastT, winT, back = null, backup = null;
const today = () => R.entry(T.M, T.d);
const setState = s => { S = begin(s); R = rules(S, T); };
function save() { sync.push(sync.noteOf(R.now, today())); try { store.save(S); } catch { toast('Speichern hat nicht geklappt, der Speicher ist voll'); } }
const vib = p => { try { navigator.vibrate?.(p); } catch {} };
const still = () => matchMedia('(prefers-reduced-motion:reduce)').matches;

/* Bausteine */
const puzzle = (M, o = {}) => {
  const m = M % 12, ps = pieces(dim(M)), id = nextId(), un = R.unlocked(M) && !o.pop, all = ps.map(p => p.d).join('');
  const on = ps.filter((p, i) => (un || 'er'.includes(R.status(M, i + 1) || '-')) && i + 1 !== o.pop).map(p => p.d).join(''), pp = o.pop && ps[o.pop - 1], pic = () => scene(m, PICS[m] && esc(PICS[m]));
  return `<svg class="pz" viewBox="0 0 360 300" role="img" aria-label="${mn(M)}-Puzzle, ${R.filled(M)} von ${dim(M)} Teilen"><clipPath id="${id}"><path d="${on}"/></clipPath><rect width="360" height="300" rx="14" fill="${MC[m]}" opacity=".38"/>${on ? `<g clip-path="url(#${id})">${pic()}</g>` : ''}${o.clean ? '' : `<path d="${all}" fill="none" stroke="#fff" stroke-width="${un ? 1 : 2}" opacity="${un ? .55 : .95}"/>`}${pp ? `<clipPath id="${id}p"><path d="${pp.d}"/></clipPath><g class="pop" style="transform-origin:${pp.x}px ${pp.y}px"><g clip-path="url(#${id}p)">${pic()}</g><path d="${pp.d}" fill="none" stroke="#fff" stroke-width="3"/></g>` : ''}</svg>`;
};
const urls = new Map();
const photo = (e, k) => e?.p ? `<img class="shot" data-photo="${k}" alt="Dein Foto zur Challenge">` : '';
const showPhotos = () => document.querySelectorAll('img[data-photo]:not([src])').forEach(async i => {
  const k = i.dataset.photo;
  try { if (!urls.has(k)) { const b = await store.getPhoto(k); if (!b) return i.remove(); urls.set(k, URL.createObjectURL(b)); } i.src = urls.get(k); } catch { i.remove(); }
});
const canPhoto = c => /foto/i.test(c?.hinweis || '');
const pick = e => `<label class="file">${I.cam}<span>${e.p ? 'Foto ersetzen' : 'Foto anhängen'}</span><input id="foto" type="file" accept="image/*" aria-label="Foto anhängen"></label>`;
const tags = c => `<div class="tags">${c.dauer ? `<span>${I.clock}${+c.dauer} Min.</span>` : ''}${c.kategorie ? `<span>${esc(c.kategorie)}</span>` : ''}${c.hinweis ? `<span>${canPhoto(c) ? I.cam : ''}${esc(c.hinweis)}</span>` : ''}</div>`;

/* Die Karte ist das Puzzleteil des Tages: Sie zeigt genau seinen Ausschnitt aus dem Monatsbild, aufgehellt für gute Lesbarkeit. */
function paintCard() {
  const el = document.querySelector('.card>.bg'); if (!el) return;
  const w = el.parentNode.clientWidth, h = el.parentNode.clientHeight, y = h / 2, x = w / 2, r = 30, id = nextId(), m = T.M % 12;
  const p = pieces(dim(T.M))[T.d - 1], z = 78, vw = z, vh = z * (h + 38) / w, X = Math.max(0, Math.min(360 - vw, p.x - vw / 2)), Y = Math.max(0, Math.min(300 - vh, p.y - vh / 2));
  const d = `M${r} 0H${w - r}A${r} ${r} 0 0 1 ${w} ${r}V${h - r}A${r} ${r} 0 0 1 ${w - r} ${h}H${x + 27.6}A29 29 0 1 1 ${x - 27.6} ${h}H${r}A${r} ${r} 0 0 1 0 ${h - r}V${y + 27.6}A29 29 0 1 0 0 ${y - 27.6}V${r}A${r} ${r} 0 0 1 ${r} 0Z`;
  el.innerHTML = `<svg width="${w}" height="${h + 40}" aria-hidden="true"><clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})"><svg width="${w}" height="${h + 40}" viewBox="${X} ${Y} ${vw} ${vh}" preserveAspectRatio="xMidYMid slice">${scene(m, PICS[m] && esc(PICS[m]))}</svg><rect width="${w}" height="${h + 40}" fill="#fff" opacity=".5"/></g><path d="${d}" fill="none" stroke="#17262b" stroke-opacity=".14" stroke-width="2"/></svg>`;
}
addEventListener('resize', paintCard);

/* Bereiche */
const vToday = () => {
  const e = today(), c = e?.c, f = e?.s === 'e', n = R.streak().cur, gap = '<div style="height:52px"></div>';
  let b;
  if (!c) b = `<div class="card back"><div class="bg"></div><span class="f">Challenge heute</span></div><button class="go" data-a="spin">${GO[(T.d + T.M * 3) % GO.length]}</button>${gap}`;
  else if (f) b = `<div class="done">${puzzle(T.M, { pop: anim === 'done' ? T.d : 0 })}<h3>Geschafft, Teil ${T.d} sitzt</h3><p>${esc(c.text)}</p>${photo(e, R.now)}${canPhoto(c) ? pick(e) : ''}<p style="margin-top:14px">Morgen wartet die nächste Challenge.</p></div>`;
  else b = `<div class="card ${anim === 'land' ? 'land' : ''}"><div class="bg"></div>${tags(c)}<p class="f">${esc(c.text)}</p></div>${photo(e, R.now)}<div class="btns"><button class="go" data-a="done">Erledigt</button><button class="alt" data-a="skip">Skip</button></div>${canPhoto(c) ? pick(e) : gap}`;
  return `<div class="top ${anim === 'done' ? 'wake' : ''}"><h2>${WD[weekday(T.M, T.d)]}, ${T.d}. ${mn(T.M)}</h2><button class="fl" data-a="streak" aria-label="Streak: ${n} ${tage(n)}">${mini(f)}${n}</button></div>${b}`;
};
const vCal = () => {
  const M = cm, off = (weekday(M, 1) + 6) % 7, prev = M === T.M ? R.savable(M - 1) : 0, l = R.left(M);
  let g = 'Mo Di Mi Do Fr Sa So'.split(' ').map(x => `<small>${x}</small>`).join('') + '<span></span>'.repeat(off);
  for (let d = 1; d <= dim(M); d++) {
    const s = R.status(M, d) || 'x';
    g += `<button class="d ${s} ${key(M, d) === R.now ? 'now' : ''}" ${s === 'x' ? 'disabled' : ''} data-a="day" data-d="${d}" aria-label="${d}. ${mn(M)}${s === 'x' ? '' : ', ' + NAME[s]}">${d}${I[s] || ''}</button>`;
  }
  return `<div class="mh"><button data-a="mon" data-v="-1" aria-label="Voriger Monat" ${M > R.start.M ? '' : 'disabled'}>${I.l}</button><h2>${mn(M)}${yr(M) === yr(T.M) ? '' : ' ' + yr(M)}</h2><button data-a="mon" data-v="1" aria-label="Nächster Monat" ${M < T.M ? '' : 'disabled'}>${I.n}</button></div><div class="cal">${g}</div>
  <div class="ice">${cubes(l)}<span>${!R.inTime(M) ? `${R.count(M, 'r')} von 3 Rettungen eingesetzt, Frist vorbei` : l ? `Noch ${l} ${l === 1 ? 'Rettung' : 'Rettungen'} für ${mn(M)}` : `Alle Rettungen für ${mn(M)} eingesetzt`}</span></div>
  <div class="key">${['e', 'r', 'o'].map(k => `<div><i class="${k}">${I[k]}</i>${NAME[k]}<b>${R.count(M, k)}</b></div>`).join('')}</div>
  ${prev ? `<button class="old" data-a="jump"><span>Im ${mn(M - 1)} kannst du noch ${prev === 1 ? 'einen Tag' : prev + ' Tage'} retten</span>${I.n}</button>` : ''}<button class="old" data-a="settings"><span>Einstellungen</span>${I.n}</button>`;
};
const state = M => M > T.M ? I.lock + 'Noch gesperrt' : M < R.start.M ? 'Vor deinem Start' : R.unlocked(M) ? 'Freigeschaltet' : M === T.M ? 'Läuft gerade' : R.reachable(M) ? 'Noch zu retten' : I.lock + 'Nicht geschafft';
const pct = M => Math.floor(R.filled(M) / dim(M) * 100);
const vGal = () => {
  const Ms = MN.map((_, i) => gy * 12 + i), u = Ms.filter(M => M <= T.M && R.unlocked(M)).length, y0 = yr(R.start.M), y1 = yr(T.M);
  return `${y0 < y1 ? `<div class="mh"><button data-a="year" data-v="-1" aria-label="Voriges Jahr" ${gy > y0 ? '' : 'disabled'}>${I.l}</button><h2>${gy}</h2><button data-a="year" data-v="1" aria-label="Nächstes Jahr" ${gy < y1 ? '' : 'disabled'}>${I.n}</button></div>` : ''}<h2 class="gh">${u} von 12 Bildern freigeschaltet</h2><div class="gal">${Ms.map(M => `<button data-a="pic" data-m="${M}">${puzzle(M)}<div>${mn(M)}<span>${M > T.M || M < R.start.M ? '' : pct(M) + ' %'}</span></div><small>${state(M)}</small></button>`).join('')}</div>`;
};
function draw() {
  document.documentElement.style.setProperty('--mc', MC[(tab === 1 ? cm : T.M) % 12]);
  $('view').innerHTML = [vToday, vCal, vGal][tab]();
  $('nav').innerHTML = ['Heute', 'Kalender', 'Puzzle'].map((t, i) => `<button data-a="tab" data-i="${i}" ${i === tab ? 'aria-current="page"' : ''}><span>${I.t[i]}</span>${t}</button>`).join('');
  anim = ''; paintCard(); showPhotos();
}

/* Fenster und Meldungen */
const sheet = (h, label = 'Schließen', to = 'close') => { back ||= document.activeElement; $('over').innerHTML = `<div class="veil" data-a="close"><div class="sheet" role="dialog" aria-modal="true">${h}<button class="alt" data-a="${to}" id="x">${label}</button></div></div>`; $('x').focus({ preventScroll: true }); showPhotos(); };
const close = () => { $('over').innerHTML = ''; if (back?.isConnected) back.focus({ preventScroll: true }); back = null; };
const hideToast = () => { clearTimeout(toastT); $('toast').className = ''; undo = null; };
function toast(t, u = null) { clearTimeout(toastT); undo = u; $('toast').innerHTML = `<span>${t}</span>${u ? '<button data-a="undo">Rückgängig</button>' : '<span style="height:44px"></span>'}`; $('toast').className = 'on'; toastT = setTimeout(hideToast, 5000); }
const win = M => { hideToast(); close(); $('over').innerHTML = `<div class="win" role="dialog" aria-modal="true" style="--mc:${MC[M % 12]}">${puzzle(M, { clean: 1 })}<h2>${mn(M)} ist freigeschaltet</h2><p>${R.filled(M)} von ${dim(M)} Tagen geschafft. Das Bild gehört jetzt dir.</p><button class="go" data-a="towin" data-m="${M}" id="x">In die Galerie</button></div>`; $('x').focus(); vib([60, 60, 60, 60, 200]); };
const celebrate = (was, M, ms) => { if (!was && R.unlocked(M)) { clearTimeout(winT); winT = setTimeout(() => win(M), ms); } };
const copy = () => JSON.stringify(S);
const del = (k, t) => `<button class="link" data-a="del" data-k="${k}">${t}</button>`;
const dropPhoto = async k => { if (S.days[k]?.p) return; try { await store.dropPhoto(k); URL.revokeObjectURL(urls.get(k)); urls.delete(k); } catch {} };

/* Dreht die Karte von oben nach unten und bleibt bei c stehen. Gespeichert wird vorher. */
function roll(c) {
  const e = today() || {}; S.days[R.now] = { s: 'o', c, ...(e.k && { k: e.k }) }; save();
  if (still()) return draw();
  const card = document.querySelector('.card'), N = 30, h = card.clientHeight / 3, any = () => { let x; do x = POOL[Math.random() * POOL.length | 0]; while (x.id === c.id && POOL.length > 1); return x; };
  const list = [any(), c, ...Array.from({ length: N }, any)];
  document.querySelectorAll('.card~*').forEach(x => x.style.visibility = 'hidden');
  card.classList.add('back');
  card.querySelectorAll(':scope>:not(.bg)').forEach(x => x.remove());
  card.insertAdjacentHTML('beforeend', `<div class="reel"><div>${list.map(x => `<p class="f" style="height:${h}px"><span>${esc(x.text)}</span></p>`).join('')}</div></div>`);
  const strip = card.querySelector('.reel>div'), D = 3600, t0 = performance.now(); let last = -1;
  const step = t => {
    if (!strip.isConnected) return;
    const p = Math.max(0, Math.min(1, (t - t0) / D)), u = p < .12 ? p * p / .24 : .06 + .94 * (1 - (1 - (p - .12) / .88) ** 3.2), y = (1 - u) * (N - 1);
    strip.style.transform = `translateY(${-y * h}px)`;
    if (Math.round(y) !== last) { last = Math.round(y); vib(8); }
    if (p < 1) return requestAnimationFrame(step);
    vib(45); card.classList.add('stop'); setTimeout(() => { if (strip.isConnected) { anim = 'land'; draw(); } }, 380);
  };
  strip.style.transform = `translateY(${-(N - 1) * h}px)`; requestAnimationFrame(step);
}

const A = {
  tab(b) { tab = +b.dataset.i; cm = T.M; gy = yr(T.M); draw(); $('view').scrollTop = 0; },
  spin() { if (!today()?.c) roll(pull(POOL, S, R.now, null, new Date().getHours())); },
  done() { const u = copy(), was = R.unlocked(T.M); today().s = 'e'; save(); anim = 'done'; draw(); $('view').scrollTop = 0; vib([45, 250, 20, 60, 20]); toast('Erledigt', u); celebrate(was, T.M, 1700); },
  skip() { const u = copy(), e = today(), c = pull(POOL, S, R.now, e.c, new Date().getHours()); e.k = [...(e.k || []), e.c.id]; roll(c); toast('Du bekommst eine neue', u); },
  undo() { if (!undo) return; clearTimeout(winT); setState(JSON.parse(undo)); save(); hideToast(); draw(); },
  mon(b) { cm += +b.dataset.v; draw(); },
  year(b) { gy += +b.dataset.v; draw(); },
  jump() { cm = T.M - 1; draw(); $('view').scrollTop = 0; },
  day(b) {
    const d = +b.dataset.d, M = cm, k = key(M, d), e = R.entry(M, d), s = R.status(M, d), l = R.left(M);
    if (k === R.now && s === 'o') { tab = 0; return draw(); }
    sheet(`<span class="st ${s}">${I[s]}${NAME[s]}</span><p class="soft">${WD[weekday(M, d)]}, ${d}. ${mn(M)}</p><h3>${e?.c ? esc(e.c.text) : 'Für diesen Tag gibt es keine Challenge'}</h3>${e?.c ? tags(e.c) : ''}${photo(e, k)}${s !== 'o' ? '' : !R.inTime(M) ? `<p class="soft" style="margin-top:14px">Tage im ${mn(M)} konntest du bis Ende ${mn(M + 1)} retten.</p>` : `<div class="ice">${cubes(l)}<span>${l ? `Noch ${l} für ${mn(M)}` : `Keine Rettungen für ${mn(M)} mehr übrig`}</span></div>${R.canSave(M, d) ? `<button class="go" data-a="save" data-k="${k}">Tag retten</button>` : ''}`}${s === 'r' ? R.inTime(M) ? del(k, 'Rettung zurücknehmen') : '' : k === R.now ? del(k, 'Doch nicht erledigt') : e?.c ? del(k, 'Eintrag löschen') : ''}`);
  },
  del(b) {
    const k = b.dataset.k, { M, d } = parse(k), now = k === R.now, e = S.days[k], was = R.unlocked(M);
    if (!b.dataset.sure) {
      const lock = was && e.s !== 'o' && R.filled(M) - 1 < need(M);
      b.dataset.sure = 1; b.textContent = 'Sicher? Nochmal tippen'; b.classList.add('sure');
      if (lock) b.insertAdjacentHTML('beforebegin', `<p class="warn">Das Bild vom ${mn(M)} ist dann wieder gesperrt.</p>`);
      return;
    }
    const u = copy(), r = e.s === 'r'; clearTimeout(winT); remove(S, k, R.now); save(); close(); if (now) tab = 0; draw();
    toast(now ? 'Wieder offen' : r ? 'Rettung zurückgenommen' : `${d}. ${mn(M)} gelöscht`, u);
    // Das Foto erst löschen, wenn „Rückgängig“ vorbei ist.
    if (e.p) setTimeout(() => dropPhoto(k), 6000);
  },
  settings() {
    const w = sync.info(), row = (a, t, x) => `<button class="old" data-a="${a}"><span><b>${t}</b><small>${x}</small></span>${I.n}</button>`;
    sheet(`<h3>Einstellungen</h3>${row('widget', 'Widget', !w ? 'Noch nicht eingerichtet' : w.error ? 'Verbindung prüfen' : 'Verbunden')}${row('backup', 'Daten sichern', 'Sicherung speichern oder laden')}`);
  },
  save(b) { const k = b.dataset.k, { M, d } = parse(k); if (!R.canSave(M, d)) return close(); const u = copy(), was = R.unlocked(M); S.days[k] = { c: null, ...S.days[k], s: 'r' }; save(); close(); draw(); vib([20, 60, 20]); toast(`${d}. ${mn(M)} gerettet`, u); celebrate(was, M, 1500); },
  pic(b) {
    const M = +b.dataset.m, n = need(M) - R.filled(M);
    sheet(`${puzzle(M)}<h3 style="margin:18px 0 0">${mn(M)}</h3>${M < R.start.M ? `<p class="soft" style="margin-top:8px">Du hast erst am ${R.start.d}. ${mn(R.start.M)} angefangen.</p>` : `<div class="meter"><i style="width:${M > T.M ? 0 : pct(M)}%"></i><span>90 %</span></div><p>${M > T.M ? `Das Bild startet am 1. ${mn(M)}.` : R.unlocked(M) ? `Freigeschaltet mit ${R.filled(M)} von ${dim(M)} Tagen.` : `${R.filled(M)} von ${dim(M)} Teilen. ${M === R.start.M && R.start.d > dim(M) - need(M) + 1 ? `Du hast am ${R.start.d}. angefangen, darum reicht es in diesem Monat nicht mehr für das ganze Bild.` : M === T.M ? `Noch ${n} bis zum ganzen Bild.` : R.reachable(M) ? `Rette noch ${n} bis Ende ${mn(T.M)} für das ganze Bild.` : `Für das ganze Bild haben ${n} gefehlt.`}`}</p>`}`);
  },
  streak() { const { cur: n, best } = R.streak(); sheet(`<div class="big">${flame(n, today()?.s === 'e')}<h3>${n} ${tage(n)} in Folge</h3><p>Dein längster Streak: ${best} ${tage(best)}</p></div>`); },
  close, towin(b) { close(); tab = 2; gy = yr(+b.dataset.m); draw(); $('view').scrollTop = 0; },
  stay() { try { localStorage.setItem('tages-challenge-browser', '1'); } catch {} close(); },
  widget(b) {
    const w = sync.info(), key = `<a class="alt btn" href="${sync.KEY_URL}" target="_blank" rel="noopener">Schlüssel bei GitHub erstellen</a><input id="token" type="password" placeholder="Schlüssel hier einfügen" aria-label="Schlüssel" autocomplete="off" autocapitalize="off" spellcheck="false"><button class="go" data-a="connect" id="cn">Verbinden</button><p class="warn" id="err" role="alert" hidden></p>`;
    if (!w) return sheet(`<h3>Widget einrichten</h3><p class="soft">Die App schreibt Datum, Text und Status deiner Challenge in eine nicht gelistete Notiz in deinem GitHub-Konto. Das Widget liest sie dort. Wer den genauen Link kennt, kann die Notiz und ihre früheren Stände lesen.</p>${key}`, 'Zurück', 'settings');
    sheet(`<h3>Widget verbunden</h3>${w.error ? `<p class="warn">${esc(w.error)} Erstelle einen neuen und füge ihn hier ein.</p>${key}` : `<p class="soft">${w.waiting ? 'Der neueste Stand wird gesendet, sobald du Internet hast.' : 'Der neueste Stand ist gesendet.'}</p>`}<p style="margin-top:14px">Das ist deine Notiz-ID. Füge sie beim Widget unter „Widget bearbeiten“ ein.</p><p class="id">${esc(w.id)}</p><button class="go" data-a="copyid">Notiz-ID kopieren</button><button class="link" data-a="unlink">Trennen und Notiz löschen</button>`, 'Zurück', 'settings');
    // Beim Öffnen prüfen, ob es Notiz und Schlüssel auf GitHub noch gibt.
    if (b && !w.error) { const s = $('x'); sync.check().then(n => { if (n?.error && s.isConnected) A.widget(); }); }
  },
  async connect() {
    const b = $('cn'), err = $('err'); b.disabled = true; b.textContent = 'Verbinde …'; err.hidden = true;
    try { await sync.connect($('token').value); if (b.isConnected) A.widget(); }
    catch (e) { err.textContent = e.message; err.hidden = false; b.disabled = false; b.textContent = 'Verbinden'; }
  },
  async copyid(b) {
    try { await navigator.clipboard.writeText(sync.info().id); b.textContent = 'Kopiert'; } catch { b.textContent = 'Halte die ID oben gedrückt'; }
  },
  async unlink(b) {
    if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = 'Wirklich trennen? Nochmal tippen'; return; }
    b.disabled = true;
    try { await sync.disconnect(); close(); toast('Widget getrennt'); } catch (e) { b.disabled = false; b.textContent = e.message + ' Nochmal versuchen'; }
  },
  async backup() {
    backup = null;
    sheet(`<h3>Daten sichern</h3><p class="soft">Deine Einträge und Fotos liegen nur auf diesem Gerät. Löschst du die App, sind sie weg. Speichere ab und zu eine Sicherung, zum Beispiel in „Dateien“.</p><button class="go" data-a="export" disabled id="ex">Wird vorbereitet …</button><label class="file alt">Sicherung laden<input id="import" type="file" accept=".json,application/json" aria-label="Sicherung laden"></label>`, 'Zurück', 'settings');
    // Vorher fertig machen: iOS erlaubt das Teilen nur direkt nach dem Tippen.
    try {
      const fotos = {};
      for (const k of Object.keys(S.days).filter(k => S.days[k].p)) { const b = await store.getPhoto(k); if (b) fotos[k] = await store.toDataURL(b); }
      backup = new File([JSON.stringify({ app: 'tages-challenge', ...S, fotos })], `tages-challenge-${R.now}.json`, { type: 'application/json' });
      if ($('ex')) { $('ex').disabled = false; $('ex').textContent = 'Sicherung speichern'; }
    } catch { if ($('ex')) $('ex').textContent = 'Sichern klappt gerade nicht'; }
  },
  async export() {
    if (!backup) return;
    if (matchMedia('(pointer:coarse)').matches && navigator.canShare?.({ files: [backup] })) { try { await navigator.share({ files: [backup] }); return; } catch (e) { if (e.name === 'AbortError') return; } }
    const a = document.createElement('a'); a.href = URL.createObjectURL(backup); a.download = backup.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 60000);
  },
  async restore() {
    const { state, fotos } = pending;
    try { await store.replacePhotos(fotos); store.save(begin(state)); } catch { close(); return toast('Laden hat nicht geklappt'); }
    urls.forEach(u => URL.revokeObjectURL(u)); urls.clear(); setState(state); tab = 0; cm = T.M; gy = yr(T.M); close(); draw(); toast('Sicherung geladen');
  }
};
let pending = null;

document.addEventListener('click', ev => { const b = ev.target.closest('[data-a]'); if (!b || (b.classList.contains('veil') && ev.target !== b)) return; A[b.dataset.a](b); });
document.addEventListener('keydown', e => { if (e.key === 'Escape' && $('over').innerHTML) close(); });
document.addEventListener('change', async e => {
  const f = e.target.files?.[0]; if (!f) return;
  if (e.target.id === 'foto') {
    const k = R.now;
    try { const b = await store.shrink(f); await store.putPhoto(k, b); URL.revokeObjectURL(urls.get(k)); urls.delete(k); if (S.days[k]) S.days[k].p = true; save(); draw(); } catch { toast('Das Foto ließ sich nicht speichern'); }
  }
  if (e.target.id === 'import') {
    try {
      const x = JSON.parse(await f.text()), state = cleanState(x); if (!state) throw 0;
      pending = { state, fotos: Object.entries(x.fotos || {}).filter(([k]) => state.days[k]?.p).map(([k, u]) => [k, store.fromDataURL(u)]) };
      const n = Object.values(state.days).filter(d => d.s !== 'o').length, s = parse(state.start);
      sheet(`<h3>Diese Sicherung laden?</h3><p>Sie beginnt am ${s.d}. ${mn(s.M)} ${yr(s.M)} und enthält ${n === 1 ? '1 geschafften Tag' : n + ' geschaffte Tage'} und ${pending.fotos.length} ${pending.fotos.length === 1 ? 'Foto' : 'Fotos'}.</p><p class="warn">Sie ersetzt alles, was jetzt in der App ist.</p><button class="go" data-a="restore">Ja, ersetzen</button>`, 'Abbrechen');
    } catch { close(); toast('Das ist keine gültige Sicherung'); }
  }
});

/* Neuer Tag, auch wenn die App offen blieb */
function newDay() { begin(S); const n = todayOf(new Date(), S); if (n.M === T.M && n.d === T.d) return; T = n; R = rules(S, T); save(); clearTimeout(winT); hideToast(); close(); tab = 0; cm = T.M; gy = yr(T.M); draw(); }
document.addEventListener('visibilitychange', () => { if (!document.hidden) newDay(); });
setInterval(newDay, 20000);

sync.listen(m => toast('Widget: ' + m));
save(); draw();
// Fotos gelöschter Einträge wegräumen, falls die App vorher geschlossen wurde.
if (had) store.photoDays().then(l => l.forEach(dropPhoto)).catch(() => {});
navigator.storage?.persist?.().catch(() => {});
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});

/* In Safari auf dem iPhone: erst installieren, denn die Home-Bildschirm-App hat einen eigenen Speicher. */
const ios = /iPhone|iPad|iPod/.test(navigator.userAgent), installed = navigator.standalone || matchMedia('(display-mode:standalone)').matches;
if (ios && !installed && !Object.keys(S.days).length && !localStorage.getItem('tages-challenge-browser')) {
  $('over').innerHTML = `<div class="win" role="dialog" aria-modal="true"><h2 style="margin-top:0">Hol dir die App auf den Home-Bildschirm</h2><p>Dort startet sie im Vollbild und behält deinen Streak.</p><ol class="steps"><li><b>1</b><span>Tippe in Safari auf „Teilen“. Siehst du es nicht, tippe zuerst auf die drei Punkte.</span></li><li><b>2</b><span>Wähle „Zum Home-Bildschirm“.</span></li><li><b>3</b><span>Öffne die App über das neue Icon.</span></li></ol><button class="alt" style="border-color:#17262b" data-a="stay">Erst mal hier ansehen</button></div>`;
}
