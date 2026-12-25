/* Todos os métodos da Ada, com formulário para os números da pessoa. A conta é a da própria Ada, feita no aparelho pelo calculos-motor.js. */
let IC = null, wk = null, wn = 0, KS = null; const espera = {}, VP = '064', PC = {};
const IMET = { 'Estratégia': 'gauge', 'Marketing e Vendas': 'bars', 'Finanças': 'wallet', 'Gestão e Organização': 'people' };
async function carregaMetodos() { try { const r = await fetch('dados/calculos/indice.json'); if (!r.ok) throw new Error('indice'); IC = await r.json(); } catch (e) { IC = null; } }
function motor(op, x) {
  if (!wk) {
    wk = new Worker('calculos-motor.js', { type: 'module' });
    wk.onmessage = ev => { const p = espera[ev.data.n]; if (!p) return; delete espera[ev.data.n]; ev.data.e ? p[1](new Error(ev.data.e)) : p[0](ev.data.r); };
    wk.onerror = () => { wk = null; Object.keys(espera).forEach(n => { espera[n][1](new Error('motor')); delete espera[n]; }); };
  }
  return new Promise((ok, no) => { espera[++wn] = [ok, no]; wk.postMessage({ n: wn, op, ...x }); });
}
const metK = id => IC && IC.met.find(m => m.id === id);
const pacoteK = m => (PC[m.id] = PC[m.id] || motor('pacote', { met: m.id, v: m.v }).catch(e => { delete PC[m.id]; throw e; }));
const totalK = () => (IC ? IC.met.reduce((s, m) => s + m.an.length, 0) : 0);
const barraK = (m, t) => `<div class="bar"><button class="back" onclick="back()" aria-label="Voltar">${ic('left')}</button><span class="chip">${ic(IMET[m.fn] || 'check', 'width:15px;height:15px')} ${esc(t)}</span></div>`;

/* ---------- lista de métodos por família, na tela Métodos ---------- */
function familiasK() {
  if (!IC) return '';
  const fam = [...new Set(IC.met.map(m => m.fn))];
  return `<p class="nota" style="font-size:14px">São ${IC.met.length} métodos e ${totalK()} análises. Você abre a análise, põe os números da sua empresa, ou usa o exemplo, e a conta sai no aparelho, com a mesma regra da Ada.</p>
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
const novaLinha = l => Object.fromEntries(l.c.map(c => [c.k, '']));
const vz = (a, x, par) => {   /* valores do formulário a partir de uma entrada da Ada */
  catK(a); const v = { f: {}, l: {}, p: {} };
  a.e.forEach(e => {
    if (e.g === 'listas') { const rs = x && x.listas && Array.isArray(x.listas[e.k]) ? x.listas[e.k] : []; v.l[e.k] = rs.map(r => Object.fromEntries(e.c.map(c => [c.k, txK(e.s ? r : r[c.k], c)]))); if (!v.l[e.k].length && e.o) v.l[e.k] = [novaLinha(e)]; } else v.f[e.g + '.' + e.k] = txK(x && x[e.g] ? x[e.g][e.k] : null, e);
  });
  a.p.forEach(k => { const y = par ? par[k] : DB.par[k] && DB.par[k].v; v.p[k] = y == null || y === '' ? '' : nK(+y); });
  return v;
};
/* a Ada recebe a categoria pelo nome técnico, a tela mostra e lê o nome comum */
const LB = { recebimento_venda: 'recebimento de venda', nao_identificado: 'não identificado', custo_mercadoria: 'custo da mercadoria', pagamento_fornecedor: 'pagamento a fornecedor', custo_folha_operacao: 'custo da folha da operação', cliente_saiu: 'cliente saiu', tomada_emprestimo: 'tomada de empréstimo', transferencia_interna: 'transferência interna', antecipacao_coobrigacao: 'antecipação com coobrigação', mutuo_socio: 'mútuo com sócio', saldo_cartao: 'saldo do cartão', investimento_capex: 'investimento', despesa_administrativa: 'despesa administrativa', limite_excedido: 'limite excedido', limite_zero: 'limite zero', maior_melhor: 'maior é melhor', equipe_parcerias: 'equipe de parcerias', troca_parceiro: 'troca de parceiro', despesa_operacional: 'despesa operacional', principal_divida: 'principal da dívida', juros_divida: 'juros da dívida', distribuicao_lucro: 'distribuição de lucro', linha_capital_giro: 'linha de capital de giro', parcelamento_tributario: 'parcelamento tributário', limite_conta: 'limite da conta', nota_saida: 'nota de saída', folha_vendas: 'folha de vendas', tarifa_meio_pagamento: 'tarifa do meio de pagamento', despesa_vendas: 'despesa de vendas', captacao_emprestimo: 'captação de empréstimo', amortizacao_emprestimo: 'amortização de empréstimo', distribuicao_lucros: 'distribuição de lucros', juros_emprestimo: 'juros de empréstimo', imposto_vendas: 'imposto sobre vendas', transferencia_contas_proprias: 'transferência entre contas', transferencia_grupo: 'transferência no grupo', aporte_socio: 'aporte de sócio', folha_administrativa: 'folha administrativa', folha_sem_area: 'folha sem área definida', imposto_lucro_pago: 'imposto sobre o lucro', fornecedor_mercadoria: 'fornecedor de mercadoria', despesa_recorrente: 'despesa recorrente', limite_vencido: 'limite vencido', menor_melhor: 'menor é melhor', aplicacao: 'aplicação', emprestimo: 'empréstimo', debenture: 'debênture' };
const LBI = Object.fromEntries(Object.entries(LB).map(([k, v]) => [norm(v), k])), TEC = /\b[a-z]+(?:_[a-z0-9]+)+\b/g;
/* palavras que a Ada devolve sem acento */
const SEMAC = { 'mutuo socio': 'mútuo com sócio', 'saldo cartao': 'saldo do cartão', 'antecipacao coobrigacao': 'antecipação com coobrigação', 'nao identificado': 'não identificado', 'nao identificada': 'não identificada', 'ou nao': 'ou não', 'preco': 'preço', 'aplicacao': 'aplicação', 'emprestimo': 'empréstimo', 'debenture': 'debênture', 'true, false': 'verdadeiro, falso' };
const SEMRE = new RegExp('(?<![\\p{L}_])(' + Object.keys(SEMAC).join('|') + ')(?![\\p{L}_])', 'gu');
const comum = s => String(s == null ? '' : s).replace(TEC, t => LB[t] || t.replace(/_/g, ' ')).replace(SEMRE, t => SEMAC[t]).replace(/\bmotivo: /g, 'motivo ').replace(/ em N_[A-Z0-9_]+/g, '');
/* a troca de nome vale só no campo que é categoria. c.cat traz as opções que a função da Ada aceita, c.lb marca o campo escrito */
const CATS = {
  extrato: 'recebimento_venda estorno imposto_vendas tarifa_meio_pagamento custo_mercadoria custo_folha_operacao folha_vendas folha_administrativa folha_sem_area despesa_vendas despesa_administrativa rendimento juros_emprestimo imposto_lucro_pago distribuicao_lucros aplicacao resgate captacao_emprestimo amortizacao_emprestimo aporte_socio investimento_capex transferencia_grupo transferencia_contas_proprias nao_identificado'.split(' '),
  fluxo: 'recebimento_venda pagamento_fornecedor folha imposto despesa_operacional aplicacao resgate rendimento tomada_emprestimo principal_divida juros_divida distribuicao_lucro transferencia_interna nao_identificado'.split(' '),
  divida: 'emprestimo financiamento debenture linha_capital_giro antecipacao_coobrigacao parcelamento_tributario mutuo_socio arrendamento saldo_cartao limite_conta outro'.split(' '),
  pagar: 'fornecedor_mercadoria folha imposto despesa_recorrente outra'.split(' ')
};
const CAMPO = [[/^(fech|dre_caixa)_.*\.(categoria|resposta_categoria|categoria_contas_a_pagar)$/, 'extrato'], [/^tesouraria_(entradas_saidas|fluxo_realizado)\.classe$/, 'fluxo'], [/^tesouraria_mapa_divida\.tipo$/, 'divida'], [/^tesouraria_contas_pagar\.natureza$/, 'pagar'], [/^(parc_comparacao_clientes\.sentido|parc_custo_programa\.natureza|parc_saida_clientes\.motivo|mv_pedido_retido_credito\.motivo|dre_caixa_receita_liquida_por_origem\.origem_da_receita)$/, '']];
function catK(a) {
  if (a.cat_) return; a.cat_ = 1;
  a.e.forEach(e => (e.g === 'listas' ? e.c : [e]).forEach(c => { const x = c.t === 't' && CAMPO.find(r => r[0].test(a.c + '.' + c.k)); if (x) { c.lb = 1; if (x[1]) { c.cat = CATS[x[1]]; c.h = c.h && /,.*,.*,/.test(c.h) ? '' : c.h; } } }));
}
const nmK = v => LB[v] || v;
const nK = v => String(v).replace('.', ',');
function txK(v, c) { if (v == null) return ''; if (c.t === 'v') return Array.isArray(v) ? v.map(x => (x == null ? '' : typeof x === 'number' ? nK(x) : String(x))).join('; ') : String(v); if (c.t === 'b' || c.t === 's') return v === true || /^(s|sim|true)$/i.test(v) ? 'sim' : v === false || /^(n|n[ãa]o|false)$/i.test(v) ? 'não' : String(v); return typeof v === 'number' ? nK(v) : c.lb ? nmK(String(v)) : String(v); }
/* o que a pessoa digitou vira número quando o campo é número; o que não se lê como número vai como veio, e a Ada diz o que não leu */
function lK(s, c) { s = String(s).trim(); if (s === '') return null; const nu = x => (/%/.test(x) ? null : num(x));   /* com o sinal de por cento o texto vai como veio, porque a Ada lê o sinal */
  if (c.t === 'v') return s.split(';').map(x => x.trim()).map(x => (x === '' ? null : nu(x) === null ? x : nu(x))); if (c.t === 'b') return s === 'sim' ? true : s === 'não' ? false : s; if (c.t === 'n') { const n = /^-?[\d.]+e-?\d+$/i.test(s.replace(',', '.')) ? Number(s.replace(',', '.')) : nu(s); return n === null ? s : n; } return (c.lb && LBI[norm(s)]) || s; }
function entradaK(a, v) {
  catK(a); const o = {};
  a.e.forEach(e => {
    if (e.g === 'listas') { const rs = v.l[e.k].map(r => { const y = {}; e.c.forEach(c => { const z = lK(r[c.k], c); if (z !== null) y[c.k] = z; }); return y; }).filter(y => Object.keys(y).length).map(y => (e.s ? y._ : y)); if (rs.length) (o.listas = o.listas || {})[e.k] = rs; } else { const z = lK(v.f[e.g + '.' + e.k], e); if (z !== null) (o[e.g] = o[e.g] || {})[e.k] = z; }
  });
  return o;
}
function campoK(c, val, id, set) {
  const u = c.u && c.u !== 'R$' && !/^R\$ /.test(c.u) ? c.u : '', rs_ = /^R\$/.test(c.u || ''), extra = rs_ && c.u !== 'R$' ? c.u.slice(3) : '';
  const rot = `<label for="${id}">${esc(c.r)}${c.o ? '' : ' <i class="opc">opcional</i>'}</label>`, dc = c.h || c.t === 'v' ? `<span class="mini-n">${nbk(esc([c.t === 'v' ? 'Um valor de cada vez, separados por ponto e vírgula' : '', comum(c.h)].filter(Boolean).join('. ')))}</span>` : '';
  const op = c.cat ? c.cat.map(nmK) : c.op || ['sim', 'não'];
  if (c.t === 'b' || c.t === 's' || c.cat) return `<div class="fld">${rot}<div class="inp"><select id="${id}"${c.cat ? ' class="cat"' : ''} onchange="${set}">${[['', 'Não informado']].concat(op.map(x => [x, x[0].toUpperCase() + x.slice(1)])).concat(['', ...op].includes(val) ? [] : [[val, val]]).map(o => `<option value="${esc(o[0])}"${o[0] === val ? ' selected' : ''}>${esc(o[1])}</option>`).join('')}</select></div>${c.cat ? dc : ''}</div>`;
  const data = c.t === 'd' && (val === '' || DATA_ISO.test(val)), un_ = u || extra, longa = c.t === 't' || c.t === 'v' || un_.length > 14;
  /* em campo de texto, ou quando a unidade e uma frase, ela vai embaixo, para o campo ficar livre */
  const nota = longa && un_ ? `<span class="mini-n">${nbk(esc(/^(reais|percentual|por cento|pontos|unidades|moeda|horas|dias|meses|caixas|toneladas)/i.test(un_) ? 'Em ' + un_ : un_[0].toUpperCase() + un_.slice(1)))}</span>` : '';
  if (c.t === 't' || c.t === 'v') return `<div class="fld">${rot}<div class="inp"><textarea id="${id}" rows="1" oninput="altK(this);${set}" onkeydown="if (event.key === 'Enter') event.preventDefault()" autocomplete="off">${esc(val)}</textarea></div>${nota}${dc}</div>`;
  return `<div class="fld">${rot}<div class="inp">${rs_ ? '<span>R$</span>' : ''}<input id="${id}"${data ? ' type="date"' : c.t === 'n' ? ' inputmode="decimal"' : ''} value="${esc(val)}" oninput="${set}" autocomplete="off">${un_ && !longa ? `<span>${esc(un_)}</span>` : ''}</div>${nota}${dc}</div>`;
}
function telaK(m, a) {
  KS = { m, a, v: vz(a, a.x.entrada, a.x.par), ex: true, res: null };
  $('#s-k').innerHTML = `${barraK(m, m.n)}${faixaFoto(FT.k[m.id] || 'mesa')}<div class="q">${esc(a.t)}</div><p class="nota" style="font-size:14px">${nbk(esc(comum(a.a)))}.</p>
 <div class="result" id="kout" aria-live="polite"></div><div id="kform"></div>
 ${caixa('Como a conta é feita', `<div class="ans" style="font-size:14px">${nbk(esc(comum(a.o))).replace(/\n/g, '<br>')}</div>`)}
 <div style="padding:0 20px"><button class="btn wide" onclick="waPergunta('')">${ic('chat')} Falar com a Ada sobre a minha empresa</button></div>`;
  formK(); calculaK();
}
function formK() {
  const { m, a, v } = KS, par = PC[m.id].dados.par, s = [];
  const soltos = a.e.filter(e => e.g !== 'listas'), ls = a.e.filter(e => e.g === 'listas');
  if (soltos.length) s.push(caixa('Seus números', soltos.map((e, i) => campoK(e, v.f[e.g + '.' + e.k], 'k-f' + i, `KS.v.f['${e.g}.${e.k}']=this.value;mudouK()`)).join('')));
  ls.forEach((e, i) => s.push(caixa(esc(e.r) + (e.o ? '' : ', opcional'), `${e.n.map(n => `<p class="mini-n" style="margin:0 0 10px">${nbk(esc(n))}</p>`).join('')}${v.l[e.k].map((r, j) => `<fieldset class="lin"><legend>Linha ${j + 1}</legend><button class="tira" onclick="tiraK(${i},${j})" aria-label="Tirar a linha ${j + 1}">Tirar</button>${e.c.map((c, q) => campoK(c, r[c.k], `k-l${i}-${j}-${q}`, `KS.v.l['${e.k}'][${j}]['${c.k}']=this.value;mudouK()`)).join('')}</fieldset>`).join('')}${v.l[e.k].length < 50 ? `<button class="btn ghost" onclick="poeK(${i})">Incluir linha</button>` : '<p class="mini-n">A conta aceita até 50 linhas por lista.</p>'}`)));
  if (a.p.length) s.push(caixa('Decisões da sua empresa', `<p class="mini-n" style="margin:0 0 10px">Regras que a empresa define uma vez e a Ada guarda. Sem elas, a conta usa o valor padrão ou diz o que falta.</p>${a.p.map((k, i) => campoK({ r: par[k].d, u: par[k].u === 'percentual' ? '%' : par[k].u === 'reais' ? 'R$' : par[k].u, t: 'n', o: false, h: '' }, v.p[k], 'k-p' + i, `KS.v.p['${k}']=this.value;mudouK()`)).join('')}`));
  $('#kform').innerHTML = `<div class="kbt"><button class="btn" onclick="calculaK(1)">Calcular</button><button class="btn ghost" onclick="exemploK()">Usar o exemplo</button><button class="btn ghost" onclick="limpaK()">Limpar</button></div>${s.join('')}<div class="kbt"><button class="btn wide" onclick="calculaK(1)">Calcular</button></div>`;
  document.querySelectorAll('#kform textarea').forEach(altK);
}
/* a caixa de texto cresce com o que esta nela */
function altK(e) { e.style.height = 'auto'; e.style.height = e.scrollHeight + 'px'; }
window.addEventListener('resize', () => document.querySelectorAll('#kform textarea').forEach(altK));
const lsK = i => KS.a.e.filter(e => e.g === 'listas')[i];
function poeK(i) { const e = lsK(i); KS.v.l[e.k].push(novaLinha(e)); mudouK(); formK(); const x = document.getElementById(`k-l${i}-${KS.v.l[e.k].length - 1}-0`); if (x) x.focus(); }
function tiraK(i, j) { KS.v.l[lsK(i).k].splice(j, 1); mudouK(); formK(); }
function mudouK() { KS.ex = false; if (KS.res) { KS.res = null; $('#kout').innerHTML = `<div class="lab">Resposta da Ada</div><div class="ans">Os números mudaram. Toque em Calcular para ver a resposta nova.</div>`; } }
function exemploK() { KS.v = vz(KS.a, KS.a.x.entrada, KS.a.x.par); KS.ex = true; formK(); calculaK(1); }
function limpaK() { KS.v = vz(KS.a, null, null); KS.ex = false; KS.res = null; formK(); $('#kout').innerHTML = `<div class="lab">Resposta da Ada</div><div class="ans">Preencha os seus números e toque em Calcular.</div>`; }
function decisoesK() {   /* decisão fora da faixa do cadastro não entra, com o mesmo aviso que a Ada dá ao recusar */
  const par = PC[KS.m.id].dados.par, o = {};
  for (const k of KS.a.p) {
    const t = String(KS.v.p[k]).trim(); if (t === '') continue; const n = num(t), p = par[k];
    if (!DB.par[k]) DB.par[k] = { u: p.u, d: p.d, mn: p.mn == null ? undefined : p.mn, mx: p.mx, int: p.int, ab: p.ab };
    if (n === null) return { msg: `Não li o valor de ${p.d[0].toLowerCase() + p.d.slice(1)}. Escreva só o número.` };
    if (!faixaOk(k, n)) return { msg: faixaMsg(k, n) };
    o[k] = n;
  }
  return { o };
}
async function calculaK(sobe) {
  const ks = KS, out = $('#kout'); if (!out) return;
  const d = decisoesK(); if (d.msg) { ks.res = { texto: d.msg }; out.innerHTML = `<div class="lab">Confira os números</div><div class="ans">${esc(d.msg)}</div>`; if (sobe) out.scrollIntoView({ block: 'start', behavior: 'smooth' }); return; }
  const vez = ks.vez = (ks.vez || 0) + 1; ks.par = d.o; ks.ent = entradaK(ks.a, ks.v);
  out.innerHTML = `<div class="lab">Resposta da Ada</div><div class="ans">Calculando${PC.pronto ? '' : '. A primeira conta demora um pouco mais, porque o app prepara o cálculo no aparelho'}</div>`;
  if (sobe) out.scrollIntoView({ block: 'start', behavior: 'smooth' });
  let r, falha; const ex = ks.ex;
  try { r = await motor('calcula', { met: ks.m.id, v: ks.m.v, vb: IC.base, vp: VP, c: ks.a.c, ent: ks.ent, par: ks.par }); PC.pronto = true; guardaK(); } catch (e) { falha = e; }
  if (KS !== ks || ks.vez !== vez || !$('#kout')) return;
  if (falha) { ks.res = { falha: String(falha.message) }; out.innerHTML = `<div class="lab">Conta não feita</div><div class="ans">${/rede|fetch|Load|motor/i.test(ks.res.falha) ? 'Não foi possível preparar o cálculo neste aparelho. Verifique a conexão e toque em Calcular de novo.' : 'Não consegui fazer esse cálculo agora.'}</div>`; return; }
  ks.res = r.res; out.innerHTML = `<div class="lab">Resposta da Ada${ex ? ', com os números do exemplo' : ''}</div>${textoK(comum(r.res.texto || r.res.mensagem || ''))}`;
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
/* depois da primeira conta, guarda os outros métodos para o app abrir todos sem internet */
let guardou = false;
function guardaK() {
  if (guardou || !('caches' in window) || !navigator.serviceWorker || (navigator.connection && navigator.connection.saveData)) return; guardou = true;
  /* a primeira conta corre antes de o modo sem internet assumir a página, por isso o banco de cálculo entra nesta lista */
  const lista = ['chunk-3LNCYGQA.js', 'chunk-7UUTIDJI.js', 'chunk-BVTJVUF5.js', 'chunk-CN4FP43F.js', 'chunk-I3XONW5N.js', 'chunk-M6BQQ6KB.js', 'chunk-QYLHZBC4.js', 'chunk-TOAXALXS.js', 'index.js'].map(f => 'pg/' + f).concat(['pglite.wasm.gz', 'initdb.wasm.gz', 'pglite.data.gz'].map(f => `pg/${f}?v=${VP}`), `dados/calculos/base.json.gz?v=${IC.base}`, IC.met.map(m => `dados/calculos/${m.id}.json.gz?v=${m.v}`));
  setTimeout(async () => {
    try { await navigator.serviceWorker.ready; if (!navigator.serviceWorker.controller) await new Promise(ok => navigator.serviceWorker.addEventListener('controllerchange', ok, { once: true })); for (const u of lista) if (!await caches.match(u)) await fetch(u); } catch (e) { guardou = false; }
  }, 4000);
}
/* rota k, k/metodo e k/metodo/analise */
function rotaK(mid, aid) {
  const m = metK(mid), el = $('#s-k');
  if (!m) { el.innerHTML = `<div class="bar"><button class="back" onclick="back()" aria-label="Voltar">${ic('left')}</button></div>${vazio('busca', IC ? 'Esse método não está nesta demonstração.' : 'Não foi possível carregar os métodos. Verifique a conexão e abra o app de novo.')}`; return; }
  if (!aid) { metodoK(m); return; }
  const h = location.hash; el.innerHTML = `${barraK(m, m.n)}${faixaFoto(FT.k[m.id] || 'mesa')}<div class="q">${esc((m.an.find(a => a[0] === aid) || [0, ''])[1])}</div><p class="nota">Abrindo a análise</p>`;
  pacoteK(m).then(p => { PC[m.id].dados = p; if (location.hash !== h) return; const a = p.an.find(x => x.id === aid); if (a) telaK(m, a); else metodoK(m); }).catch(() => { if (location.hash === h) el.innerHTML = `${barraK(m, m.n)}${vazio('busca', 'Não foi possível abrir esta análise. Verifique a conexão e tente de novo.')}`; });
}
