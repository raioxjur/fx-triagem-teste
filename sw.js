const prefix='fx-adv-'+self.registration.scope+'-';
const cacheName=prefix+'v8';
const files=['conversa.js','conversa.css','recepcao.js','encaminhar.html','handoff.js','piloto.html','piloto.js','piloto.css','simbolo-fx.png','logo-ferreira-xavier.png','index.html','app.js','escritorio.js','style.css','app.webmanifest','relevo.webp','icon-180.png','icon-192.png','icon-512.png'];
self.addEventListener('install',event=>event.waitUntil(caches.open(cacheName).then(cache=>cache.addAll(files)).then(()=>self.skipWaiting())));
self.addEventListener('activate',event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith(prefix)&&k!==cacheName).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',event=>{
 const req=event.request;
 if(req.method!=='GET'||!req.url.startsWith(self.registration.scope))return;
 const path=req.url.slice(self.registration.scope.length).split('?')[0];
 if(path&&!files.includes(path))return;
 event.respondWith((async()=>{
 const cache=await caches.open(cacheName);
 const key=path||'index.html';
 try{const response=await fetch(req);if(response.ok)await cache.put(key,response.clone());return response}
 catch{return (await cache.match(key))||Response.error()}
 })());
});


