/* Real-browser upgrade with unchanged v0.6.1 source and synthetic records only. */
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),http=require("node:http");
const {chromium}=require("playwright");
const root=__dirname,oldRoot=path.resolve(root,".qa-legacy"),scope="/denki-no-hoshi/",oldV="0.6.1",newV="1.0.0-rc.4";
assert(fs.readFileSync(path.join(oldRoot,"index.html"),"utf8").includes("v"+oldV));
let serving=oldRoot,base;
const mime={".html":"text/html; charset=utf-8",".js":"text/javascript; charset=utf-8",".css":"text/css; charset=utf-8",".json":"application/json",".webmanifest":"application/manifest+json",".svg":"image/svg+xml",".png":"image/png",".webp":"image/webp"};
const server=http.createServer((req,res)=>{
 if(req.url==="/qa-probe"){res.writeHead(200,{"Content-Type":mime[".html"],"Cache-Control":"no-store"});res.end("<!doctype html><title>QA probe</title>");return}
 let name;
 try{const u=new URL(req.url,"http://localhost");if(!u.pathname.startsWith(scope))throw Error();name=decodeURIComponent(u.pathname.slice(scope.length))||"index.html"}catch{res.writeHead(404);res.end();return}
 const dir=serving,file=path.resolve(dir,name);
 if(!file.startsWith(dir+path.sep)||!mime[path.extname(file)]||!fs.existsSync(file)||!fs.statSync(file).isFile()){res.writeHead(404);res.end();return}
 res.writeHead(200,{"Content-Type":mime[path.extname(file)],"Cache-Control":"no-store"});fs.createReadStream(file).pipe(res);
});
const click=(p,name,target)=>p.locator('[data-action="'+name+'"]'+(target===undefined?"":'[data-target="'+target+'"]')).first().click();
const oldKeys=["completed","albums","encyclopedia","inventions","learning-nav","course-motion"];
const oldBytes=p=>p.evaluate(keys=>Object.fromEntries(keys.map(k=>[k,localStorage.getItem("denki-v1:"+k)])),oldKeys);
async function controlled(p,version){await p.waitForFunction(v=>!!navigator.serviceWorker.controller&&document.querySelector(".site-footer")?.textContent.includes("v"+v),version,{timeout:25000})}
async function main(){
 await new Promise((r,j)=>{server.once("error",j);server.listen(0,"127.0.0.1",r)});base="http://127.0.0.1:"+server.address().port+scope;
 const prefix="denki-shell:"+base+":",other="denki-shell:"+new URL("../other/",base).href+":0.6.1";
 let browser;const errors=[],bad=[];
 try{
  browser=await chromium.launch({headless:true});
  const c=await browser.newContext({viewport:{width:390,height:844},acceptDownloads:true,reducedMotion:"reduce"});
  c.on("page",p=>{p.on("pageerror",e=>errors.push(String(e)));p.on("response",r=>{if(r.url().startsWith(base)&&r.status()>=400)bad.push(r.status()+" "+r.url())})});
  const p=await c.newPage();await p.goto(base);await p.locator(".grade-entry").first().waitFor();
  await p.evaluate(async other=>{
   const time="2026-12-12T03:00:00.000Z";
   const records={completed:{"3-1":{date:"2026-12-09",memo:"QA legacy memo"}},albums:[{name:"QA old circuit",date:"2026/12/9",parts:[{id:"b",type:"battery",x:100,y:100,value:1.5},{id:"l",type:"bulb",x:350,y:100,value:10}],wires:[["b:a","l:a"],["b:b","l:b"]]}],encyclopedia:{schemaVersion:1,mastered:{battery:true}},inventions:InventionLab.saveRecord(null,"streetlight",InventionLab.start("streetlight").design,time),"learning-nav":{schemaVersion:1,course:null,last:null},"course-motion":false};
   for(const [k,v] of Object.entries(records))localStorage.setItem("denki-v1:"+k,JSON.stringify(v,null,2));
   DenkiBackup.snapshot(localStorage);
   await caches.open(other);await caches.open("qa-unrelated-app");
  },other);
  const legacy=await oldBytes(p);assert(Object.values(legacy).every(x=>typeof x==="string"));
  await p.evaluate(async()=>{await navigator.serviceWorker.ready});await p.reload();await controlled(p,oldV);assert.deepEqual(await oldBytes(p),legacy);
  const q=await c.newPage();await q.goto(base);await controlled(q,oldV);
  await c.setOffline(true);await q.reload();await controlled(q,oldV);assert.deepEqual(await oldBytes(q),legacy);await c.setOffline(false);
  // While two old clients remain open, the new worker must wait.
  serving=root;await p.evaluate(async()=>{await (await navigator.serviceWorker.getRegistration()).update()});
  await p.waitForFunction(async()=>!!(await navigator.serviceWorker.getRegistration())?.waiting,null,{timeout:30000});
  let keys=await p.evaluate(()=>caches.keys());
  for(const k of [prefix+oldV,prefix+newV,other,"qa-unrelated-app"])assert(keys.includes(k),k);
  await q.reload();await controlled(q,oldV);assert.equal(await q.locator('[data-action="research-list"]').count(),0);assert.deepEqual(await oldBytes(q),legacy);
  // Keep one browser context open with an out-of-scope document to observe natural activation.
  const probe=await c.newPage();await probe.goto(new URL("../qa-probe",base).href);
  await p.close();await q.close();
  await probe.waitForFunction(async({prefix,newV,oldV})=>{const ks=await caches.keys();return ks.includes(prefix+newV)&&!ks.includes(prefix+oldV)},{prefix,newV,oldV},{timeout:30000});
  const r=await c.newPage();await r.goto(base);await controlled(r,newV);assert.deepEqual(await oldBytes(r),legacy);
  assert.equal(await r.evaluate(()=>Object.keys(localStorage).filter(k=>k.startsWith("denki-v1:")).length),6);
  assert.equal(await r.locator('[data-action="share-material"]').count(),0);
  await c.setOffline(true);await r.reload();await controlled(r,newV);
  await click(r,"inquiry-list");await click(r,"inquiry-open","coil-turns");await click(r,"inquiry-predict","unsure");await click(r,"inquiry-measure");await click(r,"inquiry-answer","b");await click(r,"inquiry-save");
  await click(r,"home");await click(r,"research-list");await click(r,"research-open","charge-time");await click(r,"research-predict","increase");await click(r,"research-measure","0");await click(r,"research-save");
  await click(r,"home");await click(r,"classroom-list");await click(r,"classroom-open","lab-coil");await click(r,"classroom-project");await click(r,"classroom-step","2");await click(r,"classroom-reveal");assert.equal(await r.locator("#tc-result").count(),1);
  assert.deepEqual(await oldBytes(r),legacy);
  await r.reload();await controlled(r,newV);await click(r,"support-page");await click(r,"backup-page");
  const pending=r.waitForEvent("download");await click(r,"backup-export");const dl=await pending;
  const exported=JSON.parse(fs.readFileSync(await dl.path(),"utf8"));
  for(const k of oldKeys)assert.deepEqual(exported.records[k],JSON.parse(legacy[k]),"legacy export "+k);
  assert(exported.records.inquiry.entries["coil-turns"]);assert(exported.records.research.entries["charge-time"]);
  keys=await r.evaluate(()=>caches.keys());assert(keys.includes(other)&&keys.includes("qa-unrelated-app")&&keys.includes(prefix+newV)&&!keys.includes(prefix+oldV));
  assert.deepEqual(await oldBytes(r),legacy);assert.deepEqual(errors,[]);assert.deepEqual(bad,[]);
  await c.setOffline(false);await c.close();
  console.log("OK: real v0.6.1 -> v1.0.0-rc.4 waiting/activation with two tabs, six legacy keys byte-identical, offline new features, full backup and unrelated caches preserved");
 }finally{if(browser)await browser.close();await new Promise(r=>server.close(r))}
}
main().catch(e=>{console.error(e);process.exitCode=1});
