// 離線用：檔案整組存進快取；有新版時整組換掉，不會新舊混用
const CACHE = 'math2-e05420d668', FILES = ['./', 'index.html', 'engine.js', 'bank.js', 'manifest.webmanifest', 'icon.png', 'tab.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil((async () => {
  const ks = (await caches.keys()).filter(k => /^math2?-/.test(k) && k !== CACHE);
  await Promise.all(ks.map(k => caches.delete(k)));
  await self.clients.claim();
  // 第 3 版以前的網頁不會自己更新，由這裡幫它重新整理一次
  if (ks.some(k => k.startsWith('math-'))) for (const c of await self.clients.matchAll({ type: 'window' })) c.navigate(c.url).catch(() => {});
})()));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.open(CACHE).then(c => c.match(e.request, { ignoreSearch: true })).then(r => r || fetch(e.request)));
});
