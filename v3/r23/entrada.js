/* Tela de entrada e conversa de acesso, só a aparência. Não autentica, não pede CPF nem senha, não envia e não guarda o que a pessoa escreve. */
const ENTROU = 'ada-app-v3-entrou'; let EN = 0, enSheet = null;
const enEl = () => $('#entra'), enPausa = ms => new Promise(r => setTimeout(r, matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : ms));
const enAviso = '<div class="en-aviso">Demonstração, sem acesso a conta real</div>';
/* a entrada entra no histórico, para o voltar do aparelho andar um passo de cada vez. enP é o nível do painel */
let enP = 0; const enNv = () => (history.state && history.state.en) || 0, enPoe = n => history.pushState({ en: n }, '', location.href);
function abreEntrada(solta) { enP = solta ? 0 : 1; if (!solta) enPoe(1); painelEn(); }
window.addEventListener('popstate', () => { const e = enEl(); if (!e || !e.classList.contains('on')) return; enNv() < enP ? saiEntrada() : painelEn(); });
document.addEventListener('keydown', ev => { const x = ev.key === 'Escape' && document.querySelector('#entra.on .en-cab button'); if (x) x.click(); });
function painelEn() {
  let e = enEl(); if (!e) { e = document.createElement('div'); e.id = 'entra'; document.querySelector('.phone').appendChild(e); }
  EN++; e.className = 'en on'; document.querySelectorAll('.phone > .screen, #nav').forEach(x => { x.inert = true; });
  e.innerHTML = `${foto('entrada', 'en-ft')}<div class="en-topo"><img src="icones/icone-192.png" alt="Ada" width="92" height="92"><span>da Fábrica de Valor</span></div><div class="en-arte"></div>
 <div class="en-pan">${enAviso}<div class="en-ola">Olá${S.nome ? ', ' + esc(S.nome) : ''}</div>
 <button class="en-b1" onclick="conversaEn('acesso')">Acessar minha conta</button><button class="en-b2" onclick="conversaEn('nova')">Abrir a conta da minha empresa</button></div>`;
  e.tabIndex = -1; e.focus({ preventScroll: true });
}
function saiEntrada(r) {
  EN++; const e = enEl(), n = e && e.classList.contains('on') && r ? enNv() : 0; if (e) { e.className = 'en'; e.innerHTML = ''; } enSheet = null;
  document.querySelectorAll('.phone > .screen, #nav').forEach(x => { x.inert = false; });
  try { sessionStorage.setItem(ENTROU, '1'); } catch (x) { /* sem armazenamento */ } if (!r) return;
  /* tira do histórico os passos da entrada antes de seguir, para o voltar não repetir a mesma tela */
  const segue = () => { if (!(r === 'inicio' && /^(#\/?(inicio)?)?$/.test(location.hash))) go(r); };
  if (n) { window.addEventListener('popstate', segue, { once: true }); history.go(-n); } else segue();
}
const enFim = () => { const l = $('#en-log'); l.scrollTop = l.scrollHeight; };
function enEu(t) { const b = document.createElement('div'); b.className = 'en-eu'; b.textContent = t; $('#en-log').appendChild(b); enFim(); }
async function enDiz(v, ...ts) {
  for (const t of ts) {
    const b = document.createElement('div'); b.className = 'en-ada pensa'; b.innerHTML = '<i></i><i></i><i></i>'; $('#en-log').appendChild(b); enFim();
    await enPausa(450 + Math.min(700, t.length * 9)); if (v !== EN) throw enEl; b.className = 'en-ada'; b.textContent = t; enFim();
  }
}
/* botões dentro do último balão; devolve o escolhido */
function enBotoes(ops) {
  return new Promise(ok => {
    const g = document.createElement('div'); g.className = 'en-ops'; $('#en-log').lastElementChild.appendChild(g);
    ops.forEach(o => { const b = document.createElement('button'); b.textContent = o; b.onclick = () => { g.remove(); ok(o); }; g.appendChild(b); }); enFim(); g.firstChild.focus({ preventScroll: true });
  });
}
function enEscolhe(ops) {
  return new Promise(ok => {
    const d = document.createElement('div'); d.className = 'en-dim'; d.innerHTML = `<div class="en-sel" role="dialog" aria-modal="true" aria-label="Selecione"><h3>Selecione</h3>${ops.map((o, i) => `<label><span>${o}</span><input type="radio" name="en-r" value="${i}"></label>`).join('')}<button class="en-b1" disabled>Confirmar</button></div>`;
    [...enEl().children].forEach(x => { x.inert = true; }); enEl().appendChild(d); const b = d.querySelector('button');
    /* a conversa sobe para a última pergunta ficar acima do painel */
    const l = $('#en-log'), s = d.querySelector('.en-sel'); l.style.paddingBottom = Math.max(0, l.getBoundingClientRect().bottom - (innerHeight - s.offsetHeight)) + 16 + 'px'; enFim(); d.addEventListener('change', () => { b.disabled = false; });
    b.onclick = () => { const i = +d.querySelector('input:checked').value; d.remove(); l.style.paddingBottom = ''; [...enEl().children].forEach(x => { x.inert = false; }); ok(ops[i]); }; d.querySelector('input').focus({ preventScroll: true });
  });
}
function enEscreve(dica) {
  return new Promise(ok => {
    const f = $('#en-form'), i = f.querySelector('input'), b = f.querySelector('button'); f.hidden = false; i.value = ''; i.placeholder = dica; i.setAttribute('aria-label', dica); b.disabled = true; enFim(); i.focus({ preventScroll: true });
    i.oninput = () => { b.disabled = !i.value.trim(); }; f.onsubmit = ev => { ev.preventDefault(); const t = i.value.trim(); if (!t) return; f.hidden = true; i.value = ''; ok(t); };
  });
}
async function conversaEn(tipo) {
  const v = ++EN, e = enEl(); enPoe(enP + 1);
  e.innerHTML = `<div class="en-cab"><button onclick="history.back()" aria-label="Fechar a conversa"><svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 5 5 19"/></svg></button>${enAviso}</div><div class="en-log" id="en-log" role="log" aria-live="polite"></div><form class="en-form" id="en-form" hidden autocomplete="off"><input maxlength="40" autocomplete="off" enterkeyhint="send"><button aria-label="Enviar"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 4l17 8-17 8 3-8z" fill="currentColor"/></svg></button></form>`;
  const entra = 'Entrar na demonstração', fala = 'Falar com a Fábrica de Valor';
  try {
    if (tipo === 'acesso') {
      await enDiz(v, `Olá${S.nome ? ', ' + S.nome : ''}!`, 'Que bom ver você aqui.', 'No app de verdade, eu confirmo que é você antes de mostrar os números da sua empresa.', 'Esta é uma demonstração. Não peço CPF nem senha, e nada do que você fizer nesta conversa fica guardado.');
      enEu(await enBotoes(['Simular a confirmação'])); await enDiz(v, 'Pronto, confirmação simulada.', 'Você vai ver a Trigalis Alimentos Naturais, uma empresa fictícia.');
      await enBotoes([entra]); return saiEntrada('inicio');
    }
    await enDiz(v, 'Olá!', 'Que bom ver você aqui.', 'Vou mostrar como se abre a conta de uma empresa. É uma demonstração, e nada do que você escrever nesta conversa fica guardado.', 'Primeiro, o que você quer fazer?');
    const q = await enEscolhe(['Conhecer a Ada na minha empresa', 'Entrar numa empresa que já é cliente']); enEu(q); await enDiz(v, 'Combinado. Como você quer que eu chame você?');
    const n = await enEscreve('Escreva o seu nome'); enEu(n); await enDiz(v, `Prazer, ${n}. Qual é o nome da empresa?`);
    const x = await enEscreve('Escreva o nome da empresa'); enEu(x);
    await enDiz(v, `No app de verdade, a conta só abre depois que eu confirmo quem você é e a sua ligação com a empresa ${x}.`, 'Por enquanto, você pode ver a demonstração com a Trigalis Alimentos Naturais, uma empresa fictícia, ou falar com a nossa equipe.');
    const f = await enBotoes([entra, fala]); saiEntrada('inicio'); if (f === fala) waFdv('Olá. Vi o app de demonstração da Ada e quero conversar sobre a minha empresa.');
  } catch (z) { if (z !== enEl) throw z; }
}
function talvezEntrada() { let ja = false; try { ja = sessionStorage.getItem(ENTROU) === '1'; } catch (e) { /* mostra */ } if (!ja && /^(#\/?(inicio)?)?$/.test(location.hash)) abreEntrada(1); }
window.addEventListener('hashchange', () => { if (enEl() && enEl().classList.contains('on')) saiEntrada(); });
