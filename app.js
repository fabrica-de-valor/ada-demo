/* Leva o endereço antigo à versão atual do app, com o convite que vier no endereço. */
if (!/\/v3\/$/.test(location.pathname)) {
  if ('serviceWorker' in navigator) navigator.serviceWorker.getRegistration('./').then(r => { if (r) r.update(); }).catch(() => { /* a troca acontece na próxima abertura */ });
  location.replace('v3/' + location.search + location.hash);
}
