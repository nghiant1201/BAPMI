// Bắp Mì service worker — bản 1.10.0-202612021407: chạy được cả khi mất mạng (trừ AI)
const CACHE = 'bapmi-1.10.0-202612021407';
const SHELL = ['./', './index.html', './data.js', './manifest.webmanifest', './icon-192.png', './icon-512.png', './icon-180.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.hostname === 'api.anthropic.com') return;           // AI luôn đi mạng
  if (u.origin === location.origin && /version\.json$/.test(u.pathname)) return;          // kiểm tra bản mới: luôn đi mạng
  if (u.origin === location.origin) {                                                    // vỏ app: dùng bản lưu, cập nhật nền
    e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(hit => {
      const net = fetch(e.request).then(r => { if (r.ok) caches.open(CACHE).then(c => c.put(e.request, r.clone())); return r; }).catch(() => hit);
      return hit || net;
    }));
  } else if (/fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)) {                    // phông chữ: lưu lại dùng khi mất mạng
    e.respondWith(caches.match(e.request).then(hit => hit || fetch(e.request).then(r => { caches.open(CACHE).then(c => c.put(e.request, r.clone())); return r; })));
  }
});
