/* Isolated local browser acceptance tests. All learner records are synthetic. */
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),http=require("node:http");
const {execFileSync}=require("node:child_process"),{chromium}=require("playwright");
const Inquiry=require("./inquiry-lab.js");
const ROOT=__dirname,SCOPE="/denki-no-hoshi/",OUT=path.join(ROOT,"visual-qa","inquiry");
const mime={".html":"text/html; charset=utf-8",".js":"text/javascript; charset=utf-8",".css":"text/css; charset=utf-8",".json":"application/json",".webmanifest":"application/manifest+json",".svg":"image/svg+xml",".png":"image/png",".webp":"image/webp"};
const server=http.createServer((req,res)=>{
 let pathname;try{pathname=new URL(req.url,"http://127.0.0.1").pathname;if(!pathname.startsWith(SCOPE))throw Error();pathname=decodeURIComponent(pathname.slice(SCOPE.length))||"index.html"}catch{res.writeHead(404);res.end();return}
 const target=path.resolve(ROOT,pathname);
 if(!target.startsWith(ROOT+path.sep)||!mime[path.extname(target)]||!fs.existsSync(target)||!fs.statSync(target).isFile()){res.writeHead(404);res.end();return}
 res.writeHead(200,{"Content-Type":mime[path.extname(target)],"Cache-Control":"no-cache"});fs.createReadStream(target).pipe(res);
});
const key="denki-v1:inquiry",legacy={
 "denki-v1:completed":'{ "3-1" : true }',
 "denki-v1:albums":"[]",
 "denki-v1:encyclopedia":'{"schemaVersion":1,"mastered":{"battery":true}}',
 "denki-v1:inventions":'{"schemaVersion":1,"designs":{}}',
 "denki-v1:learning-nav":'{"schemaVersion":1,"course":null,"last":null}',
 "denki-v1:course-motion":"false"
};
const action=(p,name,target)=>p.locator('[data-action="'+name+'"]'+(target===undefined?"":'[data-target="'+target+'"]')).first();
const click=async(p,name,target)=>action(p,name,target).click();
const plain=locator=>locator.evaluate(el=>{const n=el.cloneNode(true);n.querySelectorAll("rt,rp").forEach(x=>x.remove());return n.textContent});
const raw=page=>page.evaluate(k=>localStorage.getItem(k),key);
const oldRaw=page=>page.evaluate(keys=>Object.fromEntries(keys.map(k=>[k,localStorage.getItem(k)])),Object.keys(legacy));
async function noOverflow(page,label){const size=await page.evaluate(()=>({viewport:innerWidth,document:document.documentElement.scrollWidth}));assert(size.document<=size.viewport+2,label+" overflows: "+JSON.stringify(size))}
async function focused(page,selector,label){
 const focus=await page.locator(selector).evaluate(el=>{const r=(el.querySelector("h2")||el).getBoundingClientRect();return {active:document.activeElement===el,top:r.top,bottom:r.bottom,height:innerHeight}});
 assert(focus.active,label+" focus missing");assert(focus.top>=-2&&focus.top<focus.height-20,label+" focus starts outside viewport: "+JSON.stringify(focus));
}
async function exported(page){
 const pending=page.waitForEvent("download");await click(page,"inquiry-export");const download=await pending;
 const data=JSON.parse(fs.readFileSync(await download.path(),"utf8"));
 assert.equal(data.appId,"denki-no-hoshi");assert.equal(data.schemaVersion,1);assert(data.records.inquiry);Inquiry.validateStore(data.records.inquiry);
 return {data,file:await download.path(),name:download.suggestedFilename()};
}
let browser,base;const errors=[],missing=[];
async function contextWith(inquiryRaw=null,quota=false){
 const context=await browser.newContext({viewport:{width:390,height:844},acceptDownloads:true,reducedMotion:"reduce"});
 await context.addInitScript(({legacy,inquiryRaw,key,quota})=>{
  if(!location.pathname.startsWith("/denki-no-hoshi/"))return;
  if(!localStorage.getItem("inquiry-browser-qa-seeded")){
   for(const [k,v] of Object.entries(legacy))localStorage.setItem(k,v);
   if(inquiryRaw!==null)localStorage.setItem(key,inquiryRaw);
   localStorage.setItem("inquiry-browser-qa-seeded","1");
  }
  if(quota){const original=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){if(k===key)throw new DOMException("Synthetic quota limit","QuotaExceededError");return original.call(this,k,v)}}
 },{legacy,inquiryRaw,key,quota});
 context.on("page",page=>{
  page.on("pageerror",error=>errors.push(String(error)));
  page.on("response",r=>{if(r.url().startsWith(base)&&r.status()>=400)missing.push(r.status()+" "+r.url())});
 });
 return context;
}
async function home(page){await page.goto(base);await action(page,"inquiry-list").waitFor({state:"visible"})}
async function open(page,id="switch"){await home(page);await click(page,"inquiry-list");await click(page,"inquiry-open",id);await page.locator(".iq-workbench").waitFor({state:"visible"})}
async function finishRound(page,prediction,answer){await click(page,"inquiry-predict",prediction);await click(page,"inquiry-measure");await click(page,"inquiry-answer",answer)}
async function layoutExtensions(){
 const cases=[{name:"landscape",width:844,height:390,cssZoom:1},{name:"css-zoom-200",width:1280,height:900,cssZoom:2}];
 for(const spec of cases){
  const c=await contextWith(),p=await c.newPage();
  try{
   await p.setViewportSize({width:spec.width,height:spec.height});await open(p);
   if(spec.cssZoom!==1)await p.evaluate(zoom=>{document.documentElement.style.zoom=String(zoom)},spec.cssZoom);
   await noOverflow(p,spec.name+" prediction");assert.equal(await p.locator("#iq-results").count(),0);
   await click(p,"inquiry-predict","unsure");await focused(p,'[data-action="inquiry-predict"][data-target="unsure"]',spec.name+" prediction");
   await click(p,"inquiry-measure");await focused(p,"#iq-results",spec.name+" observation");await noOverflow(p,spec.name+" observation");
   await click(p,"inquiry-answer","b");await p.locator("#iq-reason").fill(spec.name+" synthetic observation");await click(p,"inquiry-save");
   await focused(p,'[data-action="inquiry-save"]',spec.name+" save");await noOverflow(p,spec.name+" save");
   const saved=JSON.parse(await raw(p));Inquiry.validateStore(saved);assert.equal(saved.entries.switch.state.rounds[0].reason,spec.name+" synthetic observation");
   assert.deepEqual(await oldRaw(p),legacy);
  }catch(error){await p.screenshot({path:path.join(OUT,spec.name+"-failure.png"),fullPage:true});throw error}finally{await c.close()}
 }
 const coverage={cases,browserNativeZoomVerified:false,notes:"CSS zoom=2 is a layout enlargement approximation, not a test of browser-native zoom. Synthetic Chromium viewports, not physical devices."};
 fs.writeFileSync(path.join(OUT,"layout-extensions.json"),JSON.stringify(coverage,null,2));
 console.log("OK: 844x390 landscape and 1280x900 CSS 200% layout enlargement; prediction, observation, save, overflow and focus. Browser-native zoom remains unverified.");
 return coverage;
}
async function main(){
 fs.mkdirSync(OUT,{recursive:true});await new Promise((resolve,reject)=>{server.once("error",reject);server.listen(0,"127.0.0.1",resolve)});base="http://127.0.0.1:"+server.address().port+SCOPE;
 try{
  browser=await chromium.launch({headless:true});
  if(process.argv.includes("--layout-extensions")){await layoutExtensions();assert.deepEqual(errors,[],"browser JavaScript errors");assert.deepEqual(missing,[],"missing local assets");return}
  const context=await contextWith(),page=await context.newPage();
  await home(page);await page.evaluate(async()=>{await navigator.serviceWorker.ready});await page.reload();
  await page.waitForFunction(()=>!!navigator.serviceWorker.controller,{},{timeout:20000});
  for(const width of [320,375,390,768,1024,1440]){
   await page.setViewportSize({width,height:900});await open(page);await noOverflow(page,"predict "+width);
   assert.equal(await page.locator("#iq-results").count(),0,"no result before observation");assert(await action(page,"inquiry-measure").isDisabled());
   const hitSizes=await page.locator(".iq-predictions button,.iq-options button").evaluateAll(nodes=>nodes.map(n=>{const r=n.getBoundingClientRect();return [r.width,r.height]}));
   assert(hitSizes.every(([w,h])=>w>=48&&h>=48),"48px primary target sizes "+width);
   const labelsWrapped=await page.locator(".iq-options button").evaluateAll(nodes=>nodes.every(n=>n.children.length===2&&n.lastElementChild.tagName==="SPAN"));
   assert(labelsWrapped,"ruby and plain text must share one flex label, keeping character order "+width);
   const motion=await page.locator(".iq-shell *").evaluateAll(nodes=>nodes.every(n=>{const s=getComputedStyle(n);return s.animationName==="none"&&s.transitionDuration==="0s"}));
   assert(motion,"reduced-motion styles "+width);
   if(width===390)await page.screenshot({path:path.join(OUT,"mobile-predict.png"),fullPage:true});
   const conditions=await page.locator(".iq-options button[aria-pressed=true]").evaluateAll(nodes=>nodes.map(n=>n.dataset.target));
   await click(page,"inquiry-hint");assert(await page.locator("#iq-hint").isVisible());
   assert.deepEqual(await page.locator(".iq-options button[aria-pressed=true]").evaluateAll(nodes=>nodes.map(n=>n.dataset.target)),conditions);
   await click(page,"inquiry-hint");
   const prediction=action(page,"inquiry-predict","unsure");await prediction.focus();await prediction.press("Enter");
   await focused(page,'[data-action="inquiry-predict"][data-target="unsure"]',"prediction "+width);
   assert.equal(await page.locator("#iq-results").count(),0,"prediction does not reveal measurements");
   await click(page,"inquiry-measure");await page.locator("#iq-results").waitFor({state:"visible"});await focused(page,"#iq-results","observation "+width);
   const values=await page.locator("#iq-results .iq-table tbody").textContent();assert.equal(await page.locator("#iq-feedback").count(),0);
   await click(page,"inquiry-hint");assert.equal(await page.locator("#iq-results .iq-table tbody").textContent(),values,"hint preserves measurements");
   await click(page,"inquiry-answer","a");assert((await plain(page.locator("#iq-feedback"))).includes("表の数をもう一度"));
   await click(page,"inquiry-answer","b");assert((await plain(page.locator("#iq-feedback"))).includes("測定結果と合っている"));
   await page.locator("#iq-reason").fill("スイッチを閉じると電気の通り道が輪になった。");await page.locator("#iq-question").fill("別の電池でも同じかな？");
   await noOverflow(page,"first evidence "+width);
   if(width===390)await page.screenshot({path:path.join(OUT,"mobile-result.png"),fullPage:true});
   await click(page,"inquiry-next");assert((await plain(page.locator(".iq-topline"))).includes("1.2 V"));
   const labels=await page.locator(".iq-circuit .cl-diagram").allTextContents();assert(labels.every(s=>s.includes("1.2 V")&&!s.includes("1.5 V")));
   assert.equal(await page.locator("#iq-results").count(),0,"new round hides results again");
   await finishRound(page,"b","a");await page.locator("#iq-reason").fill("1.2 Vのモデルでも閉じたスイッチの方が大きい。");
   assert((await plain(page.locator(".iq-finish"))).includes("2回分"));await noOverflow(page,"second evidence "+width);
   const download=await exported(page),entry=download.data.records.inquiry.entries.switch;
   assert.equal(entry.state.round,1);assert.equal(entry.state.rounds[0].attempts.length,2);assert.equal(entry.state.rounds[0].attempts[0].answer,"a");
   assert.equal(entry.state.rounds[0].hintUsed,true);assert.equal(entry.state.rounds[1].hintUsed,false);assert.equal(entry.state.rounds[1].prediction,"b");
   assert.equal(entry.state.rounds[0].reason,"スイッチを閉じると電気の通り道が輪になった。");assert.equal(await raw(page),null,"export does not save implicitly");
   assert.deepEqual(await oldRaw(page),legacy,"six legacy records stay byte-for-byte unchanged");
   if(width===390){
    await click(page,"inquiry-print-preview");assert.equal(await page.locator(".iq-print-sheet").count(),2);await noOverflow(page,"print preview phone");
    await page.screenshot({path:path.join(OUT,"mobile-print-preview.png"),fullPage:true});await click(page,"inquiry-return");
   }
  }
  console.log("OK: six-width two-round inquiry, keyboard focus, hidden results, hints, evidence history, export and untouched legacy records");

  // Explicit persistence, continuation and one printed page per short round.
  await click(page,"inquiry-save");const saved=await raw(page);assert(saved);Inquiry.validateStore(JSON.parse(saved));
  assert((await plain(page.locator("#iq-save-status"))).includes("保存"));await open(page);assert((await plain(page.locator(".iq-topline"))).includes("実験 2"));
  assert.equal(await page.locator("#iq-reason").inputValue(),"1.2 Vのモデルでも閉じたスイッチの方が大きい。");
  await page.setViewportSize({width:1280,height:900});await page.screenshot({path:path.join(OUT,"desktop-result.png"),fullPage:true});
  await click(page,"inquiry-print-preview");await page.screenshot({path:path.join(OUT,"desktop-print-preview.png"),fullPage:true});
  await page.emulateMedia({media:"print"});
  assert.equal(await page.locator(".iq-print-toolbar").evaluate(el=>getComputedStyle(el).display),"none");
  assert.equal(await page.locator(".site-header").evaluate(el=>getComputedStyle(el).display),"none");
  const pdf=path.join(OUT,"two-round-notebook.pdf");await page.pdf({path:pdf,preferCSSPageSize:true,printBackground:true});
  const info=execFileSync("pdfinfo",[pdf],{encoding:"utf8"}),text=execFileSync("pdftotext",["-layout",pdf,"-"],{encoding:"utf8"});
  assert(/Pages:\s+2\b/.test(info),"two rounds should fit two A4 pages:\n"+info);
  const pageSize=info.match(/Page size:\s+(\d+\.\d+) x (\d+\.\d+) pts/);
  assert(pageSize&&Math.abs(Number(pageSize[1])-595.28)<1&&Math.abs(Number(pageSize[2])-841.89)<1,"A4 page size");
  for(const phrase of ["1.5 V","1.2 V","スイッチを閉じると","1.2 Vのモデルでも","最初の回答","manabitane.jp"])assert(text.includes(phrase),"printed evidence: "+phrase);
  assert(!text.includes("この端末に保存する"),"app controls are not printed");
  await page.emulateMedia({media:"screen"});await click(page,"inquiry-return");
  const json=await exported(page);fs.copyFileSync(json.file,path.join(OUT,"two-round-notebook.json"));assert.equal(await raw(page),saved);
  await context.setOffline(true);await page.reload();await click(page,"inquiry-list");await click(page,"inquiry-open","switch");
  assert.equal(await page.locator("#iq-reason").inputValue(),"1.2 Vのモデルでも閉じたスイッチの方が大きい。");
  assert.equal(await page.locator(".iq-circuit").count(),2);await context.setOffline(false);
  console.log("OK: explicit save, reload continuation, offline new assets and two-page A4 PDF with both source voltages and evidence history");

  // Same-condition comparisons and retained notes after a change.
  await open(page,"resistance");await page.screenshot({path:path.join(OUT,"desktop-predict.png"),fullPage:true});
  await click(page,"inquiry-choice","b:0");assert((await plain(page.locator(".iq-condition-status"))).includes("同じ条件"));
  await finishRound(page,"same","same");await page.locator("#iq-reason").fill("同じ条件は同じ値だった。");
  await click(page,"inquiry-hint");await click(page,"inquiry-choice","b:1");assert.equal(await page.locator("#iq-results").count(),0);
  const reset=(await exported(page)).data.records.inquiry.entries.resistance.state.rounds[0];
  assert.equal(reset.reason,"同じ条件は同じ値だった。");assert.equal(reset.hintUsed,true);assert.deepEqual(reset.attempts,[]);assert.equal(reset.prediction,null);
  await click(page,"inquiry-save");const both=JSON.parse(await raw(page));assert(both.entries.switch&&both.entries.resistance);
  await open(page,"switch");await page.locator(".iq-manage summary").click();await click(page,"inquiry-delete-request");
  await focused(page,"#iq-confirm","delete confirmation");await click(page,"inquiry-confirm-cancel");assert.equal(await page.locator("#iq-confirm").count(),0);assert(JSON.parse(await raw(page)).entries.switch);
  await page.locator(".iq-manage summary").click();await click(page,"inquiry-delete-request");await click(page,"inquiry-delete");
  const deleted=JSON.parse(await raw(page));assert(!deleted.entries.switch);assert.deepEqual(deleted.entries.resistance,both.entries.resistance);
  assert(await page.locator("#iq-reason").isVisible(),"deleting a saved copy leaves current work visible");
  assert.deepEqual(await oldRaw(page),legacy);
  console.log("OK: same conditions, change resets, explicit cancel/delete, other notebooks and legacy records preserved");

  // An unfinished printable sheet must not leak results; long writing must continue without truncation.
  await open(page,"cell-connection");await click(page,"inquiry-print-preview");
  assert.equal(await page.locator(".iq-print-sheet").count(),1);assert.equal(await page.locator(".iq-print-sheet .iq-table,.iq-print-sheet .iq-chart").count(),0);
  await page.emulateMedia({media:"print"});const unfinishedPDF=path.join(OUT,"unmeasured-notebook.pdf");
  await page.pdf({path:unfinishedPDF,preferCSSPageSize:true,printBackground:true});
  const unfinishedText=execFileSync("pdftotext",["-layout",unfinishedPDF,"-"],{encoding:"utf8"});
  assert(unfinishedText.includes("まだ測定していません"));assert(!unfinishedText.includes("0.218"));
  assert(/Pages:\s+1\b/.test(execFileSync("pdfinfo",[unfinishedPDF],{encoding:"utf8"})));
  await page.emulateMedia({media:"screen"});await open(page,"bulb-connection");await finishRound(page,"b","b");
  const longReason=("理由の始まり。"+"条件を一つ変えて結果を比べた。".repeat(90)).slice(0,980)+"理由の最後XYZ";
  const longQuestion=("次の問い。"+"同じにする条件を確かめて説明したい。".repeat(90)).slice(0,980)+"問いの最後ABC";
  await page.locator("#iq-reason").fill(longReason);await page.locator("#iq-question").fill(longQuestion);await click(page,"inquiry-print-preview");
  await page.setViewportSize({width:390,height:844});await noOverflow(page,"long print preview phone");
  await page.emulateMedia({media:"print"});const longPDF=path.join(OUT,"long-writing-notebook.pdf");await page.pdf({path:longPDF,preferCSSPageSize:true,printBackground:true});
  const longText=execFileSync("pdftotext",["-layout",longPDF,"-"],{encoding:"utf8"}).replace(/\s/g,"");
  assert(longText.includes(longReason)&&longText.includes(longQuestion),"all long writing survives page breaks");
  const longPages=Number(execFileSync("pdfinfo",[longPDF],{encoding:"utf8"}).match(/Pages:\s+(\d+)/)[1]);assert(longPages>1,"long writing continues to later pages");
  await page.emulateMedia({media:"screen"});assert.deepEqual(await oldRaw(page),legacy);
  console.log("OK: unmeasured PDF hides results; long writing continues intact across "+longPages+" pages");

  // A corrupt/future stored record is never silently repaired or overwritten.
  for(const invalid of ["{broken",'{"schemaVersion":999,"entries":{}}']){
   const c=await contextWith(invalid),p=await c.newPage();await open(p);await click(p,"inquiry-predict","a");await click(p,"inquiry-save");
   assert.equal(await raw(p),invalid);assert((await plain(p.locator("#iq-save-status"))).includes("保存でき"));assert.deepEqual(await oldRaw(p),legacy);await c.close();
  }
  const q=await contextWith(null,true),qp=await q.newPage();await open(qp);await click(qp,"inquiry-predict","a");await click(qp,"inquiry-save");
  assert.equal(await raw(qp),null);assert((await plain(qp.locator("#iq-save-status"))).includes("保存でき"));assert.deepEqual(await oldRaw(qp),legacy);await q.close();

  // Two genuine tabs share storage; a stale writer must leave the other tab's result unchanged.
  const multi=await contextWith(),first=await multi.newPage(),second=await multi.newPage();
  await open(first,"cell-count");await finishRound(first,"b","b");await first.locator("#iq-reason").fill("first tab unsaved");
  await open(second,"cell-count");await finishRound(second,"b","b");await second.locator("#iq-reason").fill("second tab saved");await click(second,"inquiry-save");
  const other=await raw(second);assert(other);await click(first,"inquiry-save");assert.equal(await raw(first),other);
  assert((await plain(first.locator("#iq-save-status"))).includes("保存でき"));assert.equal(await first.locator("#iq-reason").inputValue(),"first tab unsaved");
  assert.deepEqual(await oldRaw(first),legacy);await multi.close();
  console.log("OK: malformed/future data, quota failures and multi-tab conflicts preserve original storage and unsaved edits");

  // Each new topic: grade entry, correct metric, two rounds, explicit persistence, print and reload.
  const extended=[["g5","coil-turns","相対値","b"],["g5","coil-current","相対値","b"],["g6","generator-speed","V","b"],["g6","solar-light","W","b"],["g6","charge-time","V","b"],["g6","lamp-duration","秒","a"],["mid","power-voltage","W","b"],["mid","magnet-distance","μT","a"],["mid","induction-speed","V","b"],["mid","ac-amplitude","V","b"],["high","coulomb-distance","N","a"],["high","field-gap","V/m","a"],["high","cap-gap","pF","a"],["high","rc-resistance","s","b"],["high","rlc-frequency","A","b"],["high","transformer-turns","V","b"],["high","lorentz-angle","×10⁻¹⁴ N","b"]];
  for(const [grade,id,unit,winner] of extended){
   const c=await contextWith(),p=await c.newPage();
   try{
    await p.setViewportSize({width:390,height:844});await home(p);
    await p.locator('.grade-entry[data-course="'+grade+'"]').click();
    const gradeBaseline=await oldRaw(p);
    assert.deepEqual(gradeBaseline,{...legacy,"denki-v1:learning-nav":JSON.stringify({schemaVersion:1,course:grade,last:null})});
    await click(p,"inquiry-list",grade);assert.equal(await p.locator(".iq-theme").count(),({g5:2,g6:4,mid:6,high:7})[grade]);
    await click(p,"inquiry-open",id);assert.equal(await p.locator("#iq-results").count(),0);
    assert.equal(await p.locator(".iq-circuit svg").count(),2);
    await finishRound(p,"unsure",winner);
    assert((await plain(p.locator(".iq-table thead"))).includes(unit));
    assert((await plain(p.locator("#iq-feedback"))).includes("測定結果と合っている"));
    assert.equal(await p.locator(".iq-table tbody tr").count(),2);
    const second=Inquiry.next(Inquiry.answer(Inquiry.measure(Inquiry.predict(Inquiry.start(id),"unsure")),winner));
    const reverse=Inquiry.derive(second).winner;
    await click(p,"inquiry-next");assert.equal(await p.locator("#iq-results").count(),0);
    await finishRound(p,reverse,reverse);assert((await plain(p.locator("#iq-feedback"))).includes("測定結果と合っている"));
    await p.locator("#iq-reason").fill("QA "+id);await click(p,"inquiry-save");
    await noOverflow(p,id+" mobile");
    await p.screenshot({path:path.join(OUT,"extended-"+id+"-mobile.png"),fullPage:true});const saved=JSON.parse(await raw(p));Inquiry.validateStore(saved);assert(saved.entries[id]);
    await click(p,"inquiry-print-preview");assert.equal(await p.locator(".iq-print-sheet").count(),2);
    await p.setViewportSize({width:1280,height:900});await p.emulateMedia({media:"print"});
    const pdf=path.join(OUT,"extended-"+id+".pdf");
    await p.pdf({path:pdf,preferCSSPageSize:true,printBackground:true});
    const info=execFileSync("pdfinfo",[pdf],{encoding:"utf8"});
    const printed=execFileSync("pdftotext",["-layout",pdf,"-"],{encoding:"utf8"});assert(printed.includes("QA "+id),id+" printed note");
    assert(/Pages:\s+2\b/.test(info),id+" A4 two-page note: "+info);
    await p.emulateMedia({media:"screen"});await click(p,"inquiry-return");
    assert.equal(await p.locator("#iq-reason").inputValue(),"QA "+id);
    await open(p,id);assert.equal(await p.locator("#iq-reason").inputValue(),"QA "+id);
    assert.deepEqual(await oldRaw(p),gradeBaseline);
    if(id==="lorentz-angle"){await p.setViewportSize({width:320,height:800});await noOverflow(p,id+" narrow");}
    if(id==="rlc-frequency"){await p.evaluate(async()=>{await navigator.serviceWorker.ready});await p.reload();await p.waitForFunction(()=>!!navigator.serviceWorker.controller,{},{timeout:20000});await c.setOffline(true);await p.reload();await click(p,"inquiry-list");await click(p,"inquiry-open",id);assert.equal(await p.locator("#iq-reason").inputValue(),"QA "+id);await c.setOffline(false);}
   }finally{await c.close()}
  }
  console.log("OK: all seventeen non-circuit inquiry topics, grade entry, both rounds, metric, print and unchanged legacy data");


  // Direct diagram toggles on every theme, then time observation without changes to stored data.
  {
   const c=await contextWith(),p=await c.newPage();
   try{
    await p.setViewportSize({width:390,height:844});
    for(const id of Inquiry.ids){
     await open(p,id);
     const before=await p.evaluate(()=>JSON.stringify(Object.entries(localStorage).sort()));
     const toggle=action(p,"inquiry-toggle","a");
     assert.equal(await toggle.count(),1);
     assert((await toggle.getAttribute("aria-label")).includes(Inquiry.scene(id,0).options[1]));
     const first=await toggle.locator("svg").getAttribute("aria-label");
     await toggle.click();
     assert.equal(await action(p,"inquiry-choice","a:1").getAttribute("aria-pressed"),"true");
     assert((await plain(p.locator(".iq-condition-status"))).includes("同じ条件"));
     assert.notEqual(await toggle.locator("svg").getAttribute("aria-label"),first);
     assert(await toggle.evaluate(el=>el===document.activeElement));
     await toggle.press("Enter");
     assert.equal(await action(p,"inquiry-choice","a:0").getAttribute("aria-pressed"),"true");
     assert.equal(await p.locator("#iq-results,[data-iq-observation]").count(),0);
     assert.equal(await p.evaluate(()=>JSON.stringify(Object.entries(localStorage).sort())),before);
     await noOverflow(p,"diagram switch "+id);
    }
   }finally{await c.close()}
  }
  for(const id of ["charge-time","lamp-duration"]){
   const c=await contextWith(),p=await c.newPage();
   try{
    await p.setViewportSize({width:320,height:800});await open(p,id);
    await p.emulateMedia({reducedMotion:"reduce"});
    await click(p,"inquiry-predict","unsure");await click(p,"inquiry-measure");
    const panel=p.locator("[data-iq-observation]");
    assert.equal(await panel.count(),1);
    await panel.locator("summary").click();
    assert(await panel.locator("[data-iq-play]").isHidden());
    const before=await p.evaluate(()=>JSON.stringify(Object.entries(localStorage).sort()));
    const a=panel.locator('[data-iq-track="a"]'),b=panel.locator('[data-iq-track="b"]');
    const earlier=id==="charge-time"?"a":"b",early=earlier==="a"?a:b,late=earlier==="a"?b:a;
    await panel.locator('[data-iq-seek="'+earlier+'"]').click();
    assert.equal(await early.getAttribute("data-ended"),"true");assert.equal(await late.getAttribute("data-ended"),"false");
    assert.equal(await early.locator("[data-iq-value]").textContent(),id==="lamp-duration"?"0.000 J":Inquiry.derive(Inquiry.start(id)).measurements.a.value.toFixed(3)+" V");
    await panel.locator('[data-iq-seek="end"]').click();
    assert.equal(await a.getAttribute("data-ended"),"true");assert.equal(await b.getAttribute("data-ended"),"true");
    await panel.locator("#iq-time-position").evaluate(el=>{el.value="0";el.dispatchEvent(new Event("input",{bubbles:true}))});
    assert.equal(await a.getAttribute("data-ended"),"false");assert.equal(await b.getAttribute("data-ended"),"false");
    assert.equal(await p.evaluate(()=>JSON.stringify(Object.entries(localStorage).sort())),before);
    await noOverflow(p,id+" time observation 320");
    await panel.screenshot({path:path.join(OUT,"timeline-"+id+"-320.png")});
    await click(p,"inquiry-toggle","a");
    assert.equal(await p.locator("#iq-results,[data-iq-observation]").count(),0);
    assert.equal(await p.evaluate(()=>JSON.stringify(Object.entries(localStorage).sort())),before);
    await p.emulateMedia({reducedMotion:"no-preference"});await p.setViewportSize({width:1280,height:900});await open(p,id);
    await click(p,"inquiry-predict","unsure");await click(p,"inquiry-measure");
    await panel.locator("summary").click();
    const play=panel.locator("[data-iq-play]");assert(await play.isVisible());
    await play.click();await p.waitForFunction(()=>Number(document.querySelector("#iq-time-position").value)>0);
    await play.click();const frozen=await panel.locator("#iq-time-position").inputValue();await p.waitForTimeout(150);assert.equal(await panel.locator("#iq-time-position").inputValue(),frozen);
    await play.click();await panel.locator("summary").click();assert.equal(await play.getAttribute("aria-pressed"),"false");
    await panel.locator("summary").click();await play.click();await click(p,"inquiry-toggle","a");
    assert.equal(await p.locator("[data-iq-observation]").count(),0);
    assert.equal(await p.evaluate(()=>JSON.stringify(Object.entries(localStorage).sort())),before);
   }finally{await c.close()}
  }
  console.log("OK: all 22 direct apparatus toggles, focus, hidden results, two timelines, reduced motion, seek/play/pause and storage isolation");


  // Research: create a multi-condition project and keep existing inquiry/learner records unchanged.
  for(const id of ["coil-turns","generator-speed","solar-light","charge-time"]){
   const c=await contextWith(),p=await c.newPage();
   try{
    await p.setViewportSize({width:390,height:844});await home(p);await click(p,"research-list");await click(p,"research-open",id);
    const before=await p.evaluate(()=>Object.fromEntries(Object.entries(localStorage).filter(([k])=>k.startsWith("denki-v1:"))));
    assert.equal(await p.locator(".rs-choice").count(),5);assert.equal(await p.locator(".rs-chart").count(),0);
    assert(await action(p,"research-measure","0").isDisabled());
    await click(p,"research-choice","2");assert(await action(p,"research-predict","increase").isDisabled());
    await click(p,"research-choice","1");await click(p,"research-choice","3");
    await p.locator("#rs-question").fill("QA "+id);
    await click(p,"research-predict","unsure");await click(p,"research-measure","0");
    assert(await action(p,"research-choice","1").isDisabled());assert(await action(p,"research-measure","0").isDisabled());
    assert.equal(await p.locator(".rs-chart .rs-bar").count(),1);
    for(const i of [1,3,4])await click(p,"research-measure",String(i));
    assert.equal(await p.locator(".rs-chart .rs-bar").count(),4);
    await p.locator("#rs-conclusion").fill("QA measured "+id);
    await noOverflow(p,id+" research");
    assert.deepEqual(await p.evaluate(()=>Object.fromEntries(Object.entries(localStorage).filter(([k])=>k.startsWith("denki-v1:")))),before);
    await click(p,"research-save");
    const saved=await p.evaluate(()=>JSON.parse(localStorage.getItem("denki-v1:research")));
    assert.equal(saved.entries[id].state.measured.length,4);assert.equal(saved.entries[id].state.question,"QA "+id);
    assert.deepEqual(await p.evaluate(()=>Object.fromEntries(Object.entries(localStorage).filter(([k])=>k.startsWith("denki-v1:")&&k!=="denki-v1:research"))),before);
    const pending=p.waitForEvent("download");await click(p,"research-export");const dl=await pending;assert(JSON.parse(fs.readFileSync(await dl.path(),"utf8")).records.research.entries[id]);
    await p.screenshot({path:path.join(OUT,"research-"+id+"-mobile.png"),fullPage:true});
    await click(p,"research-print");assert.equal(await p.locator(".iq-print-sheet").count(),2);
    await p.setViewportSize({width:1280,height:900});await p.emulateMedia({media:"print"});
    const pdf=path.join(OUT,"research-"+id+".pdf");await p.pdf({path:pdf,preferCSSPageSize:true,printBackground:true});
    const txt=execFileSync("pdftotext",["-layout",pdf,"-"],{encoding:"utf8"});assert(txt.includes("QA "+id));assert(txt.includes("実物の観察欄"));assert(/Pages:\s+2\b/.test(execFileSync("pdfinfo",[pdf],{encoding:"utf8"})));
    await p.emulateMedia({media:"screen"});await click(p,"research-return");
    await p.reload();await click(p,"research-list");await click(p,"research-open",id);assert.equal(await p.locator("#rs-question").inputValue(),"QA "+id);
    if(id==="charge-time"){await p.evaluate(async()=>{await navigator.serviceWorker.ready});await p.reload();await p.waitForFunction(()=>!!navigator.serviceWorker.controller);await c.setOffline(true);await p.reload();await click(p,"research-list");await click(p,"research-open",id);assert.equal(await p.locator("#rs-conclusion").inputValue(),"QA measured "+id);await c.setOffline(false)}
    await p.locator(".rs-save details summary").click();await click(p,"research-delete-request");await click(p,"research-cancel");assert(await p.evaluate(()=>JSON.parse(localStorage.getItem("denki-v1:research")).entries[Object.keys(JSON.parse(localStorage.getItem("denki-v1:research")).entries)[0]]));
    await p.locator(".rs-save details summary").click();await click(p,"research-restart-request");await click(p,"research-confirm");assert.equal(await p.locator(".rs-chart").count(),0);assert.equal(await p.locator("#rs-question").inputValue(),"");assert.equal(await p.evaluate(()=>Object.keys(JSON.parse(localStorage.getItem("denki-v1:research")).entries).length),1);
   }finally{await c.close()}
  }
  console.log("OK: four research projects, chosen conditions, predictions, partial results, explicit save, JSON, A4, restart and offline");


  // Classroom: matching worksheet conditions, protected projection, no learner-storage writes.
  {
   const c=await contextWith(),p=await c.newPage();
   try{
    const ids=["circuit-switch","board-material","circuit-cell-count","circuit-cell-connection","board-motor","lab-coil","lab-coil-current","board-poles","lab-generator","lab-solar","lab-charge","lab-energy","program-light","program-temperature","program-sound","program-button","program-blink"];
    await p.setViewportSize({width:1280,height:900});await home(p);
    const before=await p.evaluate(()=>JSON.stringify(Object.entries(localStorage).sort()));
    await click(p,"classroom-list");assert.equal(await p.locator('.tc-topic').count(),17);
    for(const id of ids){
     await click(p,"classroom-open",id);assert.equal(await p.locator('[data-tc-mode="prepare"]').count(),1);
     await click(p,"classroom-project");assert.equal(await p.locator('[data-tc-mode="projection"]').count(),1);
     assert.equal(await p.locator('#tc-result,.tc-teacher-panel,[data-sheet-visual="outputs"]').count(),0);
     await click(p,"classroom-next");assert.equal(await p.locator('#tc-result').count(),0);
     await click(p,"classroom-next");assert.equal(await p.locator('#tc-result').count(),0);
     await click(p,"classroom-reveal");assert.equal(await p.locator('#tc-result').count(),1);assert.equal(await p.locator('#tc-result table tbody tr').count()>0,true);
     if(id==="lab-coil-current"){assert((await plain(p.locator("#tc-result"))).includes("0.8 A"))}
     if(id==="lab-energy"){const s=await plain(p.locator("#tc-result"));assert(s.includes("20")&&s.includes("120"))}
     await click(p,"classroom-next");assert.equal(await p.locator('#tc-result').count(),1);
     await click(p,"classroom-step","1");assert.equal(await p.locator('#tc-result,[data-sheet-visual="outputs"]').count(),0);
     await click(p,"classroom-step","2");assert.equal(await p.locator('#tc-result').count(),0);
     await click(p,"classroom-reveal");await click(p,"classroom-hide");assert.equal(await p.locator('#tc-result').count(),0);
     await click(p,"classroom-prepare");await click(p,"classroom-print");
     assert.equal(await p.locator(".iq-print-sheet").count(),1);
     assert.equal(await p.locator('[data-sheet-visual="outputs"]').count(),0);
     await p.emulateMedia({media:"print"});const pdf=path.join(OUT,"classroom-"+id+".pdf");await p.pdf({path:pdf,preferCSSPageSize:true,printBackground:true});
     const info=execFileSync("pdfinfo",[pdf],{encoding:"utf8"}),txt=execFileSync("pdftotext",["-layout",pdf,"-"],{encoding:"utf8"});
     assert(/Pages:\s+1\b/.test(info),id+" teacher plan should fit on A4: "+info);assert(txt.includes("授業進行の目安")&&txt.includes("45分"));
     await p.emulateMedia({media:"screen"});await click(p,"classroom-return");
     await click(p,"classroom-project");assert.equal(await p.locator("#tc-result").count(),0);
     if(["circuit-switch","lab-coil-current","program-blink"].includes(id)){
      await p.screenshot({path:path.join(OUT,"classroom-"+id+"-projection.png"),fullPage:true});
      await p.setViewportSize({width:320,height:800});await noOverflow(p,id+" classroom 320");await click(p,"classroom-reveal");await noOverflow(p,id+" classroom results 320");
      await p.setViewportSize({width:1280,height:900});await click(p,"classroom-hide");
     }
     await click(p,"classroom-prepare");await click(p,"classroom-list");await p.locator('.iq-grade-filters [data-action="classroom-list"]:not([data-target])').click();
    }
    assert.equal(await p.evaluate(()=>JSON.stringify(Object.entries(localStorage).sort())),before);
    await click(p,"classroom-open","lab-coil");await click(p,"classroom-project");await click(p,"classroom-step","2");await click(p,"classroom-reveal");await click(p,"classroom-prepare");
    await click(p,"worksheet-open","lab-coil");assert.equal(await p.locator("#ea-worksheet").count(),1);
    await click(p,"worksheet-list");await click(p,"classroom-list");await click(p,"classroom-open","lab-coil");assert.equal(await p.locator('.tc-stage[data-target="2"]').getAttribute("aria-current"),"step");
    await p.evaluate(async()=>{await navigator.serviceWorker.ready});await p.reload();await p.waitForFunction(()=>!!navigator.serviceWorker.controller);await c.setOffline(true);await p.reload();await click(p,"classroom-list");await click(p,"classroom-open","lab-coil");await click(p,"classroom-project");await click(p,"classroom-step","2");await click(p,"classroom-reveal");assert.equal(await p.locator("#tc-result").count(),1);await c.setOffline(false);
    assert.equal(await p.evaluate(()=>JSON.stringify(Object.entries(localStorage).sort())),before);
   }finally{await c.close()}
  }
  console.log("OK: 17 classroom projections and one-page teacher plans, hidden/revealed answers, worksheet return, narrow and offline, zero learner data writes");

  const layouts=await layoutExtensions();
  assert.deepEqual(errors,[],"browser JavaScript errors");assert.deepEqual(missing,[],"missing local assets");
  fs.writeFileSync(path.join(OUT,"acceptance.json"),JSON.stringify({widths:[320,375,390,768,1024,1440],layouts,pdfPages:2,keyboard:true,reducedMotion:true,legacyUnchanged:true,offline:true,storageFailures:["malformed","future","quota","multi-tab"],browser:"Chromium",note:"Synthetic browser tests; physical devices, printing and learning effectiveness unverified."},null,2));
  console.log("OK: inquiry browser acceptance complete; artifacts in visual-qa/inquiry");
 }finally{if(browser)await browser.close();await new Promise(resolve=>server.close(resolve))}
}
main().catch(error=>{console.error(error);process.exitCode=1});
