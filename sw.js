/* Service worker — Equilíbrio Produtivo (offline-first) */
const VER='eqp-v2.1.1';
const ASSETS=['./','index.html','css/style.css','manifest.webmanifest','icons/icon.svg','icons/icon-192.png','icons/icon-512.png','icons/icon-180.png',
 'js/vendor/react.production.min.js','js/vendor/react-dom.production.min.js','js/vendor/htm.js','js/fx.js','js/ui.js','js/core.js','js/charts.js','js/v-home.js','js/v-habits.js','js/v-plan.js','js/v-books.js','js/v-foco.js','js/v-courses.js','js/v-daily.js','js/v-dreams.js','js/v-ikigai.js','js/v-prod.js','js/v-settings.js','js/main.js'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(VER).then(c=>Promise.all(ASSETS.map(a=>fetch(new Request(a,{cache:'reload'})).then(r=>r.ok?c.put(a,r):null).catch(()=>null)))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==VER).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const req=e.request;if(req.method!=='GET')return;
  const url=new URL(req.url);
  if(url.origin===location.origin){
    /* app: rede primeiro (pega atualizações), cache como reserva offline */
    e.respondWith(fetch(req,{cache:'no-cache'}).then(r=>{if(r.ok){const cp=r.clone();caches.open(VER).then(c=>c.put(req,cp))}return r})
      .catch(()=>caches.match(req).then(m=>m||(req.mode==='navigate'?caches.match('index.html'):Response.error()))));
  }else if(/fonts\.(googleapis|gstatic)\.com$/.test(url.host)){
    /* fontes: cache primeiro, atualiza em segundo plano */
    e.respondWith(caches.open(VER).then(c=>c.match(req).then(m=>{
      const f=fetch(req).then(r=>{if(r.ok)c.put(req,r.clone());return r}).catch(()=>m);return m||f})));
  }
});
