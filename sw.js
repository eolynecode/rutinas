/* Guarda la app para que abra sin conexión. Sube VERSION al cambiar archivos. */
const VERSION='rutinas-v15';
const SHELL=['./','index.html','rutinas.js','mapa.js','fiesta.js','figuras.js','temas.css','app.js','manifest.webmanifest','icons/icon-180.png','icons/icon-192.png',
 'https://cdnjs.cloudflare.com/ajax/libs/maplibre-gl/5.24.2/maplibre-gl.min.js','https://cdnjs.cloudflare.com/ajax/libs/maplibre-gl/5.24.2/maplibre-gl.min.css'];
// cache:'reload' evita copiar archivos viejos de la caché del navegador
self.addEventListener('install',e=>{e.waitUntil(caches.open(VERSION).then(c=>c.addAll(SHELL.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==VERSION&&k!=='mapa').map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
 const u=new URL(e.request.url);
 if(e.request.method!=='GET')return;
 if(u.hostname==='tiles.openfreemap.org'){
  // El índice se pide siempre (cambia cada semana); las zonas ya vistas salen de la copia, con un límite de espacio
  e.respondWith(caches.open('mapa').then(async c=>{
   const idx=u.pathname==='/planet',hit=await c.match(e.request);
   if(hit&&!idx)return hit;
   try{const r=await fetch(e.request);if(r.ok){const cl=r.clone();e.waitUntil(c.put(e.request,cl).then(async()=>{if(Math.random()<.05){const k=await c.keys();await Promise.all(k.slice(0,Math.max(0,k.length-700)).map(x=>c.delete(x)))}}).catch(()=>{}))}return r}
   catch(x){if(hit)return hit;throw x}
  }));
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
