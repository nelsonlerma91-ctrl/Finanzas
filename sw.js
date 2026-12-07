/* Finanzas · guarda la app en el teléfono y la mantiene actualizada.
   La página siempre se pide primero a internet (así cada cambio en GitHub llega solo);
   si no hay señal, abre la última copia guardada. Los datos (Google) nunca se guardan aquí. */
const CACHE = 'finanzas-app-v2';
const BASICOS = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png', './apple-touch-icon.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(BASICOS)).catch(() => {}));
  self.skipWaiting();
});
self.addEventListener('activate', e => { e.waitUntil(self.clients.claim()); });

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;                       // envíos al servidor: no se tocan
  const url = new URL(req.url);
  const propio = url.origin === self.location.origin;
  const grafica = url.hostname === 'cdnjs.cloudflare.com';
  if (!propio && !grafica) return;                        // Google (tus datos) va directo
  if (grafica) {                                          // librería de gráficas: no cambia, se usa la guardada
    e.respondWith(caches.match(req).then(r => r || fetch(req).then(res => { const copia = res.clone(); caches.open(CACHE).then(c => c.put(req, copia)); return res; })));
    return;
  }
  e.respondWith(
    fetch(req.url, { cache: 'no-store' }).then(res => {
      if (res && (res.ok || res.type === 'opaque')) { const copia = res.clone(); caches.open(CACHE).then(c => c.put(req, copia)); }
      return res;
    }).catch(() => caches.match(req, { ignoreSearch: true }).then(r => r || caches.match('./index.html')))
  );
});
