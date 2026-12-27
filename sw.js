// الشبكة أولاً حتى توصل التحديثات، والنسخة المخزونة عند انقطاع الإنترنت
const CACHE='mb-lab-v1',FILES=["./", "css/styles.css", "icon-192.png", "icon-512.png", "index.html", "js/app.js", "js/assembly.js", "js/back-photo.js", "js/boot.js", "js/curriculum.js", "js/disassembly.js", "js/features.js", "js/models.js", "js/mp-catalog.js", "js/photos.js", "js/texts.js", "js/three.min.js", "manifest.webmanifest"];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)));self.skipWaiting()});
self.addEventListener('activate',e=>e.waitUntil(clients.claim()));
self.addEventListener('fetch',e=>{if(e.request.method!=='GET')return;
e.respondWith(fetch(e.request,{cache:'no-cache'}).then(res=>{const copy=res.clone();caches.open(CACHE).then(c=>c.put(e.request,copy));return res}).catch(()=>caches.match(e.request,{ignoreSearch:true})))});
