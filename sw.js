/* App-only offline shell. Updates activate naturally after old clients close. */
const VERSION="0.6.1";
const scope=new URL("./",self.location.href);
const prefix="denki-shell:"+scope.href+":";
const cacheName=prefix+VERSION;
const files=[
 "./index.html",
 "./style.css?v=0.6.1",
 "./circuit.js?v=0.6.1",
 "./lessons.js?v=0.6.1",
 "./experiments.js?v=0.6.1",
 "./learning-nav.js?v=0.6.1",
 "./comparison-lab.js?v=0.6.1",
 "./electricity-book.js?v=0.6.1",
 "./invention-lab.js?v=0.6.1",
 "./backup.js?v=0.6.1",
 "./app.js?v=0.6.1",
 "./pwa.js?v=0.6.1",
 "./manifest.webmanifest",
 "./favicon.svg",
 "./assets/icon-192.png",
 "./assets/icon-512.png",
 "./assets/course-illustrations.png"
];
const urls=files.map(path=>new URL(path,scope).href);
const shell=new URL("./index.html",scope).href;
const staticURLs=new Set(urls);
self.addEventListener("install",event=>{
 event.waitUntil((async()=>{const cache=await caches.open(cacheName);await cache.addAll(urls.map(url=>new Request(url,{cache:"reload"})))})());
});
self.addEventListener("activate",event=>{
 event.waitUntil((async()=>{for(const key of await caches.keys())if(key.startsWith(prefix)&&key!==cacheName)await caches.delete(key)})());
});
self.addEventListener("fetch",event=>{
 const request=event.request;
 if(request.method!=="GET")return;
 const url=new URL(request.url);
 if(url.origin!==scope.origin||!url.pathname.startsWith(scope.pathname))return;
 const navigation=request.mode==="navigate"&&(url.pathname===scope.pathname||url.pathname===new URL(shell).pathname);
 if(!navigation&&!staticURLs.has(url.href))return;
 event.respondWith((async()=>{const cache=await caches.open(cacheName);const hit=await cache.match(navigation?shell:url.href);if(hit)return hit;return fetch(request)})());
});
