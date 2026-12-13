// Independent pilot scope; never deletes existing denki-shell caches.
const scope=new URL("./",self.location.href);
const prefix="denki-3d-pilot:"+scope.href+":", name=prefix+"r6a-r180";
const files=["./","./index.html","./lab.css","./main.mjs","./model.mjs","./view.mjs","./vendor/three.module.min.js","./vendor/three.core.min.js","../experiments.js","./motor.html","./motor.css","./motor-model.mjs","./motor-ui.mjs","./motor-view.mjs","../circuit.js","./generator.html","./generator.css","./generator-model.mjs","./generator-ui.mjs","./generator-view.mjs","./induction.html","./induction.css","./induction-model.mjs","./induction-ui.mjs","./induction-view.mjs","./plate.html","./plate.css","./plate-model.mjs","./plate-ui.mjs","./plate-view.mjs"].map(p=>new URL(p,scope).href);
self.addEventListener("install",e=>e.waitUntil((async()=>{const c=await caches.open(name);await c.addAll(files.map(u=>new Request(u,{cache:"reload"})))} )()));
self.addEventListener("activate",e=>e.waitUntil((async()=>{for(const k of await caches.keys())if(k.startsWith(prefix)&&k!==name)await caches.delete(k);await self.clients.claim()})()));
self.addEventListener("fetch",e=>{if(e.request.method!=="GET"||!files.includes(e.request.url))return;e.respondWith((async()=>{const c=await caches.open(name);return await c.match(e.request.url)||fetch(e.request)})())});
