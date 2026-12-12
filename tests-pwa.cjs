const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict");
async function workerChecks(source,URLType,assert){
 const origin="https://example.invalid",base=origin+"/denki-no-hoshi/",prefix="denki-shell:"+base+":",old=prefix+"0.5.0",other="denki-shell:"+origin+"/other/:0.5.0",cacheName=prefix+"1.0.0-rc.2";
 const bookFiles=JSON.parse(source.match(/const reviewedBookAssetFiles=(\[[\s\S]*?\]);/)[1]);
 const callbacks={},cachesByName=new Map([[old,new Map()],[other,new Map()],["unrelated",new Map()]]),networkCalls=[],precacheRequests=[];let denyInstall=false,offline=false;
 const self={location:{href:base+"sw.js"},addEventListener:(name,fn)=>{callbacks[name]=fn}};
 const caches={
  async open(name){if(!cachesByName.has(name))cachesByName.set(name,new Map());const data=cachesByName.get(name);return {
   async addAll(requests){if(denyInstall)throw Error("network unavailable");for(const r of requests){precacheRequests.push(r);data.set(r.url,"cached:"+r.url)}},
   async match(url){return data.get(url)}
  }},
  async keys(){return [...cachesByName.keys()]},
  async delete(name){return cachesByName.delete(name)}
 };
 class Request {constructor(url,options){this.url=url;this.cache=options.cache}}
 const fetch=async request=>{networkCalls.push(request.url);if(offline)throw Error("offline");return "network:"+request.url};
 new Function("self","caches","URL","Request","fetch",source)(self,caches,URLType,Request,fetch);
 const life=async name=>{let work;callbacks[name]({waitUntil:p=>{work=p}});assert(!!work,name+" waitUntil");return await work};
 const send=(url,mode="cors",method="GET")=>{let response;callbacks.fetch({request:{url,mode,method},respondWith:p=>{response=p}});return response};
 denyInstall=true;let rejected=false;try{await life("install")}catch{rejected=true}assert(rejected,"installation fails when precache fails");assert(cachesByName.has(old),"old cache preserved on failed install");
 denyInstall=false;await life("install");assert.equal(precacheRequests.length,24+bookFiles.length);assert(precacheRequests.every(r=>r.cache==="reload"));assert(cachesByName.has(old),"old version remains until activation");
 await life("activate");assert(!cachesByName.has(old));assert(cachesByName.has(cacheName));assert(cachesByName.has(other));assert(cachesByName.has("unrelated"));
 offline=true;
 assert.equal(await send(base,"navigate"),"cached:"+base+"index.html");
 assert.equal(await send(base+"?lesson=3-1","navigate"),"cached:"+base+"index.html");
 assert.equal(await send(base+"index.html","navigate"),"cached:"+base+"index.html");
 assert.equal(await send(base+"app.js?v=1.0.0-rc.2"),"cached:"+base+"app.js?v=1.0.0-rc.2");
 assert.equal(await send(base+"assets/course-illustrations.png?v=1.0.0-rc.2"),"cached:"+base+"assets/course-illustrations.png?v=1.0.0-rc.2");
 assert.equal(await send(base+"assets/icon-512.png"),"cached:"+base+"assets/icon-512.png");
 for(const file of bookFiles){const url=new URLType(file,base).href;assert.equal(await send(url),"cached:"+url)}
 assert.equal(send(base+"assets/book/unregistered.webp"),undefined);
 assert.equal(send("https://www.youtube-nocookie.com/embed/video"),undefined);
 assert.equal(send(origin+"/other/index.html","navigate"),undefined);
 assert.equal(send(base+"app.js?v=unknown"),undefined);
 assert.equal(send(base+"arbitrary","navigate"),undefined);
 assert.equal(send(base+"index.html","navigate","POST"),undefined);
 assert.equal(networkCalls.length,0);
 cachesByName.get(cacheName).delete(base+"style.css?v=1.0.0-rc.2");offline=false;
 assert.equal(await send(base+"style.css?v=1.0.0-rc.2"),"network:"+base+"style.css?v=1.0.0-rc.2");
 assert.equal(networkCalls.length,1);
}
workerChecks(fs.readFileSync(path.join(__dirname,"sw.js"),"utf8"),URL,assert).then(()=>console.log("OK: service worker install, activation, offline shell, scope isolation and network fallback (mocked browser APIs)")).catch(e=>{console.error(e);process.exitCode=1});
