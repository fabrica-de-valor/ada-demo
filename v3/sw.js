/* Modo sem internet do app de demonstração da Ada. */
/* o nome do cache muda quando o conjunto de arquivos muda, e assim a instalação baixa os 42 endereços da lista num cache novo e só passa a usá-lo completo. A ativação apaga os outros caches desta versão do app, nunca os de outra versão na mesma origem */
const VERSAO = 'ada-app-v3', CACHE = VERSAO + '-c10';
const ARQUIVOS = ['./', 'index.html', 'dados/config.json?v=22', 'dados/exemplos/indice.json?v=22', 'dados/exemplos/simular.json?v=22', 'dados/trigalis.json', 'fotos/acordo.webp', 'fotos/anotacao.webp', 'fotos/caixas.webp', 'fotos/calculadora.webp', 'fotos/capa.webp', 'fotos/conferencia.webp', 'fotos/contrato.webp', 'fotos/corredor.webp', 'fotos/embalagem.webp', 'fotos/entrada.webp', 'fotos/estante.webp', 'fotos/grafico.webp', 'fotos/livros.webp', 'fotos/mesa.webp', 'fotos/notebook.webp', 'fotos/oficina.webp', 'fotos/painel.webp', 'fotos/pizza.webp', 'fotos/planilha.webp', 'fotos/potes.webp', 'fotos/prancheta.webp', 'fotos/quadro2.webp', 'fotos/tablet.webp', 'icones/apple-touch-icon.png', 'icones/icone-192.png', 'icones/icone-512.png', 'icones/icone-mascara-512.png', 'manifest.webmanifest', 'r22/app.css', 'r22/app.js', 'r22/calculos.js', 'r22/entrada.js', 'r22/fotos.js', 'r22/painel.js', 'r22/telas.js', 'r22/visual.css'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(ARQUIVOS.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE && (k === VERSAO || k.startsWith(VERSAO + '-'))).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const r = e.request; if (r.method !== 'GET') return;
  if (new URL(r.url).origin !== location.origin) return;
  /* o código e o estilo de cada rodada ficam na pasta dela. Mudou um arquivo da pasta, muda o nome da pasta */
  /* o endereço que leva a versão não muda de conteúdo, então a cópia guardada vale sempre e só se baixa uma vez */
  if (/[?&]v=/.test(r.url) || /\/r\d+\//.test(r.url)) { e.respondWith(caches.open(CACHE).then(c => c.match(r).then(m => m || fetch(r).then(resp => { if (resp.ok) c.put(r, resp.clone()); return resp; })))); return; }
  /* a rede vem primeiro, por até 3 segundos, para o app não ficar preso em versão antiga; sem rede, vale a cópia guardada, lida só do cache deste conjunto */
  const guardado = q => caches.open(CACHE).then(c => c.match(q, { ignoreSearch: true }));
  const copia = () => guardado(r).then(m => m || (r.mode === 'navigate' ? guardado('index.html') : null));
  const rede = fetch(r).then(resp => { if (resp.ok) { const c2 = resp.clone(); caches.open(CACHE).then(c => c.put(r, c2)); } return resp; });
  const prazo = new Promise(ok => setTimeout(ok, 3000)).then(() => guardado(r));
  e.respondWith(Promise.race([rede.catch(() => null), prazo]).then(x => x || rede.catch(copia)).then(x => x || copia()));
});
