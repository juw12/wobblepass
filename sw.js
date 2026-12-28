const CACHE = 'wobblepass-5';
const FILES = ['./', 'styles.css', 'planck.min.js', 'items.js', 'game.js', 'font.woff2', 'icon-192.png', 'manifest.webmanifest'];

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(
        keys.filter((key) => key.startsWith('wobblepass-') && key !== CACHE).map((key) => caches.delete(key)),
      ))
      .then(() => self.clients.claim()),
  );
});

// Newest version first. On a bad connection the saved copy is shown after four seconds.
self.addEventListener('fetch', (event) => {
  const url = new URL(event.request.url);
  if (event.request.method !== 'GET' || url.origin !== location.origin) return;
  const saved = () => caches.match(event.request, { ignoreSearch: true });
  const fresh = fetch(event.request).then((response) => {
    if (response.ok) {
      const copy = response.clone();
      caches.open(CACHE).then((cache) => cache.put(event.request, copy));
    }
    return response;
  });
  const patience = new Promise((resolve) => { setTimeout(resolve, 4000); }).then(saved);
  event.respondWith(
    Promise.race([fresh, patience])
      .then((response) => response || fresh)
      .catch(async () => (await saved()) || Response.error()),
  );
});
