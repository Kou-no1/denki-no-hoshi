/* Browser smoke tests. Run only against a temporary local server and synthetic learner records.
 * npm install --no-save --no-package-lock playwright@1.51.1
 * npx playwright install chromium
 * node tests-browser.cjs
 */
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),http=require("node:http");
const {chromium}=require("playwright");
const ROOT=__dirname,SCOPE="/denki-no-hoshi/";
const mime={".html":"text/html; charset=utf-8",".js":"text/javascript; charset=utf-8",".css":"text/css; charset=utf-8",".json":"application/json",".webmanifest":"application/manifest+json",".svg":"image/svg+xml",".png":"image/png"};
const server=http.createServer((req,res)=>{
 let pathname;
 try{pathname=new URL(req.url,"http://127.0.0.1").pathname;if(!pathname.startsWith(SCOPE))throw Error("outside test scope");pathname=decodeURIComponent(pathname.slice(SCOPE.length))||"index.html";}
 catch{res.writeHead(404);res.end();return}
 const target=path.resolve(ROOT,pathname);
 if(!target.startsWith(ROOT+path.sep)||!mime[path.extname(target)]||!fs.existsSync(target)||!fs.statSync(target).isFile()){res.writeHead(404);res.end();return}
 res.writeHead(200,{"Content-Type":mime[path.extname(target)],"Cache-Control":"no-cache"});
 fs.createReadStream(target).pipe(res);
});
const action=(p,name,target)=>p.locator('[data-action="'+name+'"]'+(target===undefined?"":'[data-target="'+target+'"]')).first();
const click=async(p,name,target)=>{await action(p,name,target).click()};
async function waitVisible(p,selector){await p.locator(selector).first().waitFor({state:"visible"})}
async function noOverflow(p,label){const v=await p.evaluate(()=>({viewport:window.innerWidth,document:document.documentElement.scrollWidth}));assert(v.document<=v.viewport+2,label+" page overflows: "+JSON.stringify(v))}
async function setRange(p,selector,value){await p.locator(selector).evaluate((el,v)=>{el.value=String(v);el.dispatchEvent(new Event("input",{bubbles:true}));el.dispatchEvent(new Event("change",{bubbles:true}));},value)}
async function storage(p,key){return p.evaluate(k=>JSON.parse(localStorage.getItem("denki-v1:"+k)||"null"),key)}
async function main(){
 await new Promise((resolve,reject)=>{server.once("error",reject);server.listen(0,"127.0.0.1",resolve)});
 const base="http://127.0.0.1:"+server.address().port+SCOPE;
 let browser;
 try{
  browser=await chromium.launch({headless:true});
  const context=await browser.newContext({viewport:{width:1024,height:768},acceptDownloads:true,reducedMotion:"reduce"});
  const page=await context.newPage(),errors=[],badLocal=[];
  page.on("pageerror",e=>errors.push(String(e)));
  page.on("response",r=>{if(r.url().startsWith(base)&&r.status()>=400)badLocal.push(r.status()+" "+r.url())});
  const openHome=async()=>{await page.goto(base);await waitVisible(page,".grade-entry")};
  await openHome();
  await page.evaluate(async()=>{await navigator.serviceWorker.ready});
  await page.reload();
  await page.waitForFunction(()=>!!navigator.serviceWorker.controller&&navigator.serviceWorker.controller.scriptURL.endsWith("/sw.js"),{},{timeout:20000});
  for(const width of [320,375,390,768,1024,1440]){
   await page.setViewportSize({width,height:900});
   await openHome();await noOverflow(page,"home "+width);
   await page.locator('.grade-entry[data-course="g3"]').click();await waitVisible(page,'[data-lesson="3-1"]');await noOverflow(page,"course "+width);
   await openHome();await click(page,"book-open","all");await waitVisible(page,".eb-grid");await noOverflow(page,"book list "+width);
   await click(page,"book-topic","battery");await waitVisible(page,"#book-quiz");await noOverflow(page,"book detail "+width);
   await openHome();await click(page,"compare-open");await waitVisible(page,".cl-pair");await noOverflow(page,"comparison "+width);
   await openHome();await click(page,"invent-list");await click(page,"invent-open","eco-light");await waitVisible(page,"#invent-workspace");await noOverflow(page,"invention "+width);
   await openHome();await click(page,"backup-page");await waitVisible(page,"#backup-file");await noOverflow(page,"backup "+width);
  }
  await page.setViewportSize({width:1024,height:800});
  await openHome();await page.locator('.grade-entry[data-course="g3"]').click();await page.locator('[data-lesson="3-1"]').first().click();await waitVisible(page,"#circuit");
  for(const terminal of ["b:a","l:a","b:b","l:b"]){await page.locator('[data-terminal="'+terminal+'"]').click()}
  await page.locator('[data-quiz="0"]').click();await click(page,"check");
  assert((await storage(page,"completed"))?.["3-1"],"board mission completion not saved");
  page.once("dialog",d=>d.accept("QA test circuit"));await click(page,"save");
  assert.equal((await storage(page,"albums"))?.[0]?.name,"QA test circuit");
  await openHome();await click(page,"book-open","all");await click(page,"book-topic","battery");await click(page,"book-answer","1");
  assert.equal((await storage(page,"encyclopedia")).mastered.battery,true);
  await openHome();await click(page,"compare-open");await click(page,"compare-open","cell-connection");await click(page,"compare-predict","a");await click(page,"compare-measure");await waitVisible(page,"#compare-result");
  await openHome();await click(page,"invent-list");await click(page,"invent-open","eco-light");await click(page,"invent-op","light:lte");
  await setRange(page,"#iv-threshold-light",80);await click(page,"invent-value","button:1");await click(page,"invent-join","and");await click(page,"invent-pattern","lamp");await click(page,"invent-test");await waitVisible(page,"#iv-result.iv-pass");await page.locator("#iv-note").fill("QA synthetic memo");await click(page,"invent-save");
  assert.equal((await storage(page,"inventions")).designs["eco-light"].design.note,"QA synthetic memo");
  await openHome();await click(page,"backup-page");
  const downloadPromise=page.waitForEvent("download");await click(page,"backup-export");const download=await downloadPromise;
  const backup=JSON.parse(fs.readFileSync(await download.path(),"utf8"));
  assert.equal(backup.appId,"denki-no-hoshi");assert(backup.records.completed["3-1"]);assert.equal(backup.records.albums.length,1);
  const importData={...backup,records:{completed:{"3-2":true}}};
  await page.locator("#backup-file").setInputFiles({name:"synthetic.json",mimeType:"application/json",buffer:Buffer.from(JSON.stringify(importData))});
  await waitVisible(page,"#backup-preview");await click(page,"backup-apply");
  assert((await storage(page,"completed"))["3-1"]);assert.equal((await storage(page,"completed"))["3-2"],true);
  await page.locator("#backup-file").setInputFiles({name:"invalid.json",mimeType:"application/json",buffer:Buffer.from("{")});
  await page.waitForFunction(()=>document.querySelector("#backup-message").textContent.includes("JSON"));
  assert.equal((await storage(page,"completed"))["3-2"],true);
  await openHome();
  await context.setOffline(true);await page.reload();await waitVisible(page,".grade-entry");await click(page,"book-open","all");await click(page,"book-topic","battery");await waitVisible(page,"#book-quiz");await noOverflow(page,"offline book");
  await context.setOffline(false);await openHome();
  assert.deepEqual(errors,[],"browser JavaScript errors");assert.deepEqual(badLocal,[],"missing local assets");
  await context.close();console.log("OK: browser 6 viewport widths, circuit, encyclopedia, comparison, invention, download/restore and offline");
 }finally{if(browser)await browser.close();await new Promise(r=>server.close(r))}
}
main().catch(e=>{console.error(e);process.exitCode=1});
