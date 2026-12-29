// تحديث تلقائي للملفات عند فتح الموقع، مع الاحتفاظ بنسخة للعمل دون إنترنت.
const CACHE = 'mb-lab-auto-v7';
const FILES = [
  './',
  'index.html',
  'css/styles.css',
  'icon-192.png',
  'icon-512.png',
  'manifest.webmanifest',
  'mp.json',
  'js/app.js',
  'js/assembly.js',
  'js/back-photo.js',
  'js/boot.js',
  'js/color-theme.js',
  'js/curriculum.js',
  'js/disassembly.js',
  'js/features.js',
  'js/models.js',
  'js/mp-board-loader.js',
  'js/mp-catalog.js',
  'js/photos.js',
  'js/sheet.js',
  'js/texts.js',
  'js/three.min.js'
];

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    // لا نفشل تثبيت العامل إذا تعذر تحميل ملف واحد مؤقتاً.
    await Promise.all(FILES.map(async path => {
      try {
        const url = new URL(path, self.registration.scope);
        const request = new Request(url, { cache: 'reload' });
        const response = await fetch(request);
        if (response.ok) await cache.put(request, response.clone());
      } catch (_) {}
    }));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    // حذف إصدارات كاش المحاكي القديمة فقط.
    const keys = await caches.keys();
    await Promise.all(keys
      .filter(key => key.startsWith('mb-lab-') && key !== CACHE)
      .map(key => caches.delete(key)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  // الشبكة أولاً: يحصل الزائر على أحدث ملف منشور، والكاش للطوارئ دون إنترنت.
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    try {
      const response = await fetch(request, { cache: 'no-store' });
      if (response.ok) {
        try { await cache.put(request, response.clone()); } catch (_) {}
      }
      return response;
    } catch (error) {
      const saved = await cache.match(request);
      if (saved) return saved;

      if (request.mode === 'navigate') {
        const home = await cache.match(new URL('./', self.registration.scope));
        if (home) return home;
      }
      throw error;
    }
  })());
});
