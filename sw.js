// يفتح من النسخة المخزونة فوراً، ويجلب التحديث بالخلفية للمرة القادمة
const CACHE='mb-lab-v4',FILES=["./", "css/styles.css", "icon-192.png", "icon-512.png", "index.html", "js/app.js", "js/assembly.js", "js/back-photo.js", "js/boot.js", "js/curriculum.js", "js/disassembly.js", "js/features.js", "js/models.js", "js/mp-catalog.js", "js/photos.js", "js/sheet.js", "js/texts.js", "js/three.min.js", "manifest.webmanifest"];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))));self.skipWaiting()});
self.addEventListener('activate',e=>e.waitUntil(caches.delete('mb-lab-v3').then(()=>clients.claim())));
self.addEventListener('fetch',e=>{if(e.request.method!=='GET')return;
const fresh=fetch(e.request,{cache:'no-cache'}).then(async res=>{if(res.ok||res.type==='opaque')await(await caches.open(CACHE)).put(e.request,res.clone());return res});
e.waitUntil(fresh.catch(()=>{}));
e.respondWith(caches.match(e.request,{ignoreSearch:true}).then(hit=>hit||fresh))});
