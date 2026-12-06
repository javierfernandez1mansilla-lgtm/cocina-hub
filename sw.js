// Guarda la interfaz para que abra aunque la wifi tarde en conectar.
// Las peticiones a Apps Script nunca se guardan: siempre van a la red.
const VERSION = "cocina-v2";
const ARCHIVOS = [
  "./",
  "./index.html",
  "./manifest.json",
  "./icono-192.png",
  "./icono-512.png"
];
const LIBRERIA = "https://unpkg.com/html5-qrcode@2.3.8/html5-qrcode.min.js";

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(VERSION)
      .then((c) => c.addAll(ARCHIVOS).then(() => c.add(LIBRERIA).catch(() => {})))
      .then(() => self.skipWaiting()));
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys()
      .then((claves) => Promise.all(claves.filter((k) => k !== VERSION).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  const propio = url.origin === location.origin || url.hostname === "unpkg.com";
  if (!propio) return;

  // Primero la red (para recibir cambios); si falla, la copia guardada.
  e.respondWith(
    fetch(req)
      .then((r) => {
        const copia = r.clone();
        caches.open(VERSION).then((c) => c.put(req, copia));
        return r;
      })
      .catch(() => caches.match(req))
  );
});
