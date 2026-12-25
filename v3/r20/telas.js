/* Telas da versão 3: métodos que calculam com as definições da Ada, benchmarks do setor e notícias do setor. */
'use strict';

/* ---------- formatos ---------- */
const NB = '\u00a0';
const MESF = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
const un = v => br(v, 0);
const nf = v => { const t = v.toLocaleString('pt-BR', { maximumFractionDigits: 2 }); return /^[-\u2212]0*$/.test(t) ? t.slice(1) : t; };
const pc = (v, d = 1) => br(v, d) + '%';
const pcv = v => nf(v) + '%';
const mon = v => {
  const a = Math.abs(v); let t;
  if (a >= 1e6 || Math.round(a / 1e3) >= 1000) t = ['R$', br(a / 1e6, 2), 'mi']; else if (a >= 1e3) t = ['R$', br(a / 1e3, 0), 'mil']; else t = ['R$', br(a, 0)];
  return (v < 0 && /[1-9]/.test(t[1]) ? '-' : '') + t.join(NB);
};
const monMil = v => { const k = Math.round(Math.abs(v) / 1e3); return k >= 1000 || k === 0 ? mon(v) : (v < 0 && k > 0 ? '-' : '') + ['R$', br(k, 0), 'mil'].join(NB); };
const CURTO = { 'Varejo regional': 'Varejo', 'Distribuidores': 'Distrib.', 'Food service': 'Food serv.', 'Lojas naturais': 'Lojas nat.', 'E-commerce': 'E-com.' };
const dtbr = s => s.slice(8, 10) + '/' + s.slice(5, 7) + '/' + s.slice(0, 4);
/* abaixo deste desconto, em pontos percentuais, a tela diz "menos de 0,1%" em vez de arredondar a uma casa */
const LIM_MENOS_DE_0_1 = 0.1;
const corteDia = () => Date.parse(DB.meta.referencia) / 864e5;
const pl = (n, u, m) => `${un(n)} ${n === 1 ? u : m}`;
const pedNome = id => (id.startsWith('EC-') ? 'Lote ' : '') + id;
const SELO = '<span class="selo">Demonstração</span>';

/* ---------- definição dos métodos que calculam ---------- */
const PERS = [['26', '2026'], ['25', '2025'], ['24', '2024']];
const SEGV = [['piores', 'Piores'], ['melhores', 'Melhores']];
const sig = x => (x < 0 ? '' : '+') + pc(x);
const REGRA_CS = 'O custo de servir de cada pedido vem gravado nas vendas, com frete, comissão, atendimento logístico e mídia do e-commerce, e se divide entre os itens do pedido pelo valor de cada item.';
/* cada campo traz o rótulo, a unidade, o valor inicial e, quando é parâmetro da Ada, o nome dele. O valor inicial dos parâmetros vem de DB.par */
const CALC = {
  alc: { n: 'Desconto contra a alçada', sub: 'Quem deu desconto acima da alçada e quanto custou', cod: '2.3', i: 'tag', kw: 'alcada aprovacao desconto vendedor diretora comercial politica tabela faixa',
    campos: [['p'], ['canal', 'Canal', ['-1', 'Todos os canais']], ['alcada', 'Faixa de alçada do desconto, igual para toda a empresa', '%', '', 'FAIXA_ALCADA_DESCONTO']],
    dica: () => `O desconto real de cada item é o quanto o valor dele ficou abaixo do preço de tabela. Acima da faixa, o item passa da alçada. A política comercial prevê até ${DB.ref.extra_alcada} pontos percentuais extras ao vendedor e aprovação da diretora comercial acima disso, mas não fixa uma faixa única.${DB.par.FAIXA_ALCADA_DESCONTO && DB.par.FAIXA_ALCADA_DESCONTO.v !== undefined ? ` A faixa aplicada aqui é a que a empresa informou, ${pcv(DB.par.FAIXA_ALCADA_DESCONTO.v)}.` : ''}` },
  mmin: { n: 'Alerta de margem mínima', sub: 'Quais vendas saíram abaixo da margem de contribuição mínima', cod: '2.3', i: 'alert', kw: 'margem minima contribuicao alerta abaixo custo item venda',
    campos: [['p'], ['mg', 'Margem de contribuição mínima', '%', '', 'MARGEM_CONTRIB_MINIMA'], ['tol', 'Folga abaixo da margem mínima antes do alerta', 'p.p.', '', 'TOLERANCIA_ALERTA_MARGEM'], ['canal', 'Canal', ['-1', 'Todos os canais']]],
    dica: 'A margem de contribuição é a receita líquida menos o custo variável do item, dividida pela receita líquida, antes do custo de servir. A Ada confere cada produto de cada pedido. A política comercial não fixa uma margem mínima.' },
  promo: { n: 'Promoção incremental', sub: 'A promoção trouxe venda nova ou antecipou compra', cod: '2.3', i: 'spark', kw: 'promocao incremental antecipou compra venda nova base linha de base baseline desconto campanha corte reposicao periodo',
    campos: [['pp', 'Promoções que começam em', [['todos', 'Todo o período'], ['26', '2026'], ['25', '2025'], ['24', '2024']]], ['janela', 'Dias antes da promoção que contam como venda normal', 'dias', '', 'JANELA_BASELINE_PROMO']],
    dica: 'A linha de base é a venda média por dia dos dias antes da promoção, levada à duração dela, sem ajuste de sazonalidade. A compra antecipada é o quanto a venda dos dias seguintes, pelo mesmo número de dias da promoção, ficou abaixo da linha de base. O volume incremental líquido desconta a compra antecipada e não desconta a canibalização.' },
  frete: { n: 'Frete por faixa de pedido', sub: 'Quanto frete se cobra em cada faixa de valor do pedido', cod: '3.1', i: 'truck', kw: 'frete faixa pedido cobrado custo logistica entrega transporte piso quartil regiao',
    campos: [['p'], ['canal', 'Canal', ['-1', 'Todos os canais']], ['piso', 'Valor de pedido a partir do qual a empresa decidiu não cobrar o frete', 'R$', '', 'FRETE_PISO_PEDIDO']],
    dica: () => `Os pedidos do período, de todas as regiões juntos, se dividem em quatro faixas de valor com o mesmo número de pedidos, e cada faixa se abre depois por região. O frete cobrado de cada pedido vem gravado nas vendas e segue a política comercial, que deixa o frete por conta da empresa acima de ${mon(DB.ref.frete_sp)} em São Paulo e de ${mon(DB.ref.frete_outros)} nos demais estados, e cobra o custo inteiro abaixo disso. O piso é uma decisão da empresa, com um valor único, e a política tem dois limites. Por isso, com o piso informado acima do limite de um estado, o pedido desse estado entre o limite e o piso fica abaixo dele, embora o frete já seja da empresa, e isso vale para São Paulo acima de ${mon(DB.ref.frete_sp)} e para os demais estados acima de ${mon(DB.ref.frete_outros)}. A tela abre por região, e o Sudeste junta São Paulo a outros estados, de modo que os dois limites valem dentro de uma mesma região. Informado o piso, a tela traz a regra de decisão da Ada para pedido abaixo dele, e as faixas e o frete cobrado não mudam.` },
  cli: { n: 'Lucro por cliente', sub: 'Quanto cada cliente deixa depois do custo de servir', cod: '3.1', i: 'people', kw: 'lucro cliente rentabilidade custo de servir cliente melhores piores',
    campos: [['p'], ['canal', 'Canal', ['-1', 'Todos os canais']], ['ordem', 'Mostrar', SEGV], ['limite', 'Lucro de contribuição mínimo depois do custo de servir que a empresa quer de cada cliente', 'R$', '', 'LIMITE_LUCRO_APOS_SERVIR']], dica: 'O lucro de contribuição depois do custo de servir é a receita líquida, menos o custo variável do item e o custo de servir. O limite é opcional. ' + REGRA_CS },
  prod: { n: 'Rentabilidade por produto', sub: 'Quais produtos dão lucro de contribuição depois do custo de servir', cod: '3.1', i: 'box', kw: 'rentabilidade produto lucro custo de servir sku',
    campos: [['p'], ['canal', 'Canal', ['-1', 'Todos os canais']], ['limite', 'Lucro de contribuição mínimo depois do custo de servir que a empresa quer de cada produto', 'R$', '', 'LIMITE_LUCRO_APOS_SERVIR']], dica: REGRA_CS + ' O limite é opcional.' },
  canal: { n: 'Canal deficitário', sub: 'Quais canais ficam negativos depois do custo de servir', cod: '3.1', i: 'bars', kw: 'canal deficitario negativo prejuizo lucro custo de servir',
    campos: [['p'], ['canal', 'Canal', ['-1', 'Todos os canais']], ['limite', 'Lucro de contribuição mínimo depois do custo de servir que a empresa quer de cada canal', 'R$', '', 'LIMITE_LUCRO_APOS_SERVIR']],
    dica: 'O canal é deficitário quando o lucro de contribuição depois do custo de servir é negativo. O limite em reais só indica quais canais ficam abaixo dele e ordena o tratamento. ' + REGRA_CS },
  cs: { n: 'Custo de servir', sub: 'Quanto custa servir por canal, região, produto ou pedido', cod: '3.1', i: 'wallet', kw: 'custo de servir canal regiao produto pedido',
    campos: [['p'], ['canal', 'Canal', ['-1', 'Todos os canais']], ['corte', 'Abrir por', [['canal', 'Canal'], ['regiao', 'Região'], ['produto', 'Produto'], ['pedido', 'Pedido']]], ['limite', 'Lucro de contribuição mínimo depois do custo de servir que a empresa quer de cada recorte', 'R$', '', 'LIMITE_LUCRO_APOS_SERVIR']], dica: 'No corte por pedido, cada linha é um pedido, e a tela traz os 30 de maior custo. ' + REGRA_CS },
  alerta: { n: 'Alerta de cliente deficitário', sub: 'Quais clientes ficam negativos em janelas seguidas', cod: '3.1', i: 'alert', kw: 'alerta cliente deficitario negativo janela persistencia prejuizo',
    campos: [['canal', 'Canal', ['-1', 'Todos os canais']], ['dias', 'Período analisado, em dias até a data de corte da base', 'dias'], ['janela', 'Meses de cada janela do lucro por cliente', 'meses', '', 'PERIODO_BASE_MESES'], ['persistencia', 'Janelas seguidas com lucro negativo depois do custo de servir que levam ao alerta', 'janelas', '', 'PERSISTENCIA_ALERTA']],
    dica: () => `A Ada move a janela mês a mês sobre o período, que por padrão são os últimos ${un(DB.ref.periodo_dias_padrao)} dias até a data de corte da base, ${dtbr(DB.meta.referencia)}, e conta, em cada cliente, as janelas negativas seguidas até a última. A base tem ${Motor.M.dd.ym.length} meses de vendas. Mês sem compra do cliente conta como lucro zero na janela. ` + REGRA_CS },
  orc: { n: 'Desvio contra o orçado', sub: 'Quanto cada linha do DRE se afastou do orçado em 2026 e quanto falta realizar', cod: '5.4', i: 'gauge', kw: 'desvio orcado orcamento realizado farol dre acumulado a realizar ritmo',
    campos: [['ate', 'Acumulado até o mês', ['10', 'outubro']], ['tol', 'Faixa do amarelo abaixo do limiar do verde', '%', '', 'N_TOLERANCIA_FAROL_AMARELO'], ['verde', 'Atingimento da meta a partir do qual o farol é verde', '%', '', 'N_LIMIAR_VERDE_ATINGIMENTO']],
    dica: 'O desvio é o realizado menos o orçado. O atingimento é o realizado sobre o orçado para receita líquida, lucro bruto e EBITDA, e dois menos esse quociente para os custos e as despesas. O farol é verde a partir do limiar e vermelho abaixo dele. Só fica amarelo numa faixa logo abaixo do limiar quando a empresa informa essa faixa, e sem ela o farol tem dois estados.' },
};
const TCALC = { '2.3': ['pre', 'Preço'], '3.1': ['com', 'Custo de servir'], '5.4': ['ind', 'Indicadores'] };
Object.values(CALC).forEach(c => { [c.t, c.tag] = TCALC[c.cod]; });
const PV = {}; let DEFPV = {};
/* valores iniciais, lidos do pacote: o parâmetro da Ada traz o valor inicial da demonstração */
function iniciaPV() {
  Object.keys(CALC).forEach(k => {
    PV[k] = { p: '26' };
    CALC[k].campos.forEach(f => {
      if (f.length >= 4) PV[k][f[0]] = f[4] ? (DB.par[f[4]] && DB.par[f[4]].v !== undefined ? String(DB.par[f[4]].v).replace('.', ',') : '') : f[3];
      else if (f[0] === 'ordem') PV[k].ordem = 'piores'; else if (f[0] === 'corte') PV[k].corte = 'canal';
      else if (f[0] === 'canal') PV[k].canal = '-1'; else if (f[0] === 'pp') PV[k].pp = 'todos'; else if (f[0] === 'ate') PV[k].ate = '10'; else if (f[0] === 'dias') PV[k].dias = diasPadraoOk() ? String(DB.ref.periodo_dias_padrao) : '';
    });
  });
  DEFPV = JSON.parse(JSON.stringify(PV));
  iniciaPA();
}

/* ---------- peças de tela ---------- */
const caixa = (rot, corpo) => `<div class="box"><div class="lab">${rot}</div>${corpo}</div>`;
/* lista de cartões no lugar de tabela larga, cabe em 320 px sem rolagem. A coluna ans responde ao método e vai à direita do nome, as outras ficam na linha de baixo */
const tbl = (cols, rows, ans) => { const a = ans == null ? cols.length - 1 : ans; return `<div class="tl">${rows.map(r => `<div class="tr2"><b class="tn">${r[0]}</b><div class="tp"><span>${cols[a]}</span><b class="val">${r[a]}</b></div><div class="t2">${cols.map((c, k) => k === 0 || k === a ? '' : `<span class="kv"><i>${c}</i> <b class="val">${r[k]}</b></span>`).join('')}</div></div>`).join('')}</div>`; };
const lista = us => `<ul>${us.map(x => `<li><span>${x[0]}</span><b class="val${String(x[1]).replace(/<[^>]*>|&\w+;/g, '').length > 18 ? ' lg' : ''}">${x[1]}</b></li>`).join('')}</ul>`;
const vazio = (tipo, txt) => `<div class="empty"><p style="margin:0">${txt}</p></div>`;
const resumo = (rot, big, bigl, us) => `<div class="lab">${rot}</div><div class="big val">${big}</div><div class="bigl">${bigl}</div>${us ? lista(us) : ''}`;
const erro = t => ({ res: `<div class="lab">Confira os números</div><div class="ans">${t}</div>`, det: '' });
const nota = t => `<p class="nota" style="margin:10px 0 0">${t}</p>`;

function campo(k, f) {
  const v = PV[k];
  if (f[0] === 'p') return `<div class="fld"><label>Período</label><div class="seg2">${PERS.map(x => `<button class="${v.p === x[0] ? 'on' : ''}" onclick="mset('${k}','p','${x[0]}',1)">${x[1]}</button>`).join('')}</div><span class="mini-n">Janeiro a outubro de cada ano</span></div>`;
  const op = f[2];
  if (Array.isArray(op) && op.length && Array.isArray(op[0])) return `<div class="fld"><label>${f[1]}</label><div class="seg2">${op.map(x => `<button class="${v[f[0]] === x[0] ? 'on' : ''}" onclick="mset('${k}','${f[0]}','${x[0]}',1)">${x[1]}</button>`).join('')}</div></div>`;
  if (Array.isArray(op)) {
    const un_ = f[0] === 'canal' ? [op].concat(Motor.M.dd.canal.map((c, i) => [String(i), c])) : Array.from({ length: DB.orc.n_real }, (_, i) => [String(i + 1), MESF[i]]).reverse();
    return `<div class="fld"><label for="i-${f[0]}">${f[1]}</label><div class="inp"><select id="i-${f[0]}" onchange="mset('${k}','${f[0]}',this.value)">${un_.map(x => `<option value="${x[0]}" ${String(v[f[0]]) === x[0] ? 'selected' : ''}>${f[0] === 'ate' ? 'Até ' + x[1] : x[1]}</option>`).join('')}</select></div></div>`;
  }
  return `<div class="fld"><label for="i-${f[0]}">${f[1]}</label><div class="inp">${op === 'R$' ? '<span>R$</span>' : ''}<input id="i-${f[0]}" inputmode="decimal" ${TOC[k + f[0]] ? 'data-t="1"' : 'data-pre="1"'} value="${esc(v[f[0]])}" oninput="this.dataset.t=1;TOC['${k}${f[0]}']=1;mset('${k}','${f[0]}',this.value)">${op && op !== 'R$' ? `<span>${op}</span>` : ''}</div></div>`;
}
/* parâmetros da Ada: vazios, as quatro contas não calculam e mostram o texto de falta da Ada; informados, valem a faixa do catálogo */
const REQ = { alc: ['FAIXA_ALCADA_DESCONTO'], mmin: ['MARGEM_CONTRIB_MINIMA', 'TOLERANCIA_ALERTA_MARGEM'], promo: ['JANELA_BASELINE_PROMO'], alerta: ['PERIODO_BASE_MESES', 'PERSISTENCIA_ALERTA'] };
const faltaTexto = (assunto, dados) => `Para calcular ${assunto}, falta ${dados.length <= 1 ? (dados[0] || 'um dado') : dados.slice(0, -1).join(', ') + ' e ' + dados[dados.length - 1]}. Quando ${dados.length <= 1 ? 'esse dado existir' : 'esses dados existirem'}, eu calculo.`;
const nfx = (x, pcnt) => (x % 1 === 0 && Math.abs(x) < 1e12 ? nf(x) : String(x).replace('.', ',')) + (pcnt ? '%' : '');
/* a unidade que a Ada põe depois do valor: percentual vira %, vazio fica vazio e o resto entra depois de um espaço */
const unAda = p => (p.u === 'percentual' ? '%' : p.u ? ' ' + p.u : '');
/* o valor como a Ada o escreve na recusa: inteiro com separador de milhar, o resto com as casas que a pessoa digitou */
const numAda = v => (Math.abs(v) >= 1e9 || v % 1 !== 0 ? String(v).replace('.', ',') : nf(v));
function faixaMsg(code, v) {
  const p = DB.par[code], pc_ = p.u === 'percentual', cap = p.d[0].toUpperCase() + p.d.slice(1), mn = p.mn, mx = p.mx;
  if (v === null) return `Faltou o valor da decisão, em ${p.u}. Eu não mudei nada.`;
  if (p.int && v % 1 !== 0) return `${cap} é um número inteiro de ${p.u}${mn == null ? '' : ', a partir de ' + nf(mn)}, e ${numAda(v)} não serve. Eu não mudei nada.`;
  const faixa = mn == null ? 'até ' + nfx(mx, pc_) : mx === null || mx === undefined ? (p.ab ? 'acima de ' + nfx(mn, pc_) : 'de ' + nfx(mn, pc_) + ' em diante') : (p.ab ? 'acima de ' + nfx(mn, pc_) + ' até ' + nfx(mx, pc_) : 'de ' + nfx(mn, pc_) + ' a ' + nfx(mx, pc_));
  const par_ = [!pc_ ? p.u : null, p.int ? 'número inteiro' : null].filter(Boolean).join(', ');
  return `${cap} vai ${faixa}${par_ ? ' (' + par_ + ')' : ''}, e ${numAda(v)}${unAda(p)} está fora disso. Eu não mudei nada.`;
}
const faixaOk = (code, v) => { const p = DB.par[code]; return v !== null && (p.mn === undefined || (p.ab ? v > p.mn : v >= p.mn)) && (p.mx === null || p.mx === undefined || v <= p.mx) && (!p.int || v % 1 === 0); };
/* devolve null se pode calcular, ou o texto que a Ada mostra */
function confereCampos(k) {
  const c = CALC[k], v = PV[k], campos = c.campos.filter(f => f[4] && DB.par[f[4]] && !/^N_/.test(f[4])), falta = [];
  for (const f of campos) if (String(v[f[0]]).trim() === '' && (REQ[k] || []).includes(f[4])) falta.push(DB.par[f[4]].d);
  if (falta.length) return { res: `<div class="lab">${c.n}</div><div class="ans">${faltaTexto(DB.calc[k].assunto, falta)}</div>`, det: '' };
  for (const f of campos) { const raw = String(v[f[0]]).trim(); if (raw === '') continue; const x = num(raw); if (!faixaOk(f[4], x)) return { res: `<div class="lab">${c.n}</div><div class="ans">${faixaMsg(f[4], x)}</div>`, det: '' }; }
  return null;
}
const recusa = (k, msg) => ({ res: `<div class="lab">${CALC[k].n}</div><div class="ans">${msg}</div>`, det: '' });
const vazio_ = x => String(x).trim() === '';
const opc = x => (vazio_(x) ? null : num(x));
function mset(k, id, val, refaz) { PV[k][id] = val; if (refaz) metodoCalc(k); else mcalc(k); }

/* arquivos de venda de cada tela, um por ano que a conta usa */
function arquivosVenda(k, v) {
  const dd = Motor.M.dd; let a, b; const lim = x => Math.max(0, Math.min(dd.ym.length - 1, Math.round(x)));
  if (k === 'alerta') { const u = corteDia(), y1 = new Date(u * 864e5).getUTCFullYear(), y0 = new Date((u - (num(v.dias) || DB.ref.periodo_dias_padrao) + 1) * 864e5).getUTCFullYear(), f = []; for (let y = Math.max(y0, +dd.ym[0].slice(0, 4)); y <= y1; y++) f.push(`Vendas_${y}.xlsx`); return f; }
  else if (k === 'promo') {
    const J = num(v.janela) || 0, PR = v.pp && v.pp !== 'todos' ? dd.promo.filter(p => p.de.slice(0, 4) === '20' + v.pp) : dd.promo; if (!PR.length) return [];
    const d0 = Math.min(...PR.map(p => Date.parse(p.de))) - J * 864e5, d1 = Math.max(...PR.map(p => Date.parse(p.ate) + (Date.parse(p.ate) - Date.parse(p.de) + 864e5) * 2));
    const y0 = new Date(d0).getUTCFullYear(), y1 = new Date(d1).getUTCFullYear(), f = []; for (let y = Math.max(y0, +dd.ym[0].slice(0, 4)); y <= Math.min(y1, +dd.ym[dd.ym.length - 1].slice(0, 4)); y++) f.push(`Vendas_${y}.xlsx`); return f;
  }
  else { [a, b] = Motor.PER[Object.prototype.hasOwnProperty.call(Motor.PER, v.p) ? v.p : '26']; }
  const f = []; for (let y = +dd.ym[a].slice(0, 4); y <= +dd.ym[b].slice(0, 4); y++) f.push(`Vendas_${y}.xlsx`);
  return f;
}

function metodoCalc(k) {
  const c = CALC[k];
  if (!MOTOR_OK && k !== 'orc') { $('#s-m').innerHTML = `<div class="bar"><button class="back" onclick="back()" aria-label="Voltar">${ic('left')}</button></div><div class="q">${c.n}</div><div class="box"><div class="lab">Vendas indisponíveis</div><div class="ans">Não foi possível carregar as vendas da ${DB.meta.curto}. As análises abrem normalmente. Verifique a conexão e abra o app de novo para usar este método.</div></div>`; return; } if (k === 'alerta' && !diasPadraoOk()) { $('#s-m').innerHTML = `<div class="bar"><button class="back" onclick="back()" aria-label="Voltar">${ic('left')}</button></div><div class="q">${c.n}</div><div class="box"><div class="lab">Período padrão indisponível</div><div class="ans">Os dados guardados neste aparelho não trazem o período padrão do alerta de cliente, que é regra da Ada, e eu não calculo sem ele. As outras análises abrem normalmente. Abra o app de novo com conexão para carregar os dados atualizados.</div></div>`; return; }
  const d = DB.calc[k], met = DB.metodos.find(m => m.cod === d.m);
  $('#s-m').innerHTML = `
 <div class="bar"><button class="back" onclick="back()" aria-label="Voltar">${ic('left')}</button><span class="chip">${ic(c.i, 'width:15px;height:15px')} ${met.nome}</span></div>
 ${icS(k, 'topo')}
 <div class="q">${d.q}</div>
 <div class="result" id="mout" aria-live="polite"></div>
 <div class="box"><div class="lab">Seus parâmetros</div>${c.campos.map(f => campo(k, f)).join('')}<p class="hint" style="margin:0">${typeof c.dica === 'function' ? c.dica() : c.dica}</p></div>
 <div id="mdet"></div>
 <div id="mfon"></div>
 <div style="padding:0 20px"><button class="btn wide" onclick="waPergunta('${esc(d.q).replace(/'/g, '')}')">${ic('chat')} Falar com a Ada sobre a minha empresa</button></div>`;
  mcalc(k);
}
function mcalc(k) {
  if (!MOTOR_OK && k !== 'orc') return;
  const d = DB.calc[k]; let r; try { r = confereCampos(k) || RUN[k](PV[k]); } catch (e) { r = erro('Não foi possível calcular com esses números.'); }
  const fs = [...new Set(d.f.flatMap(f => /^Vendas_\d{4}\.xlsx$/.test(f) ? arquivosVenda(k, PV[k]) : [f]))];
  $('#mout').innerHTML = nbn(r.res); $('#mdet').innerHTML = nbn(r.det);
  $('#mfon').innerHTML = caixa('De onde vem', `<div class="files">${fs.map(f => `<span class="file">${ic('file')}${f}</span>`).join('')}</div><p class="nota" style="margin:12px 0 0">${d.aux}</p>`);
  ligaFiguras();
}
const nPer = p => Motor.PERROT[p] || Motor.PERROT['26'];
const skuNome = s => { const x = Motor.M.dd.sku.find(z => z[0] === s); return x ? x[1] : s; };
const intPos = (x, lo, hi) => x !== null && x >= lo && x <= hi && x % 1 === 0; /* o período padrão do alerta é regra da Ada e vem só do pacote de dados, sem valor de reserva no código */ const diasPadraoOk = () => Number.isInteger(DB.ref.periodo_dias_padrao) && DB.ref.periodo_dias_padrao > 0;

/* ---------- cálculos de cada tela ---------- */
const REGRA_FRETE = 'Pedido abaixo do valor em que o frete cobrado cobre o custo do frete, em cliente com lucro depois do custo de servir, é decisão de preço do frete. Em cliente deficitário, a decisão é sobre o cliente. Antes de cobrar um piso, vale ver se juntar entregas do mesmo cliente ou rota resolve.';
const REGRA_CLI = 'Lucro negativo depois do custo de servir abre a pergunta sobre o cliente, e a saída só se decide pelo lucro que some junto com ele. Com esse lucro positivo, a recomendação é mudar o jeito de atender, não sair. O limite da empresa ordena quem tratar primeiro.';
const REGRA_PROD = 'Produto com lucro depois do custo de servir abaixo do limite da empresa entra na lista de tratamento, por preço, custo de servir ou mix. O negativo abre a pergunta sobre manter o produto, decidida pelo lucro que some junto com ele.';
const REGRA_CANAL = 'Canal com lucro negativo depois do custo de servir abre a pergunta sobre o canal. A decisão olha a linha de custo que causa o prejuízo e o lucro que some junto com o canal, e o limite da empresa ordena o tratamento.';
const REGRA_CS_DEC = 'O recorte em que o custo de servir mais pesa sobre a receita líquida é o primeiro a tratar, a partir da linha de custo que o explica. O limite da empresa diz onde o peso deixa de ser aceitável.';
const RUN = {
  alc(v) {
    const fx = num(v.alcada);
    const r = Motor.alcada({ p: v.p, alcada: fx, canal: +v.canal }), pv = {};
    r.linhas.forEach(x => { const a = pv[x.v] || (pv[x.v] = { v: x.v, n: 0, nAc: 0, exc: 0 }); a.n += x.n; a.nAc += x.nAc; a.exc += x.exc; });
    const V = Object.values(pv).sort((a, b) => b.exc - a.exc || (a.v < b.v ? -1 : 1));
    const li = [['Faixa de alçada', pcv(fx)], ['Itens acima da faixa', `${un(r.nAc)} de ${un(r.n)}`], ['Desconto médio concedido sobre a tabela', pc(100 * (r.tab - r.liq) / r.tab)]];
    const sem = nota('A base de demonstração não grava quem aprovou cada desconto, e por isso todo item acima da faixa conta como não aprovado.');
    if (!(r.exc > 0)) return { res: resumo('Desconto contra a alçada', mon(0), `acima da faixa de alçada, ${nPer(v.p)}`, li), det: vazio('ok', `Nenhum item passou da faixa de ${pcv(fx)}.${r.maxDr === null ? '' : r.maxDr > DB.par.FAIXA_ALCADA_DESCONTO.mn + Motor.TOL_DESCONTO ? ` O maior desconto real do período foi de ${r.maxDr < LIM_MENOS_DE_0_1 ? 'menos de 0,1%' : pc(r.maxDr)}. Reduza a faixa abaixo dele para ver quem fica acima.` : ` O maior desconto real do período foi de ${pc(Math.abs(r.maxDr) < Motor.TOL_DESCONTO ? 0 : r.maxDr)}, e a faixa de alçada não vai abaixo de ${pcv(DB.par.FAIXA_ALCADA_DESCONTO.mn)}.`}`) };
    const rows = V.filter(x => x.exc > 0), top = V[0];
    return {
      res: resumo('Desconto acima da alçada', mon(r.exc), `de desconto acima da faixa de alçada, ${nPer(v.p)}`, li.concat([['Itens sem aprovador registrado', un(r.nNao)]])),
      det: caixa('Desconto acima da alçada, por vendedor', chart({ y: 'h', d: rows.map(x => [x.v, x.exc, mon(x.exc)]) })) +
        caixa('Leitura', `<div class="ans">${top.v} concentra ${pc(100 * top.exc / r.exc, 0)} do desconto acima da alçada, com ${pl(top.nAc, 'item', 'itens')} de ${un(top.n)}.</div>${sem}`) +
        caixa('Por vendedor', tbl(['Vendedor', 'Itens acima', 'Itens', 'Acima da alçada'], V.map(x => [x.v, un(x.nAc), un(x.n), mon(x.exc)])))
    };
  },
  mmin(v) {
    const mg = num(v.mg), tol = num(v.tol);
    const r = Motor.margemMin({ p: v.p, mg, tol, canal: +v.canal }), lim = mg - tol, vd = r.nG === 1 ? 'venda' : 'vendas';
    if (r.nF === 0) return { res: resumo('Alerta de margem mínima', 'Nenhuma venda abaixo', `de ${pcv(lim)} de margem de contribuição, ${nPer(v.p)}`), det: vazio('ok', 'Todas as vendas ficaram acima do mínimo.') };
    const nome = t => `${t.produto} (${CURTO[t.canal]})`;
    return {
      res: resumo('Vendas abaixo da margem mínima', `${un(r.nF)} de ${un(r.nG)}`, `${vd}, por pedido e produto, com margem de contribuição abaixo de ${pcv(lim)}, ${nPer(v.p)}`),
      det: caixa('As 8 vendas de menor margem de contribuição', chart({ y: 'hd', d: r.top.map(t => [nome(t), t.mc, pc(t.mc)]) })) +
        caixa('Em números', tbl(['Pedido e produto', 'Receita líquida', 'Margem de contribuição'], r.top.map(t => [`${pedNome(t.pedido)}, ${t.produto}`, mon(t.rl), pc(t.mc)])))
    };
  },
  promo(v) {
    const J = num(v.janela);
    const r = Motor.promo({ janela: J, p: v.pp }), dd = Motor.M.dd, L = r.linhas;
    if (!L.length) return recusa('promo', `Não há dados em "Promocao incremental" agora. Nenhuma promoção da lista de demonstração começa ${v.pp && v.pp !== 'todos' ? 'em 20' + v.pp : 'no período'}.`);
    const C = L.filter(x => x.lb > 0), S = L.filter(x => !(x.lb > 0));
    const pr = x => dd.promo.find(p => p.id === x.id), nm = x => `${x.nome}, ${skuNome(x.sku)}`;
    const texto = x => {
      if (!(x.lb > 0)) return `Sem venda nos ${un(J)} dias antes da promoção, não há linha de base e a linha fica fora da conta. Vendeu ${un(x.qv)} unidades.`;
      const cr = x.corte === null ? 'Sem venda antes para medir o corte.' : x.corte <= 0 ? 'O preço líquido registrado na promoção não ficou abaixo do da linha de base, e por isso não há corte a repor.'
        : x.limiar === null ? `O corte no preço líquido foi de ${pc(x.corte)}, e passa da margem de contribuição, de modo que nenhum volume repõe o corte.`
          : `O corte no preço líquido foi de ${pc(x.corte)}, e o limiar de reposição é de ${pc(x.limiar)} de volume a mais, ${x.liq >= x.limiar ? 'que o volume extra atingiu' : 'que o volume extra não atingiu'}.`;
      return `Vendeu ${un(x.qv)} unidades contra ${un(x.lb)} da linha de base, ${x.incr >= 0 ? 'acima' : 'abaixo'} em ${un(Math.abs(x.incr))}. A compra antecipada é de ${un(x.ant)} unidades, e o volume incremental líquido, de ${sig(x.liq)} da linha de base. ${cr}`;
    };
    const item = x => `<div class="pit"><b>${nm(x)}</b><small>${x.canal}, ${dtbr(pr(x).de)} a ${dtbr(pr(x).ate)}, desconto declarado de ${pcv(100 * x.desc)} sobre a tabela</small><span>${texto(x)}</span></div>`;
    const acima = C.filter(x => x.incr > 0).length, comCorte = C.filter(x => x.corte !== null && x.corte > 0 && x.limiar !== null), repoe = comCorte.filter(x => x.liq >= x.limiar).length;
    const li = [['Compra antecipada, somada', `${un(C.reduce((s, x) => s + x.ant, 0))} unidades`], ['Linhas com corte de preço medido que o volume repõe', `${un(repoe)} de ${un(comCorte.length)}`]];
    if (S.length) li.push(['Sem linha de base, fora da conta', `${un(S.length)} ${S.length === 1 ? 'linha' : 'linhas'}`]);
    return {
      res: resumo('Promoção incremental', `${un(acima)} de ${un(C.length)}`, `${C.length === 1 ? 'linha de promoção vendeu' : 'linhas de promoção venderam'} acima da linha de base de ${un(J)} dias`, li),
      det: (C.length ? caixa('Volume incremental líquido, em % da linha de base', chart({ y: 'hd', d: C.map(x => [nm(x), x.liq, sig(x.liq)]) })) : '') +
        caixa('O que cada promoção fez', `<div class="plist">${L.map(item).join('')}</div>`) +
        (C.length ? caixa('Em números', tbl(['Promoção e produto', 'Linha de base', 'Vendeu', 'Antecipou', 'Incremental líquido'], C.map(x => [nm(x), un(x.lb), un(x.qv), un(x.ant), sig(x.liq)]))) : '')
    };
  },
  frete(v) {
    const piso = opc(v.piso);
    const r = Motor.frete({ p: v.p, canal: +v.canal }), L = r.linhas;
    if (!(r.n > 0)) return erro('Não há pedidos no período.');
    const fx = k => { const z = L.filter(x => x.faixa === k); return { n: z.reduce((s, x) => s + x.n, 0), sem: z.reduce((s, x) => s + x.sem, 0), fre: z.reduce((s, x) => s + x.fre, 0), val: z.reduce((s, x) => s + x.val, 0), de: Math.min(...z.map(x => x.de)), ate: Math.max(...z.map(x => x.ate)) }; };
    const F = [1, 2, 3, 4].map(fx), nome = (x, k) => `${k + 1}ª faixa, ${mon(x.de)} a ${mon(x.ate)}`;
    return {
      res: resumo('Frete por faixa de pedido', `${un(r.sem)} de ${un(r.n)}`, `pedidos ficam sem frete cobrado, ${nPer(v.p)}`, [
        ['Frete cobrado dos clientes', `${mon(r.fre)}, ${pc(100 * r.fre / r.val)} do valor dos pedidos`]]),
      det: caixa('Frete cobrado, em % do valor dos pedidos de cada faixa', chart({ y: 'v', d: F.map((x, k) => [`${k + 1}ª faixa`, 100 * x.fre / x.val, pc(100 * x.fre / x.val)]) }) + nota(`Cada faixa tem ${un(r.n / 4)} pedidos, em média, e cada lote do e-commerce conta como um pedido. ` + F.map((x, k) => nome(x, k)).join('. ') + '.')) +
        caixa('Pedidos sem frete cobrado, em % dos pedidos de cada faixa', chart({ y: 'v', d: F.map((x, k) => [`${k + 1}ª faixa`, 100 * x.sem / x.n, pc(100 * x.sem / x.n, 0)]) })) +
        caixa('Por região e faixa', tbl(['Região e faixa', 'Pedidos', 'Sem frete cobrado', 'Frete médio cobrado'], L.map(x => [`${x.regiao}, ${x.faixa}ª faixa`, un(x.n), un(x.sem), mon(x.medio)]), 2)) +
        (piso === null ? '' : caixa('Pedido abaixo de ' + mon(piso), `<div class="ans">${REGRA_FRETE}</div>`))
    };
  },
  cli(v) {
    const lim = opc(v.limite);
    const r = Motor.clientes({ p: v.p, ordem: v.ordem, canal: +v.canal, limite: lim === null ? undefined : lim }), L = r.linhas;
    const big = r.nNeg > 0 ? `${un(r.nNeg)} ${r.nNeg === 1 ? 'cliente fica negativo' : 'clientes ficam negativos'}` : 'Nenhum cliente fica negativo', bigl = r.nNeg > 0 ? `depois do custo de servir, e perdem ${mon(-r.negSoma)} juntos, ${nPer(v.p)}` : `depois do custo de servir, ${nPer(v.p)}`;
    return {
      res: resumo('Lucro de contribuição depois do custo de servir, por cliente', big, bigl, [
        ['Lucro de contribuição depois do custo de servir', `${mon(r.lucro)}, em ${pl(r.n, 'cliente', 'clientes')}`], ['Receita líquida', mon(r.rl)]].concat(lim !== null ? [[`Clientes abaixo de ${mon(lim)} de lucro de contribuição depois do custo de servir`, `${un(r.nAbaixo)} de ${un(r.n)}`]] : [])),
      det: caixa(`Os 10 ${v.ordem === 'piores' ? 'piores' : 'melhores'} clientes, lucro de contribuição depois do custo de servir em R$ mil`, chart({ y: 'hd', d: L.map(x => [x.k, x.lucro, monMil(x.lucro)]) })) +
        caixa('Em números', tbl(['Cliente', 'Receita líquida', 'Lucro de contribuição depois do custo de servir', 'Lucro de contribuição depois do custo de servir, sobre a receita líquida'], L.map(x => [x.k, mon(x.rl), mon(x.lucro), pc(x.pct)]), 2) + nota('As vendas da loja online vêm em lotes e entram em um só cliente.')) +
        (lim === null ? '' : caixa('Como decidir', `<div class="ans">${REGRA_CLI}</div>`))
    };
  },
  prod(v) {
    const lim = opc(v.limite);
    const r = Motor.produto({ p: v.p, canal: +v.canal, limite: lim === null ? undefined : lim }), L = r.linhas, mel = L[0], pior = L[L.length - 1], dao = L.length - r.nNeg;
    return {
      res: resumo('Rentabilidade por produto', `${un(dao)} de ${un(L.length)}`, `${dao === 1 ? 'produto dá' : 'produtos dão'} lucro de contribuição depois do custo de servir, ${nPer(v.p)}`, [
        ['Mais rentável', `${mel.k}, ${pc(mel.pct)}`], ['Menos rentável', `${pior.k}, ${pc(pior.pct)}`], ['Lucro de contribuição depois do custo de servir, sobre a receita líquida', pc(100 * r.lucro / r.rl)]].concat(lim !== null ? [[`Produtos abaixo de ${mon(lim)} de lucro de contribuição depois do custo de servir`, `${un(r.nAbaixo)} de ${un(L.length)}`]] : [])),
      det: caixa('Lucro de contribuição depois do custo de servir, em % da receita líquida', chart({ y: 'hd', d: L.slice().sort((a, b) => b.pct - a.pct).map(x => [x.k, x.pct, pc(x.pct)]) })) +
        caixa('Em números', tbl(['Item', 'Receita líquida', 'Custo de servir sobre a receita líquida', 'Lucro de contribuição depois do custo de servir, sobre a receita líquida'], L.map(x => [x.k, mon(x.rl), pc(100 * x.cs / x.rl), pc(x.pct)]))) +
        (lim === null ? '' : caixa('Como decidir', `<div class="ans">${REGRA_PROD}</div>`))
    };
  },
  canal(v) {
    const lim = opc(v.limite);
    const r = Motor.canais({ p: v.p, canal: +v.canal, limite: lim === null ? undefined : lim }), L = r.linhas, mn = L[0], mx = L[L.length - 1], um = r.nDef === 1;
    const big = r.nDef === 0 ? 'Nenhum canal' : `${un(r.nDef)} de ${pl(L.length, 'canal', 'canais')}`;
    const bigl = r.nDef === 0 ? `fica negativo depois do custo de servir, ${nPer(v.p)}` : `${um ? 'fica deficitário' : 'ficam deficitários'} depois do custo de servir, ${nPer(v.p)}`;
    const li = [['Menor lucro de contribuição depois do custo de servir', `${mn.k}, ${pc(mn.pct)}`], ['Maior lucro de contribuição depois do custo de servir', `${mx.k}, ${pc(mx.pct)}`], ['Lucro de contribuição depois do custo de servir', `${mon(r.lucro)}, ${pc(100 * r.lucro / r.rl)} da receita líquida`]];
    if (lim !== null) li.push([`Canais abaixo de ${mon(lim)} de lucro de contribuição depois do custo de servir`, `${un(r.nAbaixo)} de ${un(L.length)}`]);
    return {
      res: resumo('Canal deficitário', big, bigl, li),
      det: caixa('Lucro de contribuição depois do custo de servir, em % da receita líquida', chart({ y: 'hd', d: L.map(x => [x.k + (x.sit === 'deficitário' ? ' (deficitário)' : x.abaixo && lim !== null ? ' (abaixo do limite)' : ''), x.pct, pc(x.pct)]) })) +
        caixa('Em números', tbl(['Canal', 'Receita líquida', 'Custo de servir sobre a receita líquida', 'Lucro de contribuição depois do custo de servir, em R$ e sobre a receita líquida'], L.map(x => [x.k, mon(x.rl), pc(100 * x.cs / x.rl), `${mon(x.lucro)}, ${pc(x.pct)}`]))) +
        (lim === null ? '' : caixa('Como decidir', `<div class="ans">${REGRA_CANAL}</div>`))
    };
  },
  cs(v) {
    const lim = opc(v.limite);
    const r = Motor.custoServir({ p: v.p, corte: v.corte, canal: +v.canal }), t = r.total, ped = v.corte === 'pedido', Lt = ped ? r.linhas : r.linhas.slice().sort((a, b) => b.cs / b.rl - a.cs / a.rl), L = ped ? Lt.slice(0, 10) : Lt, pu = x => 100 * x.cs / x.rl, nm = x => ped ? pedNome(x.k) : x.k;
    return {
      res: resumo('Custo de servir', mon(t.cs), `${pc(100 * t.cs / t.rl)} da receita líquida, ${nPer(v.p)}`, [
        ['Receita líquida', mon(t.rl)]]),
      det: caixa(ped ? 'Os 10 maiores custos de servir por pedido, em R$ mil' : 'Custo de servir, em % da receita líquida', chart({ y: 'h', d: L.map(x => [nm(x), ped ? x.cs : pu(x), ped ? monMil(x.cs) : pc(pu(x))]) }) + (ped ? nota(`O gráfico mostra os 10 maiores. A tabela traz os ${un(Lt.length)} pedidos de maior custo, entre ${un(r.nGrupos)} no período. Cada lote do e-commerce conta como um pedido.`) : '')) +
        caixa('Em números', tbl([ped ? 'Pedido ou lote' : 'Item', 'Receita líquida', 'Custo de servir', 'Custo de servir sobre a receita líquida'], Lt.map(x => [nm(x), mon(x.rl), mon(x.cs), pc(pu(x))]), 2)) +
        (lim === null ? '' : caixa('Como decidir', `<div class="ans">${REGRA_CS_DEC}</div>`))
    };
  },
  alerta(v) {
    const jan = num(v.janela), pers = num(v.persistencia), dias = num(v.dias);
    if (!(Number.isInteger(DB.ref.periodo_dias_max) && DB.ref.periodo_dias_max > 0)) return { res: '<div class="lab">Período máximo indisponível</div><div class="ans">Os dados guardados neste aparelho não trazem o período máximo do alerta de cliente, que é regra da Ada, e eu não calculo sem ele. As outras análises abrem normalmente. Abra o app de novo com conexão para carregar os dados atualizados.</div>', det: '' }; /* o período máximo é regra da Ada e vem só do pacote de dados, sem valor de reserva no código */ if (!intPos(dias, 1, DB.ref.periodo_dias_max)) return erro(`Informe de 1 a ${un(DB.ref.periodo_dias_max)} dias de período, em número inteiro.`);
    const r = Motor.alertaCliente({ janela: jan, persistencia: pers, dias, canal: +v.canal, ate: DB.meta.referencia }), L = r.linhas, ult = corteDia(), dcn = +v.canal >= 0 ? `do canal ${Motor.M.dd.canal[+v.canal]} ` : '', per = `de ${dtbr(new Date((ult - dias + 1) * 864e5).toISOString().slice(0, 10))} a ${dtbr(new Date(ult * 864e5).toISOString().slice(0, 10))}`;
    const res = resumo('Alerta de cliente deficitário', L.length ? pl(L.length, 'cliente', 'clientes') : 'Nenhum cliente', r.nTodos === 0 ? `${dcn}com venda no período analisado` : `${L.length === 1 || !L.length ? 'fica negativo' : 'ficam negativos'} em ${pl(pers, 'janela', 'janelas')} de ${pl(jan, 'mês', 'meses')} ${pers === 1 ? 'seguida' : 'seguidas'} até a data de corte da base`, [['Clientes avaliados', un(r.nTodos)], ['Período analisado', `${per}, ${pl(dias, 'dia', 'dias')}`], ['Janelas', `de ${pl(jan, 'mês', 'meses')}, móveis mês a mês dentro do período`]]);
    if (!r.nTodos) return { res, det: vazio('ok', `Nenhum cliente ${dcn}comprou no período ${per}, e por isso não há o que avaliar. Aumente o período para incluir meses com venda.`) };
    if (!L.length) return { res, det: vazio('ok', 'Nenhum cliente ficou negativo em janelas seguidas. Reduza as janelas seguidas para ver quem chega perto.') };
    return {
      res, det: caixa('Lucro de contribuição depois do custo de servir na última janela, em R$ mil', chart({ y: 'hd', d: L.map(x => [x.nome, x.ultima, monMil(x.ultima)]) })) +
        caixa('Em números', tbl(['Cliente', 'Janelas negativas seguidas', 'Lucro de contribuição depois do custo de servir na última janela'], L.map(x => [x.nome, un(x.n), mon(x.ultima)]), 2))
    };
  },
  orc(v) {
    const ate = Math.round(num(v.ate)), tol = opc(v.tol), verde = num(v.verde), O = DB.orc;
    if (!(ate >= 1 && ate <= O.n_real)) return erro('Informe o mês do acumulado.');
    if (!faixaOk('N_LIMIAR_VERDE_ATINGIMENTO', verde)) return recusa('orc', faixaMsg('N_LIMIAR_VERDE_ATINGIMENTO', verde));
    if (tol !== null && !faixaOk('N_TOLERANCIA_FAROL_AMARELO', tol)) return recusa('orc', faixaMsg('N_TOLERANCIA_FAROL_AMARELO', tol));
    const r = Motor.orcado({ ate, tol: tol === null ? null : tol / 100, verde: verde / 100, orc: O.contas }), L = r.linhas, rl = L[0], eb = L.find(x => x.n === 'EBITDA'), rest = 12 - ate;
    const fav = x => O.contas.find(c => c.n === x.n).s * x.dev, favp = x => 100 * fav(x) / Math.abs(x.orc);
    const corf = { verde: ['g', 'Verde'], amarelo: ['y', 'Amarelo'], vermelho: ['r', 'Vermelho'] };
    const ritmo = x => x.ritmo === null ? '' : `, ritmo necessário de ${mon(x.ritmo)} por mês nos ${rest} ${rest === 1 ? 'mês restante' : 'meses restantes'}`;
    return {
      res: resumo('Receita líquida contra o orçado', sig(rl.rel), `a receita líquida de janeiro a ${MESF[ate - 1]} de 2026 contra o orçado, ${mon(rl.real)} contra ${mon(rl.orc)}`, [
        ['EBITDA contra o orçado', `${sig(eb.rel)}, ${mon(eb.real)} contra ${mon(eb.orc)}`],
        ['Receita líquida a realizar para fechar o orçado do ano', mon(rl.areal)],
        ['Ritmo necessário de receita líquida', rl.ritmo === null ? 'sem meses restantes no ano' : `${mon(rl.ritmo)} por mês, em ${rest} ${rest === 1 ? 'mês' : 'meses'}`]]),
      det: caixa('Desvio favorável em % do orçado, negativo quando desfavorável', chart({ y: 'hd', d: L.map(x => [x.n, favp(x), sig(favp(x))]) })) +
        caixa('Farol de cada linha', `<div class="fol">${L.map(x => { const f = corf[x.far]; return `<div class="fi"><div class="fh"><b>${x.n}</b><span class="fs ${f[0]}"><i class="fl ${f[0]}"></i>${f[1]}, ${sig(favp(x))}</span></div><small>Realizado ${mon(x.real)}, orçado ${mon(x.orc)}. A realizar ${mon(x.areal)}${ritmo(x)}</small></div>`; }).join('')}</div>${nota(tol === null ? `Atingimento de ${pcv(verde)} ou mais da meta é verde, e abaixo disso é vermelho. Para ter o amarelo, falta a faixa abaixo do limiar do verde em que o farol é amarelo, que a empresa define. Os custos aparecem em valores positivos.` : `Atingimento de ${pcv(verde)} ou mais da meta é verde, e até ${pcv(tol)} abaixo disso é amarelo. Abaixo é vermelho. Os custos aparecem em valores positivos.`)}`)
    };
  }
};

/* ---------- análises 4, 101, 102, 103 e 104 recalculadas no aparelho ---------- */
/* As 101 a 104 têm consulta da Ada, mantêm o bloco fixo e ganham um bloco de recálculo, porque a conta da Ada com o período padrão dela mostra outro recorte. A 4 não tem consulta na Ada e passa a ser calculada
   pela conta do motor do app, a mesma do desvio contra o orçado, que reproduz o texto dela. Qual é o caso de cada uma vem do pacote, em DB.recalc.modo, e os padrões da Ada (período, limite de produtos, cortes de quartil) também. O app não guarda nenhum deles. */
const PA = {}; let DEFPA = {};
const DATA_ISO = /^\d{4}-\d{2}-\d{2}$/, MES_ISO = /^\d{4}-\d{2}$/;
const mesRot = ym => MESF[+ym.slice(5, 7) - 1].slice(0, 3) + '/' + ym.slice(2, 4);
const mesNome = ym => MESF[+ym.slice(5, 7) - 1] + ' de ' + ym.slice(0, 4);
const preco = v => 'R$' + NB + br(v, 2);
const pcn = v => (v === null ? 'sem valor' : pc(v));
const milD = v => 'R$' + NB + br(v / 1e3, 1) + NB + 'mil';
const ni = x => (x === null ? 'sem valor' : br(x, 2));
/* três algarismos significativos, como o texto fixo da análise 4 escreve o orçado do ano cheio */
const sig3 = x => br(x, Math.max(0, 2 - Math.floor(Math.log10(Math.abs(x)))));
const RC_MODO = id => (DB && DB.recalc && DB.recalc.modo && Object.prototype.hasOwnProperty.call(DB.recalc.modo, String(id)) ? DB.recalc.modo[String(id)] : '');
/* devolve '' se a análise não recalcula neste pacote, 'calculada' ou 'bloco' se recalcula. Pacote sem os dados do recálculo ou motor sem a conta, como numa cópia guardada de instalação anterior, fica com o bloco fixo */
const CONTA_MOTOR = { 4: 'orcado', 101: 'bandaPreco', 102: 'indEbit', 103: 'indMargens', 104: 'indVariacaoEbit' };
function recalcModo(id) {
  const R = DB && DB.recalc, m = RC_MODO(id);
  if (!R || !m || typeof Motor !== 'object' || typeof Motor[CONTA_MOTOR[id]] !== 'function') return '';
  if (id === 4) return m === 'calculada' && DB.orc && Array.isArray(DB.orc.contas) && DB.orc.contas.length && Number.isInteger(DB.orc.n_real) && DB.orc.n_real >= 1 ? m : '';
  if (id === 101) { const b = R.banda; return m === 'bloco' && b && DATA_ISO.test(b.de) && DATA_ISO.test(b.ate) && DATA_ISO.test(b.base_de) && DATA_ISO.test(b.base_ate) && Number.isInteger(b.limite) && b.limite >= 1 && Array.isArray(b.quartis) && b.quartis.length === 2 ? m : ''; }
  if (id >= 102 && id <= 104) { const i = R.ind; return m === 'bloco' && i && MES_ISO.test(i.mes_de) && MES_ISO.test(i.mes_ate) && Number.isInteger(i.meses_padrao) && Array.isArray(i.linhas) && i.linhas.length ? m : ''; }
  return '';
}
function iniciaPA() {
  Object.keys(PA).forEach(k => delete PA[k]);
  if (recalcModo(4)) PA[4] = { ate: String(DB.orc.n_real) };
  if (recalcModo(101)) PA[101] = { de: DB.recalc.banda.de, ate: DB.recalc.banda.ate, canal: '-1' };
  [102, 103, 104].forEach(id => { if (recalcModo(id)) PA[id] = { mesDe: DB.recalc.ind.mes_de, mesAte: DB.recalc.ind.mes_ate, unidade: '' }; });
  DEFPA = JSON.parse(JSON.stringify(PA));
}
const mesesInd = () => [...new Set(DB.recalc.ind.linhas.map(r => r.mes))].sort();
const unidadesInd = () => [...new Set(DB.recalc.ind.linhas.map(r => r.unidade))].sort();
const selA = (id, f, rot, ops, v) => `<div class="fld"><label for="a-${f}">${rot}</label><div class="inp"><select id="a-${f}" onchange="aset(${id},'${f}',this.value)">${ops.map(o => `<option value="${esc(o[0])}" ${String(v) === o[0] ? 'selected' : ''}>${o[1]}</option>`).join('')}</select></div></div>`;
const diaA = (id, f, rot, v, mn, mx) => `<div class="fld"><label for="a-${f}">${rot}</label><div class="inp"><input id="a-${f}" type="date" min="${mn}" max="${mx}" value="${esc(v)}" onchange="aset(${id},'${f}',this.value)"></div></div>`;
function paramsA(id) {
  const v = PA[id], R = DB.recalc;
  if (id === 4) return `<div class="box"><div class="lab">Seus parâmetros</div>${selA(4, 'ate', 'Acumulado até o mês', Array.from({ length: DB.orc.n_real }, (_, i) => [String(i + 1), 'Até ' + MESF[i]]).reverse(), v.ate)}<p class="hint" style="margin:0">O desvio é o realizado menos o orçado, acumulado de janeiro até o mês escolhido.</p></div>`;
  if (id === 101) return `<div class="box"><div class="lab">Seus parâmetros</div>${diaA(101, 'de', 'Data inicial', v.de, R.banda.base_de, R.banda.base_ate)}${diaA(101, 'ate', 'Data final', v.ate, R.banda.base_de, R.banda.base_ate)}${selA(101, 'canal', 'Canal', [['-1', 'Todos os canais']].concat(MOTOR_OK ? Motor.M.dd.canal.map((c, i) => [String(i), c]) : []), v.canal)}<p class="hint" style="margin:0">Quando você não pede outro período, a Ada usa o mês corrente. Nesta demonstração os dados vão até ${dtbr(DB.meta.referencia)}, e o mês corrente vai de ${dtbr(R.banda.de)} a ${dtbr(R.banda.ate)}.</p></div>`;
  const ms = mesesInd().map(m => [m, mesNome(m)]), us = unidadesInd();
  return `<div class="box"><div class="lab">Seus parâmetros</div>${selA(id, 'mesDe', 'Mês inicial', ms, v.mesDe)}${selA(id, 'mesAte', 'Mês final', ms, v.mesAte)}${us.length > 1 ? selA(id, 'unidade', 'Unidade', [['', 'Todas as unidades']].concat(us.map(u => [u, u])), v.unidade) : ''}<p class="hint" style="margin:0">Quando você não pede outro período, a Ada usa os últimos ${un(R.ind.meses_padrao)} meses completos, de ${mesRot(R.ind.mes_de)} a ${mesRot(R.ind.mes_ate)}.</p></div>`;
}
/* o esqueleto que o detalhe da análise leva, com os pontos onde o recálculo escreve */
function skelA(id) {
  if (recalcModo(id) === 'calculada') return '<div id="rcres"></div><div id="rcpar"></div><div id="rcdet"></div>';
  const R = DB.recalc, ind = id !== 101, ref = DB.meta.referencia;
  const txt = ind ? `O bloco de cima não muda e mostra os ${un(mesesInd().length)} meses de dados. O bloco de baixo você ajusta. Ele abre nos últimos ${un(R.ind.meses_padrao)} meses completos, o período que a Ada usa para ${CALC_NOME[id]} quando você não pede outro.`
    : `O bloco de cima não muda e mostra janeiro a ${MESF[+ref.slice(5, 7) - 1]} de ${ref.slice(0, 4)}, com todos os canais. O bloco de baixo você ajusta, escolhendo o período e o canal. Ele abre no mês mais recente e traz até ${un(R.banda.limite)} produtos, os de mais unidades vendidas.`;
  return `<div class="box"><div class="lab">Recálculo pela conta da Ada</div><div class="ans">${txt}</div></div><div class="result" id="rcres"></div><div id="rcpar"></div><div id="rcdet"></div>`;
}
const CALC_NOME = { 102: 'EBIT por mês', 103: 'margens sobre a receita líquida', 104: 'variação do EBIT' };
const arqsA = (de, ate, DDm) => { const f = []; for (let y = Math.max(+de.slice(0, 4), +DDm.ym[0].slice(0, 4)); y <= Math.min(+ate.slice(0, 4), +DDm.ym[DDm.ym.length - 1].slice(0, 4)); y++) f.push(`Vendas_${y}.xlsx`); return f; };
const caixaArq = fs => caixa('De onde vem o recálculo', `<div class="files">${fs.map(f => `<span class="file">${ic('file')}${f}</span>`).join('')}</div>`);
const rotLinha = r => mesRot(r.mes) + (r.unidade ? ', ' + r.unidade : '');
const linhasInd = (f, v) => {
  /* a Ada, quando o mês final vem antes do inicial, usa o inicial como final */
  const mesAte = v.mesAte < v.mesDe ? v.mesDe : v.mesAte;
  return Motor[f]({ linhas: DB.recalc.ind.linhas, mesDe: v.mesDe, mesAte, unidade: v.unidade }).linhas;
};
const avisoMes = v => (v.mesAte < v.mesDe ? nota('O mês final é anterior ao inicial, e a Ada usa o mês inicial como final.') : '');
const falhaA = (id, t) => (id === 4 ? caixa('Confira os números', `<div class="ans">${t}</div>`) : erro(t).res);
const semMes = (t, v) => ({ res: resumo(t, 'Nenhum mês', 'com dado no período e na unidade escolhidos'), det: vazio('ok', 'Não há indicadores financeiros no período e na unidade escolhidos.') + avisoMes(v) });
const RCA = {
  4(v) {
    const ate = Math.round(num(v.ate)), O = DB.orc;
    if (!(ate >= 1 && ate <= O.n_real)) return { res: falhaA(4, 'Informe o mês do acumulado.'), det: '' };
    /* o farol não aparece nesta análise, e o limiar e a faixa vêm do pacote só porque a conta da Ada os recebe */
    const vd = DB.par.N_LIMIAR_VERDE_ATINGIMENTO, tl = DB.par.N_TOLERANCIA_FAROL_AMARELO;
    const L = Motor.orcado({ ate, tol: tl && tl.v !== undefined ? tl.v / 100 : null, verde: vd && vd.v !== undefined ? vd.v / 100 : undefined, orc: O.contas }).linhas;
    const rl = L.find(x => x.n === 'Receita líquida'), eb = L.find(x => x.n === 'EBITDA'), ano = n => O.contas.find(c => c.n === n).o.reduce((t, x) => t + x, 0);
    const mi = x => 'R$ ' + br(x / 1e6, 2) + ' mi', lado = x => (x.rel < 0 ? 'abaixo' : 'acima'), mes = MESF[ate - 1];
    const k = `${pc(Math.abs(rl.rel))} ${lado(rl)}`, kl = `receita líquida realizada contra a orçada, até ${mes}`;
    const r = `Até ${mes} a receita líquida foi de ${mi(rl.real)} contra ${mi(rl.orc)} orçados, ${pc(Math.abs(rl.rel))} ${lado(rl)}. O EBITDA foi de ${mi(eb.real)} contra ${mi(eb.orc)}, ${pc(Math.abs(eb.rel))} ${lado(eb)}. O orçamento do ano cheio é de R$ ${sig3(ano('Receita líquida') / 1e6)} mi de receita líquida e R$ ${sig3(ano('EBITDA') / 1e6)} mi de EBITDA.`;
    const rc = O.contas.find(c => c.n === 'Receita líquida'), m3 = x => Number((x / 1e6).toFixed(3));
    const cs = [{ y: 'h', u: `Realizado como percentual do orçado, até ${mes}`, d: [rl, eb].map(x => [x.n, Number((100 * x.att).toFixed(1)), pc(100 * x.att)]), max: 100 },
      { y: 'g', u: `Receita líquida orçada e realizada por mês de ${DB.meta.referencia.slice(0, 4)}, em R$ milhões`, x: O.mes.slice(0, ate), fmt: { d: 2, pre: 'R$ ', suf: ' mi' }, s: [{ n: 'Orçado', c: 1, d: rc.o.slice(0, ate).map(m3) }, { n: 'Realizado', c: 0, d: rc.r.slice(0, ate).map(m3) }] }];
    return { res: `<div class="box"><div class="lab">Resposta da Ada</div><div class="big val">${k}</div><div class="bigl">${kl}</div><div class="ans">${r}</div></div>`, det: cs.map(c => `<div class="box"><div class="lab">${c.u}</div>${chart(c)}</div>`).join('') };
  },
  101(v) {
    const B = DB.recalc.banda;
    if (!DATA_ISO.test(v.de || '') || !DATA_ISO.test(v.ate || '')) return { res: resumo('Dispersão do preço líquido', 'Informe o período', 'a data inicial e a data final'), det: '' };
    /* a Ada, quando a data final vem antes da inicial, usa a inicial como final */
    const ate = v.ate < v.de ? v.de : v.ate, cn = +v.canal, dcn = cn >= 0 ? ` do canal ${Motor.M.dd.canal[cn]}` : '';
    if (!(cn === -1 || (Number.isInteger(cn) && cn >= 0 && cn < Motor.M.dd.canal.length))) return { res: resumo('Dispersão do preço líquido', 'Escolha o canal', 'um canal da lista ou todos os canais'), det: '' };
    const r = Motor.bandaPreco({ de: v.de, ate, canal: cn, limite: B.limite, quartis: B.quartis }), L = r.linhas, ar = caixaArq(arqsA(v.de, ate, Motor.M.dd));
    const aviso = ate !== v.ate ? nota('A data final é anterior à inicial, e a Ada usa a data inicial como final.') : '';
    if (!L.length) return { res: resumo('Dispersão do preço líquido', 'Nenhum produto', `com venda${dcn} de ${dtbr(v.de)} a ${dtbr(ate)}`), det: vazio('ok', `Nenhum produto teve venda${dcn} de ${dtbr(v.de)} a ${dtbr(ate)}. Escolha outro período.`) + aviso + ar };
    const ca = L.filter(x => x.amplitude !== null), maxA = ca.slice().sort((a, b) => b.amplitude - a.amplitude || (a.k < b.k ? -1 : a.k > b.k ? 1 : 0))[0], cr = L.filter(x => x.razao !== null), maxR = cr.slice().sort((a, b) => b.razao - a.razao || (a.k < b.k ? -1 : a.k > b.k ? 1 : 0))[0];
    const us = [];
    /* empate no valor que a tela mostra, com duas casas, não elege um produto */
    const nA = maxA ? ca.filter(x => br(x.amplitude) === br(maxA.amplitude)).length : 0, nR = maxR ? cr.filter(x => br(x.razao) === br(maxR.razao)).length : 0;
    if (maxA) us.push(['Maior amplitude da lista', nA > 1 ? `${br(maxA.amplitude)} vezes, empate entre ${un(nA)} produtos` : `${maxA.k}, ${br(maxA.amplitude)} vezes`]);
    if (maxR) us.push(['Maior razão de quartis da lista', nR > 1 ? `${br(maxR.razao)}, empate entre ${un(nR)} produtos` : `${maxR.k}, ${br(maxR.razao)}`]);
    if (r.restantes > 0) us.push(['Produtos que ficaram fora da lista', un(r.restantes)]);
    return {
      res: resumo('Dispersão do preço líquido, recalculada', pl(r.nProdutos, 'produto', 'produtos'), `com venda${dcn} de ${dtbr(v.de)} a ${dtbr(ate)}`, us),
      det: (ca.length ? caixa('Maior preço líquido dividido pelo menor, por produto', chart({ y: 'h', d: ca.map(x => [x.k, x.amplitude, br(x.amplitude)]) })) : '') +
        caixa('Em números', tbl(['Produto', 'Unidades', 'Preço líquido médio', 'Desvio padrão', 'Do primeiro ao terceiro quartil', 'Do mínimo ao máximo', 'Amplitude', 'Razão de quartis'],
          L.map(x => [x.k, un(x.unidades), preco(x.medio), preco(x.desvio), `${preco(x.q1)} a ${preco(x.q3)}`, `${preco(x.min)} a ${preco(x.max)}`, x.amplitude === null ? 'sem valor' : br(x.amplitude) + ' vezes', ni(x.razao)]), 2) +
          nota(`A lista traz até ${un(B.limite)} produtos, ordenados por unidades. O preço líquido é o valor do item menos o desconto, dividido pela quantidade. Nas vendas desta demonstração o desconto já está no preço do item.`)) + aviso + ar
    };
  },
  102(v) {
    const L = linhasInd('indEbit', v); if (!L.length) return semMes('EBIT por mês', v);
    const x = L[L.length - 1], lab = mesNome(x.mes) + (x.unidade ? ', ' + x.unidade : '');
    return {
      res: resumo('EBIT por mês, recalculado', mon(x.ebit), `de EBIT em ${lab}`, [['Receita líquida', mon(x.rl)], ['Lucro bruto', mon(x.lb)], ['Despesas operacionais', mon(x.desp)]]),
      det: caixa('EBIT mês a mês, em R$ mil', chart({ y: 'l', u: 'EBIT mês a mês, em R$ mil', x: L.map(rotLinha), fmt: { d: 0, pre: 'R$ ', suf: ' mil' }, zero: true, s: [{ n: 'EBIT', c: 0, d: L.map(r => Math.round(r.ebit / 1e3)) }] })) +
        caixa('Em números', tbl(['Mês', 'Receita líquida', 'Lucro bruto', 'Despesas operacionais', 'EBIT'], L.slice().reverse().map(r => [rotLinha(r), mon(r.rl), mon(r.lb), mon(r.desp), mon(r.ebit)]), 4)) + avisoMes(v)
    };
  },
  103(v) {
    const L = linhasInd('indMargens', v); if (!L.length) return semMes('Margens sobre a receita líquida', v);
    const x = L[L.length - 1], lab = mesNome(x.mes) + (x.unidade ? ', ' + x.unidade : '');
    return {
      res: resumo('Margens sobre a receita líquida, recalculadas', pcn(x.mebit), `de margem EBIT em ${lab}`, [['Margem bruta', pcn(x.mb)], ['Custo dos produtos vendidos sobre a receita líquida', pcn(x.cmv)], ['Despesas operacionais sobre a receita líquida', pcn(x.desp)]]),
      det: caixa('Margem bruta e margem EBIT mês a mês', chart({ y: 'l', u: 'Margem bruta e margem EBIT mês a mês', x: L.map(rotLinha), fmt: { d: 1, pre: '', suf: '%' }, zero: true,
        s: [{ n: 'Margem bruta', c: 1, d: L.map(r => r.mb) }, { n: 'Margem EBIT', c: 0, d: L.map(r => r.mebit) }] })) +
        caixa('Em números', tbl(['Mês', 'Receita líquida', 'Margem bruta', 'Custo dos produtos vendidos sobre a receita líquida', 'Despesas operacionais sobre a receita líquida', 'Margem EBIT'],
          L.slice().reverse().map(r => [rotLinha(r), mon(r.rl), pcn(r.mb), pcn(r.cmv), pcn(r.desp), pcn(r.mebit)]), 5)) + avisoMes(v)
    };
  },
  104(v) {
    const L = linhasInd('indVariacaoEbit', v); if (!L.length) return semMes('Variação do EBIT', v);
    const x = L[L.length - 1], lab = mesNome(x.mes) + (x.unidade ? ', ' + x.unidade : '');
    return {
      res: resumo('Variação do EBIT, recalculada', milD(x.variacao), `a mais de EBIT para cada 1% a mais de receita líquida, em ${lab}`, [['EBIT', mon(x.ebit)], ['Receita líquida', mon(x.rl)], ['Margem bruta', pcn(x.mb)]]),
      det: caixa('EBIT a mais para cada 1% de receita líquida, em R$ mil', chart({ y: 'l', u: 'EBIT a mais para cada 1% de receita líquida, em R$ mil', x: L.map(rotLinha), fmt: { d: 1, pre: 'R$ ', suf: ' mil' }, zero: true,
        s: [{ n: 'Variação do EBIT', c: 0, d: L.map(r => Number((r.variacao / 1e3).toFixed(1))) }] })) +
        caixa('Em números', tbl(['Mês', 'Receita líquida', 'Margem bruta', 'EBIT', 'Variação do EBIT por 1% de receita líquida'], L.slice().reverse().map(r => [rotLinha(r), mon(r.rl), pcn(r.mb), mon(r.ebit), milD(r.variacao)]), 4)) + avisoMes(v)
    };
  }
};
/* pinta o recálculo da análise. Com refaz, escreve também os campos, que só se escrevem uma vez para não perder o foco */
function recalcA(id, refaz) {
  if (!recalcModo(id) || !PA[id]) return;
  if (refaz) { const p = $('#rcpar'); if (p) p.innerHTML = paramsA(id); }
  if (id === 101 && !MOTOR_OK) { const r = $('#rcres'); r.innerHTML = `<div class="lab">Vendas indisponíveis</div><div class="ans">Não foi possível carregar as vendas da ${DB.meta.curto}. As análises abrem normalmente. Verifique a conexão e abra o app de novo para usar o recálculo.</div>`; $('#rcdet').innerHTML = ''; return; }
  let r; try { r = RCA[id](PA[id]); } catch (e) { r = { res: falhaA(id, 'Não foi possível calcular com esses números.'), det: '' }; }
  $('#rcres').innerHTML = nbn(r.res); $('#rcdet').innerHTML = nbn(r.det);
  ligaFiguras();
}
function aset(id, f, v) { if (!PA[id]) return; PA[id][f] = v; recalcA(id, false); }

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
  Object.keys(CALC).forEach(k => { const c = CALC[k]; it.push({ r: 'm/' + k, s: c.n, p: c.sub, i: c.i, x: norm(c.n + ' ' + c.sub + ' ' + c.kw + ' metodo calcula simulacao'), forte: norm(c.n + ' ' + c.kw) }); });
  it.push({ r: 'bench', s: 'Benchmarks do setor', p: 'A ' + DB.meta.curto + ' contra o setor, demonstração', i: 'ruler', x: norm('benchmarks do setor mercado comparacao quartil mediana concorrentes pares demonstracao'), forte: norm('benchmarks do setor') });
  DB.bench.ind.forEach(x => it.push({ r: 'bench', s: x.n, p: 'Benchmark do setor, demonstração', i: 'ruler', x: norm(x.n + ' ' + x.g + ' benchmark setor quartil mediana demonstracao'), forte: norm(x.n) }));
  it.push({ r: 'noticias', s: 'Notícias do setor', p: 'Com a leitura para a ' + DB.meta.curto + ', demonstração', i: 'news', x: norm('noticias do setor mercado alimentos naturais snacks demonstracao'), forte: norm('noticias do setor') });
  DB.noticias.forEach(n => it.push({ r: 'noticias', s: n.h, p: dtbr(n.d) + ', demonstração', i: 'news', x: norm(n.h + ' ' + n.r + ' ' + n.e + ' ' + n.t + ' noticia'), forte: norm(n.h + ' ' + n.t) }));
}
