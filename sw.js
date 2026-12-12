/* App-only offline shell. Updates activate naturally after old clients close. */
const VERSION="1.0.0-rc.2";
const scope=new URL("./",self.location.href);
const prefix="denki-shell:"+scope.href+":";
const cacheName=prefix+VERSION;
// Only reviewed, packaged book images; tests enforce parity with visual-kit.js.
const reviewedBookAssetFiles=[];
const files=[
 "./index.html",
 "./style.css?v=1.0.0-rc.2",
 "./inquiry.css?v=1.0.0-rc.2",
 "./circuit.js?v=1.0.0-rc.2",
 "./lessons.js?v=1.0.0-rc.2",
 "./experiments.js?v=1.0.0-rc.2",
 "./learning-nav.js?v=1.0.0-rc.2",
 "./visual-kit.js?v=1.0.0-rc.2",
 "./comparison-lab.js?v=1.0.0-rc.2",
 "./electricity-book.js?v=1.0.0-rc.2",
 "./invention-lab.js?v=1.0.0-rc.2",
 "./inquiry-lab.js?v=1.0.0-rc.2",
 "./inquiry-ui.js?v=1.0.0-rc.2",
 "./research-lab.js?v=1.0.0-rc.2",
 "./classroom-lab.js?v=1.0.0-rc.2",
 "./release-ui.js?v=1.0.0-rc.2",
 "./backup.js?v=1.0.0-rc.2",
 "./app.js?v=1.0.0-rc.2",
 "./pwa.js?v=1.0.0-rc.2",
 "./manifest.webmanifest",
 "./favicon.svg",
 "./assets/icon-192.png",
 "./assets/icon-512.png",
 "./assets/course-illustrations.png?v=1.0.0-rc.2",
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
