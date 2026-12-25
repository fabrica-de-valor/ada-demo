/* Ada, app de demonstração da Fábrica de Valor, versão 3. Os dados são de uma empresa fictícia. */
'use strict';

/* ---------- icones ---------- */
const P = {
  home: '<path d="M3 11l9-8 9 8v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
  grid: '<path d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z"/>',
  sliders: '<path d="M4 6h8m5 0h3M4 12h2m5 0h9M4 18h10m5 0h1"/><circle cx="14.5" cy="6" r="2.2"/><circle cx="8.5" cy="12" r="2.2"/><circle cx="16.5" cy="18" r="2.2"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 4-6 8-6s8 2 8 6"/>',
  bell: '<path d="M6 16v-5a6 6 0 1 1 12 0v5l2 2H4z"/><path d="M10 21h4"/>',
  eye: '<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  eyeoff: '<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><path d="M4 4l16 16"/>',
  chev: '<path d="M6 9l6 6 6-6"/>',
  right: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  left: '<path d="M19 12H5M11 6l-6 6 6 6"/>',
  receipt: '<path d="M6 3h12v18l-3-2-3 2-3-2-3 2z"/><path d="M9 8h6M9 12h6"/>',
  bars: '<path d="M5 20V10M12 20V4M19 20v-7"/>',
  box: '<path d="M3 8l9-5 9 5v8l-9 5-9-5z"/><path d="M3 8l9 5 9-5M12 13v8"/>',
  wallet: '<path d="M3 7a2 2 0 0 1 2-2h13v4"/><path d="M3 7v10a2 2 0 0 0 2 2h15V9H5a2 2 0 0 1-2-2z"/><path d="M16 14h1"/>',
  alert: '<path d="M12 3l10 17H2z"/><path d="M12 10v4M12 17h.01"/>',
  lock: '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
  check: '<circle cx="12" cy="12" r="9"/><path d="M8 12l3 3 5-6"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>',
  file: '<path d="M7 3h7l5 5v13H7z"/><path d="M14 3v5h5"/>',
  chat: '<path d="M4 5h16v11H9l-5 4z"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  spark: '<path d="M12 3l2 6 6 2-6 2-2 6-2-6-6-2 6-2z"/>',
  people: '<circle cx="9" cy="8" r="3"/><path d="M3 20c0-3 3-5 6-5s6 2 6 5"/><path d="M16 5a3 3 0 0 1 0 6M18 15c2 .6 3 2 3 5"/>',
  trend: '<path d="M3 17l6-6 4 4 8-8"/><path d="M15 7h6v6"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>',
  send: '<path d="M4 12l16-8-6 16-3-6z"/>',
  tag: '<path d="M3 12V4h8l10 10-8 8z"/><circle cx="7.5" cy="8.5" r="1.3"/>',
  gauge: '<path d="M4 18a9 9 0 1 1 16 0"/><path d="M12 14l4-5"/>',
  down: '<path d="M12 4v12M6 11l6 6 6-6M5 21h14"/>',
  ruler: '<rect x="2.5" y="8" width="19" height="8" rx="1.8"/><path d="M6.5 8v3M10.5 8v4.5M14.5 8v3M18.5 8v4.5"/>',
  news: '<path d="M5 4h11a2 2 0 0 1 2 2v14H7a2 2 0 0 1-2-2z"/><path d="M18 9h2v9a2 2 0 0 1-2 2M8.5 8h6M8.5 12h6M8.5 16h4"/>',
  calc: '<rect x="5" y="3" width="14" height="18" rx="2.5"/><path d="M8.5 7.5h7M9 12h.01M12 12h.01M15 12h.01M9 16h.01M12 16h.01M15 16h.01"/>',
  truck: '<path d="M2.5 6h11v10h-11zM13.5 9h4l3 3.5V16h-7z"/><circle cx="7" cy="17.5" r="1.8"/><circle cx="17" cy="17.5" r="1.8"/>'
};
const ic = (n, st) => `<svg class="i" viewBox="0 0 24 24"${st ? ` style="${st}"` : ''} aria-hidden="true">${P[n]}</svg>`;
const TI = { res: 'trend', com: 'bars', fin: 'wallet', pes: 'people', pre: 'tag', ind: 'gauge' };
const SER = ['var(--s1)', 'var(--s2)', 'var(--s3)'];

/* ---------- estado ---------- */
let DB = null, CFG = {}, T = {}, A = [], instalar = null, navFrente = false;
const S = { profile: 'convidado', nome: '', empresa: '', hide: false, alert: 0, recent: [], sim: 'desc', cur: 0 };
const ROLAGEM = {};
const CHAVE = 'ada_app_v1';   /* a chave continua a da versão 1, para o perfil e o convite já aceitos valerem na versão 3 */
function salva() { try { localStorage.setItem(CHAVE, JSON.stringify({ profile: S.profile, nome: S.nome, empresa: S.empresa, recent: S.recent, hide: S.hide })); } catch (e) { /* sem armazenamento */ } }
function carrega() {
  try { const g = JSON.parse(localStorage.getItem(CHAVE) || '{}'); Object.assign(S, { profile: g.profile, nome: g.nome, empresa: g.empresa, recent: g.recent, hide: g.hide }); } catch (e) { /* estado novo */ }
  /* só há os perfis de convidado e de prospect, e um valor guardado fora deles volta ao convidado */
  if (S.profile !== 'prospect') S.profile = 'convidado';
  S.nome = String(S.nome || ''); S.empresa = String(S.empresa || ''); if (!Array.isArray(S.recent)) S.recent = []; S.hide = !!S.hide;
}

/* ---------- utilitarios ---------- */
const $ = s => document.querySelector(s);
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const br = (n, d = 2) => { const t = n.toLocaleString('pt-BR', { minimumFractionDigits: d, maximumFractionDigits: d }); return /^[-\u2212][0.,]*$/.test(t) ? t.slice(1) : t; };
const rs = n => { const t = br(Math.abs(n)); return (n < 0 && /[1-9]/.test(t) ? '-R$\u00a0' : 'R$\u00a0') + t; };
const fv = (v, f) => v == null ? '' : (f.pre || '') + br(v, f.d) + (f.suf || '');
const num = s => { s = String(s == null ? '' : s).replace(/[R$%\s]/g, ''); if (/^-?\d{1,3}(\.\d{3})+(,\d+)?$/.test(s)) s = s.replace(/\./g, '').replace(',', '.'); else s = s.replace(',', '.'); return /^-?\d+(\.\d+)?$/.test(s) ? parseFloat(s) : null; };
/* valor e unidade nunca se separam na quebra de linha */
const nbn = s => s.replace(/R\$ (?=[-\d])/g, 'R$\u00a0').replace(/(\d) (mil|mi|milhões|milhão|%|p\.p\.)/g, '$1\u00a0$2');
const norm = s => String(s).replace(/\u00a0/g, ' ').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/-/g, '');
const byId = id => A.find(a => a.id === id);
let tt; function toast(m) { const t = $('#toast'); t.textContent = m; t.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => t.classList.remove('on'), 2800); }
function sheet(html) { $('#bs').setAttribute('role', 'dialog'); $('#bs').innerHTML = '<div class="grip"></div>' + html; $('#dim').classList.add('on'); }
function closeSheet() { $('#dim').classList.remove('on'); }
function unb64(s) { s = s.replace(/-/g, '+').replace(/_/g, '/'); while (s.length % 4) s += '='; return decodeURIComponent(escape(atob(s))); }

/* ---------- perfis ---------- */
function perfil() {
  const n = esc(S.nome), e = esc(S.empresa);
  if (S.profile === 'prospect') return { n: n || 'Convidado', e: e || 'Sua empresa', av: (S.nome || 'C').charAt(0).toUpperCase(), hello: `Olá${n ? ', ' + n : ''}`, cta: 'Receba o diagnóstico da sua empresa', b: 'Quero o diagnóstico', d: 'Você entrou pelo convite da Fábrica de Valor e vê as empresas de demonstração.' };
  return { n: n || 'Visitante', e: 'Convidado da demonstração', av: (S.nome || 'V').charAt(0).toUpperCase(), hello: `Olá${n ? ', ' + n : ', visitante'}`, cta: 'Quer ver isso com os números da sua empresa', b: 'Fale com a gente', d: 'Você entrou como convidado e vê as empresas de demonstração.' };
}
/* dois destinos, a Ada para quem quer falar com a Ada, e a pessoa da Fábrica de Valor para quem quer falar com a empresa. Um nunca cai no outro */
function waFdv(texto) { wa(texto, 'whatsapp_fdv'); }
function wa(texto, quem = 'whatsapp') {
  if (!CFG[quem]) return toast(quem === 'whatsapp' ? 'O WhatsApp da Ada ainda não foi configurado neste app' : 'O contato da Fábrica de Valor ainda não foi configurado neste app');
  window.open('https://wa.me/' + CFG[quem] + '?text=' + encodeURIComponent(texto), '_blank', 'noopener');
}
function waPergunta(q) { wa('Olá, Ada. Vi o app de demonstração e quero saber como você ' + (q && q.trim().split(/\s+/).length >= 4 ? 'responde, com os dados da minha empresa, a esta pergunta. ' + q : q ? 'trabalha o tema "' + q.trim() + '" com os dados da minha empresa.' : 'trabalha com os dados da minha empresa.')); }
function waContato() {
  const quem = S.nome ? `Sou ${S.nome}${S.empresa ? ' e falo pela empresa ' + S.empresa : ''}. ` : '';
  waFdv(S.profile === 'prospect' ? `Olá. ${quem}Vi o app de demonstração da Ada e quero o diagnóstico da minha empresa.` : `Olá. ${quem}Vi o app de demonstração da Ada e quero conversar sobre a minha empresa.`);
}

/* ---------- navegacao por endereco ---------- */
const NAV = [['inicio', 'home', 'Início'], ['analises', 'grid', 'Análises'], ['sim', 'sliders', 'Simular'], ['bench', 'ruler', 'Setor'], ['noticias', 'news', 'Notícias'], ['conta', 'user', 'Conta']];
function nav(tela) {
  const ativo = tela === 'a' || tela === 'k' || tela === 'metodos' ? 'analises' : tela === 'm' ? 'sim' : tela;
  $('#nav').innerHTML = NAV.map(([k, i, l]) => `<button class="${ativo === k ? 'on' : ''}" onclick="go('${k}')" aria-label="${l}" title="${l}"${ativo === k ? ' aria-current="page"' : ''}>${ic(i)}<span>${l}</span></button>`).join('');
}
let navInt = 0, MOTOR_OK = false;
const own = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
function go(r) { navFrente = true; navInt++; if (location.hash === '#/' + r) rota(); else location.hash = '#/' + r; }
function open_(id) { go('a/' + id); }
function back() { if (navInt > 0) { navInt--; history.back(); } else go('analises'); }
function rota() {
  if (/^#\/c\//.test(location.hash)) convidado();
  const h = location.hash.replace(/^#\/?/, '') || 'inicio';
  document.body.classList.toggle('hide', !!S.hide);
  const [tela, arg, sub] = h.split('/');
  const antes = document.querySelector('.screen.on');
  if (antes) ROLAGEM[antes.dataset.rota || ''] = antes.scrollTop;
  let alvo = tela;
  if (tela === 'a' && byId(+arg)) { S.cur = +arg; S.recent = [S.cur, ...S.recent.filter(x => x !== S.cur)].slice(0, 2); salva(); detalhe(S.cur); }
  else if (tela === 'sim') { if (own(F, arg)) S.sim = arg; sim(); }
  else if (tela === 'm' && own(CALC, arg)) { S.m = arg; metodoCalc(arg); }
  else if (tela === 'bench') bench();
  else if (tela === 'noticias') noticias();
  else if (tela === 'analises') analises();
  else if (tela === 'metodos') metodos();
  else if (tela === 'k') rotaK(arg, sub);
  else if (tela === 'conta') conta();
  else { alvo = 'inicio'; home(); }
  document.querySelectorAll('.screen').forEach(s => s.classList.remove('on'));
  const el = $('#s-' + alvo); el.classList.add('on'); el.dataset.rota = h;
  el.scrollTop = navFrente ? 0 : (ROLAGEM[h] || 0); navFrente = false;
  closeSheet(); nav(alvo);
}
window.addEventListener('hashchange', rota);

/* ---------- graficos ---------- */
const card = a => `<button class="card" onclick="open_(${a.id})">${foto(FT.a[a.id] || FT.t[a.t])}<h3>${a.s}</h3><p>${a.p}</p></button>`;
const simCard = x => `<button class="card" onclick="go('sim/${x[0]}')">${foto(FT.sim[x[0]])}<h3>${x[1]}</h3><p>${x[2]}</p></button>`;
const mCard = k => { const c = CALC[k]; return `<button class="card" onclick="go('m/${k}')">${foto(FT.m[k])}<h3>${c.n}</h3><p>${c.sub}</p></button>`; };
const SIMS = [['desc', 'Simulação de desconto', 'Quanto vender a mais para manter o lucro de contribuição'], ['alt', 'Alternativas ao desconto', 'Prazo, parcelas, brinde ou frete custam menos'], ['min', 'Preço mínimo', 'O menor preço que você pode praticar']];

let figN = 0; const FIGS = {};
function chart(c) {
  if (c.y === 'v') { const m = Math.max(1e-9, ...c.d.map(x => x[1])); return `<div class="vb">${c.d.map(x => `<div><div class="pl"><span class="val">${x[2]}</span><u style="height:${Math.max(0, x[1] / m * 110).toFixed(1)}px"></u></div><small>${x[0]}</small></div>`).join('')}</div>`; }
  if (c.y === 'h') { const m = c.max || Math.max(1e-9, ...c.d.map(x => x[1])); return `<div class="hbr">${c.d.map(x => `<div class="r"><b>${x[0]}</b><span class="val">${x[2]}</span><i><u style="width:${Math.min(100, Math.max(2, x[1] / m * 100))}%"></u></i></div>`).join('')}</div>`; }
  if (c.y === 'hd') { const m = Math.max(...c.d.map(x => Math.abs(x[1])), 1e-9); return `<div class="dvb">${c.d.map(x => `<div class="r"><b>${x[0]}</b><span class="val">${x[2]}</span><i><u class="${x[1] < 0 ? 'neg' : ''}" style="width:${Math.max(1.5, Math.abs(x[1]) / m * 50)}%;${x[1] < 0 ? 'right:50%' : 'left:50%'}"></u></i></div>`).join('')}</div>`; }
  if (c.y === 't') return `<table class="tb">${c.d.map(x => `<tr><td>${x[0]}</td><td class="val">${x[1]}</td></tr>`).join('')}</table>`;
  const id = 'fig' + (++figN); FIGS[id] = c;
  const leg = c.s.length > 1 ? `<div class="leg">${c.s.map(s => `<span><i style="background:${SER[s.c]}"></i>${s.n}</span>`).join('')}</div>` : '';
  return `${leg}<div class="fig" id="${id}">${c.y === 'l' ? svgLinha(c) : svgBarras(c)}<div class="tip"></div></div><button class="tbtn" onclick="tabela('${id}',this)">Ver tabela</button><div id="${id}t"></div>`;
}
const GW = 340, GH = 190, GL = 34, GR = 10, GT = 14, GB = 24;
function passo(bruto) { const p = Math.pow(10, Math.floor(Math.log10(bruto))), f = bruto / p; return (f <= 1 ? 1 : f <= 2 ? 2 : f <= 2.5 ? 2.5 : f <= 5 ? 5 : 10) * p; }
function escala(c, zero) {
  const all = c.s.flatMap(s => s.d).filter(v => v != null); let mn = Math.min(...all), mx = Math.max(...all);
  if (zero || mn < 0) mn = Math.min(0, mn);
  const st = passo((mx - mn || Math.abs(mx) || 1) / 3); mn = Math.floor(mn / st + 1e-9) * st; mx = Math.ceil(mx / st - 1e-9) * st; if (mx === mn) mx = mn + st;
  const ticks = []; for (let v = mn; v <= mx + st / 1e6; v += st) ticks.push(Math.abs(v) < st / 1e6 ? 0 : v);
  return { mn, mx, st, ticks, Y: v => GT + (GH - GT - GB) * (1 - (v - mn) / (mx - mn)) };
}
function grade(c, e) {
  const d = e.st >= 1 ? 0 : e.st >= 0.1 ? 1 : 2;
  return e.ticks.map(v => { const y = e.Y(v); return `<line x1="${GL}" x2="${GW - GR}" y1="${y}" y2="${y}" stroke="${v === 0 ? 'var(--eixo)' : 'var(--grade)'}" stroke-width="1"/><text x="${GL - 6}" y="${y + 3.5}" text-anchor="end">${br(v, d)}${c.fmt.suf === '%' ? '%' : ''}</text>`; }).join('');
}
function rotulosX(c, X) {
  const n = c.x.length, k = Math.min(n, 6), idx = [...new Set(Array.from({ length: k }, (_, j) => k === 1 ? 0 : Math.round(j * (n - 1) / (k - 1))))];
  return idx.map(i => `<text x="${X(i)}" y="${GH - 6}" text-anchor="${n > 6 && i === 0 ? 'start' : n > 6 && i === n - 1 ? 'end' : 'middle'}">${c.x[i]}</text>`).join('');
}
function svgLinha(c) {
  const n = c.x.length, e = escala(c, c.zero), X = i => GL + (GW - GL - GR) * (n === 1 ? 0.5 : i / (n - 1));
  let s = `<svg viewBox="0 0 ${GW} ${GH}" role="img" aria-label="${esc(c.u)}">${grade(c, e)}${rotulosX(c, X)}`;
  c.s.forEach(se => {
    let d = '', pen = false, ult = -1;
    se.d.forEach((v, i) => { if (v == null) { pen = false; return; } d += (pen ? 'L' : 'M') + X(i).toFixed(1) + ' ' + e.Y(v).toFixed(1); pen = true; ult = i; });
    s += `<path d="${d}" fill="none" stroke="${SER[se.c]}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>`;
    if (ult >= 0) s += `<circle cx="${X(ult)}" cy="${e.Y(se.d[ult])}" r="4" fill="${SER[se.c]}" stroke="var(--card)" stroke-width="2"/>`;
  });
  s += `<g class="hv" style="display:none"><line y1="${GT}" y2="${GH - GB}" stroke="var(--eixo)" stroke-width="1"/>${c.s.map(se => `<circle r="4.5" fill="${SER[se.c]}" stroke="var(--card)" stroke-width="2"/>`).join('')}</g>`;
  return s + `<rect class="hit" x="0" y="0" width="${GW}" height="${GH}" fill="transparent"/></svg>`;
}
function svgBarras(c) {
  const n = c.x.length, k = c.s.length, e = escala(c, true), gw = (GW - GL - GR) / n, bw = Math.max(2, Math.min(26, (gw * 0.8 - 2 * (k - 1)) / k)), y0 = e.Y(0);
  const rot = n * k <= 12;
  let s = `<svg viewBox="0 0 ${GW} ${GH}" role="img" aria-label="${esc(c.u)}">${grade(c, e)}${rotulosX(c, i => GL + gw * (i + 0.5))}`;
  for (let i = 0; i < n; i++) c.s.forEach((se, j) => {
    const v = se.d[i]; if (v == null) return;
    const x = GL + gw * i + (gw - (bw * k + 2 * (k - 1))) / 2 + j * (bw + 2), y = e.Y(v), h = Math.max(1, y0 - y), r = Math.min(4, bw / 2, h);
    s += `<path class="bar" data-i="${i}" d="M${x} ${y0}V${y + r}q0 ${-r} ${r} ${-r}h${bw - 2 * r}q${r} 0 ${r} ${r}V${y0}z" fill="${SER[se.c]}"/>`;
    if (rot) s += `<text class="vl" x="${x + bw / 2}" y="${y - 4}" text-anchor="middle">${br(v, c.fmt.d)}</text>`;
  });
  return s + `<rect class="hit" x="0" y="0" width="${GW}" height="${GH}" fill="transparent"/></svg>`;
}
function ligaFiguras() {
  document.querySelectorAll('.fig').forEach(f => {
    const c = FIGS[f.id]; if (!c || f.dataset.ok) return; f.dataset.ok = 1;
    const svg = f.querySelector('svg'), tip = f.querySelector('.tip'), hv = f.querySelector('.hv'), n = c.x.length;
    const mostra = ev => {
      const b = svg.getBoundingClientRect(), px = (ev.clientX - b.left) / b.width * GW;
      let i = c.y === 'l' ? Math.round((px - GL) / (GW - GL - GR) * (n - 1)) : Math.floor((px - GL) / ((GW - GL - GR) / n));
      i = Math.max(0, Math.min(n - 1, i));
      const e = escala(c, c.y === 'g' || c.zero), X = c.y === 'l' ? GL + (GW - GL - GR) * (n === 1 ? 0.5 : i / (n - 1)) : GL + (GW - GL - GR) / n * (i + 0.5);
      if (hv) { hv.style.display = ''; hv.querySelector('line').setAttribute('x1', X); hv.querySelector('line').setAttribute('x2', X); hv.querySelectorAll('circle').forEach((ci, j) => { const v = c.s[j].d[i]; ci.style.display = v == null ? 'none' : ''; if (v != null) { ci.setAttribute('cx', X); ci.setAttribute('cy', e.Y(v)); } }); }
      svg.querySelectorAll('.bar').forEach(p => p.setAttribute('opacity', +p.dataset.i === i ? 1 : 0.45));
      tip.innerHTML = `<b>${c.x[i]}</b>` + c.s.filter(se => se.d[i] != null).map(se => `<span><i style="background:${SER[se.c]}"></i>${c.s.length > 1 ? se.n + ' ' : ''}${fv(se.d[i], c.fmt)}</span>`).join('<br>');
      tip.style.display = 'block';
      const w = tip.offsetWidth, x = X / GW * b.width; tip.style.left = Math.max(0, Math.min(b.width - w, x - w / 2)) + 'px';
    };
    const some = () => { tip.style.display = 'none'; if (hv) hv.style.display = 'none'; svg.querySelectorAll('.bar').forEach(p => p.removeAttribute('opacity')); };
    svg.addEventListener('pointermove', mostra); svg.addEventListener('pointerdown', mostra); svg.addEventListener('pointerleave', some);
  });
}
function tabela(id, btn) {
  const c = FIGS[id], d = document.getElementById(id + 't');
  if (d.innerHTML) { d.innerHTML = ''; btn.textContent = 'Ver tabela'; return; }
  d.innerHTML = `<div class="tw"><table class="dt"><tr><th></th>${c.s.map(s => `<th>${s.n}</th>`).join('')}</tr>${c.x.map((x, i) => `<tr><td>${x}</td>${c.s.map(s => `<td class="val">${fv(s.d[i], c.fmt)}</td>`).join('')}</tr>`).join('')}</table></div>`;
  btn.textContent = 'Ocultar tabela';
}

/* ---------- inicio ---------- */
function home() {
  const p = perfil(), al = DB.avisos[S.alert % DB.avisos.length], ab = m => m.itens.filter(i => i.ir && !i.ir.startsWith('a/')).length, gr = m => m.itens.filter(i => i.ir && i.ir.startsWith('a/')).length;
  document.body.classList.toggle('hide', S.hide);
  $('#s-inicio').innerHTML = `
 <div class="hero">${foto('capa', 'capa')}
  <div class="top">
   <button class="pill" onclick="empresas()">${DB.meta.curto} ${ic('chev')}</button><div class="sp"></div>
   <button class="round" onclick="avisos()" aria-label="Avisos">${ic('bell')}<span class="badge">${DB.avisos.length}</span></button>
   <button class="round" onclick="S.hide=!S.hide;salva();home()" aria-label="Ocultar valores">${ic(S.hide ? 'eyeoff' : 'eye')}</button>
   <button class="round" onclick="poeTema(TEMA() === 'claro' ? 'escuro' : 'claro');home()" aria-label="${TEMA() === 'claro' ? 'Usar o tema escuro' : 'Usar o tema claro'}">${TEMA() === 'claro' ? LUA : SOL}</button>
  </div>
  <div class="hhead"><div class="hello">${p.hello}<small>${DB.meta.curto} em números, até outubro de 2026</small></div></div>
  <button class="banner" id="aviso" onclick="open_(${al.id})">${al.x}<div class="dots">${DB.avisos.map((_, i) => `<i class="${i === S.alert % DB.avisos.length ? 'on' : ''}"></i>`).join('')}</div></button>
  <button class="note" onclick="sobre()"><div><small>Demonstração com empresa fictícia</small><b>${DB.meta.empresa.replace(' Ltda.', '')}, dados de janeiro de 2024 a outubro de 2026</b></div></button>
 </div>
 <div class="sheetbody">
  <div class="sec"><h2>Meus acessos</h2><button class="link" onclick="go('analises')">Ver todos ${ic('right')}</button></div>
  <div class="row">${DB.acessos.map(a => `<button class="acc" onclick="open_(${a.id})">${foto(FT.a[a.id])}<span>${a.n}</span></button>`).join('')}<button class="acc" onclick="go('sim')">${foto('estante')}<span>Simulações</span></button><button class="acc" onclick="go('bench')">${foto(FT.x.bench)}<span>Benchmarks do setor</span></button><button class="acc" onclick="go('noticias')">${foto(FT.x.noticias)}<span>Notícias do setor</span></button></div>
  <div class="sec" style="margin-top:26px"><h2>Meus indicadores</h2></div>
  <div class="kpis">${DB.painel.map(k => `<button class="kpi" onclick="open_(${k.id})"><span class="n">${k.n}</span><span class="v val">${k.v}</span><span class="d">${k.d}</span><span class="f">${k.f}</span></button>`).join('')}</div>
  <div class="sec" style="margin-top:30px"><div><h2>Análises para você</h2><p>O que a Ada já responde sobre a ${DB.meta.curto}</p></div></div>
  <div class="row">${[3, 7, 16, 101, 10, 13].map(i => card(byId(i))).join('')}</div>
  <div class="cta">${foto('painel')}<h3>${p.cta}</h3><button onclick="cta()">${p.b}</button></div>
  <div class="sec" style="margin-top:26px"><div><h2>Simule antes de decidir</h2><p>Você digita os números e a Ada faz a conta</p></div></div>
  <div class="row">${SIMS.map(simCard).join('')}</div>
  <div class="sec" style="margin-top:30px"><div><h2>Métodos que calculam</h2><p>Com as vendas da ${DB.meta.curto}, no seu aparelho</p></div><button class="link" onclick="go('metodos')">Ver ${ic('right')}</button></div>
  <div class="row">${Object.keys(CALC).map(mCard).join('')}</div>
  <div class="sec" style="margin-top:30px"><div><h2>Mercado</h2><p>A ${DB.meta.curto} contra o setor e o que se lê nas notícias</p></div></div>
  <div class="row">${mercadoHome()}</div>
  <div class="sec" style="margin-top:30px"><div><h2>Métodos da Fábrica de Valor</h2><p>O que a Ada calcula em cada método</p></div><button class="link" onclick="go('metodos')">Ver ${ic('right')}</button></div>
  <div class="row">${DB.metodos.map(m => `<button class="mcard" onclick="go('metodos')">${foto(FT.d[m.cod] || 'mesa')}<b>${m.nome}</b><span>${ab(m)} de ${m.itens.length} ${ab(m) === 1 ? 'calcula' : 'calculam'}${gr(m) ? `, ${gr(m)} ${gr(m) === 1 ? 'abre' : 'abrem'} análise gravada` : ''}</span></button>`).join('')}</div>
 </div>`;
}
function empresas() { sheet(`<h3>Empresas de demonstração</h3><p>Você navega só em empresas fictícias.</p><div class="list" style="margin:0 0 14px"><button onclick="closeSheet()">${ic('box')}<span><b>${DB.meta.empresa.replace(' Ltda.', '')}</b><br><small style="color:var(--muted)">${DB.meta.descricao}, ${DB.meta.cidade}</small></span>${ic('right')}</button></div><p>Esta demonstração traz uma empresa, com três anos de vendas, DRE, caixa, dívida e orçamento.</p>`); }
function avisos() { sheet(`<h3>Avisos da Ada</h3><p>O que merece a sua atenção na ${DB.meta.curto}.</p><div class="list" style="margin:0">${DB.avisos.map(a => `<button onclick="open_(${a.id})">${ic('spark')}<span>${a.x}</span>${ic('right')}</button>`).join('')}</div>`); }
function sobre() { sheet(`<h3>Sobre a demonstração</h3><p>Tudo aqui é inventado, a empresa, as pessoas, os clientes, os bancos e os números. A ${DB.meta.curto} serve para mostrar a Ada respondendo perguntas de gestão com dados e gráficos.</p><p>As respostas das análises estão gravadas no aparelho. As simulações e os métodos que calculam usam as vendas da ${DB.meta.curto}, <span class="val">${br(DB.meta.itens, 0)} itens em ${br(DB.meta.pedidos, 0)} pedidos</span>, e rodam no seu aparelho. Os benchmarks do setor e as notícias são de demonstração. A Ada de verdade responde no WhatsApp, com os dados da sua empresa.</p><p>A ${DB.meta.curto} fabrica granolas, barras, snacks e pastas de oleaginosas em ${DB.meta.cidade}, tem cerca de 85 pessoas e receita líquida de <span class="val">R$\u00a024\u00a0milhões</span> em 2025.</p><button class="btn wide" onclick="closeSheet()">Entendi</button>`); }
function cta() {
  if (S.profile === 'prospect') return sheet(`<h3>${S.empresa ? 'Diagnóstico para ' + esc(S.empresa) : 'Diagnóstico da sua empresa'}</h3><p>A equipe da Fábrica de Valor combina com você quais informações enviar e a Ada devolve o diagnóstico com os seus números.</p><p>O botão abre o WhatsApp com a mensagem pronta. Você confere e envia.</p><button class="btn wide" onclick="closeSheet();waContato()">${ic('chat')} Pedir o diagnóstico</button>`);
  sheet(`<h3>Fale com a gente</h3><p>Conte o problema da sua empresa. A equipe da Fábrica de Valor mostra como a Ada trabalharia com os seus números.</p><p>O botão abre o WhatsApp com a mensagem pronta. Você confere e envia.</p><button class="btn wide" onclick="closeSheet();waContato()">${ic('chat')} Conversar no WhatsApp</button>`);
}

/* ---------- analises ---------- */
const PALAVRAS = { res: 'dre faturamento vendas lucro', com: 'vendas clientes mix produtos canais', fin: 'banco emprestimo dinheiro', pes: 'rh equipe funcionarios politica', pre: 'tabela desconto', ind: 'kpi indicador dre roic eva nopat' };
function indice() {
  const ap = id => DB.acessos.concat(DB.painel).filter(x => x.id === id).map(x => x.n).join(' ');
  const it = A.map(a => ({ r: 'a/' + a.id, s: a.s, p: a.p, i: TI[a.t], x: norm([a.s, a.p, a.q, a.r, T[a.t], a.f.join(' '), a.cs.map(c => c.u).join(' '), ap(a.id), PALAVRAS[a.t]].join(' ')), forte: norm(a.s + ' ' + a.q + ' ' + ap(a.id)) }));
  SIMS.forEach(x => it.push({ r: 'sim/' + x[0], s: x[1], p: x[2], i: 'sliders', x: norm(x[1] + ' ' + x[2] + ' simulacao simulador preco margem de contribuicao lucro de contribuicao'), forte: norm(x[1]) }));
  if (IC) it.push(...indiceK()); else DB.metodos.forEach(m => m.itens.filter(i => i.pede).forEach(i => it.push({ r: 'metodos', s: i.n, p: 'Com os dados da sua empresa', i: 'lock', x: norm(i.n + ' ' + i.q + ' ' + m.nome), forte: norm(i.n) })));
  indiceNovo(it);
  return it;
}
let IDX = null;
function analises() {
  IDX = IDX || indice();
  const rec = (S.recent.length ? S.recent : [14, 6]).map(byId).filter(Boolean);
  $('#s-analises').innerHTML = `
 <div class="pad"><div class="eyebrow">Análises possíveis</div><h1>O que você quer <em>saber</em></h1>
  <div class="search">${ic('search')}<input id="q" placeholder="Buscar uma análise" oninput="busca(this.value)" autocomplete="off" enterkeyhint="search"><button onclick="waPergunta(document.getElementById('q').value.trim())">${ic('chat')} Ada</button></div>
 </div>
 <div id="res"></div>
 <div id="cat">
  <div class="recent">${rec.map(a => `<button onclick="open_(${a.id})">${mini(FT.a[a.id])}<span><b>${a.s}</b><small>${a.p}</small></span><span class="go">${ic('right')}</span></button>`).join('')}</div>
  <div class="sec" style="margin-top:22px"><h2>Por tema</h2></div>
  <div class="themes">${Object.entries(T).map(([k, v]) => `<button class="th" onclick="document.getElementById('t-${k}').scrollIntoView({behavior:'smooth',block:'start'})"><i>${foto(FT.t[k])}</i>${v}</button>`).join('')}<button class="th" onclick="go('metodos')"><i>${foto(FT.x.metodos)}</i>Métodos</button></div>
  ${Object.entries(T).map(([k, v]) => { const l = A.filter(a => a.t === k), cs = Object.keys(CALC).filter(x => CALC[x].t === k), extra = (k === 'pre' ? SIMS.length : 0) + cs.length; return `<div class="sec" id="t-${k}" style="margin-top:28px;scroll-margin-top:12px"><div><h2>${v}</h2><p>${l.length + extra} ${l.length + extra === 1 ? 'análise' : 'análises'}</p></div></div><div class="row">${l.map(card).join('')}${k === 'pre' ? SIMS.map(simCard).join('') : ''}${cs.map(mCard).join('')}</div>`; }).join('')}
 </div>`;
}
function busca(v) {
  const res = $('#res'), cat = $('#cat'), toks = norm(v.trim()).split(/\s+/).filter(t => t.length > 1);
  if (!toks.length) { res.innerHTML = ''; cat.style.display = ''; return; }
  cat.style.display = 'none';
  const hit = IDX.map(it => ({ it, n: toks.reduce((s, t) => s + (it.forte.includes(t) ? 3 : it.x.includes(t) ? 1 : -99), 0) })).filter(h => h.n > 0).sort((a, b) => b.n - a.n).slice(0, 30);
  res.innerHTML = `<div class="results">${hit.length ? `<div class="recent" style="margin:0">${hit.map(h => `<button onclick="go('${h.it.r}')">${mini(fotoR(h.it.r))}<span><b>${h.it.s}</b><small>${h.it.p}</small></span><span class="go">${ic('right')}</span></button>`).join('')}</div>` : `<div class="empty"><p style="margin:0 0 14px">Essa análise não está nesta demonstração. A Ada responde perguntas como essa com os dados da sua empresa, e o botão abre o WhatsApp com a mensagem pronta para você começar a conversa.</p><button class="btn" onclick="waPergunta(document.getElementById('q').value.trim())">${ic('chat')} Falar com a Ada</button></div>`}</div>`;
}

/* ---------- detalhe ---------- */
function detalhe(id) {
  const a = byId(id), met = a.m ? DB.metodos.find(m => m.cod === a.m) : null, rc = typeof recalcModo === 'function' && typeof skelA === 'function' && typeof recalcA === 'function' ? recalcModo(id) : '';   /* rc: '' se a análise segue com o número fixo, 'calculada' ou 'bloco' se o app recalcula */
  $('#s-a').innerHTML = `
 <div class="bar"><button class="back" onclick="back()" aria-label="Voltar">${ic('left')}</button><span class="chip">${ic(TI[a.t], 'width:15px;height:15px')} ${met ? met.nome : T[a.t]}</span></div>
 ${faixaFoto(FT.a[a.id] || FT.t[a.t])}
 <div class="q">${a.q}</div>
 ${rc === 'calculada' ? skelA(id) : `<div class="box"><div class="lab">Resposta da Ada</div><div class="big val">${a.k}</div><div class="bigl">${a.kl}</div><div class="ans">${a.r}</div></div>`}
 ${rc === 'calculada' ? '' : a.cs.map(c => `<div class="box"><div class="lab">${c.u}</div>${chart(c)}</div>`).join('')}${rc === 'bloco' ? skelA(id) : ''}
 ${a.falta ? `<div class="box"><div class="lab">Para ir além</div><div class="ans">${a.falta}</div></div>` : ''}
 ${a.pbase ? `<div class="box"><div class="lab">Período e base de cálculo</div><div class="nota" style="margin:0">${a.pbase}</div></div>` : ''}
 <div class="box"><div class="lab">De onde vem</div><div class="files">${a.f.map(f => `<span class="file">${ic('file')}${f}</span>`).join('')}</div></div>
 ${a.nota ? `<p class="nota">${a.nota}</p>` : ''}
 <div class="box"><div class="lab">Continue por aqui</div><div class="next">${a.n.map(byId).filter(Boolean).map(n => `<button onclick="open_(${n.id})">${n.s}${ic('right')}</button>`).join('')}</div></div>
 <div style="padding:0 20px"><button class="btn wide" onclick="waPergunta('')">${ic('chat')} Falar com a Ada sobre a minha empresa</button></div>`;
  ligaFiguras();
  if (rc) recalcA(id, true);
}

/* ---------- simulacoes de preco ---------- */
const F = {
  desc: [['preco', 'Preço de venda de uma unidade', 'R$', '106,83'], ['cv', 'Custo variável de uma unidade', 'R$', '44,87'], ['ded', 'Impostos sobre a venda e devoluções', '%', '12'], ['dp', 'Desconto que você quer simular', '%', '5'], ['vol', 'Volume atual, em unidades', 'un', '1.000']],
  alt: [['v', 'Valor do pedido', 'R$', '50.000'], ['des', 'Desconto no preço', 'R$', '2.500'], ['tme', 'Custo do dinheiro para a empresa, ao mês', '%', '1,5'], ['tmm', 'Taxa de mercado para o comprador, ao mês', '%', '3'], ['dias', 'Dias de prazo a mais', 'dias', '30'], ['n', 'Parcelas sem juros', 'x', '3'], ['bq', 'Brinde, em unidades', 'un', '20'], ['bcv', 'Custo variável de uma unidade do brinde', 'R$', '44,87'], ['ptab', 'Preço de tabela do brinde', 'R$', '106,83'], ['fc', 'Frete que seria cobrado do comprador', 'R$', '1.800'], ['cf', 'Custo do frete para a empresa', 'R$', '1.200']],
  min: [['cv', 'Custo variável de uma unidade', 'R$', '44,87'], ['cs', 'Custo de servir por unidade', 'R$', '6,00'], ['dop', 'Despesa operacional por unidade', 'R$', '9,00'], ['ded', 'Impostos sobre a venda e devoluções', '%', '12'], ['mg', 'Margem de contribuição mínima', '%', ''], ['ds', 'Desconto por unidade', 'R$', '0']]
};
const TOC = {};   /* campos em que a pessoa digitou */
const V = { av: false }; Object.keys(F).forEach(k => { V[k] = {}; F[k].forEach(f => V[k][f[0]] = f[3]); });
function sim() {
  const k = S.sim;
  const pm = DB.par && DB.par.MARGEM_CONTRIB_MINIMA; if (pm && pm.v !== undefined && !TOC['minmg']) V.min.mg = String(pm.v).replace('.', ',');   /* a margem mínima vem do parâmetro da Ada; sem ele, o app pede */
  $('#s-sim').innerHTML = `
 <div class="pad"><div class="eyebrow">Simulações de preço</div><h1>Simule antes de <em>decidir</em></h1></div>
 ${faixaFoto(FT.sim[k])}<div class="seg">${[['desc', 'Desconto'], ['alt', 'Alternativas'], ['min', 'Preço mínimo']].map(x => `<button class="${k === x[0] ? 'on' : ''}" onclick="go('sim/${x[0]}')">${x[1]}</button>`).join('')}</div>
 <div class="result" id="out" aria-live="polite"></div>
 <div class="box"><div class="lab">Seus números</div>
  ${F[k].map(f => `<div class="fld"><label for="i-${f[0]}">${f[1]}</label><div class="inp">${f[2] === 'R$' ? '<span>R$</span>' : ''}<input id="i-${f[0]}" inputmode="decimal" ${TOC[k + f[0]] ? 'data-t="1"' : 'data-pre="1"'} value="${esc(V[k][f[0]])}" oninput="this.dataset.t=1;TOC['${k}${f[0]}']=1;V['${k}']['${f[0]}']=this.value;calc()">${f[2] !== 'R$' ? `<span>${f[2]}</span>` : ''}</div></div>${k === 'alt' && f[0] === 'n' ? `<label class="chk"><input type="checkbox" ${V.av ? 'checked' : ''} onchange="V.av=this.checked;calc()"> A primeira parcela é à vista</label>` : ''}`).join('')}
 </div>
 ${k === 'desc' ? '<p class="hint">Esta conta de desconto não inclui o custo de servir, como o alerta de margem mínima da Ada. O preço mínimo da Ada o inclui no piso, e a simulação de preço mínimo deste app também.</p>' : ''}
 <p class="hint">Os valores iniciais são de exemplo. Troque pelos seus e o cálculo muda na hora. Nada do que você digita sai do aparelho.</p>
 <div class="sec" style="margin-top:8px"><div><h2>Métodos que calculam</h2><p>Com as vendas da ${DB.meta.curto}</p></div></div>
 <div class="mlist">${Object.keys(CALC).map(x => `<button class="mi ok" onclick="go('m/${x}')">${mini(FT.m[x])}<span><b>${CALC[x].n}</b><small>${CALC[x].sub}</small></span><span class="go">${ic('right')}</span></button>`).join('')}</div>
 <div style="padding:16px 20px 0"><button class="btn ghost wide" onclick="go('metodos')">Ver os métodos e o que a Ada pede em cada um ${ic('right')}</button></div>`;
  calc();
}
function calc() {
  const k = S.sim, g = n => num(V[k][n]); let h = ''; const li = (a, b) => `<li><span>${a}</span><b class="val">${b}</b></li>`;
  if (k === 'desc') {
    const preco = g('preco'), cv = g('cv'), ded = g('ded'), dp = g('dp'), vol = g('vol');
    if (!(preco > 0) || cv === null || ded === null || dp === null) h = '<div class="lab">Simulação de desconto</div><div class="ans">Informe o preço, o custo variável, o percentual de impostos e devoluções e o desconto.</div>';
    else {
      const aliq = ded / 100, d = preco * dp / 100, u = preco * (1 - aliq) - cv, dl = d * (1 - aliq), u2 = u - dl;
      let top; if (u <= 0) top = '<div class="big">Não compensa</div><div class="bigl">Sem lucro de contribuição por unidade hoje, nenhum volume a mais repõe o desconto</div>';
      else if (u2 <= 0) top = '<div class="big">Não compensa</div><div class="bigl">Com esse desconto cada unidade deixa de dar lucro de contribuição, e nenhum volume a mais repõe o que se perde</div>';
      else top = `<div class="big val">${br(u / u2)} vez o volume atual</div><div class="bigl">para manter o lucro de contribuição total${vol > 0 ? `, de ${br(vol, 0)} para ${br(Math.ceil(vol * u / u2), 0)} unidades` : ''}</div>`;
      h = `<div class="lab">Simulação de desconto por unidade</div>${top}<ul>${li('Lucro de contribuição por unidade hoje', rs(u))}${li('Desconto de ' + rs(d) + ', líquido de impostos e devoluções', rs(dl))}${li('Lucro de contribuição por unidade com o desconto', rs(u2))}</ul>`;
    }
  }
  if (k === 'alt') {
    const v = g('v'), des = g('des'), tme = g('tme'), tmm = g('tmm'), dias = g('dias'), n = g('n'), bq = g('bq'), cv = g('bcv'), ptab = g('ptab'), fc = g('fc'), cf = g('cf');
    const me = tme === null ? null : tme / 100, mm = tmm === null ? null : tmm / 100, L = [], sem = [];
    if (des > 0) L.push(['Desconto no preço', des, des]); else sem.push('o desconto');
    if (v === null || me === null || mm === null || dias === null) sem.push('o prazo');
    if (v === null || me === null || mm === null || !(n >= 1)) sem.push('as parcelas');
    if (bq === null || cv === null || ptab === null) sem.push('o brinde');
    if (fc === null || cf === null) sem.push('o frete');
    const falta = sem.length ? `<div class="ans" style="margin-top:12px">Faltam números para comparar ${sem.length === 1 ? sem[0] : sem.slice(0, -1).join(', ') + ' e ' + sem[sem.length - 1]}.</div>` : '';
    if (v !== null && me !== null && mm !== null) {
      const ke = Math.pow(1 + me, 12) - 1, km = Math.pow(1 + mm, 12) - 1;
      if (dias !== null) L.push([`Prazo de ${br(dias, 0)} dias a mais`, v * (Math.pow(1 + ke, dias / 365) - 1), v * (Math.pow(1 + km, dias / 365) - 1)]);
      if (n >= 1) { const fa = V.av ? (n - 1) / 2 : (n + 1) / 2; L.push([`Parcelar em ${br(n, 0)} vezes sem juros`, v * me * fa, v * mm * fa]); }
    }
    if (bq !== null && cv !== null && ptab !== null) L.push([`Brinde de ${br(bq, 0)} unidades`, bq * cv, bq * ptab]);
    if (fc !== null && cf !== null) L.push(['Frete por conta da empresa', cf, fc]);
    L.sort((a, b) => (a[2] ? a[1] / a[2] : 9e9) - (b[2] ? b[1] / b[2] : 9e9));
    h = L.length ? `<div class="lab">Da mais barata para a mais cara por real entregue</div><div class="big">${L[0][0]}</div><div class="bigl">custa ${rs(L[0][1])} para a empresa e vale ${rs(L[0][2])} para o comprador</div><ul>${L.map(x => li(x[0] + ', custa ' + rs(x[1]) + ' e vale ' + rs(x[2]), x[2] ? 'razão ' + br(x[1] / x[2]) : '')).join('')}</ul>${falta}` : '<div class="lab">Alternativas ao desconto</div><div class="ans">Informe as concessões que você quer comparar, com os números de cada uma.</div>';
  }
  if (k === 'min') {
    const cv = g('cv'), cs = g('cs'), dop = g('dop'), ded = g('ded'), mg = g('mg'), ds = g('ds') || 0;
    if (cv === null || cs === null || ded === null) h = `<div class="lab">Preço mínimo</div><div class="ans">${faltaTexto('o preço mínimo', [cv === null ? 'o custo variável de uma unidade' : null, cs === null ? 'o custo de servir por unidade (zero, se não houver)' : null, ded === null ? 'o percentual de impostos sobre a venda e devoluções' : null].filter(Boolean))}</div>`;
    else if (mg === null) { const piso = cv + cs; h = `<div class="lab">Preço mínimo por unidade</div><ul style="margin-top:0">${li('Piso de oportunidade', rs(piso))}${dop !== null ? li('Piso de equilíbrio, com a despesa operacional', rs(piso + dop)) : ''}</ul><div class="ans" style="margin-top:12px">${faltaTexto('a receita líquida e o preço mínimos', ['a margem de contribuição mínima que a empresa aceita'])}</div>`; }
    else if (mg >= 100 || ded >= 100) h = '<div class="lab">Preço mínimo</div><div class="ans">A margem mínima e o percentual de impostos e devoluções precisam ficar abaixo de 100%.</div>';
    else {
      const piso = cv + cs, rlm = piso / (1 - mg / 100), plm = rlm / (1 - ded / 100);
      h = `<div class="lab">Preço mínimo por unidade</div><div class="big val">${rs(plm)}</div><div class="bigl">preço mínimo de venda, já com impostos e devoluções, sem desconto</div><ul>${li('Piso de oportunidade', rs(piso))}${dop !== null ? li('Piso de equilíbrio, com a despesa operacional', rs(piso + dop)) : ''}${li('Receita líquida mínima, com margem de contribuição de ' + br(mg, 1) + '%', rs(rlm))}${ds > 0 ? li('Preço de tabela mínimo, com o desconto de ' + rs(ds), rs(plm + ds)) : ''}</ul>`;
    }
  }
  $('#out').innerHTML = h;
}

/* ---------- metodos ---------- */
function metodos() {
  const its = DB.metodos.flatMap(m => m.itens), tot = its.length, cl = its.filter(i => i.ir && !i.ir.startsWith('a/')).length, gr = its.filter(i => i.ir && i.ir.startsWith('a/')).length, pd = its.filter(i => !i.ir).length;
  $('#s-metodos').innerHTML = `
 <div class="bar"><button class="back" onclick="back()" aria-label="Voltar">${ic('left')}</button><span class="chip">${ic('check', 'width:15px;height:15px')} Métodos</span></div>
 <div class="q">O que a Ada calcula em cada método</div>
 ${familiasK()}
 <div class="sec" style="margin-top:30px"><div><h2>Com os dados da ${DB.meta.curto}</h2></div></div>
 <p class="nota" style="font-size:14px">Das ${tot} análises destes ${DB.metodos.length} métodos, ${cl} ${cl === 1 ? 'calcula' : 'calculam'} no aparelho, com as vendas, o DRE e o orçamento da ${DB.meta.curto}, ${gr} ${gr === 1 ? 'abre' : 'abrem'} uma análise gravada e ${pd} ${pd === 1 ? 'pede' : 'pedem'} dados que a empresa de demonstração não traz no formato que o método usa, e cada uma diz o que a Ada precisa receber da sua empresa.</p>
 ${DB.metodos.map(m => `<div class="mh"><small>Método</small><h2>${m.nome}</h2><p>${(c1 => `${c1} ${c1 === 1 ? 'calcula' : 'calculam'}`)(m.itens.filter(i => i.ir && !i.ir.startsWith('a/')).length)}, ${(c2 => `${c2} ${c2 === 1 ? 'abre' : 'abrem'}`)(m.itens.filter(i => i.ir && i.ir.startsWith('a/')).length)} análise gravada e ${(c3 => `${c3} ${c3 === 1 ? 'pede' : 'pedem'}`)(m.itens.filter(i => !i.ir).length)} dado, de ${m.itens.length}</p></div>
 <div class="mlist">${m.itens.map(i => i.ir ? `<button class="mi ok" onclick="go('${i.ir}')">${mini(fotoR(i.ir))}<span><b>${i.n}</b><small>${i.q}${i.ir.startsWith('a/') ? ', análise gravada' : ''}</small></span><span class="go">${ic('right')}</span></button>` : `<div class="mi no">${ic('lock')}<span><b>${i.n}</b>${i.q ? `<small>${i.q}</small>` : ''}<small>A Ada pede ${i.pede}</small>${i.ver && byId(i.ver) ? `<button class="tbtn" onclick="open_(${i.ver})">Na Trigalis, veja ${byId(i.ver).s}</button>` : ''}</span></div>`).join('')}</div>`).join('')}
 <div class="cta">${foto('painel')}<h3>${perfil().cta}</h3><button onclick="cta()">${perfil().b}</button></div>`;
}

/* ---------- conta ---------- */
function conta() {
  const p = perfil(), solto = !window.matchMedia('(display-mode: standalone)').matches && !navigator.standalone;
  $('#s-conta').innerHTML = `
 <div class="pad"><div class="eyebrow">Conta</div><h1>Seu <em>acesso</em></h1></div>
 <div class="me"><div class="av">${esc(p.av)}</div><div><b>${p.n}</b><small>${p.e}</small></div></div>
 <p class="hint">${p.d}</p>
 <div class="apar"><span>Aparência</span><div class="seg">${[['escuro', 'Escuro'], ['claro', 'Claro']].map(x => `<button class="${TEMA() === x[0] ? 'on' : ''}" aria-pressed="${TEMA() === x[0]}" onclick="poeTema('${x[0]}');conta()">${x[1]}</button>`).join('')}</div></div>
 ${solto ? `<div class="inst"><div><b>Instale o app</b><small>Fica na tela inicial e abre sem internet</small></div><button onclick="instala()">Instalar</button></div>` : ''}
 <div class="list">
  <button onclick="cta()">${ic('spark')}${p.b}${ic('right')}</button>
  <button onclick="go('metodos')">${ic('check')}Métodos e análises${ic('right')}</button>
  <button onclick="empresas()">${ic('box')}Empresa de demonstração${ic('right')}</button>
  <button onclick="sobre()">${ic('info')}Sobre a demonstração${ic('right')}</button>
  <button onclick="waPergunta('')">${ic('chat')}Falar com a Ada no WhatsApp${ic('right')}</button>
  <button onclick="abreEntrada()">${ic('people')}Ver a tela de entrada${ic('right')}</button>
  <button onclick="colaConvite()">${ic('send')}Tenho um link de convite${ic('right')}</button>
 </div>
 <p class="hint">Fábrica de Valor. Dados que geram crescimento.<br>Versão ${esc(CFG.versao || '2')}, dados da ${DB.meta.curto} fechados em ${dtbr(DB.meta.referencia)}.</p>`;
}
function instala() {
  if (instalar) { instalar.prompt(); instalar.userChoice.finally(() => { instalar = null; }); return; }
  const ios = /iphone|ipad|ipod/i.test(navigator.userAgent);
  sheet(`<h3>Instalar o app</h3>${ios ? '<ol class="steps"><li>Abra esta página no Safari.</li><li>Toque em Compartilhar, o quadrado com a seta para cima.</li><li>Escolha Adicionar à Tela de Início.</li></ol>' : '<ol class="steps"><li>Abra o menu do navegador, os três pontos.</li><li>Escolha Instalar aplicativo ou Adicionar à tela inicial.</li></ol>'}<button class="btn wide" onclick="closeSheet()">Entendi</button>`);
}
window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); instalar = e; });

/* ---------- partida ---------- */
function aplicaConvite(texto) {
  const m = String(texto).match(/#\/c\/([\w-]+)/); if (!m) return false;
  try {
    const d = JSON.parse(unb64(m[1]));
    if (d.p !== 'prospect' && d.p !== 'convidado') return false;
    S.profile = d.p; S.nome = String(d.n || '').slice(0, 40); S.empresa = d.p === 'prospect' ? String(d.e || '').slice(0, 60) : ''; salva(); return true;
  } catch (e) { return false; }
}
function convidado() { aplicaConvite(location.hash); history.replaceState(null, '', location.pathname + '#/inicio'); }
function colaConvite() { sheet(`<h3>Tenho um link de convite</h3><p>Se você instalou o app e ele abriu como visitante, cole aqui o link que recebeu da Fábrica de Valor.</p><div class="fld"><div class="inp"><input id="lc" autocomplete="off" placeholder="Link de convite" onkeydown="if(event.key==='Enter')usaConvite()"></div></div><button class="btn wide" onclick="usaConvite()">Usar o convite</button>`); }
function usaConvite() { if (aplicaConvite($('#lc').value)) { closeSheet(); toast('Convite aplicado'); go('inicio'); } else toast('Esse link de convite não é válido'); }
async function inicia() {
  carrega(); if (/^#\/c\//.test(location.hash)) convidado();
  try {
    const [d, c] = await Promise.all([fetch('dados/trigalis.json').then(r => r.text()).then(t => JSON.parse(t, (k, v) => typeof v === 'string' ? nbn(v) : v)), fetch('dados/config.json?v=18').then(r => r.json()).catch(() => ({}))]);
    DB = d; CFG = c; T = d.temas; A = d.analises; iniciaPV();
  } catch (e) { $('#load').textContent = 'Não foi possível carregar a demonstração. Verifique a conexão e abra de novo.'; return; }
  await carregaMetodos();
  try { const vr = await fetch('dados/vendas.json'); if (!vr.ok) throw new Error('vendas'); Motor.carrega(await vr.json()); MOTOR_OK = true; } catch (e) { MOTOR_OK = false; }
  $('#load').remove();
  $('#dim').addEventListener('click', e => { if (e.target.id === 'dim') closeSheet(); });
  rota(); talvezEntrada();
  setInterval(() => { const b = $('#aviso'); if (!b || !$('#s-inicio').classList.contains('on') || $('#dim').classList.contains('on')) return; S.alert = (S.alert + 1) % DB.avisos.length; const al = DB.avisos[S.alert]; b.setAttribute('onclick', `open_(${al.id})`); b.innerHTML = `${al.x}<div class="dots">${DB.avisos.map((_, i) => `<i class="${i === S.alert ? 'on' : ''}"></i>`).join('')}</div>`; }, 6000);
  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')) { navigator.serviceWorker.register('sw.js').catch(() => { /* sem modo offline neste navegador */ }); }
}

/* ocultar valores: todo número em texto de tela fica desfocado, o que o estilo não alcança por classe */
const NUM = /(?:R\$\s?)?[+-]?\d[\d.,]*(?:\s?(?:mi|mil|p\.p\.|dias|vezes|vez|unidades|%))?/g;
function marcaNumeros(raiz) {
  if (typeof document.createTreeWalker !== 'function') return;
  const w = document.createTreeWalker(raiz, 4), alvo = [];
  for (let n = w.nextNode(); n; n = w.nextNode()) { if (/\d/.test(n.nodeValue) && n.parentNode && !n.parentNode.closest('.val,script,style,textarea,svg,.numo')) alvo.push(n); }
  alvo.forEach(n => {
    const t = n.nodeValue, f = document.createDocumentFragment(); let u = 0, m; NUM.lastIndex = 0;
    while ((m = NUM.exec(t))) { if (m.index > u) f.appendChild(document.createTextNode(t.slice(u, m.index))); const sp = document.createElement('span'); sp.className = 'numo'; sp.textContent = m[0]; f.appendChild(sp); u = m.index + m[0].length; }
    if (u < t.length) f.appendChild(document.createTextNode(t.slice(u)));
    n.parentNode.replaceChild(f, n);
  });
}
if (typeof MutationObserver === 'function') new MutationObserver(() => { if (document.body.classList.contains('hide')) marcaNumeros(document.querySelector('.phone')); }).observe(document.documentElement, { childList: true, subtree: true });
