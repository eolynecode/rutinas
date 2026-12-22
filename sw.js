/* Guarda la app para que abra sin conexión. Sube VERSION al cambiar archivos. */
const VERSION='rutinas-v10';
const SHELL=['./','index.html','rutinas.js','figuras.js','temas.css','app.js','manifest.webmanifest','icons/icon-180.png','icons/icon-192.png',
 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.js','https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.css'];
// cache:'reload' evita copiar archivos viejos de la caché del navegador
self.addEventListener('install',e=>{e.waitUntil(caches.open(VERSION).then(c=>c.addAll(SHELL.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==VERSION&&k!=='tiles').map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
 const u=new URL(e.request.url);
 if(e.request.method!=='GET')return;
 if(u.hostname.endsWith('tile.openstreetmap.org')){
  e.respondWith(caches.open('tiles').then(async c=>{const hit=await c.match(e.request);const net=fetch(e.request).then(r=>{if(r.ok)c.put(e.request,r.clone());return r}).catch(()=>hit);return hit||net}));
  return;
 }
 if(u.origin===location.origin){
  // Red primero para tener siempre la última versión; caché si no hay conexión
  // no-cache: siempre pregunta al servidor (respuesta 304 ligera si no cambió), así no se mezclan versiones
  e.respondWith(fetch(e.request.url,{cache:'no-cache',credentials:'same-origin'}).then(r=>{if(r.ok){const cl=r.clone();caches.open(VERSION).then(c=>c.put(e.request,cl))}return r}).catch(()=>caches.match(e.request,{ignoreSearch:true}).then(r=>r||caches.match('index.html'))));
  return;
 }
 e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request).then(res=>{if(res.ok){const cl=res.clone();caches.open(VERSION).then(c=>c.put(e.request,cl))}return res})));
});
