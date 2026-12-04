// Only the app shell. The encrypted data files (data/) are kept by the page itself, in the cache "wl-data".
// Scope is wl/ only: the montage QR pages one level up are never touched.
const SHELL='wl-shell-10', FILES=['./','manifest.webmanifest','icon-192.png','icon-180.png','logo.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(SHELL).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('wl-shell-')&&k!==SHELL).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url), scope=new URL(self.registration.scope);
  if(e.request.method!=='GET'||u.origin!==scope.origin||!u.pathname.startsWith(scope.pathname)||u.pathname.startsWith(scope.pathname+'data/')) return;
  // newest version first; the stored copy when there is no (or very slow) internet
  e.respondWith((async()=>{
    const c=await caches.open(SHELL), key=e.request.mode==='navigate'?'./':e.request;
    const ctl=new AbortController(), tm=setTimeout(()=>ctl.abort(),4000);
    try{ const r=await fetch(e.request.url,{cache:'no-cache',signal:ctl.signal}); if(r.ok) await c.put(key,r.clone()); return r; }
    catch(x){ const hit=await c.match(key); if(hit) return hit; throw x; }
    finally{ clearTimeout(tm); }
  })());
});
