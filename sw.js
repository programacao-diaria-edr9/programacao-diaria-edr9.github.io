/* Programação Diária EDR9 — guarda o aplicativo no computador para abrir rápido e sem internet.
   Os dados vêm sempre do servidor; sem conexão, o painel mostra os últimos dados salvos. */
const VERSAO = 'pd-v12';
const ARQUIVOS = ['./', 'index.html', 'config.js', 'manifest.webmanifest', 'logo-azul.png', 'icon-192.png', 'icon-512.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(VERSAO).then(c => c.addAll(ARQUIVOS)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSAO).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.hostname.endsWith('script.google.com') || u.hostname.endsWith('googleusercontent.com') || u.hostname.endsWith('open-meteo.com')) return;
  const daCasa = u.origin === location.origin;
  if (daCasa) {
    /* páginas e configuração: tenta a versão nova primeiro, cai para a salva */
    e.respondWith(fetch(e.request).then(r => { const cp = r.clone(); caches.open(VERSAO).then(c => c.put(e.request, cp)); return r; }).catch(() => caches.match(e.request).then(r => r || caches.match('index.html'))));
  } else {
    /* bibliotecas e fontes: usa a salva, busca se não tiver */
    e.respondWith(caches.match(e.request).then(r => r || fetch(e.request).then(res => { const cp = res.clone(); caches.open(VERSAO).then(c => c.put(e.request, cp)); return res; })));
  }
});
