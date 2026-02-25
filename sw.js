// Service Worker for RxInspect PWA
const CACHE = 'rxinspect-v1';
const PRECACHE = ['./', './index.html', './manifest.json', './icons/icon-192.png', './icons/icon-512.png', './icons/apple-touch-icon.png'];
const CDN_URLS = ['https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js','https://cdnjs.cloudflare.com/ajax/libs/jspdf-autotable/3.8.2/jspdf.plugin.autotable.min.js'];
self.addEventListener('install', event => { event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(PRECACHE))); self.skipWaiting(); });
self.addEventListener('activate', event => { event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))); self.clients.claim(); });
self.addEventListener('fetch', event => {
  const url = event.request.url;
  if (CDN_URLS.some(u => url.includes(u.split('/').slice(2).join('/')))) {
    event.respondWith(fetch(event.request).then(resp => { const clone = resp.clone(); caches.open(CACHE).then(c => c.put(event.request, clone)); return resp; }).catch(() => caches.match(event.request)));
    return;
  }
  event.respondWith(caches.match(event.request).then(cached => { if (cached) return cached; return fetch(event.request).then(resp => { const clone = resp.clone(); caches.open(CACHE).then(c => c.put(event.request, clone)); return resp; }); }).catch(() => caches.match('./index.html')));
});