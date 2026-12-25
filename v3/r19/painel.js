/* Indicadores do Início por período. Série mensal da empresa de demonstração, de janeiro de 2024 ao último mês fechado: receita líquida, lucro bruto, EBITDA, lucro líquido e saldo de caixa no fim do mês, em reais */
'use strict';
const SM = [[1481809.39,678186.99,157179.49,78540.89,1455392.66],[1448183.59,671075.23,149951.22,73601.31,1522258.28],[1580115.02,731717.62,195838.02,105286.13,2494094.38],[1506708.13,707359.06,179192.89,84116.11,2552264.56],[1464058.29,673530.27,145745.65,61111.81,2594861.99],[1420928.33,669919.45,140503.39,57844.86,2541388.92],[1453140.58,650559.47,113473.63,39052.78,2563197.94],[1524920.79,684388.85,137026.91,55573.54,2567871.0],[1640572.81,723357.0,165378.65,75349.41,2538955.74],[1685036.93,769271.24,194382.22,95740.46,2569045.92],[1776828.53,821433.59,236040.93,124910.21,2639216.19],[1680252.84,760492.6,184863.51,89665.55,2605448.66],[1933885.13,852299.82,197761.23,98133.31,2606672.88],[1959850.91,895488.72,238967.54,127181.01,2670040.66],[2005121.66,904221.96,224864.81,117362.14,2625233.52],[1860191.1,849667.17,191948.79,95134.9,2724383.04],[1886311.68,831646.67,159733.96,72768.96,2781976.55],[1843242.64,818680.96,146302.4,63776.33,2707069.78],[1893398.39,807943.28,120104.31,45520.85,1594366.94],[1991903.02,799963.01,79374.55,16988.65,3080830.64],[2126000.1,825261.89,88173.0,-39114.46,1930728.84],[2267021.62,845435.24,95227.76,-32252.86,1859623.62],[2282389.01,837828.98,90372.87,-36873.89,1814685.5],[2184346.62,805685.93,68294.38,-58002.58,1780295.54],[2451528.62,966283.41,139840.41,8832.02,1706996.19],[2386313.9,1036118.17,215278.91,62087.09,1719941.65],[2574693.47,1107733.78,268147.54,98773.23,1717970.29],[2371307.96,1035466.05,203224.77,54754.39,1733161.97],[2330606.15,1008498.13,181182.62,40155.68,1750207.53],[2160949.42,1021707.06,209398.21,61211.02,1455501.65],[2267865.24,1055065.77,223895.04,71746.06,1214087.55],[2370693.18,1117979.27,280474.44,111787.31,1231414.26],[2592796.18,1226951.09,360535.91,167777.28,1198036.68],[2651271.57,1270523.79,394481.29,192142.32,1274657.03]], SM0 = 2024;
const MCU = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'], MLO = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'];
const ULM = SM.length - 1, anoM = i => SM0 + Math.floor(i / 12), rotM = i => `${MCU[i % 12]}/${String(anoM(i)).slice(2)}`;
const PER_ = { t: 'mes', de: ULM, ate: ULM };
const faixaP = () => (PER_.t === 'mes' ? [ULM, ULM] : PER_.t === 'ano' ? [ULM - ULM % 12, ULM] : PER_.t === 'doze' ? [ULM - 11, ULM] : [PER_.de, PER_.ate]);
const rotP = (a, b) => (a === b ? rotM(a) : anoM(a) === anoM(b) ? (a % 12 === 0 && b % 12 === 11 ? String(anoM(a)) : `${MCU[a % 12]} a ${rotM(b)}`) : `${rotM(a)} a ${rotM(b)}`);
const somaP = (a, b, c) => { let s = 0; for (let i = a; i <= b; i++) s += SM[i][c]; return s; };
function kpisP() {
  const [a, b] = faixaP(), n = b - a + 1, ant = a >= 12 && n <= 12 ? [a - 12, b - 12] : null, q = ant ? rotP(ant[0], ant[1]) : '';
  const rs = v => (v < 0 ? '-' : '') + (Math.abs(v) >= 999500 ? `R$ ${br(Math.abs(v) / 1e6, 2)} mi` : `R$ ${br(Math.abs(v) / 1e3, 0)} mil`), nada = n > 12 ? 'soma do período' : 'a base não traz o ano anterior';
  const val = c => { const v = somaP(a, b, c); if (!ant) return [rs(v), nada]; const w = somaP(ant[0], ant[1], c), d = 100 * (v / w - 1); return [rs(v), w > 0 && v > 0 ? (Math.abs(d) < .05 ? `igual a ${q}` : `${br(Math.abs(d), 1)}% ${d > 0 ? 'acima' : 'abaixo'} de ${q}`) : `contra ${rs(w)} em ${q}`]; };
  const mg = c => { const m = (x, y) => 100 * somaP(x, y, c) / somaP(x, y, 0); return [`${br(m(a, b), 1)}%`, ant ? `contra ${br(m(ant[0], ant[1]), 1)}% em ${q}` : n > 12 ? 'no período' : nada]; };
  const cx = [rs(SM[b][4]), `saldo no fim de ${rotM(b)}`], k = DB.painel.find(x => x.id === 14);
  return [['Receita líquida', ...val(0), 1], ['Margem bruta', ...mg(1), 103], ['Margem EBITDA', ...mg(2), 2], ['Lucro líquido', ...val(3), 23], ['Caixa', ...cx, 15]].concat(k ? [[k.n, k.v, `${k.d}, posição em ${dtbr(DB.meta.referencia)}${b < ULM ? ', sem histórico' : ''}`, 14]] : []);
}
const opM = s => SM.map((_, i) => `<option value="${i}"${i === s ? ' selected' : ''}>${MCU[i % 12]} ${anoM(i)}</option>`).join('');
function painelP() {
  const [a, b] = faixaP(), T_ = [['mes', 'Mês atual'], ['ano', 'No ano'], ['doze', '12 meses'], ['outro', 'Outro']];
  return `<div class="seg per" role="group" aria-label="Período dos indicadores">${T_.map(x => `<button class="${PER_.t === x[0] ? 'on' : ''}" aria-pressed="${PER_.t === x[0]}" onclick="poeP('${x[0]}')">${x[1]}</button>`).join('')}</div>
 ${PER_.t === 'outro' ? `<div class="perq"><label>De<select id="p-de" onchange="mesP('de',this.value)">${opM(a)}</select></label><label>Até<select id="p-ate" onchange="mesP('ate',this.value)">${opM(b)}</select></label></div>` : ''}
 <p class="pern" aria-live="polite">${PER_.t === 'mes' ? `${MLO[b % 12]} de ${anoM(b)}, o último mês fechado` : a === b ? `${MLO[a % 12]} de ${anoM(a)}` : `${MLO[a % 12]} de ${anoM(a)} a ${MLO[b % 12].toLowerCase()} de ${anoM(b)}`}</p>
 <div class="kpis">${kpisP().map(k => `<button class="kpi" onclick="open_(${k[3]})"><span class="n">${k[0]}</span><span class="v val">${nbn(k[1])}</span><span class="d">${nbn(k[2])}</span></button>`).join('')}</div>`;
}
function redP(f) { const e = $('#painelp'); e.innerHTML = painelP(); const x = f && e.querySelector(f); if (x) x.focus({ preventScroll: true }); }
function poeP(t) { if (t === 'outro' && PER_.t !== 'outro') [PER_.de, PER_.ate] = faixaP(); PER_.t = t; redP('.seg .on'); }
/* data inicial depois da final leva a outra junto */
function mesP(k, v) { PER_[k] = +v; if (PER_.de > PER_.ate) PER_[k === 'de' ? 'ate' : 'de'] = +v; redP('#p-' + k); }

/* período do gráfico, nas análises gravadas com série mensal longa */
const longo = c => Array.isArray(c.x) && c.x.length > 12 && /^[a-z]{3}\/\d\d$/.test(c.x[0]);
const corteG = (c, n) => (n ? { ...c, x: c.x.slice(-n), s: c.s.map(s => ({ ...s, d: s.d.slice(-n) })) } : c);
function caixaG(a, i) {
  const c = a.cs[i]; if (!longo(c)) return `<div class="box"><div class="lab">${c.u}</div>${chart(c)}</div>`;
  return `<div class="box"><div class="lab">${c.u}</div><div class="seg2 per" role="group" aria-label="Período do gráfico">${[[6, '6 meses'], [12, '12 meses'], [0, 'Tudo']].map(x => `<button class="${x[0] ? '' : 'on'}" aria-pressed="${!x[0]}" onclick="perG(this,${a.id},${i},${x[0]})">${x[1]}</button>`).join('')}</div><div>${chart(c)}</div></div>`;
}
function perG(b, id, i, n) { [...b.parentNode.children].forEach(x => { x.classList.toggle('on', x === b); x.setAttribute('aria-pressed', x === b); }); b.parentNode.nextElementSibling.innerHTML = chart(corteG(byId(id).cs[i], n)); ligaFiguras(); }

/* ícones das simulações e das contas da aba Simular, em traço fino */
const TR = {
  desc: '<path d="M6 18 18 6"/><circle cx="7.5" cy="7.5" r="2.5"/><circle cx="16.5" cy="16.5" r="2.5"/>',
  alt: '<path d="M4 8h15M15 4l4 4-4 4M20 16H5M9 12l-4 4 4 4"/>',
  min: '<path d="M4 20h16M12 4v11M7.5 10.5 12 15l4.5-4.5"/>',
  alc: '<path d="M4 20h4v-5h4v-5h4V5h4"/><path d="M4 9l2 2 4-4"/>',
  mmin: '<path d="M3 15h18" stroke-dasharray="2.5 2.5"/><path d="M4 9l5 3 4-6 7 12"/>',
  promo: '<path d="M4 10v4h3l8 4V6l-8 4z"/><path d="M18.5 9a4 4 0 0 1 0 6"/>',
  frete: '<path d="M2.5 6.5h11v9.5h-11zM13.5 10h4l3.5 3.5V16h-7.5z"/><circle cx="7" cy="17.5" r="1.8"/><circle cx="17" cy="17.5" r="1.8"/>',
  cli: '<circle cx="12" cy="8" r="3.5"/><path d="M5 20c0-4 3.2-6.5 7-6.5s7 2.5 7 6.5"/>',
  prod: '<path d="M12 3.5 20 7.800v8.400l-8 4.3-8-4.300V7.800z"/><path d="M4 7.800l8 4.3 8-4.300M12 12.100v8.4"/>',
  canal: '<circle cx="5.5" cy="12" r="2.2"/><circle cx="18.5" cy="5.5" r="2.2"/><circle cx="18.5" cy="18.5" r="2.2"/><path d="M7.5 11 16.5 6.500M7.5 13l9 4.5"/>',
  cs: '<path d="M12 4l8.5 4.500L12 13 3.5 8.500z"/><path d="M3.5 12.5 12 17l8.5-4.500M3.5 16.5 12 21l8.5-4.5"/>',
  alerta: '<path d="M6.5 16.500V11a5.5 5.5 0 0 1 11 0v5.500l1.5 1.500H5z"/><path d="M10 20.500h4"/>',
  orc: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r=".8"/>',
  sim: '<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>'
};
const icS = (k, c) => `<span class="ics${c ? ' ' + c : ''}"><svg viewBox="0 0 24 24" aria-hidden="true">${TR[k] || TR.sim}</svg></span>`;
/* figura de um endereço do app nas listas, ícone para simulação e conta, foto para o resto */
const miniR = r => { const [t, k] = r.split('/'); return t === 'sim' || t === 'm' ? icS(k || 'sim', 'lis') : mini(fotoR(r)); };
