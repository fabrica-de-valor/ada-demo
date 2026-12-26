/* Telas dos exemplos prontos da aba Exemplos, dos benchmarks e das notícias do setor. Nenhuma conta é feita aqui */
'use strict';

/* ---------- formatos ---------- */
const MESF = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
const dtbr = s => s.slice(8, 10) + '/' + s.slice(5, 7) + '/' + s.slice(0, 4);
const SELO = '<span class="selo">Demonstração</span>';
const caixa = (rot, corpo) => `<div class="box"><div class="lab">${rot}</div>${corpo}</div>`;
const vazio = (tipo, txt) => `<div class="empty"><p style="margin:0">${txt}</p></div>`;

/* ---------- exemplos prontos ---------- */
const CALC = {
  alc: { n: 'Desconto contra a alçada', sub: 'Quem deu desconto acima da alçada e quanto custou', cod: '2.3', i: 'tag', kw: 'alcada aprovacao desconto vendedor diretora comercial politica tabela faixa' },
  mmin: { n: 'Alerta de margem mínima', sub: 'Quais vendas saíram abaixo da margem de contribuição mínima', cod: '2.3', i: 'alert', kw: 'margem minima contribuicao alerta abaixo custo item venda' },
  promo: { n: 'Promoção incremental', sub: 'A promoção trouxe venda nova ou antecipou compra', cod: '2.3', i: 'spark', kw: 'promocao incremental antecipou compra venda nova base desconto campanha corte reposicao periodo' },
  frete: { n: 'Frete por faixa de pedido', sub: 'Quanto frete se cobra em cada faixa de valor do pedido', cod: '3.1', i: 'truck', kw: 'frete faixa pedido cobrado custo logistica entrega transporte regiao' },
  cli: { n: 'Lucro por cliente', sub: 'Quanto cada cliente deixa depois do custo de servir', cod: '3.1', i: 'people', kw: 'lucro cliente rentabilidade custo de servir cliente melhores piores' },
  prod: { n: 'Rentabilidade por produto', sub: 'Quais produtos dão lucro de contribuição depois do custo de servir', cod: '3.1', i: 'box', kw: 'rentabilidade produto lucro custo de servir sku' },
  canal: { n: 'Canal deficitário', sub: 'Quais canais ficam negativos depois do custo de servir', cod: '3.1', i: 'bars', kw: 'canal deficitario negativo prejuizo lucro custo de servir' },
  cs: { n: 'Custo de servir', sub: 'Quanto custa servir por canal, região, produto ou pedido', cod: '3.1', i: 'wallet', kw: 'custo de servir canal regiao produto pedido' },
  alerta: { n: 'Alerta de cliente deficitário', sub: 'Quais clientes ficam negativos por meses seguidos', cod: '3.1', i: 'alert', kw: 'alerta cliente deficitario negativo meses prejuizo' },
  orc: { n: 'Desvio contra o orçado', sub: 'Quanto cada linha do DRE se afastou do orçado em 2026 e quanto falta realizar', cod: '5.4', i: 'gauge', kw: 'desvio orcado orcamento realizado farol dre acumulado a realizar ritmo' },
};
const TCALC = { '2.3': ['pre', 'Preço'], '3.1': ['com', 'Custo de servir'], '5.4': ['ind', 'Indicadores'] };
Object.values(CALC).forEach(c => { [c.t, c.tag] = TCALC[c.cod]; });
let XS = null;
async function carregaSimular() { try { const r = await fetch('dados/exemplos/simular.json?v=21'); if (!r.ok) throw new Error('simular'); XS = JSON.parse(await r.text(), (k, v) => typeof v === 'string' ? nbn(v) : v); } catch (e) { XS = null; } }
const semX = () => caixa('Exemplo indisponível', '<div class="ans">Não foi possível carregar este exemplo. Verifique a conexão e abra o app de novo.</div>');
const parX = us => `<ul>${us.map(x => `<li><span>${x[0]}</span><b class="val${x[1].length > 18 ? ' lg' : ''}">${x[1]}</b></li>`).join('')}</ul>`;
const resX = x => `<div class="result"><div class="lab">${x.lab}</div><div class="big val">${x.big}</div><div class="bigl">${x.bigl}</div>${x.us.length ? parX(x.us) : ''}</div>`;
const AVISOX = '<p class="nota" style="font-size:14px">Exemplo com números inventados. Com os da sua empresa, quem faz a conta é a Ada.</p>';
function exemploM(k) {
  const c = CALC[k], x = XS && XS.m[k], met = DB.metodos.find(m => m.cod === c.cod);
  $('#s-m').innerHTML = `
 <div class="bar"><button class="back" onclick="back()" aria-label="Voltar">${ic('left')}</button><span class="chip">${ic(c.i, 'width:15px;height:15px')} ${met.nome}</span></div>
 ${icS(k, 'topo')}
 <div class="q">${x ? x.q : c.n}</div>
 ${x ? resX(x) + AVISOX + x.cs.map((g, i) => caixa(x.c[i], chart(g))).join('') + caixa('De onde vem', `<div class="files">${x.f.map(f => `<span class="file">${ic('file')}${f}</span>`).join('')}</div>`) : semX()}
 <div style="padding:0 20px"><button class="btn wide" onclick="waPergunta('')">${ic('chat')} Falar com a Ada sobre a minha empresa</button></div>`;
  ligaFiguras();
}

/* ---------- benchmarks do setor ---------- */
const POSN = ['Melhor quartil', '2º quartil', '3º quartil', 'Pior quartil'], POSC = ['#14B8A6', '#84CC16', '#F59E0B', '#E5604D'];
let BG = 'Todos';
function ruler(x, i) {
  const [q1, q2, q3] = x.q, sp = q3 - q1, lo = Math.min(q1 - sp * 0.8, x.v - sp * 0.15), hi = Math.max(q3 + sp * 0.8, x.v + sp * 0.15), X = v => 12 + (v - lo) / (hi - lo) * 276;
  const cols = x.b === 'alto' ? ['var(--q1)', 'var(--q2)', 'var(--q3)', 'var(--q4)'] : ['var(--q4)', 'var(--q3)', 'var(--q2)', 'var(--q1)'], p = [lo, q1, q2, q3, hi];
  const d = x.d, f = v => br(v, d), tk = [[q1, '1º quartil'], [q2, 'mediana'], [q3, '3º quartil']];
  /* os rótulos guardam distância mínima entre si, a marca fica no valor */
  const lx = tk.map(t => X(t[0])); lx[0] = Math.max(24, Math.min(lx[0], lx[1] - 46)); lx[2] = Math.min(276, Math.max(lx[2], lx[1] + 46)); lx[1] = Math.max(lx[0] + 46, Math.min(lx[1], lx[2] - 46));
  return `<svg class="rul" viewBox="0 0 300 62" role="img" aria-label="${esc(x.n)}: ${f(x.v)}${x.suf}, ${POSN[x.pos - 1]}"><defs><clipPath id="rc${i}"><rect x="12" y="20" width="276" height="12" rx="6"/></clipPath></defs>
  <g clip-path="url(#rc${i})">${cols.map((c, j) => `<rect x="${X(p[j])}" y="20" width="${X(p[j + 1]) - X(p[j])}" height="12" fill="${c}"/>`).join('')}</g>
  ${tk.map((t, j) => `<line x1="${X(t[0])}" x2="${X(t[0])}" y1="17" y2="35" stroke="var(--card)" stroke-width="2"/><text x="${lx[j]}" y="47" text-anchor="middle">${f(t[0])}</text><text x="${lx[j]}" y="58" text-anchor="middle" class="tk">${t[1]}</text>`).join('')}
  <path d="M${X(x.v)} 14l-5-9h10z" fill="var(--navy)"/><circle cx="${X(x.v)}" cy="26" r="7" fill="var(--navy)" stroke="var(--card)" stroke-width="2.5"/></svg>`;
}
function benchBarra(b) { const c = [1, 2, 3, 4].map(p => b.ind.filter(x => x.pos === p).length); return `<div class="qb">${c.map((n, i) => n ? `<i style="flex:${n};background:${POSC[i]}"></i>` : '').join('')}</div><div class="qleg">${c.map((n, i) => `<span><i style="background:${POSC[i]}"></i>${POSN[i]} (${n})</span>`).join('')}</div>`; }
function bench() {
  const b = DB.bench, L = b.ind.filter(x => BG === 'Todos' || x.g === BG);
  $('#s-bench').innerHTML = `
 <div class="pad"><div class="eyebrow">Benchmarks do setor</div><h1>A ${DB.meta.curto} contra o <em>setor</em></h1></div>
 ${faixaFoto(FT.x.bench)}
 <p class="nota" style="font-size:14px">${b.setor}, ${b.periodo}. ${SELO} As faixas do setor são dados de demonstração, criados para mostrar a leitura, e não vêm de pesquisa de mercado. A mediana divide as empresas ao meio, e o quartil diz em qual quarto a ${DB.meta.curto} está, do melhor ao pior.</p>
 <div class="box"><div class="lab">Resumo</div><div class="big val">${b.melhores} de ${b.total}</div><div class="bigl">indicadores melhores que a mediana do setor</div>${benchBarra(b)}</div>
 <div class="chips">${['Todos'].concat(b.grupos).map(g => `<button class="${BG === g ? 'on' : ''}" onclick="BG='${g}';bench()">${g}</button>`).join('')}</div>
 ${L.map(x => { const i = b.ind.indexOf(x); return `<div class="box bk"><div class="bh"><div><small>${x.g}</small><b>${x.n}</b></div><span class="pill2" style="background:${POSC[x.pos - 1]}22;border-color:${POSC[x.pos - 1]}"><i style="background:${POSC[x.pos - 1]}"></i>${POSN[x.pos - 1]}</span></div>${SELO}<div class="big val">${br(x.v, x.d)}${x.suf}</div>${x.av ? `<div class="ressalva">${ic('alert')}<span>${x.av}</span></div>` : ''}${ruler(x, i)}<div class="ans">${x.r}</div>${x.bs ? `<p class="nota" style="margin:8px 0 0">${x.bs}.</p>` : ''}${x.a ? `<button class="tbtn" onclick="go('${x.a}')">Ver ${x.a.startsWith('m/') ? 'o método' : 'a análise'} ${ic('right', 'width:14px;height:14px;vertical-align:-2px')}</button>` : ''}</div>`; }).join('')}
 <div style="padding:0 20px"><button class="btn wide" onclick="waSetor()">${ic('chat')} Conversar com a Fábrica de Valor sobre o setor da minha empresa</button></div>`;
}
function waSetor() { waFdv('Olá. Vi o app de demonstração da Ada e quero conversar com a Fábrica de Valor sobre o setor da minha empresa.'); }

/* ---------- notícias do setor ---------- */
let NT = 'Todas';
const NIC = { Custos: 'tag', Varejo: 'box', Preço: 'tag', Consumo: 'people', Logística: 'truck', Canais: 'bars', Crédito: 'wallet', Promoção: 'spark' };
function noticias() {
  const ns = DB.noticias, ts = ['Todas'].concat([...new Set(ns.map(n => n.t))]), L = ns.filter(n => NT === 'Todas' || n.t === NT);
  $('#s-noticias').innerHTML = `
 <div class="pad"><div class="eyebrow">Notícias do setor</div><h1>O que se lê no <em>setor</em></h1></div>
 ${faixaFoto(FT.x.noticias)}
 <p class="nota" style="font-size:14px">Alimentos naturais e snacks. As notícias são de demonstração e foram escritas para esta tela. Cada uma traz o que significa para a ${DB.meta.curto}, com números do modelo da empresa.</p>
 <div class="chips">${ts.map(t => `<button class="${NT === t ? 'on' : ''}" onclick="NT='${t}';noticias()">${t}</button>`).join('')}</div>
 ${L.map(n => `<article class="news">${foto(FT.n[n.t] || FT.x.noticias)}<div class="nm"><span class="tg">${n.t}</span><span class="dd2">${dtbr(n.d)}</span><span class="src">Demonstração</span></div><h3>${n.h}</h3><p>${n.r}</p><div class="sig"><b>O que significa para a ${DB.meta.curto}</b><p class="val">${n.e}</p><button onclick="go('${n.a}')">${n.al} ${ic('right', 'width:16px;height:16px')}</button></div></article>`).join('')}
 <div style="padding:0 20px"><button class="btn wide" onclick="waSetor()">${ic('chat')} Conversar com a Fábrica de Valor sobre o setor da minha empresa</button></div>`;
}

/* ---------- peças da tela inicial e da busca ---------- */
function mercadoHome() {
  const b = DB.bench, n = DB.noticias[0];
  return `<button class="mcd" onclick="go('bench')">${foto(FT.x.bench)}<small>Benchmarks do setor</small>${SELO}<b>${b.melhores} de ${b.total} indicadores melhores que a mediana</b><span>${DB.meta.curto} contra o setor, ${b.periodo}</span>${benchBarra(b).split('<div class="qleg">')[0]}</button>` +
    `<button class="mcd" onclick="go('noticias')">${foto(FT.n[n.t] || FT.x.noticias)}<small>${dtbr(n.d)}</small>${SELO}<b>${n.h}</b><span>${DB.noticias.length} notícias com a leitura para a ${DB.meta.curto}</span></button>`;
}
function indiceNovo(it) {
  Object.keys(CALC).forEach(k => { const c = CALC[k]; it.push({ r: 'm/' + k, s: c.n, p: c.sub, i: c.i, x: norm(c.n + ' ' + c.sub + ' ' + c.kw + ' metodo exemplo simulacao'), forte: norm(c.n + ' ' + c.kw) }); });
  it.push({ r: 'bench', s: 'Benchmarks do setor', p: 'A ' + DB.meta.curto + ' contra o setor, demonstração', i: 'ruler', x: norm('benchmarks do setor mercado comparacao quartil mediana concorrentes pares demonstracao'), forte: norm('benchmarks do setor') });
  DB.bench.ind.forEach(x => it.push({ r: 'bench', s: x.n, p: 'Benchmark do setor, demonstração', i: 'ruler', x: norm(x.n + ' ' + x.g + ' benchmark setor quartil mediana demonstracao'), forte: norm(x.n) }));
  it.push({ r: 'noticias', s: 'Notícias do setor', p: 'Com a leitura para a ' + DB.meta.curto + ', demonstração', i: 'news', x: norm('noticias do setor mercado alimentos naturais snacks demonstracao'), forte: norm('noticias do setor') });
  DB.noticias.forEach(n => it.push({ r: 'noticias', s: n.h, p: dtbr(n.d) + ', demonstração', i: 'news', x: norm(n.h + ' ' + n.r + ' ' + n.e + ' ' + n.t + ' noticia'), forte: norm(n.h + ' ' + n.t) }));
}
