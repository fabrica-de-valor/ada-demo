/* Todos os métodos da Ada, com o nome e a descrição de cada análise. Nenhuma conta é feita aqui */
let IC = null;
const IMET = { 'Estratégia': 'gauge', 'Marketing e Vendas': 'bars', 'Finanças': 'wallet', 'Gestão e Organização': 'people' };
async function carregaMetodos() { try { const r = await fetch('dados/exemplos/indice.json?v=21'); if (!r.ok) throw new Error('indice'); IC = await r.json(); } catch (e) { IC = null; } }
const metK = id => IC && IC.met.find(m => m.id === id);
const totalK = () => (IC ? IC.met.reduce((s, m) => s + m.an.length, 0) : 0);
const barraK = (m, t) => `<div class="bar"><button class="back" onclick="back()" aria-label="Voltar">${ic('left')}</button><span class="chip">${ic(IMET[m.fn] || 'check', 'width:15px;height:15px')} ${esc(t)}</span></div>`;

/* ---------- lista de métodos por família, na tela Métodos ---------- */
function familiasK() {
  if (!IC) return '';
  const fam = [...new Set(IC.met.map(m => m.fn))];
  return `<p class="nota" style="font-size:14px">São ${IC.met.length} métodos e ${totalK()} análises. Com os números da sua empresa, quem faz a conta é a Ada.</p>
 <div class="pad" style="padding-top:0"><div class="search">${ic('search')}<input id="qk" placeholder="Buscar nos métodos" oninput="buscaK(this.value)" autocomplete="off" enterkeyhint="search" aria-label="Buscar nos métodos"></div></div><div id="resk"></div>
 <div id="catk">${fam.map(f => `<div class="mh"><small>Família</small><h2>${esc(f)}</h2></div><div class="mlist">${IC.met.filter(m => m.fn === f).map(m => `<button class="mi ok" onclick="go('k/${m.id}')">${mini(FT.k[m.id] || 'mesa')}<span><b>${esc(m.n)}</b><small>${m.an.length} análises</small></span><span class="go">${ic('right')}</span></button>`).join('')}</div>`).join('')}</div>`;
}
function buscaK(v) {
  const toks = norm(v.trim()).split(/\s+/).filter(t => t.length > 1), r = $('#resk'), c = $('#catk'); if (!r) return;
  c.style.display = toks.length ? 'none' : ''; if (!toks.length) { r.innerHTML = ''; return; }
  const hit = IC.met.flatMap(m => m.an.map(a => { const f = norm(a[1]), x = norm(a[1] + ' ' + a[2] + ' ' + m.n); return { m, a, n: toks.reduce((s, t) => s + (f.includes(t) ? 3 : x.includes(t) ? 1 : -99), 0) }; })).filter(h => h.n > 0).sort((a, b) => b.n - a.n);
  r.innerHTML = hit.length ? `<p class="nota">${hit.length} ${hit.length === 1 ? 'análise' : 'análises'}</p><div class="mlist">${hit.slice(0, 60).map(h => linhaK(h.m, h.a, 1)).join('')}</div>${hit.length > 60 ? '<p class="nota" style="margin-top:10px">Mostro as 60 primeiras. Escreva mais uma palavra para afinar a busca.</p>' : ''}` : vazio('busca', 'Nenhuma análise com essas palavras.');
}
const linhaK = (m, a, com) => `<button class="mi ok" onclick="go('k/${m.id}/${a[0]}')"><span><b>${esc(a[1])}</b><small>${com ? esc(m.n) : esc(a[2])}</small></span><span class="go">${ic('right')}</span></button>`;
function indiceK() { return IC ? IC.met.flatMap(m => m.an.map(a => ({ r: `k/${m.id}/${a[0]}`, s: esc(a[1]), p: esc(m.n), i: IMET[m.fn] || 'check', x: norm(a[1] + ' ' + a[2] + ' ' + m.n), forte: norm(a[1]) }))) : []; }

/* ---------- um método ---------- */
function metodoK(m) {
  $('#s-k').innerHTML = `${barraK(m, m.fn)}${faixaFoto(FT.k[m.id] || 'mesa')}<div class="q">${esc(m.n)}</div><p class="nota">${m.an.length} análises</p><div class="mlist">${m.an.map(a => linhaK(m, a)).join('')}</div>`;
}
/* ---------- uma análise ---------- */
const parK = (a, b) => `<li><span>${nbn(esc(a))}</span><b class="val">${nbn(esc(b))}</b></li>`;
function telaK(m, a) {
  $('#s-k').innerHTML = `${barraK(m, m.n)}${faixaFoto(FT.k[m.id] || 'mesa')}<div class="q">${esc(a[1])}</div>
 <div class="result" id="kout"><div class="lab">O que a Ada responde</div><div class="ans">${esc(a[2])}, com os números da sua empresa.</div></div>
 <div style="padding:0 20px 20px"><button class="btn wide" onclick="waPergunta('')">${ic('chat')} Falar com a Ada sobre a minha empresa</button></div>`;
}
/* rota k, k/metodo e k/metodo/analise */
function rotaK(mid, aid) {
  const m = metK(mid), el = $('#s-k');
  if (!m) { el.innerHTML = `<div class="bar"><button class="back" onclick="back()" aria-label="Voltar">${ic('left')}</button></div>${vazio('busca', IC ? 'Esse método não está nesta demonstração.' : 'Não foi possível carregar os métodos. Verifique a conexão e abra o app de novo.')}`; return; }
  if (!aid) { metodoK(m); return; }
  const a = m.an.find(x => x[0] === aid); if (a) telaK(m, a); else metodoK(m);
}
