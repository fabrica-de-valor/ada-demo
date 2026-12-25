'use strict';
const Motor = (() => {
  const B62 = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz';
  const R2 = x => Number(x.toFixed(2));
  const PER = { '26': [0, 0], '25': [0, 0], '24': [0, 0], 'todos': [0, 0] };
  const PERROT = {};
  const MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
  let M = null;

  function carrega(dd) {
    const code = new Int16Array(128).fill(-1); for (let i = 0; i < 62; i++) code[B62.charCodeAt(i)] = i;
    const w = (p, n) => { let v = 0; for (let k = 0; k < n; k++) v = v * 62 + code[dd.ped.charCodeAt(p + k)]; return v; };
    const s = dd.ped, ly = [], lc = [], ls = [], lq = [], lo = [], oy = [], oc = [], od = [], o0 = [], ofr = [], oat = [], ox = [], ofl = [], osq = [];
    let p = 0, o = 0;
    while (p < s.length) {
      const y = code[s.charCodeAt(p)], c = w(p + 1, 2), d = code[s.charCodeAt(p + 3)], n = code[s.charCodeAt(p + 4)];
      osq.push(w(p + 5, 2)); ofr.push(w(p + 7, 5) / 100); oat.push(w(p + 12, 5) / 100); ox.push(w(p + 17, 5) / 100); ofl.push(code[s.charCodeAt(p + 22)]); p += 23;
      oy.push(y); oc.push(c); od.push(d); o0.push(ly.length);
      for (let k = 0; k < n; k++) { ls.push(code[s.charCodeAt(p)]); lq.push(w(p + 1, 2)); p += 3; ly.push(y); lc.push(c); lo.push(o); }
      o++;
    }
    o0.push(ly.length);
    const N = ly.length, NO = oy.length, E = dd.canal.indexOf('E-commerce');
    const ult = dd.ym.length - 1, mUlt = dd.ym[ult].slice(5, 7), aUlt = +dd.ym[ult].slice(0, 4);
    PER.todos = [0, ult];
    [aUlt, aUlt - 1, aUlt - 2].forEach(y => { const k = String(y).slice(2), a = dd.ym.indexOf(y + '-01'), b = dd.ym.indexOf(y + '-' + mUlt); PER[k] = [a, b]; PERROT[k] = 'janeiro a ' + MESES[+mUlt - 1] + ' de ' + y; });
    const f = () => new Float64Array(N);
    const val = f(), tabv = f(), cus = f(), rl = f(), cpv = f(), fre = f(), com = f(), atd = f(), mid = f(), cs = f(), lcn = f();
    const oval = new Float64Array(NO), oval2 = new Float64Array(NO);
    for (let i = 0; i < N; i++) {
      const cl = dd.cli[lc[i]], y = ly[i], q = lq[i], tab = (cl[1] === E ? dd.tabE : dd.tab)[ls[i]][y];
      val[i] = R2(q * R2(tab * (1 - cl[3])));
      tabv[i] = q * tab;
      cus[i] = R2(q * dd.cu[ls[i]][y]);
      rl[i] = val[i] - val[i] * dd.ded[y];
      cpv[i] = cus[i];
      lcn[i] = rl[i] - cpv[i];
      oval[lo[i]] += val[i];
    }
    for (let k = 0; k < NO; k++) oval2[k] = R2(oval[k]);
    const pid = [];
    for (let k = 0; k < NO; k++) pid.push((dd.cli[oc[k]][1] === E ? 'EC-' : 'PV-') + dd.ym[oy[k]].slice(2, 4) + '-' + String(osq[k]).padStart(5, '0'));
    for (let i = 0; i < N; i++) {
      const k = lo[i], e = dd.cli[oc[k]][1] === E, share = val[i] / oval[k];
      fre[i] = ofr[k] * share; atd[i] = oat[k] * share;
      com[i] = e ? 0 : ox[k] * share; mid[i] = e ? ox[k] * share : 0;
      cs[i] = fre[i] + com[i] + atd[i] + mid[i];
    }
    const ocob = new Float64Array(NO); for (let k = 0; k < NO; k++) ocob[k] = ofl[k] ? ofr[k] : 0;
    M = { dd, N, NO, E, ly, lc, ls, lq, lo, oy, oc, od, o0, val, tabv, cus, rl, cpv, lcn, fre, com, atd, mid, cs, oval, oval2, ofr, oat, ox, ocob, pid };
    return { linhas: N, pedidos: NO };
  }

  const vendedor = i => { const cl = M.dd.cli[M.lc[i]]; return M.ly[i] < cl[6] ? cl[4] : cl[5]; };
  const regiao = i => M.dd.reg[M.dd.cli[M.lc[i]][2]];
  const canal = i => M.dd.cli[M.lc[i]][1];
  const TOL_DESCONTO = 1e-9;
  const per = p => PER[p] || PER['26'];
  const soma = (rows, c) => rows.reduce((s, r) => s + r[c], 0);
  const cmp = (a, b) => (a < b ? -1 : a > b ? 1 : 0);
  const fcan = par => (par.canal === undefined || par.canal < 0 ? null : i => canal(i) === par.canal);

  function agrupa(a, b, key, nk, filt) {
    const z = () => new Float64Array(nk), g = { n: z(), rl: z(), lc: z(), cs: z(), fre: z(), com: z(), atd: z(), mid: z() }, peds = Array.from({ length: nk }, () => new Set());
    for (let i = 0; i < M.N; i++) {
      const y = M.ly[i]; if (y < a || y > b) continue;
      if (filt && !filt(i)) continue;
      const k = key(i); if (k < 0) continue;
      g.n[k]++; g.rl[k] += M.rl[i]; g.lc[k] += M.lcn[i]; g.cs[k] += M.cs[i];
      g.fre[k] += M.fre[i]; g.com[k] += M.com[i]; g.atd[k] += M.atd[i]; g.mid[k] += M.mid[i]; peds[k].add(M.lo[i]);
    }
    g.peds = peds; return g;
  }
  function lin(g, k) {
    const lucro = g.lc[k] - g.cs[k];
    return { n: g.n[k], rl: g.rl[k], lc: g.lc[k], cs: g.cs[k], fre: g.fre[k], com: g.com[k], atd: g.atd[k], mid: g.mid[k], lucro, pct: lucro / g.rl[k] * 100, nPed: g.peds[k].size };
  }

  function alcada(par) {
    const [a, b] = per(par.p), dd = M.dd, V = dd.vend.length, NC = dd.canal.length, r = new Map(); let maxDr = null;
    for (let i = 0; i < M.N; i++) {
      const y = M.ly[i]; if (y < a || y > b || !(M.tabv[i] > 0)) continue;
      if (par.canal >= 0 && canal(i) !== par.canal) continue;
      const key = vendedor(i) * NC + canal(i);
      let x = r.get(key); if (!x) { x = { n: 0, tab: 0, liq: 0, nAc: 0, nNao: 0, exc: 0 }; r.set(key, x); }
      const dr = (M.tabv[i] - M.val[i]) / M.tabv[i] * 100;
      x.n++; x.tab += M.tabv[i]; x.liq += M.val[i]; if (maxDr === null || dr > maxDr) maxDr = dr;
      if (dr > par.alcada + TOL_DESCONTO) { x.nAc++; x.nNao++; x.exc += (dr - par.alcada) / 100 * M.tabv[i]; }
    }
    const linhas = [];
    for (const [key, x] of r) linhas.push({ v: dd.vend[Math.floor(key / NC)], canal: dd.canal[key % NC], n: x.n, medio: (x.tab - x.liq) / x.tab * 100, nAc: x.nAc, nNao: x.nNao, exc: x.exc, tab: x.tab, liq: x.liq });
    linhas.sort((x, y) => y.exc - x.exc || cmp(x.v, y.v) || cmp(x.canal, y.canal));
    const o = { linhas, maxDr }; for (const k of ['n', 'nAc', 'nNao', 'exc', 'tab', 'liq']) o[k] = soma(linhas, k);
    return o;
  }
  function margemMin(par) {
    const [a, b] = per(par.p), dd = M.dd, g = new Map();
    for (let i = 0; i < M.N; i++) {
      const y = M.ly[i]; if (y < a || y > b) continue;
      if (par.canal >= 0 && canal(i) !== par.canal) continue;
      const key = M.lo[i] * 64 + M.ls[i]; let x = g.get(key); if (!x) { x = { rl: 0, lc: 0, o: M.lo[i], s: M.ls[i], canal: canal(i) }; g.set(key, x); }
      x.rl += M.rl[i]; x.lc += M.lcn[i];
    }
    const lim = par.mg - par.tol, fl = [];
    for (const x of g.values()) if (x.lc / x.rl * 100 < lim) fl.push(x);
    fl.sort((x, y) => x.lc / x.rl - y.lc / y.rl || cmp(M.pid[x.o], M.pid[y.o]) || cmp(dd.sku[x.s][1], dd.sku[y.s][1]));
    const vo = o => { const i = M.o0[o]; return dd.vend[vendedor(i)]; };
    return { nG: g.size, nF: fl.length, rlF: fl.reduce((s, x) => s + x.rl, 0), falta: fl.reduce((s, x) => s + par.mg / 100 * x.rl - x.lc, 0), nPed: new Set(fl.map(x => x.o)).size, rlT: [...g.values()].reduce((s, x) => s + x.rl, 0),
      top: fl.slice(0, 8).map(x => ({ pedido: M.pid[x.o], produto: dd.sku[x.s][1], vend: vo(x.o), canal: dd.canal[x.canal], rl: x.rl, mc: x.lc / x.rl * 100 })) };
  }
  const dia = (ym, d) => Date.UTC(+ym.slice(0, 4), +ym.slice(5, 7) - 1, d) / 864e5;
  const dstr = s => Date.UTC(+s.slice(0, 4), +s.slice(5, 7) - 1, +s.slice(8, 10)) / 864e5;
  function promo(par) {
    const dd = M.dd, J = par.janela, out = [], [pa, pb] = per(par.p || 'todos');
    for (const pr of dd.promo) {
      if (pr.de.slice(0, 7) < dd.ym[pa] || pr.de.slice(0, 7) > dd.ym[pb]) continue;   /* a Ada traz as promoções que começam dentro do período */
      const de = dstr(pr.de), ate = dstr(pr.ate), dias = ate - de + 1;
      for (const sk of pr.sku) {
        let qb = 0, qv = 0, qp = 0, rb = 0, rv = 0, cb = 0, nit = 0;
        for (let i = 0; i < M.N; i++) {
          if (M.ls[i] !== sk || canal(i) !== pr.canal) continue;
          const d = dia(dd.ym[M.ly[i]], M.od[M.lo[i]]);
          if (d < de - J || d > ate + dias) continue;
          nit++;
          if (d < de) { qb += M.lq[i]; rb += M.rl[i]; cb += M.cpv[i]; } else if (d <= ate) { qv += M.lq[i]; rv += M.rl[i]; } else qp += M.lq[i];
        }
        if (!nit) continue;
        const lb = qb / J * dias, ra = qb ? rb / qb : null, rp = qv ? rv / qv : null, cc = (ra && rp !== null) ? 1 - rp / ra : null, mm = ra ? (ra - cb / qb) / ra : null, ant = Math.max(lb - qp, 0);
        out.push({ id: pr.id, nome: pr.nome, sku: dd.sku[sk][0], canal: dd.canal[pr.canal], dias, lb, qv, incr: qv - lb, ant, liq: lb ? (qv - lb - ant) / lb * 100 : null,
          corte: cc !== null ? cc * 100 : null, limiar: (cc !== null && mm !== null && cc < mm && mm - cc !== 0) ? cc / (mm - cc) * 100 : null, desc: pr.desc });
      }
    }
    out.sort((x, y) => cmp(x.id, y.id) || cmp(x.sku, y.sku));
    return { linhas: out };
  }

  function frete(par) {
    const [a, b] = per(par.p), dd = M.dd, os = [];
    for (let o = 0; o < M.NO; o++) if (M.oy[o] >= a && M.oy[o] <= b && !(par.canal >= 0 && dd.cli[M.oc[o]][1] !== par.canal)) os.push(o);
    const n = os.length, ord = os.map((o, j) => j).sort((x, y) => M.oval2[os[x]] - M.oval2[os[y]] || x - y), qa = Math.floor(n / 4), ra = n % 4, quart = new Int8Array(n);
    let pos = 0; for (let k = 0; k < 4; k++) { const t = qa + (k < ra ? 1 : 0); for (let j = pos; j < pos + t; j++) quart[ord[j]] = k + 1; pos += t; }
    const g = new Map(); 
    os.forEach((o, j) => {
      const reg = dd.regiao[dd.reg[dd.cli[M.oc[o]][2]]], v = M.oval2[o], key = reg + '|' + quart[j];
      let x = g.get(key); if (!x) { x = { regiao: reg, faixa: quart[j], n: 0, sem: 0, val: 0, fre: 0, min: null, max: null }; g.set(key, x); }
      x.n++; x.val += v; x.fre += M.ocob[o]; x.min = x.min === null ? v : Math.min(x.min, v); x.max = x.max === null ? v : Math.max(x.max, v);
      if (M.ocob[o] === 0) x.sem++;
    });
    const linhas = [...g.values()].map(x => ({ regiao: x.regiao, faixa: x.faixa, de: x.min, ate: x.max, n: x.n, sem: x.sem, medio: x.fre / x.n, pct: x.fre / x.val * 100, fre: x.fre, val: x.val }));
    linhas.sort((x, y) => cmp(x.regiao, y.regiao) || x.faixa - y.faixa);
    return { linhas, n, sem: soma(linhas, 'sem'), fre: soma(linhas, 'fre'), val: soma(linhas, 'val') };
  }
  function clientes(par) {
    const [a, b] = per(par.p), dd = M.dd, nk = dd.cli.length, g = agrupa(a, b, i => M.lc[i], nk, fcan(par)), todos = [];
    for (let k = 0; k < nk; k++) if (g.n[k] > 0) todos.push(Object.assign({ k: dd.cli[k][0], canal: dd.canal[dd.cli[k][1]] }, lin(g, k)));
    const L = todos.slice().sort((x, y) => par.ordem === 'piores' ? x.lucro - y.lucro || cmp(x.k, y.k) : y.lucro - x.lucro || cmp(x.k, y.k));
    const best = todos.slice().sort((x, y) => y.lucro - x.lucro || cmp(x.k, y.k));
    const neg = todos.filter(x => x.lucro < 0);
    return { n: todos.length, nNeg: neg.length, nAbaixo: todos.filter(x => x.lucro < (par.limite || 0)).length, negSoma: soma(neg, 'lucro'), lucro: soma(todos, 'lucro'), rl: soma(todos, 'rl'), top10: soma(best.slice(0, 10), 'lucro'), linhas: L.slice(0, 10) };
  }
  function produto(par) {
    const [a, b] = per(par.p), dd = M.dd, nk = dd.sku.length;
    const g = agrupa(a, b, i => M.ls[i], nk, fcan(par)), L = [];
    for (let k = 0; k < nk; k++) if (g.n[k] > 0) L.push(Object.assign({ k: dd.sku[k][1] }, lin(g, k)));
    L.sort((x, y) => y.lucro - x.lucro || cmp(x.k, y.k));
    return { linhas: L, rl: soma(L, 'rl'), lucro: soma(L, 'lucro'), nNeg: L.filter(x => x.lucro < 0).length, nAbaixo: L.filter(x => x.lucro < (par.limite || 0)).length };
  }
  function canais(par) {
    const [a, b] = per(par.p), dd = M.dd, nk = dd.canal.length, g = agrupa(a, b, canal, nk, fcan(par)), L = [];
    for (let k = 0; k < nk; k++) if (g.n[k] > 0) { const x = Object.assign({ k: dd.canal[k] }, lin(g, k)); x.sit = x.lucro < 0 ? 'deficitário' : 'positivo'; x.abaixo = x.lucro < par.limite; L.push(x); }
    L.sort((x, y) => x.pct - y.pct || cmp(x.k, y.k));
    return { linhas: L, nDef: L.filter(x => x.sit === 'deficitário').length, nAbaixo: L.filter(x => x.abaixo).length, lucro: soma(L, 'lucro'), rl: soma(L, 'rl') };
  }
  function custoServir(par) {
    const [a, b] = per(par.p), dd = M.dd;
    let key, nk, nome;
    if (par.corte === 'canal') { key = canal; nk = dd.canal.length; nome = k => dd.canal[k]; }
    else if (par.corte === 'regiao') { key = regiao; nk = dd.regiao.length; nome = k => dd.regiao[k]; }
    else if (par.corte === 'produto') { key = i => M.ls[i]; nk = dd.sku.length; nome = k => dd.sku[k][1]; }
    else { key = i => M.lo[i]; nk = M.NO; nome = k => M.pid[k]; }
    const g = agrupa(a, b, key, nk, fcan(par)), L = [];
    for (let k = 0; k < nk; k++) if (g.n[k] > 0) L.push(Object.assign({ k: nome(k) }, lin(g, k)));
    L.sort((x, y) => y.cs - x.cs || cmp(x.k, y.k));
    const t = {}; for (const c of ['rl', 'cs', 'fre', 'com', 'atd', 'mid', 'lucro', 'lc', 'n']) t[c] = soma(L, c);
    return { linhas: par.corte === 'pedido' ? L.slice(0, 30) : L, nGrupos: L.length, total: t };
  }
  function alertaCliente(par) {
    const dd = M.dd, NM = dd.ym.length, nk = dd.cli.length, W = par.janela, P = par.persistencia;
    const lm = Array.from({ length: nk }, () => new Float64Array(NM)), tem = Array.from({ length: nk }, () => new Uint8Array(NM)), has = new Uint8Array(NM);
    const dl = i => dia(dd.ym[M.ly[i]], M.od[M.lo[i]]);
    if (!('ate' in par)) par = Object.assign({}, par, { ate: new Date(ultimaVenda() * 864e5).toISOString().slice(0, 10) });
    if (!/^\d{4}-\d{2}-\d{2}$/.test(par.ate || '')) throw new Error('alertaCliente pede a data de corte da base em par.ate, AAAA-MM-DD'); if (!(par.dias >= 1)) throw new Error('alertaCliente pede o período em dias em par.dias, e o padrão vem do pacote');
    const fim = Date.parse(par.ate) / 864e5, ini = fim - par.dias + 1;
    for (let i = 0; i < M.N; i++) { if (dl(i) < ini || dl(i) > fim || (par.canal >= 0 && canal(i) !== par.canal)) continue; const c = M.lc[i], y = M.ly[i]; lm[c][y] += M.lcn[i] - M.cs[i]; tem[c][y] = 1; has[y] = 1; }
    const out = [];
    for (let c = 0; c < nk; c++) {
      let m0 = -1; for (let y = 0; y < NM; y++) if (tem[c][y]) { m0 = y; break; }
      if (m0 < 0) continue;
      const wins = [];
      for (let t = 0; t < NM; t++) {
        if (!has[t] || t < m0 + W - 1) continue;
        let s = 0; for (let y = Math.max(0, t - W + 1); y <= t; y++) s += lm[c][y];
        wins.push([t, s]);
      }
      if (!wins.length) continue;
      let ult = 0, mmax = 0; for (const [t, s] of wins) { if (s >= 0) ult = Math.max(ult, t + 1); mmax = Math.max(mmax, t); }
      const n = wins.filter(x => x[0] + 1 > ult).length;
      if (n >= P) out.push({ nome: dd.cli[c][0], n, ultima: wins.find(x => x[0] === mmax)[1] });
    }
    out.sort((x, y) => x.ultima - y.ultima || cmp(x.nome, y.nome));
    let nTodos = 0; for (let c = 0; c < nk; c++) if (tem[c].some(x => x)) nTodos++;
    return { linhas: out, nTodos };
  }
  function orcado(par) {
    const ate = par.ate, linhas = par.orc.map(c => {
      const sm = (a, n) => a.slice(0, n).reduce((s, x) => s + x, 0), real = sm(c.r, ate), orc = sm(c.o, ate), dev = real - orc, ano = sm(c.o, 12), areal = ano - sm(c.r, ate), rest = 12 - ate;
      const att = c.s > 0 ? real / orc : 2 - real / orc, far = att >= par.verde ? 'verde' : (par.tol === null || par.tol === undefined) ? 'vermelho' : att >= par.verde - par.tol ? 'amarelo' : 'vermelho';
      return { n: c.n, real, orc, dev, rel: dev / Math.abs(orc) * 100, areal, ritmo: rest ? areal / rest : null, att, far };
    });
    return { linhas };
  }

  const rnd = (x, n) => { const f = Math.pow(10, n); return Math.sign(x) * Math.round((Math.abs(x) + 1e-10) * f) / f; };
  const div9 = (a, b) => (b === 0 ? null : rnd(a / b, 9));
  const AAAAMMDD = /^\d{4}-\d{2}-\d{2}$/;
  function bandaPreco(par) {
    if (!AAAAMMDD.test(par.de || '') || !AAAAMMDD.test(par.ate || '')) throw new Error('bandaPreco pede o período em par.de e par.ate, AAAA-MM-DD');
    if (!(par.limite >= 1) || !Array.isArray(par.quartis) || par.quartis.length !== 2 || !(par.quartis[0] > 0 && par.quartis[1] < 1 && par.quartis[0] < par.quartis[1])) throw new Error('bandaPreco pede o limite de produtos e os dois cortes de quartil do pacote, em par.limite e par.quartis');
    const dd = M.dd, d0 = dstr(par.de), d1 = dstr(par.ate), por = new Map();
    for (let i = 0; i < M.N; i++) {
      const d = dia(dd.ym[M.ly[i]], M.od[M.lo[i]]);
      if (d < d0 || d > d1 || !(M.lq[i] > 0) || (par.canal >= 0 && canal(i) !== par.canal)) continue;
      const k = M.ls[i]; let x = por.get(k); if (!x) { x = []; por.set(k, x); }
      x.push([div9(M.val[i], M.lq[i]), M.lq[i]]);
    }
    const out = [];
    for (const [k, it] of por) {
      it.sort((a, b) => a[0] - b[0]);
      let q = 0, pq = 0; for (const [p, n] of it) { q += n; pq += p * n; }
      const media = div9(pq, q); let sq = 0; for (const [p, n] of it) sq += n * (p - media) * (p - media);
      let ac = 0, q1 = null, q3 = null;
      for (const [p, n] of it) { ac += n; const a = div9(ac, q); if (q1 === null && a >= par.quartis[0]) q1 = p; if (q3 === null && a >= par.quartis[1]) q3 = p; }
      const mn = it[0][0], mx = it[it.length - 1][0], r = (a, b) => { const z = div9(a, b); return z === null ? null : rnd(z, 2); };
      out.push({ k: dd.sku[k][1], unidades: q, medio: rnd(media, 2), desvio: rnd(Math.sqrt(div9(sq, q)), 2), q1: rnd(q1, 2), q3: rnd(q3, 2), min: rnd(mn, 2), max: rnd(mx, 2), amplitude: r(mx, mn), razao: r(q3, q1) });
    }
    out.sort((a, b) => b.unidades - a.unidades || cmp(a.k, b.k));
    return { linhas: out.slice(0, par.limite), nProdutos: out.length, restantes: Math.max(out.length - par.limite, 0) };
  }
  function indLinhas(par) {
    if (!Array.isArray(par.linhas)) throw new Error('os indicadores pedem as linhas do pacote de dados em par.linhas');
    const u = par.unidade === undefined || par.unidade === null ? '' : par.unidade;
    return par.linhas.filter(r => r.mes >= par.mesDe && r.mes <= par.mesAte && (u === '' || r.unidade === u)).sort((a, b) => cmp(a.mes, b.mes) || cmp(a.unidade, b.unidade));
  }
  const lucroBruto = r => r.receita_liquida * r.margem_bruta / 100;
  function indEbit(par) {
    return { linhas: indLinhas(par).map(r => ({ mes: r.mes, unidade: r.unidade, rl: rnd(r.receita_liquida, 2), lb: rnd(lucroBruto(r), 2), desp: rnd(r.despesas_operacionais, 2), ebit: rnd(lucroBruto(r) - r.despesas_operacionais, 2) })) };
  }
  function indMargens(par) {
    const pct = (a, b) => { const z = b === 0 ? null : a / b * 100; return z === null ? null : rnd(z, 1); };
    return { linhas: indLinhas(par).map(r => ({ mes: r.mes, unidade: r.unidade, rl: rnd(r.receita_liquida, 2), mb: rnd(r.margem_bruta, 1), cmv: rnd(100 - r.margem_bruta, 1),
      desp: pct(r.despesas_operacionais, r.receita_liquida), mebit: pct(lucroBruto(r) - r.despesas_operacionais, r.receita_liquida) })) };
  }
  function indVariacaoEbit(par) {
    return { linhas: indLinhas(par).map(r => ({ mes: r.mes, unidade: r.unidade, rl: rnd(r.receita_liquida, 2), mb: rnd(r.margem_bruta, 1), ebit: rnd(lucroBruto(r) - r.despesas_operacionais, 2), variacao: rnd(0.01 * lucroBruto(r), 2) })) };
  }

  const ultimaVenda = () => { let m = 0; for (let i = 0; i < M.N; i++) m = Math.max(m, dia(M.dd.ym[M.ly[i]], M.od[M.lo[i]])); return m; };
  function totais(p) { const [a, b] = per(p), g = agrupa(a, b, () => 0, 1, null), x = lin(g, 0); return { n: x.n, rl: x.rl, lc: x.lc, cs: x.cs, lucro: x.lucro }; }
  return { carrega, alcada, margemMin, promo, frete, clientes, produto, canais, custoServir, alertaCliente, orcado, ultimaVenda, bandaPreco, indEbit, indMargens, indVariacaoEbit, totais, TOL_DESCONTO, PER, PERROT, get M() { return M; } };
})();
if (typeof module !== 'undefined' && module.exports) module.exports = Motor;
