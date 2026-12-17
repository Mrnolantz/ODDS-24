/* Cache-first app shell so the demo opens fast and offline. Bump CACHE on each release. */
const CACHE='odds24-v1',FILES=['./','index.html','admin.html','css/styles.css','js/data.js','js/store.js','js/ui.js','js/app.js','js/admin.js','icon.svg','manifest.json'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==CACHE).map(x=>caches.delete(x))))));
self.addEventListener('fetch',e=>{if(e.request.method!=='GET')return;e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request)))});
