const APP='field-map-app-v3';
const TILES='field-map-local-tiles-v2';
const CDN='https://unpkg.com/leaflet@1.9.4/dist/';
const CORE=['./','./index.html','./manifest.json','./icon-192.png','./icon-512.png',CDN+'leaflet.css',CDN+'leaflet.js',CDN+'images/layers.png',CDN+'images/layers-2x.png',CDN+'images/marker-icon.png',CDN+'images/marker-icon-2x.png',CDN+'images/marker-shadow.png'];
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const cache=await caches.open(APP);
 await cache.addAll(CORE.map(u=>new Request(new URL(u,self.registration.scope),{cache:'reload',mode:'cors'})));
 await self.skipWaiting();
})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 for(const k of await caches.keys()) if(k==='safety-cone-app-v1'||k==='safety-cone-tiles-v1'||(k.startsWith('field-map-app-')&&k!==APP)) await caches.delete(k);
 await self.clients.claim();
})()));
self.addEventListener('fetch',e=>{
 if(e.request.method!=='GET') return;
 const u=new URL(e.request.url), scope=new URL(self.registration.scope);
 if(u.origin===scope.origin && u.pathname.startsWith(scope.pathname+'tiles/')){
  e.respondWith((async()=>{const c=await caches.open(TILES); return await c.match(e.request)||await fetch(e.request).catch(()=>new Response('',{status:503}));})()); return;
 }
 if(e.request.mode==='navigate' && u.origin===scope.origin && u.pathname.startsWith(scope.pathname)){
  e.respondWith((async()=>{const c=await caches.open(APP); return await c.match(new URL('index.html',scope))||await fetch(e.request);})()); return;
 }
 if(CORE.some(x=>new URL(x,scope).href===u.href)) e.respondWith((async()=>{const c=await caches.open(APP);return await c.match(e.request)||await fetch(e.request);})());
});
