self.addEventListener("install", (event) => {
  event.waitUntil(self.skipWaiting());
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      await Promise.all(keys.map((key) => caches.delete(key)));
      await self.clients.claim();
    })()
  );
});

self.addEventListener("fetch", (event) => {
  // Las navegaciones (abrir la app desde el ícono) tienen que ir directo al
  // navegador. Si el service worker las reenvía, en el teléfono se pierde el
  // resto de la página y el admin se queda en la pantalla de apertura.
  if (event.request.mode === "navigate") return;
  event.respondWith(fetch(event.request));
});
