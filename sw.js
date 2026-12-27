// service worker لصور لـ PDF — التحديثات توصل للمستخدم على طول، والأوفلاين لسه شغال
const CACHE = 'pdfy-ar-v11-c222057a';
const PREFIX = 'pdfy-ar-';
const CORE = ['./', './index.html', './icon-192.png', './icon-512.png', './icon-maskable-512.png', './icon.svg', './install.js', './manifest.json'];
function isOwnCache(k) { return k.startsWith(PREFIX) && k !== CACHE; }
self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(CORE)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys()
    .then((keys) => Promise.all(keys.filter(isOwnCache).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});
// الصفحات: الشبكة الأول (أي تحديث يوصل فورًا) وبعدين الكاش لو مفيش نت
// الملفات الثابتة: الكاش الأول للسرعة
self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const isDoc = req.mode === 'navigate' || (req.headers.get('accept') || '').includes('text/html');
  if (isDoc) {
    e.respondWith(
      fetch(req).then((r) => {
        const cp = r.clone();
        caches.open(CACHE).then((c) => c.put(req, cp).catch(() => {}));
        return r;
      }).catch(() => caches.match(req).then((r) => r || caches.match('./index.html')))
    );
    return;
  }
  e.respondWith(
    caches.match(req).then((r) => r || fetch(req).then((res) => {
      const cp = res.clone();
      caches.open(CACHE).then((c) => c.put(req, cp).catch(() => {}));
      return res;
    })).catch(() => new Response('offline', { status: 504, headers: { 'Content-Type': 'text/plain; charset=utf-8' } }))
  );
});
