// Service worker do teleprompter: abre mesmo se a internet oscilar.
// Arquivos do próprio app: rede primeiro (pega o roteiro novo), cache se cair.
// Fontes e bibliotecas de fora: cache primeiro.
const CACHE = "tp-mxxqz0ot";
const BASE = ["./", "index.html", "controle.html", "tela.webmanifest", "controle.webmanifest",
  "icones/tela-192.png", "icones/tela-512.png", "icones/controle-192.png", "icones/controle-512.png"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(BASE)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  const r = e.request;
  if (r.method !== "GET") return;
  const url = new URL(r.url);
  if (url.hostname.endsWith("supabase.co")) return;
  if (url.origin === location.origin) {
    e.respondWith(fetch(r).then(res => { const c = res.clone(); caches.open(CACHE).then(x => x.put(r, c)); return res; })
      .catch(() => caches.match(r, { ignoreSearch: true })));
  } else {
    e.respondWith(caches.match(r).then(hit => hit || fetch(r).then(res => { const c = res.clone(); caches.open(CACHE).then(x => x.put(r, c)); return res; })));
  }
});
