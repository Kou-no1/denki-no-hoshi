/* Cross-engine integrated smoke. Only synthetic local data. */
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),http=require("node:http");
const engines=require("playwright"),engine=process.argv[2]||"chromium";
assert(["chromium","firefox","webkit"].includes(engine));
const root=__dirname,scope="/denki-no-hoshi/",out=path.join(root,"visual-qa","rc-"+engine);
const mime={".html":"text/html; charset=utf-8",".js":"text/javascript; charset=utf-8",".css":"text/css; charset=utf-8",".json":"application/json",".webmanifest":"application/manifest+json",".svg":"image/svg+xml",".png":"image/png",".webp":"image/webp"};
let base;
const server=http.createServer((req,res)=>{
 let name;try{const u=new URL(req.url,"http://localhost");if(!u.pathname.startsWith(scope))throw Error();name=decodeURIComponent(u.pathname.slice(scope.length))||"index.html"}catch{res.writeHead(404);res.end();return}
 const f=path.resolve(root,name);if(!f.startsWith(root+path.sep)||!mime[path.extname(f)]||!fs.existsSync(f)||!fs.statSync(f).isFile()){res.writeHead(404);res.end();return}
 res.writeHead(200,{"Content-Type":mime[path.extname(f)],"Cache-Control":"no-cache"});fs.createReadStream(f).pipe(res);
});
const action=(p,a,t)=>p.locator('[data-action="'+a+'"]'+(t===undefined?"":'[data-target="'+t+'"]')).first(),click=(p,a,t)=>action(p,a,t).click();
const raw=p=>p.evaluate(()=>JSON.stringify(Object.entries(localStorage).sort()));
const oldKeys=["completed","albums","encyclopedia","inventions","learning-nav","course-motion"];
const oldRaw=p=>p.evaluate(keys=>Object.fromEntries(keys.map(k=>[k,localStorage.getItem("denki-v1:"+k)])),oldKeys);
const noOverflow=async(p,where)=>{const r=await p.evaluate(()=>({vw:innerWidth,w:document.documentElement.scrollWidth}));assert(r.w<=r.vw+2,where+" "+JSON.stringify(r))};
const counts=async(p,s,d)=>{assert.equal(await p.locator('[data-work-count="saved"]').textContent(),s+"件");assert.equal(await p.locator('[data-work-count="dirty"]').textContent(),d+"件")};
async function main(){
 fs.mkdirSync(out,{recursive:true});await new Promise((r,j)=>{server.once("error",j);server.listen(0,"127.0.0.1",r)});base="http://127.0.0.1:"+server.address().port+scope;
 let browser;const errors=[],bad=[];
 try{
  browser=await engines[engine].launch({headless:true});
  const c=await browser.newContext({viewport:{width:390,height:844},reducedMotion:"reduce",acceptDownloads:true});
  const p=await c.newPage();p.on("pageerror",e=>errors.push(String(e)));p.on("response",r=>{if(r.url().startsWith(base)&&r.status()>=400)bad.push(r.status()+" "+r.url())});
  await p.goto(base);await action(p,"work-page").waitFor();
  await p.evaluate(()=>{localStorage.setItem("denki-v1:completed",'{ "3-1": true }');localStorage.setItem("denki-v1:learning-nav",'{"schemaVersion":1,"course":null,"last":null}');localStorage.setItem("denki-v1:course-motion","false")});
  await p.reload();await action(p,"work-page").waitFor();
  const legacy=await oldRaw(p),before=await raw(p);await click(p,"work-page");await counts(p,0,0);assert.equal(await p.locator(".rc-record").count(),0);assert.equal(await raw(p),before);
  await click(p,"inquiry-list");await click(p,"inquiry-open","switch");
  assert.equal(await p.locator("#iq-results").count(),0);
  await click(p,"inquiry-predict","unsure");await click(p,"inquiry-measure");await click(p,"inquiry-answer","b");
  await p.locator("#iq-reason").fill("QA private notebook");await click(p,"home");await click(p,"work-page");await counts(p,0,1);
  assert.equal(await p.locator('.rc-record[data-work-id="switch"]').getAttribute("data-work-dirty"),"true");assert(!((await p.locator(".rc-work").textContent()).includes("QA private notebook")));assert.equal(await raw(p),before);
  await click(p,"inquiry-open","switch");assert.equal(await p.locator("#iq-reason").inputValue(),"QA private notebook");await click(p,"inquiry-save");
  await click(p,"home");await click(p,"work-page");await counts(p,1,0);await click(p,"research-list");await click(p,"research-open","charge-time");
  await click(p,"research-predict","increase");await click(p,"research-measure","0");await click(p,"research-save");
  await click(p,"home");await click(p,"work-page");await counts(p,2,0);await click(p,"invent-list");await click(p,"invent-open","eco-light");await p.locator("#iv-note").fill("QA private design");
  await p.locator('[data-action="invent-save"]').first().click();await click(p,"invent-list");await click(p,"home");await click(p,"work-page");await counts(p,3,0);
  await click(p,"inquiry-open","switch");await p.locator("#iq-reason").fill("QA unsaved edit");await click(p,"home");await click(p,"work-page");await counts(p,3,1);
  assert.equal(await p.locator('.rc-record[data-work-id="switch"]').getAttribute("data-work-saved"),"true");
  const recordsBefore=await raw(p);
  for(const width of [320,390,1280]){await p.setViewportSize({width,height:844});await noOverflow(p,"records "+width);const targets=await p.locator(".rc-record").evaluateAll(nodes=>nodes.map(x=>{const r=x.getBoundingClientRect();return [r.width,r.height]}));assert(targets.every(([w,h])=>w>=48&&h>=48))}
  await p.screenshot({path:path.join(out,"record-index.png"),fullPage:true});
  await click(p,"backup-page");assert(await p.locator(".rc-pending").isVisible());assert.equal(await raw(p),recordsBefore);
  await click(p,"work-page");await click(p,"inquiry-open","switch");assert.equal(await p.locator("#iq-reason").inputValue(),"QA unsaved edit");await click(p,"inquiry-save");
  await click(p,"home");await click(p,"classroom-list");await click(p,"classroom-open","lab-coil");await click(p,"classroom-project");await click(p,"classroom-step","2");assert.equal(await p.locator("#tc-result").count(),0);await click(p,"classroom-reveal");assert.equal(await p.locator("#tc-result").count(),1);await click(p,"classroom-step","1");assert.equal(await p.locator("#tc-result").count(),0);
  await click(p,"classroom-prepare");await click(p,"home");await click(p,"work-page");await counts(p,3,0);
  const after=await oldRaw(p);for(const key of oldKeys.filter(x=>x!=="inventions"))assert.equal(after[key],legacy[key],"unchanged "+key);
  await p.reload();await click(p,"work-page");await counts(p,3,0);await click(p,"inquiry-open","switch");assert.equal(await p.locator("#iq-reason").inputValue(),"QA unsaved edit");
  await click(p,"home");await click(p,"book-open","all");assert.equal(await p.locator("[data-draft-preview]").count(),0);await click(p,"appliance-open");assert.equal(await p.locator("[data-draft-preview]").count(),0);
  await click(p,"book-back");await click(p,"home");await click(p,"support-page");await click(p,"asset-review","apparatus");assert.equal(await p.locator("[data-draft-preview]").count(),1);

  // RC2: export all three kinds of dirty session work, reload, preview and restore without persistent writes.
  await click(p,"home");await click(p,"work-page");await click(p,"inquiry-open","switch");await p.locator("#iq-reason").fill("QA archived inquiry");await click(p,"work-page");
  await click(p,"research-open","charge-time");await p.locator("#rs-conclusion").fill("QA archived research");await click(p,"work-page");
  await click(p,"invent-open","eco-light");await p.locator("#iv-note").fill("QA archived invention");await click(p,"work-page");await counts(p,3,3);
  const draftBefore=await raw(p);
  const pending=p.waitForEvent("download");await click(p,"draft-export");const dl=await pending;const bundle=JSON.parse(fs.readFileSync(await dl.path(),"utf8"));assert.equal(bundle.kind,"session-drafts");assert(bundle.records.inquiry.entries.switch);assert(bundle.records.research.entries["charge-time"]);assert(bundle.records.inventions.designs["eco-light"]);assert.equal(await raw(p),draftBefore);await counts(p,3,3);
  await p.reload();await click(p,"work-page");await counts(p,3,0);
  await click(p,"inquiry-open","switch");await p.locator("#iq-reason").fill("QA keep newer unsaved");await click(p,"work-page");await counts(p,3,1);
  const fixture={name:"qa-drafts.json",mimeType:"application/json",buffer:Buffer.from(JSON.stringify(bundle))};
  await p.locator("#rc-draft-file").setInputFiles(fixture);await p.locator("#rc-draft-preview").waitFor();assert((await p.locator("#rc-draft-preview").textContent()).includes("戻す編集 2件"));
  await click(p,"draft-cancel");assert.equal(await p.locator("#rc-draft-preview").count(),0);await counts(p,3,1);
  await p.locator("#rc-draft-file").setInputFiles(fixture);await p.locator("#rc-draft-preview").waitFor();await click(p,"draft-apply");await counts(p,3,3);assert.equal(await raw(p),draftBefore);
  await click(p,"inquiry-open","switch");assert.equal(await p.locator("#iq-reason").inputValue(),"QA keep newer unsaved");await click(p,"work-page");
  await click(p,"research-open","charge-time");assert.equal(await p.locator("#rs-conclusion").inputValue(),"QA archived research");await click(p,"work-page");
  await click(p,"invent-open","eco-light");assert.equal(await p.locator("#iv-note").inputValue(),"QA archived invention");await click(p,"work-page");assert.equal(await raw(p),draftBefore);
  await p.setViewportSize({width:320,height:800});await noOverflow(p,"draft archive narrow");await p.screenshot({path:path.join(out,"draft-archive.png"),fullPage:true});
  await p.locator("#rc-draft-file").setInputFiles({name:"bad.json",mimeType:"application/json",buffer:Buffer.from('{"schemaVersion":9}')});await p.waitForFunction(()=>document.querySelector("#rc-draft-status").textContent.includes("退避ファイルではありません"));assert.equal(await p.locator("#rc-draft-preview").count(),0);assert.equal(await raw(p),draftBefore);await counts(p,3,3);
  await p.reload();await action(p,"work-page").waitFor();await p.locator(".skip-link").focus();await p.keyboard.press("Enter");assert.equal(await p.evaluate(()=>document.activeElement?.id),"app");
  await click(p,"work-page");await counts(p,3,0);assert.equal(await raw(p),draftBefore);

  // RC3: keyword/grade/type discovery, keyboard and IME, all data remains untouched until a learning action.
  await click(p,"home");const finderBefore=await raw(p);await click(p,"finder-open");assert((await p.locator("#finder-count").textContent()).includes("138件"));
  assert.equal(await p.locator(".finder-result").count(),12);await click(p,"finder-page","1");assert((await p.locator("#finder-count").textContent()).includes("13〜24"));assert.equal(await p.evaluate(()=>document.activeElement.id),"finder-result-title");
  await click(p,"finder-clear");await p.locator("#finder-query").fill("でんじしゃく");await click(p,"finder-grade","g5");await click(p,"finder-kind","research");
  assert.equal(await p.locator('.finder-result[data-target="research:coil-turns"]').count(),1);assert.equal(await action(p,"finder-grade","g5").getAttribute("aria-pressed"),"true");
  await click(p,"finder-grade","g3");assert.equal(await p.locator(".finder-result").count(),0);assert(await p.locator(".finder-empty").isVisible());await click(p,"finder-clear");
  await p.locator("#finder-query").evaluate(el=>{el.dispatchEvent(new CompositionEvent("compositionstart",{bubbles:true}));el.value="発電";el.dispatchEvent(new Event("input",{bubbles:true}))});
  assert((await p.locator("#finder-count").textContent()).includes("138件"));
  await p.locator("#finder-query").evaluate(el=>el.dispatchEvent(new CompositionEvent("compositionend",{bubbles:true})));
  assert(!(await p.locator("#finder-count").textContent()).includes("138件"));await click(p,"finder-grade","g6");await click(p,"finder-kind","inquiry");assert.equal(await p.locator('.finder-result[data-target="inquiry:generator-speed"]').count(),1);
  await p.setViewportSize({width:320,height:800});await noOverflow(p,"finder 320");await p.screenshot({path:path.join(out,"content-finder.png"),fullPage:true});assert.equal(await raw(p),finderBefore);
  await click(p,"finder-result","inquiry:generator-speed");assert(await p.locator(".iq-workbench").isVisible());await click(p,"home");await click(p,"finder-open");assert.equal(await p.locator("#finder-query").inputValue(),"発電");
  await click(p,"finder-clear");await p.locator("#finder-query").fill("まめでんきゅう");await click(p,"finder-kind","book");await click(p,"finder-result","book:bulb");assert(await p.locator("#book-quiz").isVisible());
  assert.equal(await raw(p),finderBefore);
  await p.reload();await click(p,"finder-open");assert.equal(await p.locator("#finder-query").inputValue(),"");assert((await p.locator("#finder-count").textContent()).includes("138件"));
  assert.deepEqual(errors,[],"browser errors");assert.deepEqual(bad,[],"missing local files");
  // Offline tests remain part of the full Chromium suite; engine smoke does not infer Safari/device support.
  fs.writeFileSync(path.join(out,"result.json"),JSON.stringify({engine,recordIndex:true,storage:true,projection:true,reviewIsolation:true,viewports:[320,390,1280],physicalDevice:false},null,2));
  await c.close();console.log("OK "+engine+": integrated records, saved and unsaved sessions, reload, projection, isolated reviews and three widths");
 }finally{if(browser)await browser.close();await new Promise(r=>server.close(r))}
}
main().catch(e=>{console.error(e);process.exitCode=1});
