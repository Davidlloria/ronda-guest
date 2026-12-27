const cacheName='ronda-guest-1.0-01'
const entries=['./','./index.html','./fiesta.html','./guest.js','./jsQR.js','./icon192.png','./icon512.png','./manifest.webmanifest']
self.addEventListener('install',e=>e.waitUntil(caches.open(cacheName).then(c=>c.addAll(entries)).then(()=>self.skipWaiting())))
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('ronda-guest-')&&k!==cacheName).map(k=>caches.delete(k)))).then(()=>self.clients.claim())))
self.addEventListener('fetch',e=>{
 if(e.request.method==='GET'&&entries.some(p=>new URL(p,self.registration.scope).href===e.request.url))
  e.respondWith(caches.open(cacheName).then(async c=>await c.match(e.request)||fetch(e.request)))
})
