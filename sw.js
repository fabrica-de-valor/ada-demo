/* Encerra o modo sem internet do endereço antigo. Apaga só as cópias das versões 1 e 2 e deixa a da versão atual. */
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => { e.waitUntil(Promise.all(['ada-app-v1', 'ada-app-v2'].map(k => caches.delete(k))).then(() => self.registration.unregister())); });
