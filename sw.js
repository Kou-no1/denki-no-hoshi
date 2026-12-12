/* App-only offline shell. Updates activate naturally after old clients close. */
const VERSION="1.0.0-rc.4";
const scope=new URL("./",self.location.href);
const prefix="denki-shell:"+scope.href+":";
const cacheName=prefix+VERSION;
// Only reviewed, packaged book images; tests enforce parity with visual-kit.js.
const reviewedBookAssetFiles=[];
const files=[
 "./index.html",
 "./style.css?v=1.0.0-rc.4",
 "./inquiry.css?v=1.0.0-rc.4",
 "./circuit.js?v=1.0.0-rc.4",
 "./lessons.js?v=1.0.0-rc.4",
 "./experiments.js?v=1.0.0-rc.4",
 "./learning-nav.js?v=1.0.0-rc.4",
 "./visual-kit.js?v=1.0.0-rc.4",
 "./comparison-lab.js?v=1.0.0-rc.4",
 "./electricity-book.js?v=1.0.0-rc.4",
 "./invention-lab.js?v=1.0.0-rc.4",
 "./inquiry-lab.js?v=1.0.0-rc.4",
 "./inquiry-ui.js?v=1.0.0-rc.4",
 "./research-lab.js?v=1.0.0-rc.4",
 "./classroom-lab.js?v=1.0.0-rc.4",
 "./release-ui.js?v=1.0.0-rc.4",
 "./content-finder.js?v=1.0.0-rc.4",
 "./backup.js?v=1.0.0-rc.4",
 "./app.js?v=1.0.0-rc.4",
 "./pwa.js?v=1.0.0-rc.4",
 "./manifest.webmanifest",
 "./favicon.svg",
 "./assets/icon-192.png",
 "./assets/icon-512.png",
 "./assets/course-illustrations.png?v=1.0.0-rc.4",
 ...reviewedBookAssetFiles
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
