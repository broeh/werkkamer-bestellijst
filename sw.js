const CACHE = 'werkkamer-fase1-20261207b';
const ASSETS = ["./", "index.html", "style.css", "app.js", "products.js", "assets/deurstopper.svg","assets/icon.svg","assets/product-10185457.jpg","assets/product-10247433.jpg","assets/product-10434139.jpg","assets/product-10625511.jpg","assets/product-10625531.jpg","assets/product-10676392.jpg","assets/product-3291972.jpg","assets/product-3830369.jpg","assets/product-4118477.jpg","assets/product-4118508.jpg","assets/product-5185393.jpg","assets/product-5185890.jpg","assets/product-5185918.jpg","assets/product-5217551.jpg","assets/product-6800344.jpg","assets/product-8007459.jpg","assets/product-hjalpa.jpg","assets/product-pax50.jpg","assets/product-platsa.jpg","assets/slot.svg"];
self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(ASSETS)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key.startsWith('werkkamer-fase1-') && key !== CACHE).map(key => caches.delete(key)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET' || !event.request.url.startsWith(self.registration.scope)) return;
  event.respondWith(caches.open(CACHE).then(cache => cache.match(event.request).then(cached => cached || fetch(event.request))));
});
