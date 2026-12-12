/* Test ONLY the verified extraction, never the source checkout or a live URL. */
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),http=require("node:http"),crypto=require("node:crypto");
const {chromium}=require("playwright");
const root=path.resolve(process.argv[2]||""),manifest=JSON.parse(fs.readFileSync(process.argv[3],"utf8"));
const files=new Map(manifest.files.map(x=>[x.path,x]));
assert.equal(files.size,26);
function walk(dir,prefix=""){
 return fs.readdirSync(dir,{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(path.join(dir,e.name),prefix+e.name+"/"):[prefix+e.name]);
}
assert.deepEqual(walk(root).sort(),[...files.keys()].sort());
for(const [name,row] of files){
 const data=fs.readFileSync(path.join(root,name));assert.equal(data.length,row.bytes);assert.equal(crypto.createHash("sha256").update(data).digest("hex"),row.sha256);
}
const mime={".html":"text/html; charset=utf-8",".js":"text/javascript; charset=utf-8",".css":"text/css; charset=utf-8",".webmanifest":"application/manifest+json",".svg":"image/svg+xml",".png":"image/png"};
const click=(p,a,t)=>p.locator('[data-action="'+a+'"]'+(t===undefined?"":'[data-target="'+t+'"]')).first().click();
async function scenario(browser,scope){
 const bad=[],errors=[],external=[];
 const server=http.createServer((req,res)=>{
  const u=new URL(req.url,"http://localhost");let name;
  if(u.pathname==="/__qa-sibling__/probe"){
   res.writeHead(200,{"Content-Type":"text/plain","Cache-Control":"no-store"});res.end("unrelated network response");return;
  }
  if(!u.pathname.startsWith(scope)){res.writeHead(404);res.end();return}
  try{name=decodeURIComponent(u.pathname.slice(scope.length))||"index.html"}catch{res.writeHead(400);res.end();return}
  if(!files.has(name)){res.writeHead(404);res.end();return}
  res.writeHead(200,{"Content-Type":mime[path.extname(name)],"Cache-Control":"no-cache"});fs.createReadStream(path.join(root,name)).pipe(res);
 });
 await new Promise((resolve,reject)=>{server.once("error",reject);server.listen(0,"127.0.0.1",resolve)});
 const origin="http://127.0.0.1:"+server.address().port,base=origin+scope,context=await browser.newContext({viewport:{width:390,height:844},acceptDownloads:true,reducedMotion:"reduce"});
 try{
  const page=await context.newPage();page.on("pageerror",e=>errors.push(String(e)));page.on("request",r=>{if(!r.url().startsWith(origin+"/")&&!r.url().startsWith("data:")&&!r.url().startsWith("blob:"))external.push(r.url())});
  page.on("response",r=>{if(r.url().startsWith(base)&&r.status()>=400)bad.push(r.status()+" "+r.url())});
  await page.goto(base);await page.locator('[data-action="finder-open"]').waitFor();
  assert((await page.locator(".site-footer").textContent()).includes("v"+manifest.version));
  await page.evaluate(async()=>{localStorage.setItem("qa-other-app","keep");await caches.open("qa-other-app-cache");await navigator.serviceWorker.ready});
  await page.reload();await page.waitForFunction(()=>!!navigator.serviceWorker.controller,{},{timeout:25000});
  const proof=await page.evaluate(async()=>{const r=await navigator.serviceWorker.getRegistration(),names=await caches.keys(),name=names.find(x=>x.startsWith("denki-shell:"));const cache=await caches.open(name);return {scope:r.scope,worker:r.active.scriptURL,name,urls:(await cache.keys()).map(x=>x.url).sort(),other:names.includes("qa-other-app-cache")}});
  assert.equal(proof.scope,base);assert.equal(proof.worker,base+"sw.js");assert.equal(proof.name,"denki-shell:"+base+":"+manifest.version);assert(proof.other);
  assert.deepEqual(proof.urls,manifest.precacheURLs.map(x=>new URL(x,base).href).sort());
  assert.equal(await page.evaluate(async()=>await (await fetch("/__qa-sibling__/probe")).text()),"unrelated network response");
  await click(page,"finder-open");assert((await page.locator("#finder-count").textContent()).includes("138件"));
  await page.locator("#finder-query").fill("発電");await click(page,"finder-grade","g6");await click(page,"finder-kind","inquiry");await click(page,"finder-result","inquiry:generator-speed");
  await page.locator(".iq-workbench").waitFor();await click(page,"inquiry-predict","unsure");await click(page,"inquiry-measure");await click(page,"inquiry-answer","b");await click(page,"inquiry-save");
  const saved=await page.evaluate(()=>localStorage.getItem("denki-v1:inquiry"));assert(JSON.parse(saved).entries["generator-speed"]);
  await context.setOffline(true);await page.reload();await page.locator('[data-action="finder-open"]').waitFor();await click(page,"work-page");await click(page,"inquiry-open","generator-speed");
  assert(await page.locator("#iq-results").isVisible());assert.equal(await page.evaluate(()=>localStorage.getItem("denki-v1:inquiry")),saved);assert.equal(await page.evaluate(()=>localStorage.getItem("qa-other-app")),"keep");
  await click(page,"home");await click(page,"finder-open");await page.locator("#finder-query").fill("まめでんきゅう");await click(page,"finder-kind","book");await click(page,"finder-result","book:bulb");assert(await page.locator("#book-quiz").isVisible());
  assert.deepEqual(errors,[]);assert.deepEqual(bad,[]);assert.deepEqual(external,[],"no external request in basic learning flow");
  await context.setOffline(false);
  // Assert development documents, test files and the manifest sidecar aren't web assets.
  for(const missing of ["README.md","docs/release-v1.0-rc4.md","tests.cjs","release-manifest.json","assets/book/unreviewed.webp"]){
   const r=await context.request.get(base+missing);assert.equal(r.status(),404,missing);
  }
  return {scope,files:files.size,precache:proof.urls.length,offline:true,recordPreserved:true,noExternalRequests:true};
 }finally{await context.close();await new Promise(r=>server.close(r))}
}
(async()=>{
 let browser;try{
  browser=await chromium.launch({headless:true});
  const results=[];for(const scope of ["/","/denki-no-hoshi/"])results.push(await scenario(browser,scope));
  fs.writeFileSync(path.join(path.dirname(process.argv[3]),"package-browser-qa.json"),JSON.stringify({version:manifest.version,sourceCommit:manifest.sourceCommit,results,physicalDevice:false,liveSite:false},null,2)+"\n");
  console.log("OK: actual verified distribution at root and subpath; offline, records, scope, excluded files");
 }finally{if(browser)await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
