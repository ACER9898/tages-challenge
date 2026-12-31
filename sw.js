// Macht die App offline nutzbar. Bei jedem Start mit Internet werden alle Dateien
// gemeinsam im Hintergrund aktualisiert und gelten ab dem nächsten Öffnen.
const CACHE = 'tages-challenge';
const FILES = ['./', 'style.css', 'js/app.js', 'js/logic.js', 'js/art.js', 'js/store.js', 'js/sync.js', 'challenges.json', 'bilder.json', 'manifest.webmanifest',
  'fonts/figtree-latin-400-normal.woff2', 'fonts/figtree-latin-600-normal.woff2', 'fonts/fredoka-latin-500-normal.woff2', 'fonts/fredoka-latin-600-normal.woff2',
  'icons/icon-180.png', 'icons/app-180.png', 'icons/icon-192.png'];
const get = async f => { const r = await fetch(f, { cache: 'no-cache' }); if (!r.ok) throw new Error(f); return [f, r]; };

async function refresh() {
  const all = await Promise.all(FILES.map(get));
  const pics = (await all.find(([f]) => f === 'bilder.json')[1].clone().json()).filter(Boolean);
  all.push(...await Promise.all(pics.map(get)));
  const c = await caches.open(CACHE);
  await Promise.all(all.map(([f, r]) => c.put(f, r)));
}
self.addEventListener('install', e => e.waitUntil(refresh().then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  const page = e.request.mode === 'navigate';
  if (page && !u.href.startsWith(self.registration.scope)) return;
  const hit = caches.open(CACHE).then(c => c.match(page ? './' : e.request, { ignoreSearch: true }));
  e.respondWith(hit.then(r => r || fetch(e.request)));
  if (page) e.waitUntil(hit.then(() => new Promise(r => setTimeout(r, 3000))).then(refresh).catch(() => {}));
});
