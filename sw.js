// Tanquetas: guarda el juego en el móvil para que abra rápido y funcione sin internet (1 jugador y en el mismo móvil).
const V='tanquetas-v1';
const CORE=['./','index.html','peerjs.min.js','manifest.json','icon-192.png','icon-512.png','icon-maskable-512.png','icon-180.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
const keep=(req,res)=>{if(res&&(res.ok||res.type==='opaque')){const c=res.clone();caches.open(V).then(x=>x.put(req,c))}return res};
self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!=='GET')return;
  const u=new URL(r.url);
  if(u.origin===location.origin){
    // La página: primero internet (para coger versiones nuevas) y si no hay, la guardada
    if(r.mode==='navigate'||u.pathname.endsWith('.html')){e.respondWith(fetch(r).then(res=>keep(r,res)).catch(()=>caches.match(r).then(m=>m||caches.match('index.html'))));return}
    e.respondWith(caches.match(r).then(m=>m||fetch(r).then(res=>keep(r,res))));return;
  }
  if(/(^|\.)fonts\.(googleapis|gstatic)\.com$/.test(u.hostname))e.respondWith(caches.match(r).then(m=>m||fetch(r).then(res=>keep(r,res))));
});
