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

// No interceptar fetch. Reenviarlo desde acá deja la app instalada del iPhone
// trabada: la recogida no cambia de pantalla y el admin se queda en la apertura.
