// Offline: rede primeiro (para receber suas edições), cache quando não houver conexão.
// Ao criar um arquivo novo, inclua-o em ARQUIVOS e aumente a versão.
const CACHE = 'almoxplan-v1';
const ARQUIVOS = [
  './', 'index.html', 'manifest.webmanifest', 'css/styles.css',
  'js/app.js', 'js/correcao.js', 'js/estoque.js', 'js/formula.js', 'js/paginas.js', 'js/projeto.js',
  'js/simulador.js', 'js/store.js', 'js/teste.js', 'js/ui.js',
  'data/curso.js', 'data/nivel1.js', 'data/nivel2.js', 'data/nivel3.js', 'data/projeto.js', 'data/referencia.js', 'data/testes.js',
  'assets/icon.svg', 'assets/icon-192.png', 'assets/icon-512.png',
  'csv/itens.csv', 'csv/movimentacoes.csv', 'csv/requisicoes.csv', 'csv/fornecedores.csv', 'csv/inventario.csv',
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE)
    .then(c => c.addAll(ARQUIVOS.map(u => new Request(u, { cache: 'reload' }))))
    .then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(ks => Promise.all(ks.filter(k => k.startsWith('almoxplan-') && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    try {
      const r = await fetch(e.request.url, { cache: 'no-cache' });
      if (r.ok) cache.put(e.request, r.clone());
      return r;
    } catch (erro) {
      const salvo = await cache.match(e.request, { ignoreSearch: true }) ||
        (e.request.mode === 'navigate' && await cache.match('index.html'));
      if (salvo) return salvo;
      throw erro;
    }
  })());
});
