/* 인터넷이 없을 때 마지막으로 받은 화면을 보여 줌. 있을 때는 늘 새로 받음 */
const C = 'odok-shell';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith(fetch(e.request).then(r => {
    if (r.ok) { const c = r.clone(); e.waitUntil(caches.open(C).then(x => x.put(u.pathname, c))); }
    return r;
  }).catch(() => caches.open(C).then(x => x.match(u.pathname)).then(r => r || Response.error())));
});
