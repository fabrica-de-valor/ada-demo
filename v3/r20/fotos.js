/* Fotos do app, do banco da Fábrica de Valor (Pexels, uso comercial). Caixa com resultado usa foto sem rosto, como pede a licença. */
'use strict';
const FT = {
  a: { 1: 'planilha', 2: 'notebook', 3: 'quadro2', 4: 'painel', 5: 'calculadora', 6: 'caixas', 7: 'corredor', 8: 'potes', 9: 'estante', 10: 'pizza', 11: 'conferencia', 12: 'notebook', 13: 'tablet', 14: 'calculadora', 15: 'anotacao', 16: 'contrato', 17: 'oficina', 18: 'livros', 19: 'prancheta', 20: 'acordo', 21: 'embalagem', 22: 'calculadora', 23: 'mesa', 101: 'prancheta', 102: 'grafico', 103: 'quadro2', 104: 'planilha' },
  sim: { desc: 'calculadora', alt: 'acordo', min: 'potes' },
  m: { alc: 'contrato', mmin: 'planilha', promo: 'estante', frete: 'embalagem', cli: 'acordo', prod: 'potes', canal: 'notebook', cs: 'corredor', alerta: 'conferencia', orc: 'quadro2' },
  k: { diagnostico: 'quadro2', 'scan-de-mercado': 'prancheta', pricing: 'calculadora', 'revenue-management': 'grafico', 'trade-marketing': 'potes', 'maquina-de-vendas': 'pizza', 'venda-ao-governo': 'contrato', 'aquisicao-de-clientes': 'notebook', 'retencao-de-clientes': 'acordo', 'prevencao-de-churn': 'conferencia', 'canal-de-parceiros': 'embalagem', 'custo-de-servir': 'corredor', 'eficiencia-produtividade-e-reducao-de-custos': 'oficina', tesouraria: 'anotacao', 'custeio-abc': 'caixas', dre: 'planilha', 'fechamento-e-conciliacao-gerencial': 'livros', 'fluxo-de-caixa': 'painel', 'modelo-de-governanca': 'mesa', 'indicadores-e-dashboards': 'tablet', 'remuneracao-e-incentivos': 'prancheta' },
  d: { '2.3': 'calculadora', '3.1': 'corredor', '5.4': 'quadro2' },
  n: { Custos: 'calculadora', Varejo: 'potes', Preço: 'acordo', Consumo: 'estante', Logística: 'embalagem', Canais: 'notebook', Crédito: 'contrato', Promoção: 'caixas' },
  t: { res: 'planilha', com: 'caixas', fin: 'calculadora', pes: 'acordo', pre: 'estante', ind: 'quadro2' },
  x: { bench: 'grafico', noticias: 'livros', metodos: 'mesa', sim: 'calculadora' }
};
const foto = (n, c) => `<img class="ft${c ? ' ' + c : ''}" src="fotos/${n}.webp" alt="" loading="lazy" decoding="async" draggable="false">`;
/* foto de um endereço do app, para a busca e as listas */
const fotoR = r => { const [t, a] = r.split('/'); return (FT[t] && FT[t][a]) || FT.x[t] || (t === 'k' ? FT.k[a] : '') || 'mesa'; };
const faixaFoto = n => `<div class="faixa">${foto(n)}</div>`;
const mini = n => `<span class="mf">${foto(n)}</span>`;

/* tema escuro por padrão, e a escolha da pessoa fica no aparelho */
const TEMA = () => (document.documentElement.dataset.tema === 'claro' ? 'claro' : 'escuro');
function poeTema(t) {
  if (t === 'claro') document.documentElement.dataset.tema = 'claro'; else delete document.documentElement.dataset.tema;
  document.querySelector('meta[name=theme-color]').content = t === 'claro' ? '#FFFFFF' : '#0B0E13';
  try { localStorage.setItem('ada-app-tema', t); } catch (e) { /* vale só nesta visita */ }
}
const LUA = '<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/></svg>', SOL = '<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6 7 7M17 17l1.4 1.4M18.4 5.6 17 7M7 17l-1.4 1.4"/></svg>';
