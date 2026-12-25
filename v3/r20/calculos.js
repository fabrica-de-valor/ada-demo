/* Todos os métodos da Ada, cada análise com um exemplo de resultado já pronto. Nenhuma conta é feita aqui */
let IC = null; const PE = {};
const IMET = { 'Estratégia': 'gauge', 'Marketing e Vendas': 'bars', 'Finanças': 'wallet', 'Gestão e Organização': 'people' };
async function carregaMetodos() { try { const r = await fetch('dados/exemplos/indice.json?v=20'); if (!r.ok) throw new Error('indice'); IC = await r.json(); } catch (e) { IC = null; } }
const metK = id => IC && IC.met.find(m => m.id === id);
const pacoteK = m => (PE[m.id] = PE[m.id] || fetch(`dados/exemplos/${m.id}.json?v=20`).then(r => { if (!r.ok) throw new Error('rede'); return r.json(); }).catch(e => { delete PE[m.id]; throw e; }));
const totalK = () => (IC ? IC.met.reduce((s, m) => s + m.an.length, 0) : 0);
const barraK = (m, t) => `<div class="bar"><button class="back" onclick="back()" aria-label="Voltar">${ic('left')}</button><span class="chip">${ic(IMET[m.fn] || 'check', 'width:15px;height:15px')} ${esc(t)}</span></div>`;

/* ---------- lista de métodos por família, na tela Métodos ---------- */
function familiasK() {
  if (!IC) return '';
  const fam = [...new Set(IC.met.map(m => m.fn))];
  return `<p class="nota" style="font-size:14px">São ${IC.met.length} métodos e ${totalK()} análises. Cada uma abre com um exemplo de resposta da Ada. Com os números da sua empresa, quem faz a conta é a Ada.</p>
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
const nbk = s => nbn(s).replace(/-(?=R\$)/g, '-\u2060');
/* o texto da Ada, linha a linha. Linha com nome e valor vira par, o resto fica como veio */
const VAL = /^(?:-?R\$ ?-?[\d.]+(?:,\d+)?|[-+]?[\d.]+(?:,\d+)?(?: ?%| ?p\.p\.)?(?: (?:pontos percentuais|dias úteis|dias|meses|mês|horas|clientes|pedidos|unidades|vezes|por cento|anos|pessoas|caixas))?)$/;
function textoK(t) {
  const ls = String(t).split('\n'), o = []; let ul = false; const fecha = () => { if (ul) { o.push('</ul>'); ul = false; } };
  ls.forEach((l, i) => {
    l = l.trim(); if (!l) { fecha(); return; }
    if (/^- /.test(l)) {
      if (!ul) { o.push('<ul class="kl">'); ul = true; }
      /* nome e valor se separam na primeira virgula; se o nome tem virgula e nenhum numero, o valor e o que vem depois da ultima */
      const x = l.slice(2), u = x.lastIndexOf(', '), k = u > 0 && !/\d/.test(x.slice(0, u)) && VAL.test(x.slice(u + 2)) ? u : x.indexOf(', '), a = x.slice(0, k), b = x.slice(k + 2);
      o.push(k > 0 && VAL.test(b) ? `<li><span>${nbk(esc(a))}</span><b class="val">${nbk(esc(b))}</b></li>` : `<li class="sol"><span>${nbk(esc(x))}</span></li>`);
    } else { fecha(); const prox = (ls[i + 1] || '').trim(); o.push(/^- /.test(prox) || (i === 0 && l.length < 140 && ls.length > 1) ? `<div class="kt">${nbk(esc(l.replace(/\.$/, '')))}</div>` : `<p class="kp">${nbk(esc(l))}</p>`); }
  });
  fecha(); return o.join('');
}
/* ---------- uma análise, com o exemplo ---------- */
const parK = (a, b) => (String(b).length > 26 ? `<li class="sol"><span>${nbk(esc(a))}<br><b>${nbk(esc(b))}</b></span></li>` : `<li><span>${nbk(esc(a))}</span><b class="val">${nbk(esc(b))}</b></li>`);
function telaK(m, a) {
  const MX = 5, linha = (l, r) => `<ul class="kl">${l.c.map((c, i) => (r[i] === '' ? '' : parK(c, r[i]))).join('')}</ul>`;
  $('#s-k').innerHTML = `${barraK(m, m.n)}${faixaFoto(FT.k[m.id] || 'mesa')}<div class="q">${esc(a.t)}</div><p class="nota" style="font-size:14px">${nbk(esc(a.a))}.</p>
 <div class="result" id="kout"><div class="lab">Exemplo de resposta da Ada</div>${textoK(a.r)}</div>
 <p class="nota" style="font-size:14px">Exemplo com números inventados. Com os da sua empresa, quem faz a conta é a Ada.</p>
 <div style="padding:0 20px 20px"><button class="btn wide" onclick="waPergunta('')">${ic('chat')} Falar com a Ada sobre a minha empresa</button></div>
 ${a.s.length ? caixa('Números do exemplo', `<ul class="kl">${a.s.map(x => parK(x[0], x[1])).join('')}</ul>`) : ''}
 ${a.l.map(l => caixa(esc(l.r), l.v.slice(0, MX).map((r, i) => `<div class="kt">Linha ${i + 1}</div>${linha(l, r)}`).join('') + (l.n > MX ? `<p class="mini-n">Mostro ${MX} das ${l.n} linhas do exemplo.</p>` : ''))).join('')}
 ${a.p.length ? caixa('Decisões da empresa no exemplo', `<ul class="kl">${a.p.map(x => parK(x[0], x[1])).join('')}</ul>`) : ''}`;
}
/* rota k, k/metodo e k/metodo/analise */
function rotaK(mid, aid) {
  const m = metK(mid), el = $('#s-k');
  if (!m) { el.innerHTML = `<div class="bar"><button class="back" onclick="back()" aria-label="Voltar">${ic('left')}</button></div>${vazio('busca', IC ? 'Esse método não está nesta demonstração.' : 'Não foi possível carregar os métodos. Verifique a conexão e abra o app de novo.')}`; return; }
  if (!aid) { metodoK(m); return; }
  const h = location.hash; el.innerHTML = `${barraK(m, m.n)}${faixaFoto(FT.k[m.id] || 'mesa')}<div class="q">${esc((m.an.find(a => a[0] === aid) || [0, ''])[1])}</div><p class="nota">Abrindo a análise</p>`;
  pacoteK(m).then(p => { if (location.hash !== h) return; const a = p.an.find(x => x.id === aid); if (a) telaK(m, a); else metodoK(m); }).catch(() => { if (location.hash === h) el.innerHTML = `${barraK(m, m.n)}${vazio('busca', 'Não foi possível abrir esta análise. Verifique a conexão e tente de novo.')}`; });
}
