/* Browser smoke tests. Run only against a temporary local server and synthetic learner records.
 * npm install --no-save --no-package-lock playwright@1.51.1
 * npx playwright install chromium
 * node tests-browser.cjs
 */
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),http=require("node:http");
const {chromium}=require("playwright");
const ROOT=__dirname,SCOPE="/denki-no-hoshi/";
const mime={".html":"text/html; charset=utf-8",".js":"text/javascript; charset=utf-8",".css":"text/css; charset=utf-8",".json":"application/json",".webmanifest":"application/manifest+json",".svg":"image/svg+xml",".png":"image/png",".webp":"image/webp"};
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
async function noOverflow(p,label){const v=await p.evaluate(()=>({viewport:window.innerWidth,document:document.documentElement.scrollWidth}));assert(v.document<=v.viewport+2,label+" page overflows: "+JSON.stringify(v));const fills=await p.locator(".dv-chart .dv-axis,.dv-chart .dv-gridline").evaluateAll(nodes=>nodes.map(el=>getComputedStyle(el).fill));assert(fills.every(v=>v==="none"),label+" graph axes must not fill")}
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

  // Adult support and isolated review routes. Staging does not offer public sharing.
  for(const width of [320,1280]){
   await page.setViewportSize({width,height:900});await openHome();
   const before=await page.evaluate(()=>JSON.stringify(Object.entries(localStorage).sort()));
   assert.equal(await action(page,"share-material").count(),0);await click(page,"support-page");
   await noOverflow(page,"adult support "+width);assert.equal(await action(page,"share-material").count(),0);
   for(const name of ["inquiry-list","research-list","classroom-list","worksheet-list","backup-page"])assert(await action(page,name).isVisible());
   await click(page,"asset-review","apparatus");assert.equal(await page.locator('[data-draft-preview="apparatus"]').count(),1);await noOverflow(page,"isolated review "+width);
   await click(page,"support-page");await click(page,"asset-review","appliance");assert.equal(await page.locator("[data-draft-preview]").count(),1);
   assert.equal(await page.evaluate(()=>JSON.stringify(Object.entries(localStorage).sort())),before);
  }
  console.log("OK: adult support, hidden staging share and separate review navigation");
  // Confirm actual click-through, not just generated HTML, for each changed mini-lab route.
  await page.setViewportSize({width:390,height:844});
  for(const [i,lessonId] of ["3-1","4-1","4-2"].entries()){
   await openHome();await page.locator('.grade-entry[data-course="g4"]').click();
   await click(page,"visual-demo-step","g4:"+i);await noOverflow(page,"g4 selected "+i);
   await page.locator('#visual-demo [data-lesson="'+lessonId+'"]').click();await waitVisible(page,"#workspace");
   assert((await page.locator(".lesson-head .eyebrow").textContent()).includes("MISSION "+lessonId.toUpperCase()),lessonId);
  }
  await openHome();await page.locator('.grade-entry[data-course="code"]').click();
  for(const [i,expected] of ["点灯","消灯","消灯"].entries()){
   await click(page,"visual-demo-step","code:"+i);
   assert((await page.locator("#visual-demo .dv-observation").textContent()).includes(expected),"light boundary "+i);
  }
  await noOverflow(page,"light demo boundary");
  await page.locator('#visual-demo [data-lesson="p-1"]').click();await waitVisible(page,"#workspace");
  assert((await page.locator(".lesson-head .eyebrow").textContent()).includes("MISSION P-1"));
  for(const id of ["m-9","h-5"]){
   await openHome();await page.locator('.grade-entry[data-course="high"]').click();await noOverflow(page,"high demo choices");
   await page.locator('#visual-demo [data-lesson="'+id+'"]').click();await waitVisible(page,"#workspace");
   assert((await page.locator(".lesson-head .eyebrow").textContent()).includes("MISSION "+id.toUpperCase()));
  }
  console.log("OK: mini-lab navigation and threshold boundary in real Chromium");

  // All eight inquiry cards at a narrow phone width, with a real prediction/reveal/reset flow.
  const inquiryAnswers={g3:"more",g4:"less",g5:"more",g6:"more",code:"off",mid:"more",high:"more",free:"more"};
  const inquiryFeedback=()=>page.locator(".dv-inquiry-feedback").evaluate(el=>{const node=el.cloneNode(true);node.querySelectorAll("rt,rp").forEach(x=>x.remove());return node.textContent});
  for(const [id,answer] of Object.entries(inquiryAnswers)){
   await openHome();
   if(id==="free")await click(page,"free");else await page.locator('.grade-entry[data-course="'+id+'"]').click();
   await waitVisible(page,"#mini-inquiry");
   const result=page.locator("#mini-inquiry-result-title"),prediction=page.locator('[data-action="mini-inquiry-predict"][data-target="'+id+':'+answer+'"]');
   const recordsBefore=await page.evaluate(()=>Object.fromEntries(Object.entries(localStorage).filter(([k])=>k.startsWith("denki-v1:"))));
   assert.equal(await result.count(),0,id+" hidden before reveal");
   await prediction.click();assert.equal(await prediction.getAttribute("aria-pressed"),"true",id);
   assert.equal(await result.count(),0,id+" hidden after prediction");
   await click(page,"mini-inquiry-reveal",id);await result.waitFor({state:"visible"});
   assert((await inquiryFeedback()).includes("予想と結果が一致"),id);
   assert.equal(await page.locator(".dv-inquiry-results>div").count(),2);
   await noOverflow(page,"inquiry result "+id);
   await click(page,"mini-inquiry-reset",id);assert.equal(await result.count(),0,id+" reset");
   await click(page,"mini-inquiry-reveal",id);await result.waitFor({state:"visible"});
   assert((await inquiryFeedback()).includes("結果を確認"),id);
   await click(page,"mini-inquiry-reset",id);
   assert.deepEqual(await page.evaluate(()=>Object.fromEntries(Object.entries(localStorage).filter(([k])=>k.startsWith("denki-v1:")))),recordsBefore,id+" no persistent storage change");
  }
  console.log("OK: all eight inquiry cards, mobile layout, prediction/reveal/skip/reset and storage safety");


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


  // Appliance supplement: all topics at phone and desktop widths, including real quiz actions.
  const applianceCases=[["appliance-fan",1],["appliance-dryer",0],["appliance-vacuum",2],["appliance-fridge",0],["appliance-rice-cooker",1],["appliance-washer",1],["appliance-microwave",1],["appliance-aircon",2],["appliance-tv",0],["appliance-kettle",1],["appliance-led-lamp",2],["appliance-ev",0]];
  const applianceBefore=await page.evaluate(()=>Object.fromEntries(Object.entries(localStorage).filter(([k])=>k.startsWith("denki-v1:"))));
  for(const width of [390,1280]){
   await page.setViewportSize({width,height:900});await openHome();await click(page,"book-open","all");await click(page,"appliance-open");await waitVisible(page,".ea-grid");
   assert.equal(await page.locator(".ea-card").count(),12);assert.equal(await page.locator(".ea-wave").count(),2);await noOverflow(page,"appliances "+width);
   for(const [id,answer] of applianceCases){
    await click(page,"appliance-topic",id);await waitVisible(page,"#appliance-quiz");
    assert.equal(await page.locator("[data-appliance-id]").getAttribute("data-appliance-id"),id);
    const stepButtons=page.locator(".ea-step"),stepCount=await stepButtons.count();assert(stepCount>=3,id);
    for(let i=0;i<stepCount;i++){
     await stepButtons.nth(i).click();assert.equal(await stepButtons.nth(i).getAttribute("aria-pressed"),"true",id+" step "+i);
     const related=page.locator('[data-action="appliance-part-open"]').first();const target=await related.getAttribute("data-target");
     await related.click();const part=page.locator('[data-appliance-part="'+target.split(":")[1]+'"]');
     assert.notEqual(await part.getAttribute("open"),null,id+" linked part");assert(await part.locator("p").isVisible());
     await part.locator("summary").click();await noOverflow(page,"appliance flow "+id+" "+i+" "+width);
    }
    await page.locator(".ea-flow-nav .primary").click();assert.equal(await stepButtons.first().getAttribute("aria-pressed"),"true",id+" restart");
    const parts=page.locator(".ea-part");assert.equal(await parts.count(),5);
    for(let i=0;i<5;i++){await parts.nth(i).locator("summary").click();assert(await parts.nth(i).locator("p").isVisible());await parts.nth(i).locator("summary").click();}
    await click(page,"appliance-answer",String((answer+1)%3));await waitVisible(page,"#appliance-feedback");assert(!(await page.locator("#appliance-feedback").getAttribute("class")).includes("eb-correct"));
    await click(page,"appliance-answer",String(answer));await waitVisible(page,"#appliance-feedback");assert((await page.locator("#appliance-feedback").getAttribute("class")).includes("eb-correct"));
    await noOverflow(page,"appliance "+id+" "+width);await click(page,"appliance-open");await waitVisible(page,".ea-grid");
   }
   await click(page,"appliance-topic","appliance-fan");await page.locator('.ea-links [data-action="book-topic"][data-target="motor"]').click();await waitVisible(page,"#book-quiz");
   await click(page,"book-back");await click(page,"appliance-open");await click(page,"appliance-topic","appliance-rice-cooker");
   await page.locator('.ea-links [data-lesson="m-8"]').click();await waitVisible(page,"#workspace");
   assert((await page.locator(".lesson-head .eyebrow").textContent()).includes("MISSION M-8"));
  }
  // A real offline visit to the supplement.
  await openHome();await context.setOffline(true);await page.reload();await waitVisible(page,".grade-entry");await click(page,"book-open","all");await click(page,"appliance-open");await click(page,"appliance-topic","appliance-fridge");await waitVisible(page,"#appliance-quiz");await noOverflow(page,"offline appliance");await context.setOffline(false);await openHome();
  const applianceAfter=await page.evaluate(()=>Object.fromEntries(Object.entries(localStorage).filter(([k])=>k.startsWith("denki-v1:")&&k!=="denki-v1:learning-nav")));
  delete applianceBefore["denki-v1:learning-nav"];
  assert.deepEqual(applianceAfter,applianceBefore,"appliance supplement does not modify learner records");
  // Cross-appliance comparisons use real navigation and preserve the normal quiz page.
  for(const width of [390,1280]){
   await page.setViewportSize({width,height:900});await openHome();await click(page,"book-open","all");await click(page,"appliance-open");await click(page,"appliance-topic","appliance-kettle");await waitVisible(page,".ea-related-grid");
   const links=page.locator('.ea-related [data-action="appliance-topic"]');assert.equal(await links.count(),3);
   await page.locator('.ea-related [data-target="appliance-microwave"]').click();await waitVisible(page,'[data-appliance-id="appliance-microwave"]');await noOverflow(page,"related microwave "+width);
   await page.locator('.ea-related [data-target="appliance-kettle"]').click();await waitVisible(page,'[data-appliance-id="appliance-kettle"]');await noOverflow(page,"related kettle "+width);
   await click(page,"appliance-open");await click(page,"appliance-topic","appliance-fridge");await page.locator('.ea-related [data-target="appliance-aircon"]').click();await waitVisible(page,'[data-appliance-id="appliance-aircon"]');await noOverflow(page,"related aircon "+width);
  }
  console.log("OK: reciprocal appliance comparison navigation at 390/1280px");
  // EV model: real controls and conservation of the displayed rounded totals.
  for(const width of [320,1280]){
   await page.setViewportSize({width,height:900});await openHome();await click(page,"book-open","all");await click(page,"appliance-open");await click(page,"appliance-topic","appliance-ev");
   const lab=page.locator("#ea-ev-lab");await lab.waitFor({state:"visible"});
   const before=await page.evaluate(()=>JSON.stringify(Object.entries(localStorage).sort()));
   const number=async selector=>parseFloat(await lab.locator(selector).textContent());
   await click(page,"ev-speed","20");await click(page,"ev-rate","50");const small=await number("[data-ev-kinetic]");
   await click(page,"ev-speed","40");const big=await number("[data-ev-kinetic]");
   assert(Math.abs(big/small-4)<.02);
   await click(page,"ev-rate","75");assert.equal(await lab.locator('[data-action="ev-rate"][data-target="75"]').getAttribute("aria-pressed"),"true");
   const total=await number("[data-ev-kinetic]"),recovered=await number("[data-ev-recovered]"),other=await number("[data-ev-other]");
   assert(Math.abs(total-recovered-other)<.01);
   await click(page,"ev-rate","0");assert.equal(await number("[data-ev-recovered]"),0);
   await noOverflow(page,"EV energy lab "+width);
   assert.equal(await page.evaluate(()=>JSON.stringify(Object.entries(localStorage).sort())),before);
  }
  console.log("OK: EV energy lab real controls, energy balance and no storage writes");
  // Heat pump mode changes and energy conservation in real DOM.
  for(const width of [320,1280]){
   await page.setViewportSize({width,height:900});await openHome();await click(page,"book-open","all");await click(page,"appliance-open");await click(page,"appliance-topic","appliance-aircon");
   const lab=page.locator("#ea-heat-pump");await lab.waitFor({state:"visible"});
   const before=await page.evaluate(()=>JSON.stringify(Object.entries(localStorage).sort()));
   const number=async selector=>parseFloat(await lab.locator(selector).textContent());
   await click(page,"hp-mode","cool");await click(page,"hp-absorbed","4");
   assert.equal(await lab.locator(".ea-hp-diagram").getAttribute("data-hp-mode"),"cool");
   assert.equal(await number("[data-hp-useful]"),4);
   await click(page,"hp-mode","heat");
   assert.equal(await lab.locator(".ea-hp-diagram").getAttribute("data-hp-mode"),"heat");
   assert.equal(await number("[data-hp-useful]"),5);
   const absorbed=await number("[data-hp-absorbed]"),input=await number("[data-hp-input]"),delivered=await number("[data-hp-delivered]");
   assert.equal(absorbed+input,delivered);
   await noOverflow(page,"heat pump lab "+width);
   assert.equal(await page.evaluate(()=>JSON.stringify(Object.entries(localStorage).sort())),before);
  }
  console.log("OK: heat pump mode, energy balance and no storage writes");
  // LCD RGB lab: use real controls, inspect numeric state and visible mixed color.
  for(const width of [320,1280]){
   await page.setViewportSize({width,height:900});await openHome();await click(page,"book-open","all");await click(page,"appliance-open");await click(page,"appliance-topic","appliance-tv");
   const lab=page.locator("#ea-rgb-lab");await lab.waitFor({state:"visible"});
   const before=await page.evaluate(()=>JSON.stringify(Object.entries(localStorage).sort()));
   await click(page,"rgb-preset","black");assert.equal(await lab.locator("[data-rgb-hex]").textContent(),"#000000");
   await click(page,"rgb-channel","r:255");await click(page,"rgb-channel","g:255");
   assert.equal(await lab.locator("[data-rgb-hex]").textContent(),"#FFFF00");
   assert.equal(await lab.locator("[data-rgb-swatch]").evaluate(el=>getComputedStyle(el).backgroundColor),"rgb(255, 255, 0)");
   await click(page,"rgb-channel","b:255");assert.equal(await lab.locator("[data-rgb-hex]").textContent(),"#FFFFFF");
   await click(page,"rgb-preset","magenta");assert.equal(await lab.locator("[data-rgb-hex]").textContent(),"#FF00FF");
   await click(page,"rgb-channel","g:128");assert.equal(await lab.locator("[data-rgb-hex]").textContent(),"#FF80FF");
   assert.equal(await lab.locator('[data-action="rgb-channel"][data-target="g:128"]').getAttribute("aria-pressed"),"true");
   await noOverflow(page,"LCD RGB lab "+width);
   assert.equal(await page.evaluate(()=>JSON.stringify(Object.entries(localStorage).sort())),before);
  }
  console.log("OK: RGB color mixing, presets, controls and no storage writes");
  // Kettle and light experiments: real controls, values, narrow layouts and no saved-state mutation.
  for(const width of [320,1280]){
   await page.setViewportSize({width,height:900});await openHome();await click(page,"book-open","all");await click(page,"appliance-open");await click(page,"appliance-topic","appliance-kettle");
   const kettle=page.locator("#ea-kettle-lab");await kettle.waitFor({state:"visible"});
   const before=await page.evaluate(()=>JSON.stringify(Object.entries(localStorage).sort()));
   const value=async (lab,selector)=>parseFloat(await lab.locator(selector).textContent());
   await click(page,"kettle-water","500");await click(page,"kettle-power","600");
   const slow=await value(kettle,"[data-kettle-seconds]"),energy=await value(kettle,"[data-kettle-kwh]");
   await click(page,"kettle-power","1200");assert(Math.abs(slow-2*await value(kettle,"[data-kettle-seconds]"))<=1);
   assert.equal(await value(kettle,"[data-kettle-kwh]"),energy);
   await click(page,"kettle-water","1000");assert(Math.abs(await value(kettle,"[data-kettle-heat]")-334.9)<.1);
   await noOverflow(page,"kettle heating lab "+width);
   assert.equal(await page.evaluate(()=>JSON.stringify(Object.entries(localStorage).sort())),before);
   await click(page,"appliance-open");await click(page,"appliance-topic","appliance-led-lamp");
   const lamp=page.locator("#ea-lamp-lab");await lamp.waitFor({state:"visible"});
   const beforeLamp=await page.evaluate(()=>JSON.stringify(Object.entries(localStorage).sort()));
   await click(page,"lamp-hours","3");await click(page,"lamp-count","1");await click(page,"lamp-rate","31");
   assert.equal(await value(lamp,"[data-lamp-led-kwh]"),.657);assert.equal(await value(lamp,"[data-lamp-bulb-kwh]"),4.86);
   await click(page,"lamp-count","3");assert.equal(await value(lamp,"[data-lamp-led-kwh]"),1.971);
   await click(page,"lamp-rate","40");assert.equal(await value(lamp,"[data-lamp-led-kwh]"),1.971);
   assert.equal(await lamp.locator('[data-action="lamp-rate"][data-target="40"]').getAttribute("aria-pressed"),"true");
   await noOverflow(page,"lighting energy lab "+width);
   assert.equal(await page.evaluate(()=>JSON.stringify(Object.entries(localStorage).sort())),beforeLamp);
  }
  console.log("OK: kettle and lighting real controls, numeric comparisons and no storage writes");
  // Home energy lab: baseline, usage and tariff comparisons on mobile/desktop; no permanent writes.
  for(const width of [320,1280]){
   await page.setViewportSize({width,height:900});await openHome();await click(page,"book-open","all");await click(page,"appliance-open");await click(page,"home-energy-open");
   const lab=page.locator("#ea-home-energy");await lab.waitFor({state:"visible"});
   const before=await page.evaluate(()=>JSON.stringify(Object.entries(localStorage).sort()));
   const value=async selector=>parseFloat((await lab.locator(selector).textContent()).replaceAll(",","").replace("−","-"));
   await click(page,"home-energy-reset");assert.equal(await lab.locator("[data-home-load]").count(),6);
   assert.equal(await value("[data-home-total]"),97.428);assert.equal(await value("[data-home-delta]"),0);
   await click(page,"home-energy-time","appliance-aircon:120");assert.equal(await value("[data-home-total]"),61.428);assert.equal(await value("[data-home-delta]"),-36);
   await click(page,"home-energy-rate","40");assert.equal(await value("[data-home-total]"),61.428);assert.equal(await value("[data-home-cost]"),2457);
   assert.equal(await lab.locator('[data-action="home-energy-rate"][data-target="40"]').getAttribute("aria-pressed"),"true");
   for(const id of ["appliance-aircon","appliance-tv","appliance-fan","appliance-kettle","appliance-dryer","appliance-led-lamp"])await click(page,"home-energy-time",id+":0");
   assert.equal(await value("[data-home-total]"),0);assert.equal(await value("[data-home-cost]"),0);
   assert((await lab.locator(".ea-home-bar .ea-energy-track>span").evaluateAll(nodes=>nodes.map(n=>n.style.width))).every(w=>w==="0%"));
   await noOverflow(page,"home energy zero "+width);
   await click(page,"home-energy-reset");assert.equal(await value("[data-home-total]"),97.428);await noOverflow(page,"home energy "+width);
   assert.equal(await page.evaluate(()=>JSON.stringify(Object.entries(localStorage).sort())),before);
   await lab.locator('.ea-links [data-target="appliance-kettle"]').click();await waitVisible(page,"#ea-kettle-lab");
   await click(page,"appliance-open");await waitVisible(page,".ea-grid");
  }
  console.log("OK: home energy schedules, baseline, rate, zero-load and linked labs in Chromium");
  // Worksheets: separate learner/teacher views, linked experiments, responsive and print-only checks.
  for(const width of [320,1280]){
   await page.setViewportSize({width,height:900});await openHome();await click(page,"book-open","all");await click(page,"appliance-open");await click(page,"worksheet-list");
   assert.equal(await page.locator(".ea-sheet-card").count(),23);
   const before=await page.evaluate(()=>JSON.stringify(Object.entries(localStorage).sort()));
   for(const [id,topic,labSelector] of [["kettle","appliance-kettle","#ea-kettle-lab"],["lamp","appliance-led-lamp","#ea-lamp-lab"],["ev","appliance-ev","#ea-ev-lab"],["heat-pump","appliance-aircon","#ea-heat-pump"],["rgb","appliance-tv","#ea-rgb-lab"],["home",null,"#ea-home-energy"],["circuit-switch","switch","#comparison-workspace"],["circuit-cell-count","cell-count","#comparison-workspace"],["circuit-cell-connection","cell-connection","#comparison-workspace"],["lab-coil","5-1","#lab-result"],["lab-coil-current","5-2","#lab-result"],["lab-generator","6-1","#lab-result"],["lab-solar","6-2","#lab-result"],["lab-charge","6-3","#lab-result"],["lab-energy","6-4","#lab-result"],["board-material","3-4","#circuit"],["board-motor","4-4","#circuit"],["board-poles","5-3","#circuit"],["program-light","p-1","#microbit"],["program-temperature","p-2","#microbit"],["program-sound","p-3","#microbit"],["program-button","p-4","#microbit"],["program-blink","p-5","#microbit"]]){
    await click(page,"worksheet-open",id);const sheet=page.locator("#ea-worksheet");await sheet.waitFor({state:"visible"});
    assert.equal(await sheet.getAttribute("data-worksheet-id"),id);
    assert.equal(await sheet.locator("#ea-worksheet-key").count(),0);
    const blank=await sheet.locator(".ea-sheet-table tbody td").allTextContents();assert(blank.length>=(id.startsWith("lab-")?2:4)&&blank.every(t=>t.trim()===""));
    await click(page,"worksheet-key");assert(await sheet.locator("#ea-worksheet-key").isVisible());
    assert.equal(await sheet.locator("#ea-worksheet-key ruby").count(),0);
    const metricCount=["kettle","lamp","ev","home"].includes(id)?2:0;
    assert.equal(await sheet.locator("#ea-worksheet-key [data-sheet-metric]").count(),metricCount);
    assert.equal(await sheet.locator(".ea-sheet-paper [data-sheet-metric]").count(),0);
    if(id.startsWith("circuit-")){assert.equal(await sheet.locator(".ea-sheet-paper svg.cl-diagram").count(),2);assert.equal(await sheet.locator("#ea-worksheet-key svg.cl-diagram").count(),2);assert.equal(await sheet.locator("svg ruby").count(),0);}
    if(id.startsWith("lab-")){assert.equal(await sheet.locator(".ea-sheet-paper svg.ea-lab-setting").count(),2);assert.equal(await sheet.locator("#ea-worksheet-key .ea-sheet-bar-track span").count(),2);}
    if(id.startsWith("board-")){assert.equal(await sheet.locator(".ea-sheet-paper svg.ea-lab-setting").count(),2);assert.equal(await sheet.locator("#ea-worksheet-key svg.ea-lab-setting").count(),2);}
    if(id.startsWith("program-")){assert.equal(await sheet.locator(".ea-sheet-paper svg.ea-program-setting").count(),2);assert.equal(await sheet.locator("#ea-worksheet-key svg.ea-program-setting").count(),2);assert.equal(await sheet.locator(".ea-sheet-paper [data-led-state],.ea-sheet-paper [data-cycle-ms]").count(),0);}
    if(metricCount){
     const chartWidths=await sheet.locator("#ea-worksheet-key .ea-sheet-bar-track span").evaluateAll(els=>els.map(el=>parseFloat(el.style.width)));
     assert.equal(chartWidths.length,4);assert(chartWidths.every(v=>v>=0&&v<=100));
     if(id==="kettle")assert.equal(chartWidths[2],chartWidths[3]);
    }
    assert(await sheet.locator(".ea-sheet-paper ruby").count()>0);
    assert(!(await sheet.locator(".ea-sheet-paper rt").allTextContents()).some(v=>["はず","いり","ふん"].includes(v)));
    await page.emulateMedia({media:"print"});
    assert(!(await sheet.locator("#ea-worksheet-key").isVisible()));assert(!(await sheet.locator(".ea-sheet-toolbar").isVisible()));
    assert(await sheet.locator(".ea-sheet-paper").isVisible());
    assert(await sheet.locator('[data-sheet-visual="inputs"]').isVisible());
    if(width===1280){
     await page.pdf({path:"visual-qa/worksheet-"+id+"-student.pdf",preferCSSPageSize:true,printBackground:true});
     await sheet.evaluate(el=>el.dataset.printMode="teacher");
     assert(!(await sheet.locator(".ea-sheet-paper").isVisible()));assert(await sheet.locator("#ea-worksheet-key").isVisible());
     assert(await sheet.locator('[data-sheet-visual="outputs"]').isVisible());
     await page.pdf({path:"visual-qa/worksheet-"+id+"-teacher.pdf",preferCSSPageSize:true,printBackground:true});
     await sheet.evaluate(el=>delete el.dataset.printMode);
    }
    await page.emulateMedia({media:"screen"});
    await page.evaluate(()=>{window.__worksheetPrintSeen="";window.__worksheetPrintOriginal=window.print;window.print=()=>{window.__worksheetPrintSeen=document.querySelector("#ea-worksheet").dataset.printMode||"student"};});
    await click(page,"worksheet-key-print");
    assert.equal(await page.evaluate(()=>window.__worksheetPrintSeen),"teacher");
    assert.equal(await sheet.getAttribute("data-print-mode"),null);
    await click(page,"print");assert.equal(await page.evaluate(()=>window.__worksheetPrintSeen),"student");
    await page.evaluate(()=>{window.print=window.__worksheetPrintOriginal;delete window.__worksheetPrintOriginal;delete window.__worksheetPrintSeen;});
    await click(page,"worksheet-key");assert.equal(await sheet.locator("#ea-worksheet-key").count(),0);
    await noOverflow(page,"worksheet "+id+" "+width);
    if(id.startsWith("lab-")||id.startsWith("board-")||id.startsWith("program-"))await sheet.locator('.ea-sheet-toolbar [data-action="worksheet-lab"]').click();else if(id.startsWith("circuit-"))await sheet.locator('.ea-sheet-toolbar [data-action="compare-open"]').click();else if(topic)await sheet.locator('.ea-sheet-toolbar [data-action="appliance-topic"]').click();else await sheet.locator('.ea-sheet-toolbar [data-action="home-energy-open"]').click();
    await waitVisible(page,labSelector);
    if(id.startsWith("program-")){
     const checks={"program-light":["lt",100,[99,100],[true,false]],"program-temperature":["gt",28,[28,29],[false,true]],"program-sound":["gt",100,[100,101],[false,true]],"program-button":["gt",null,[0,1],[false,true]]};
     if(checks[id]){const [op,threshold,values,outputs]=checks[id];await click(page,"program-operator",op);if(threshold!==null)await setRange(page,"#threshold",threshold);for(let i=0;i<values.length;i++){await setRange(page,"#sensor",values[i]);assert.equal(await page.locator(".micro-led").first().getAttribute("fill"),outputs[i]?"#f75c5c":"#4c5358");}}
     else {for(const delay of [200,800]){await setRange(page,"#delay",delay);assert.equal(await page.locator("#delay-out").textContent(),delay+"ms");}}
    }
    await click(page,"worksheet-open",id);await waitVisible(page,"#ea-worksheet");
    await click(page,"worksheet-list");await waitVisible(page,".ea-sheet-list");
   }
   assert.equal(await page.evaluate(()=>JSON.stringify(Object.entries(localStorage).sort())),before);
  }
  console.log("OK: twenty-three worksheets, answer isolation in print media, lab links and no storage writes");
  // Classroom packet: choose individual and whole-grade sheets; preview/print modes must never mix.
  const packetOrder=["circuit-switch","board-material","circuit-cell-count","circuit-cell-connection","board-motor","lab-coil","lab-coil-current","board-poles","lab-generator","lab-solar","lab-charge","lab-energy","program-light","program-temperature","program-sound","program-button","program-blink","kettle","lamp","ev","heat-pump","rgb","home"];
  for(const width of [320,1280]){
   await page.setViewportSize({width,height:900});await openHome();await click(page,"worksheet-list");
   const before=await page.evaluate(()=>JSON.stringify(Object.entries(localStorage).sort()));
   await click(page,"worksheet-batch-open");await waitVisible(page,"#ea-batch-select");
   assert(await action(page,"worksheet-batch-preview","student").isDisabled());
   await click(page,"worksheet-batch-group","g4");assert((await page.locator("#ea-batch-count").textContent()).includes("3 / 23"));
   await click(page,"worksheet-batch-item","circuit-cell-count");
   await click(page,"worksheet-batch-item","program-light");
   await click(page,"worksheet-batch-preview","student");await waitVisible(page,"#ea-batch-preview");
   assert.deepEqual(await page.locator(".ea-batch-sheet").evaluateAll(els=>els.map(el=>el.dataset.worksheetId)),["circuit-cell-connection","board-motor","program-light"]);
   assert.equal(await page.locator(".ea-batch-key").count(),0);
   await noOverflow(page,"packet student "+width);
   await click(page,"worksheet-batch-open");assert((await page.locator("#ea-batch-count").textContent()).includes("3 / 23"));
   await click(page,"worksheet-batch-preview","teacher");assert.equal(await page.locator(".ea-batch-key").count(),3);assert.equal(await page.locator(".ea-sheet-paper").count(),0);
   await noOverflow(page,"packet teacher "+width);
   await page.evaluate(()=>{window.__packetPrinted="";window.__packetPrintOriginal=window.print;window.print=()=>{window.__packetPrinted=document.querySelector("#ea-batch-preview").dataset.batchMode};});
   await click(page,"worksheet-batch-print");assert.equal(await page.evaluate(()=>window.__packetPrinted),"teacher");
   await page.evaluate(()=>{window.print=window.__packetPrintOriginal;delete window.__packetPrinted;delete window.__packetPrintOriginal;});
   await click(page,"worksheet-batch-open");await click(page,"worksheet-batch-clear");assert(await action(page,"worksheet-batch-preview","teacher").isDisabled());
   if(width===1280){
    await click(page,"worksheet-batch-all");assert((await page.locator("#ea-batch-count").textContent()).includes("23 / 23"));
    for(const mode of ["student","teacher"]){
     await click(page,"worksheet-batch-preview",mode);
     assert.deepEqual(await page.locator(".ea-batch-sheet").evaluateAll(els=>els.map(el=>el.dataset.worksheetId)),packetOrder);
     assert.equal(await page.locator(".ea-sheet-paper").count(),mode==="student"?23:0);
     assert.equal(await page.locator(".ea-batch-key").count(),mode==="teacher"?23:0);
     assert.equal(await page.locator('[id="ea-worksheet"],[id="ea-worksheet-key"]').count(),0);
     await page.emulateMedia({media:"print"});assert(!(await page.locator(".ea-batch-preview-controls").isVisible()));
     await page.pdf({path:"visual-qa/worksheet-packet-"+mode+".pdf",preferCSSPageSize:true,printBackground:true});
     await page.emulateMedia({media:"screen"});await click(page,"worksheet-batch-open");
    }
    await click(page,"worksheet-batch-clear");
   }
   assert.equal(await page.evaluate(()=>JSON.stringify(Object.entries(localStorage).sort())),before);
  }
  console.log("OK: packet selection, separate previews, 23-page student and teacher PDF generation, no storage writes");
  // Compare SVG text styles in a single sheet and a mixed packet. A foreign SVG may not override them.
  await openHome();await click(page,"worksheet-list");await click(page,"worksheet-open","program-light");
  const programFonts=()=>page.locator('[data-worksheet-id="program-light"] .ea-program-setting text').evaluateAll(els=>els.map(e=>[e.textContent,getComputedStyle(e).fontSize,getComputedStyle(e).fontWeight,getComputedStyle(e).textAnchor]));
  const singleFonts=await programFonts();assert(singleFonts.length>0);
  await click(page,"worksheet-list");await click(page,"worksheet-batch-open");
  assert(await action(page,"worksheet-batch-clear").isDisabled());await click(page,"worksheet-batch-item","board-poles");await click(page,"worksheet-batch-item","program-light");
  await click(page,"worksheet-batch-preview","student");assert.deepEqual(await programFonts(),singleFonts);
  await click(page,"worksheet-batch-open");await click(page,"worksheet-batch-clear");
  for(const width of [320,1280]){
   await page.setViewportSize({width,height:900});await openHome();await click(page,"worksheet-list");
   const before=await page.evaluate(()=>JSON.stringify(Object.entries(localStorage).sort()));
   await click(page,"worksheet-guide","g3");await waitVisible(page,"#ea-teacher-guide");
   for(const group of ["g3","g4","g5","g6","code","advanced"]){
    await click(page,"worksheet-guide",group);assert.equal(await page.locator("#ea-teacher-guide").getAttribute("data-guide-group"),group);
    assert.equal(await page.locator(".ea-guide-stage").count(),5);await noOverflow(page,"teacher guide "+group+" "+width);
     assert(await page.locator(".ea-guide-print").isVisible());assert(!(await page.locator(".ea-guide-paper-only").first().isVisible()));
     if(width===1280){
      await page.emulateMedia({media:"print"});assert(!(await page.locator(".ea-guide-print").isVisible()));assert(await page.locator(".ea-guide-paper-only").first().isVisible());assert(!(await page.locator(".ea-guide-tabs").isVisible()));
      await page.pdf({path:"visual-qa/teacher-guide-"+group+".pdf",preferCSSPageSize:true,printBackground:true});await page.emulateMedia({media:"screen"});
     }
   }
   await page.evaluate(()=>{window.__guidePrinted="";window.__guidePrintOriginal=window.print;window.print=()=>{window.__guidePrinted=document.querySelector("#ea-teacher-guide").dataset.guideGroup};});
   await page.locator(".ea-guide-print").click();assert.equal(await page.evaluate(()=>window.__guidePrinted),"advanced");
   await page.evaluate(()=>{window.print=window.__guidePrintOriginal;delete window.__guidePrinted;delete window.__guidePrintOriginal;});
   await click(page,"worksheet-guide","g5");await page.locator(".ea-guide-related [data-target='lab-coil']").click();await waitVisible(page,"#ea-worksheet");
   await click(page,"worksheet-list");await click(page,"worksheet-batch-open");await click(page,"worksheet-batch-item","program-light");
   await click(page,"worksheet-list");await click(page,"worksheet-guide","g3");await click(page,"worksheet-guide","g5");await click(page,"worksheet-guide-add","g5");
   await waitVisible(page,"#ea-batch-select");assert((await page.locator("#ea-batch-count").textContent()).includes("4 / 23"));
   assert.equal(await action(page,"worksheet-batch-item","program-light").getAttribute("aria-pressed"),"true");
   await click(page,"worksheet-list");await click(page,"worksheet-guide","g3");await click(page,"worksheet-guide","g5");await click(page,"worksheet-guide-add","g5");
   assert((await page.locator("#ea-batch-count").textContent()).includes("4 / 23"));
   await click(page,"worksheet-batch-clear");
   assert.equal(await page.evaluate(()=>JSON.stringify(Object.entries(localStorage).sort())),before);
  }
  console.log("OK: mixed packet font isolation, six responsive teacher guides and non-destructive print selection");
  // Teacher observation guides are reachable from both the worksheet and its lesson guide.
  for(const width of [320,1280]){
   await page.setViewportSize({width,height:900});await openHome();await click(page,"worksheet-list");
   const before=await page.evaluate(()=>JSON.stringify(Object.entries(localStorage).sort()));
   await click(page,"worksheet-bridge","circuit-switch");await waitVisible(page,"#ea-observation-guide");
   for(const id of packetOrder){
    const groupIds={"circuit-switch":"circuit-switch","board-material":"circuit-switch","circuit-cell-count":"circuit-cell-count","circuit-cell-connection":"circuit-cell-count","board-motor":"circuit-cell-count","lab-coil":"lab-coil","lab-coil-current":"lab-coil","board-poles":"lab-coil","lab-generator":"lab-generator","lab-solar":"lab-generator","lab-charge":"lab-generator","lab-energy":"lab-generator","program-light":"program-light","program-temperature":"program-light","program-sound":"program-light","program-button":"program-light","program-blink":"program-light","kettle":"kettle","lamp":"kettle","ev":"kettle","heat-pump":"kettle","rgb":"kettle","home":"kettle"};
    await page.locator('.ea-guide-tabs [data-target="'+groupIds[id]+'"]').click();
    await page.locator('.ea-bridge-themes [data-target="'+id+'"]').click();
    assert.equal(await page.locator("#ea-observation-guide").getAttribute("data-observation-id"),id);
    assert.equal(await page.locator(".ea-bridge-stage").count(),3);
    await noOverflow(page,"observation guide "+id+" "+width);
    assert(await page.locator(".ea-bridge-print").isVisible());
    if(width===1280){
     await page.emulateMedia({media:"print"});
     assert(!(await page.locator(".ea-bridge-print").isVisible()));
     assert(!(await page.locator(".ea-bridge-themes").isVisible()));
     await page.pdf({path:"visual-qa/observation-guide-"+id+".pdf",preferCSSPageSize:true,printBackground:true});
     await page.emulateMedia({media:"screen"});
    }
   }
   await click(page,"worksheet-open","home");await waitVisible(page,"#ea-worksheet");
   await click(page,"worksheet-bridge","home");await waitVisible(page,"#ea-observation-guide");
   await click(page,"home-energy-open");await waitVisible(page,"#ea-home-energy");
   await click(page,"worksheet-open","home");await click(page,"worksheet-bridge","home");
   await click(page,"worksheet-guide","advanced");await waitVisible(page,"#ea-teacher-guide");
   await page.locator(".ea-guide-screen-only [data-action='worksheet-bridge']").click();await waitVisible(page,"#ea-observation-guide");
   assert.equal(await page.locator("#ea-observation-guide").getAttribute("data-observation-id"),"lamp");
   await click(page,"appliance-topic","appliance-led-lamp");await waitVisible(page,"#ea-lamp-lab");
   assert.equal(await page.evaluate(()=>JSON.stringify(Object.entries(localStorage).sort())),before);
  }
  console.log("OK: 23 responsive observation guides and safe worksheet/lesson/experiment navigation");
  await page.setViewportSize({width:1280,height:900});await openHome();await click(page,"worksheet-list");await click(page,"worksheet-batch-open");
  assert(await action(page,"worksheet-batch-preview","observation").isDisabled());await click(page,"worksheet-batch-all");
  await click(page,"worksheet-batch-preview","observation");await waitVisible(page,"#ea-batch-preview");
  assert.deepEqual(await page.locator(".ea-observation-batch-sheet").evaluateAll(els=>els.map(el=>el.dataset.observationId)),packetOrder);
  assert.equal(await page.locator(".ea-sheet-paper,.ea-batch-key").count(),0);assert.equal(await page.locator("#ea-observation-guide").count(),0);
  await noOverflow(page,"observation guide packet");
  await page.evaluate(()=>{window.__obsPrintSeen="";window.__obsPrintOriginal=window.print;window.print=()=>{window.__obsPrintSeen=document.querySelector("#ea-batch-preview").dataset.batchMode};});
  await click(page,"worksheet-batch-print");assert.equal(await page.evaluate(()=>window.__obsPrintSeen),"observation");
  await page.evaluate(()=>{window.print=window.__obsPrintOriginal;delete window.__obsPrintOriginal;delete window.__obsPrintSeen;});
  await page.emulateMedia({media:"print"});await page.pdf({path:"visual-qa/observation-guide-packet.pdf",preferCSSPageSize:true,printBackground:true});await page.emulateMedia({media:"screen"});
  await click(page,"worksheet-batch-open");await click(page,"worksheet-batch-clear");
  console.log("OK: all 23 individual observation guide PDFs and separate 23-page teacher packet");
  // Grade shortcuts never overwrite the existing custom packet selection.
  for(const width of [320,1280]){
   await page.setViewportSize({width,height:900});await openHome();await click(page,"worksheet-list");
   const before=await page.evaluate(()=>JSON.stringify(Object.entries(localStorage).sort()));
   await click(page,"worksheet-batch-open");if(!(await action(page,"worksheet-batch-clear").isDisabled()))await click(page,"worksheet-batch-clear");
   await click(page,"worksheet-batch-item","program-light");
   await click(page,"worksheet-list");await click(page,"worksheet-prep","g3");await waitVisible(page,"#ea-teacher-prep");
   for(const [group,count] of Object.entries({g3:2,g4:3,g5:3,g6:4,code:5,advanced:6})){
    await page.locator('.ea-guide-tabs [data-target="'+group+'"]').click();
    assert.equal(await page.locator("#ea-teacher-prep").getAttribute("data-prep-group"),group);
    assert.equal(await page.locator(".ea-prep-theme").count(),count);await noOverflow(page,"teacher prep "+group+" "+width);
   }
   await page.locator('.ea-guide-tabs [data-target="g5"]').click();
   for(const mode of ["student","teacher","observation"]){
    await click(page,"worksheet-prep-preview","g5:"+mode);await waitVisible(page,"#ea-batch-preview");
    assert.equal(await page.locator("#ea-batch-preview").getAttribute("data-batch-mode"),mode);
    const selector=mode==="observation"?".ea-observation-batch-sheet":".ea-batch-sheet";
    assert.deepEqual(await page.locator(selector).evaluateAll(els=>els.map(el=>el.dataset.worksheetId||el.dataset.observationId)),["lab-coil","lab-coil-current","board-poles"]);
    await page.evaluate(()=>{window.__quickMode="";window.__quickPrint=window.print;window.print=()=>{window.__quickMode=document.querySelector("#ea-batch-preview").dataset.batchMode};});
    await click(page,"worksheet-batch-print");assert.equal(await page.evaluate(()=>window.__quickMode),mode);
    await page.evaluate(()=>{window.print=window.__quickPrint;delete window.__quickPrint;delete window.__quickMode;});
    await click(page,"worksheet-prep","g5");await waitVisible(page,"#ea-teacher-prep");
    assert((await page.locator(".ea-prep-custom").textContent()).includes("全1テーマ選択中"));
   }
   await click(page,"worksheet-guide-add","g5");await waitVisible(page,"#ea-batch-select");
   assert((await page.locator("#ea-batch-count").textContent()).includes("4 / 23"));
   assert.equal(await action(page,"worksheet-batch-item","program-light").getAttribute("aria-pressed"),"true");
   await click(page,"worksheet-batch-clear");
   assert.equal(await page.evaluate(()=>JSON.stringify(Object.entries(localStorage).sort())),before);
  }
  console.log("OK: teacher preparation room, grade quick prints, return route and preserved custom selection");






  console.log("OK: appliance atlas all twelve topics, parts, quizzes, links and offline");


  // Local draft review: real file selection, decoded WebP, zoom, hash rejection and no publication/storage.
  for(const width of [390,1280]){
   await page.setViewportSize({width,height:900});await openHome();
   await click(page,"book-open","all");await click(page,"appliance-open");await waitVisible(page,".ea-grid");
   assert.equal(await page.locator("[data-draft-preview]").count(),0);
   await openHome();await click(page,"support-page");await click(page,"asset-review","appliance");
   const panel=page.locator("[data-draft-preview]"),input=panel.locator("[data-draft-file]"),status=panel.locator("[data-draft-status]");
   await panel.locator(":scope > summary").click();await noOverflow(page,"draft review empty "+width);
   const before=await page.evaluate(()=>JSON.stringify(Object.entries(localStorage).sort()));
   const pack=await page.evaluate(async()=>{
    const entries=[];
    for(const [id,color] of [["appliance-dryer","#27566a"],["appliance-washer","#b46a43"],["appliance-tv","#68814a"]]){
     const c=document.createElement("canvas");c.width=1536;c.height=1024;const x=c.getContext("2d");
     x.fillStyle="#e4eef4";x.fillRect(0,0,c.width,c.height);x.fillStyle=color;x.fillRect(700,300,500,400);
     const data=c.toDataURL("image/webp",.92),webp=data.split(",")[1],bytes=Uint8Array.from(atob(webp),v=>v.charCodeAt(0));
     const sha256=Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",bytes)),v=>v.toString(16).padStart(2,"0")).join("");
     entries.push({id,review:"draft",kind:"cutaway",creator:"GPT Images",revision:1,width:c.width,height:c.height,bytes:bytes.length,sha256,webp,regions:[{part:0,x:.65,y:.5,zoom:2}]});
    }
    return {schemaVersion:1,kind:"denki-local-draft-preview",review:"draft",entries};
   });
   const load=async raw=>input.setInputFiles((Array.isArray(raw)?raw:[raw]).map((p,i)=>({name:"draft-preview-"+i+".json",mimeType:"application/json",buffer:Buffer.from(JSON.stringify(p))})));
   await load(pack);await panel.locator(".eb-viewer-controls").waitFor({state:"visible"});
   await page.waitForFunction(()=>document.querySelector("[data-draft-status]").textContent.includes("3製品"));
   assert.equal(await panel.locator("[data-draft-topic]").count(),3);
   assert.equal(await panel.locator("img").evaluate(im=>im.naturalWidth),1536);
   assert((await panel.locator(".ea-draft-view h3").textContent()).includes("試作・未確認"));
   await panel.locator('[data-draft-topic="appliance-washer"]').click();
   await panel.locator(".eb-viewer-controls").waitFor({state:"visible"});
   assert((await panel.locator(".ea-draft-view h3").textContent()).includes("洗濯機"));
   await panel.locator("[data-book-focus-x]").click();
   assert.equal(await panel.locator(".eb-image-viewport").getAttribute("data-zoom"),"2");
   await noOverflow(page,"draft review zoom "+width);
   const bad={...pack,entries:[{...pack.entries[0],sha256:"0".repeat(64)}]};
   await load(bad);await page.waitForFunction(()=>document.querySelector("[data-draft-status]").textContent.includes("ハッシュ"));
   assert.equal(await panel.locator("[data-draft-topic]").count(),3,"failed import keeps last valid preview");
   const ids=await page.evaluate(()=>ElectricityBook.appliances.map(x=>x.id));
   const first={...pack,entries:ids.slice(0,6).map(id=>({...pack.entries[0],id}))};
   const second={...pack,entries:ids.slice(6).map(id=>({...pack.entries[1],id}))};
   await load([first,second]);await page.waitForFunction(()=>document.querySelector("[data-draft-status]").textContent.includes("12製品"));
   assert.equal(await panel.locator("[data-draft-topic]").count(),12);
   await panel.locator('[data-draft-topic="appliance-microwave"]').click();await panel.locator(".eb-viewer-controls").waitFor({state:"visible"});
   assert((await panel.locator(".ea-draft-view h3").textContent()).includes("電子レンジ"));
   assert((await panel.locator("[data-draft-review-note]").textContent()).includes("一致する個別の目視確認メモはありません"));
   assert((await panel.locator("[data-draft-review-note]").textContent()).includes("位置候補を設定していない部品"));
   assert((await panel.locator("[data-book-focus-x]").textContent()).includes("候補"));
   await panel.locator("[data-book-focus-x]").click();assert.equal(await panel.locator(".eb-image-viewport").getAttribute("data-zoom"),"2");
   await noOverflow(page,"two draft packs "+width);
   await load([first,first]);await page.waitForFunction(()=>document.querySelector("[data-draft-status]").textContent.includes("複数のファイル"));
   assert.equal(await panel.locator("[data-draft-topic]").count(),12,"duplicate batch must preserve valid preview");
   await load([first,{...second,entries:[{...second.entries[0],sha256:"0".repeat(64)}]}]);await page.waitForFunction(()=>document.querySelector("[data-draft-status]").textContent.includes("ハッシュ"));
   assert.equal(await panel.locator("[data-draft-topic]").count(),12,"invalid second pack must preserve valid preview");
   assert.equal(await page.evaluate(()=>JSON.stringify(Object.entries(localStorage).sort())),before);
   assert.equal(await page.evaluate(()=>DenkiVisual.reviewedBookAssets.filter(x=>x.id==="appliance-washer"&&x.review==="draft").length),0);
   await panel.locator("[data-draft-clear]").click();
   assert.equal(await panel.locator("[data-draft-topic]").count(),0);assert(await panel.locator("[data-draft-clear]").isDisabled());
   await openHome();await click(page,"book-open","all");await click(page,"appliance-open");await click(page,"appliance-topic","appliance-washer");await waitVisible(page,"#appliance-quiz");
   assert.equal(await page.locator("[data-draft-preview]").count(),0);
   assert.equal(await page.locator('[data-appliance-id] img[src^="data:image/webp"]').count(),0);
  }
  console.log("OK: single and double draft pack import, twelve products, WebP verification, zoom, duplicate/hash rejection, clear and no persistent writes at 390/1280px");


  // Apparatus-specific local image import, independent of the appliance review pane.
  for(const width of [390,1280]){
   await page.setViewportSize({width,height:900});await openHome();await click(page,"book-open","all");await waitVisible(page,".eb-grid");
   assert.equal(await page.locator("[data-draft-preview]").count(),0);
   await openHome();await click(page,"support-page");await click(page,"asset-review","apparatus");
   const panel=page.locator('[data-draft-preview="apparatus"]'),input=panel.locator("[data-draft-file]");
   await panel.locator(":scope > summary").click();
   const before=await page.evaluate(()=>JSON.stringify(Object.entries(localStorage).sort()));
   const pack=await page.evaluate(async()=>{
    const c=document.createElement("canvas");c.width=1536;c.height=1024;const g=c.getContext("2d");g.fillStyle="#ddd4c9";g.fillRect(0,0,c.width,c.height);g.fillStyle="#395575";g.fillRect(400,300,650,300);
    const webp=c.toDataURL("image/webp",.9).split(",")[1],bytes=Uint8Array.from(atob(webp),v=>v.charCodeAt(0));
    const sha256=Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",bytes)),v=>v.toString(16).padStart(2,"0")).join("");
    const row={review:"draft",kind:"exterior",creator:"GPT Images",revision:1,width:c.width,height:c.height,bytes:bytes.length,sha256,webp,regions:[{part:0,x:.5,y:.5,zoom:2}]};
    return {schemaVersion:1,kind:"denki-local-apparatus-preview",review:"draft",entries:[{...row,id:"bulb"},{...row,id:"battery"}]};
   });
   const load=async raw=>input.setInputFiles({name:"apparatus-preview.json",mimeType:"application/json",buffer:Buffer.from(JSON.stringify(raw))});
   await load(pack);await page.waitForFunction(()=>document.querySelector('[data-draft-preview="apparatus"] [data-draft-status]').textContent.includes("2項目"));
   await panel.locator('[data-draft-topic="battery"]').click();await panel.locator(".eb-viewer-controls").waitFor({state:"visible"});
   assert((await panel.locator(".ea-draft-view h3").textContent()).includes("乾電池"));
   assert((await panel.locator("figcaption").textContent()).includes("外観"));
   await panel.locator("[data-book-focus-x]").click();assert.equal(await panel.locator(".eb-image-viewport").getAttribute("data-zoom"),"2");
   // Draft-only coordinate editor: click the actual image after zoom reset, then edit via accessible range controls.
   const editor=panel.locator("[data-region-editor]");
   await editor.waitFor({state:"visible"});
   await panel.locator('[data-book-zoom="1"]').click();
   const im=panel.locator("img[data-book-image]"),rect=await im.boundingBox();assert(rect&&rect.width>0);
   await im.click({position:{x:rect.width*.25,y:rect.height*.65}});
   assert(Math.abs(Number(await editor.locator('[data-region-coordinate="x"]').inputValue())-250)<=4);
   assert(Math.abs(Number(await editor.locator('[data-region-coordinate="y"]').inputValue())-650)<=4);
   await editor.locator('[data-region-part="2"]').click();
   await setRange(page,'[data-region-coordinate="x"]',320);await setRange(page,'[data-region-coordinate="y"]',750);
   await editor.locator('[data-region-zoom="3"]').click();await editor.locator('[data-region-action="set"]').click();
   assert((await editor.locator("[data-region-status]").textContent()).includes("2 / 3"));
   const [download]=await Promise.all([page.waitForEvent("download"),editor.locator('[data-region-action="export"]').click()]);
   assert.equal(download.suggestedFilename(),"denki-battery-exterior-r1-region-candidates.json");
   const json=JSON.parse(fs.readFileSync(await download.path(),"utf8"));
   assert.equal(json.review,"draft");assert.equal(json.entry.sha256,pack.entries[1].sha256);assert.equal(json.entry.id,"battery");
   assert.deepEqual(json.entry.regions.find(r=>r.part===2),{part:2,x:.32,y:.75,zoom:3});assert(!JSON.stringify(json).includes("webp"));
   // Switch away and back; edits persist only in this loaded session.
   await panel.locator('[data-draft-topic="bulb"]').click();await panel.locator('[data-draft-topic="battery"]').click();
   assert((await editor.locator("[data-region-status]").textContent()).includes("2 / 3"));
   await editor.locator('[data-region-part="2"]').click();await editor.locator('[data-region-action="remove"]').click();
   assert((await editor.locator("[data-region-status]").textContent()).includes("1 / 3"));
   await editor.locator('[data-region-action="reset"]').click();
   assert((await editor.locator("[data-region-status]").textContent()).includes("1 / 3"));
   assert.equal(await panel.locator("[data-book-focus-x]").count(),1); // imported image positions remain unchanged
   await noOverflow(page,"apparatus preview "+width);
   await load({...pack,kind:"denki-local-draft-preview"});await page.waitForFunction(()=>document.querySelector('[data-draft-preview="apparatus"] [data-draft-status]').textContent.includes("形式が違います"));
   assert.equal(await panel.locator("[data-draft-topic]").count(),2);
   await load({...pack,entries:[{...pack.entries[0],sha256:"0".repeat(64)}]});await page.waitForFunction(()=>document.querySelector('[data-draft-preview="apparatus"] [data-draft-status]').textContent.includes("ハッシュ"));
   assert.equal(await panel.locator("[data-draft-topic]").count(),2);
   await panel.locator("[data-draft-clear]").click();assert.equal(await panel.locator("[data-draft-topic]").count(),0);
   assert.equal(await page.evaluate(()=>JSON.stringify(Object.entries(localStorage).sort())),before);
   await openHome();await click(page,"book-open","all");await click(page,"book-topic","bulb");await waitVisible(page,"#book-quiz");
   assert.equal(await page.locator('img[src^="data:image/webp"]').count(),0);
  }
  console.log("OK: apparatus exterior preview, zoom, schema/hash rejection, clear and unchanged storage");


  // Reciprocal conceptual comparison, native prediction reveal and unchanged learner records.
  for(const width of [390,1280]){
   await page.setViewportSize({width,height:900});await openHome();await click(page,"book-open","all");await click(page,"book-topic","motor");
   const before=await page.evaluate(()=>JSON.stringify(Object.entries(localStorage).sort()));
   const bridge=page.locator(".ea-magnet-bridge");await bridge.waitFor({state:"visible"});
   const checks=bridge.locator(".ea-magnet-compare details");assert.equal(await checks.count(),2);
   assert(!(await checks.nth(0).locator("p").isVisible()));await checks.nth(0).locator("summary").click();assert(await checks.nth(0).locator("p").isVisible());
   await checks.nth(1).locator("summary").click();assert(await checks.nth(1).locator("p").isVisible());
   await noOverflow(page,"motor principle bridge "+width);
   await bridge.locator('[data-target="electromagnet"]').click();await bridge.locator('[data-target="motor"]').waitFor({state:"visible"});await noOverflow(page,"electromagnet principle bridge "+width);
   await bridge.locator('[data-target="motor"]').click();await bridge.locator('[data-target="electromagnet"]').waitFor({state:"visible"});
   assert.equal(await page.evaluate(()=>JSON.stringify(Object.entries(localStorage).sort())),before);
  }
  console.log("OK: reciprocal motor and electromagnet concept comparison at mobile and desktop widths");

  // Real viewer interactions with a synthetic canvas fixture, not a published science image.
  for(const width of [390,1280]){
   await page.setViewportSize({width,height:900});await openHome();
   await page.evaluate(()=>{
    const fixture={id:"appliance-rice-cooker",kind:"cutaway",revision:1,path:"./assets/book/appliance-rice-cooker-cutaway-r1.webp",width:1600,height:1200,bytes:10000,sha256:"a".repeat(64),creator:"GPT Images",review:"approved",alt:"Synthetic QA image",scope:"QA only",reference:"https://example.invalid/qa",reviewedAt:"2026-12-09",regions:[{part:0,x:.8,y:.8,zoom:3}]};
    const canvas=document.createElement("canvas");canvas.width=1600;canvas.height=1200;const ctx=canvas.getContext("2d");ctx.fillStyle="#e4eef4";ctx.fillRect(0,0,1600,1200);ctx.fillStyle="#27566a";ctx.fillRect(1000,800,400,300);
    const wrapper=document.createElement("div");wrapper.id="viewer-qa";wrapper.innerHTML=DenkiVisual.bookGallery(ElectricityBook.getAppliance(fixture.id),[fixture]);
    wrapper.querySelector("img").src=canvas.toDataURL("image/png");document.querySelector("#app").appendChild(wrapper);DenkiVisual.hydrate(wrapper);
   });
   const viewer=page.locator("#viewer-qa"),viewport=viewer.locator(".eb-image-viewport"),frame=viewer.locator(".dv-dedicated");
   await viewer.locator(".eb-viewer-controls").waitFor({state:"visible"});assert.equal(await viewport.getAttribute("data-zoom"),"1");
   assert(await viewer.locator('[data-book-pan="right"]').isDisabled());
   await viewer.locator('[data-book-zoom="2"]').click();assert.equal(await viewport.getAttribute("data-zoom"),"2");
   const geometry=await viewport.evaluate(el=>({w:el.clientWidth,h:el.clientHeight,sw:el.scrollWidth,sh:el.scrollHeight,x:el.scrollLeft,y:el.scrollTop}));
   assert(geometry.sw>geometry.w*1.8&&geometry.sh>geometry.h*1.8&&geometry.x>0&&geometry.y>0,width+" zoom geometry");
   await viewer.locator('[data-book-pan="right"]').click();assert(await viewport.evaluate(el=>el.scrollLeft)>geometry.x);
   await viewer.locator("[data-book-focus-x]").click();assert.equal(await viewport.getAttribute("data-zoom"),"3");
   const focused=await viewport.evaluate(el=>({x:el.scrollLeft,y:el.scrollTop,w:el.scrollWidth,h:el.scrollHeight,cw:el.clientWidth,ch:el.clientHeight}));
   assert(Math.abs((focused.x+focused.cw/2)/focused.w-.8)<.04&&Math.abs((focused.y+focused.ch/2)/focused.h-.8)<.04,"reviewed region center");
   await noOverflow(page,"image viewer zoom "+width);
   await viewer.locator('[data-book-zoom="1"]').click();assert.equal(await viewport.getAttribute("data-zoom"),"1");
   assert(await viewer.locator('[data-book-pan="right"]').isDisabled());
   assert.equal(await viewport.evaluate(el=>el.scrollLeft+el.scrollTop),0);
   await viewer.locator("img").evaluate(el=>el.src="data:image/png;base64,AA==");
   await frame.evaluate(el=>new Promise(resolve=>{if(el.classList.contains("dv-missing"))return resolve();const observer=new MutationObserver(()=>{if(el.classList.contains("dv-missing")){observer.disconnect();resolve()}});observer.observe(el,{attributes:true})}));
   assert(!(await viewer.locator(".eb-viewer-controls").isVisible()));assert(await viewer.locator(".dv-book-fallback").isVisible());
   await noOverflow(page,"image viewer fallback "+width);await openHome();
  }
  console.log("OK: image zoom, pan, region focus, reset and failed-image fallback in Chromium (synthetic fixture)");

  // Accurate reading exercise: answers closed by default and same page remains readable.
  for(const width of [320,1280]){
   await page.setViewportSize({width,height:900});await openHome();await click(page,"book-open","all");await click(page,"book-topic","ammeter");await waitVisible(page,"#book-quiz");
   const meter=page.locator('[aria-label="電流計のしくみと目盛り"]'),before=await page.evaluate(()=>JSON.stringify(Object.entries(localStorage).sort()));
   assert.equal(await meter.locator(".ea-meter-scale").count(),2);
   for(const [i,index,answer] of [[0,3,"150 mA"],[1,7,"350 mA"]]){
    const item=meter.locator('[data-meter-example="'+i+'"]');
    assert.equal(await item.locator("svg").getAttribute("data-meter-index"),String(index));
    assert.equal(await item.locator("[data-meter-division]").count(),11);
    assert.equal(await item.locator("details").getAttribute("open"),null);
    await item.locator("summary").click();assert((await item.locator("details").innerText()).includes(answer));
    await item.locator("summary").click();assert.equal(await item.locator("details").getAttribute("open"),null);
   }
   await noOverflow(page,"ammeter reading "+width);
   await meter.locator('[data-action="book-topic"][data-target="voltmeter"]').click();await waitVisible(page,"#book-quiz");
   assert.equal(await meter.count(),0);assert.equal(await page.evaluate(()=>JSON.stringify(Object.entries(localStorage).sort())),before);
  }
  console.log("OK: responsive meter reading, answer toggles, related topic and storage isolation");
  for(const width of [320,1280]){
   await page.setViewportSize({width,height:900});await openHome();await click(page,"book-open","all");await click(page,"book-topic","voltmeter");await waitVisible(page,"#book-quiz");
   const meter=page.locator('[aria-label="電圧計のしくみと目盛り"]'),before=await page.evaluate(()=>JSON.stringify(Object.entries(localStorage).sort()));
   assert.equal(await meter.locator(".ea-meter-scale").count(),2);
   for(const [i,index,answer] of [[0,6,"1.2 V"],[1,12,"2.4 V"]]){
    const item=meter.locator('[data-meter-example="'+i+'"]');assert.equal(await item.locator("svg").getAttribute("data-meter-index"),String(index));
    assert.equal(await item.locator("[data-meter-division]").count(),16);assert.equal(await item.locator("details").getAttribute("open"),null);
    await item.locator("summary").click();assert((await item.locator("details").innerText()).includes(answer));
    await item.locator("summary").click();assert.equal(await item.locator("details").getAttribute("open"),null);
   }
   const comparison=page.locator('[aria-label="電流計と電圧計の比較"]');
   assert.equal(await comparison.locator(".dv-meter-graph").count(),2);
   assert.equal(await comparison.locator('[data-meter-comparison="ammeter"]').count(),1);
   assert.equal(await comparison.locator('[data-meter-comparison="voltmeter"]').count(),1);
   await noOverflow(page,"voltmeter reading and comparison "+width);
   await meter.locator('[data-action="book-topic"][data-target="ammeter"]').click();await waitVisible(page,"#book-quiz");
   assert.equal(await meter.count(),0);assert.equal(await comparison.locator(".dv-meter-graph").count(),2);
   assert.equal(await page.evaluate(()=>JSON.stringify(Object.entries(localStorage).sort())),before);
  }
  console.log("OK: responsive voltmeter reading and reciprocal meter comparison");

  // Center-zero galvanometer: predictions remain closed until deliberately revealed.
  for(const width of [320,1280]){
   await page.setViewportSize({width,height:900});await openHome();await click(page,"book-open","all");await click(page,"book-topic","galvanometer");await waitVisible(page,"#book-quiz");
   const group=page.locator('[aria-label="検流計と電流の向き"]'),before=await page.evaluate(()=>JSON.stringify(Object.entries(localStorage).sort()));
   for(const [state,direction] of [["off","center"],["forward","right"],["reverse","left"]]){
    const card=group.locator('[data-galv-case="'+state+'"]');assert.equal(await card.locator("details").getAttribute("open"),null);
    await card.locator("summary").click();assert(await card.locator("svg").isVisible());
    assert.equal(await card.locator("svg").getAttribute("data-galv-direction"),direction);assert.equal(await card.locator("[data-galv-division]").count(),11);
    await noOverflow(page,"galvanometer "+state+" "+width);
    await card.locator("summary").click();assert.equal(await card.locator("details").getAttribute("open"),null);
   }
   await group.locator('[data-action="book-topic"][data-target="ammeter"]').click();await waitVisible(page,"#book-quiz");
   assert.equal(await group.count(),0);assert.equal(await page.evaluate(()=>JSON.stringify(Object.entries(localStorage).sort())),before);
  }
  console.log("OK: center-zero direction predictions, responsive diagrams and linked ammeter");
  // Compass: horizontal-field result and explanation remain concealed until each reveal.
  for(const width of [320,1280]){
   await page.setViewportSize({width,height:900});await openHome();await click(page,"book-open","all");await click(page,"book-topic","compass");await waitVisible(page,"#book-quiz");
   const group=page.locator('[aria-label="方位磁針と合成磁界"]'),before=await page.evaluate(()=>JSON.stringify(Object.entries(localStorage).sort()));
   for(const [state,angle] of [["off",0],["forward",45],["reverse",-45]]){
    const card=group.locator('[data-compass-case="'+state+'"]');assert.equal(await card.locator("details").getAttribute("open"),null);
    await card.locator("summary").click();assert(await card.locator("svg").isVisible());
    assert.equal(await card.locator("svg").getAttribute("data-compass-angle"),String(angle));
    assert.equal(await card.locator("[data-compass-needle]").count(),1);
    await noOverflow(page,"compass "+state+" "+width);
    await card.locator("summary").click();assert.equal(await card.locator("details").getAttribute("open"),null);
   }
   await group.locator('[data-action="book-topic"][data-target="electromagnet"]').click();await waitVisible(page,"#book-quiz");
   assert.equal(await group.count(),0);assert.equal(await page.evaluate(()=>JSON.stringify(Object.entries(localStorage).sort())),before);
  }
  console.log("OK: compass direction predictions, responsive diagrams and linked electromagnet");
  // Coil inquiry: result graphs stay closed until reveal, and share the same relative scale.
  for(const width of [320,1280]){
   await page.setViewportSize({width,height:900});await openHome();await click(page,"book-open","all");await click(page,"book-topic","coil");await waitVisible(page,"#book-quiz");
   const group=page.locator('[aria-label="コイルと電磁石の条件比較"]'),before=await page.evaluate(()=>JSON.stringify(Object.entries(localStorage).sort()));
   for(const [kind,values] of [["turns",[20,60]],["current",[20,80]]]){
    const card=group.locator('[data-coil-comparison="'+kind+'"]');assert.equal(await card.locator("details").getAttribute("open"),null);
    await card.locator("summary").click();assert(await card.locator("figure").isVisible());
    const bars=await card.locator(".ea-sheet-bar-track span").evaluateAll(els=>els.map(el=>parseFloat(el.style.width)));
    assert.deepEqual(bars,values);
    await noOverflow(page,"coil comparison "+kind+" "+width);
    await card.locator("summary").click();assert.equal(await card.locator("details").getAttribute("open"),null);
   }
   await group.locator('[data-action="book-topic"][data-target="electromagnet"]').click();await waitVisible(page,"#book-quiz");
   assert.equal(await group.count(),1);assert.equal(await group.locator("[data-coil-comparison]").count(),2);
   assert.equal(await page.evaluate(()=>JSON.stringify(Object.entries(localStorage).sort())),before);
  }
  console.log("OK: controlled coil predictions, relative bars, reciprocal topic and responsive layout");
  // Four-band practice: visible color names, hidden answers and exact current comparison.
  for(const width of [320,1280]){
   await page.setViewportSize({width,height:900});await openHome();await click(page,"book-open","all");await click(page,"book-topic","resistor");await waitVisible(page,"#book-quiz");
   const group=page.locator('[aria-label="抵抗器の色帯と電流"]'),before=await page.evaluate(()=>JSON.stringify(Object.entries(localStorage).sort()));
   for(const [i,answer] of [[0,"1000 Ω"],[1,"220 Ω"],[2,"4700 Ω"]]){
    const q=group.locator('[data-resistor-question="'+i+'"]');assert.equal(await q.locator("[data-resistor-band]").count(),4);assert.equal(await q.locator("details").getAttribute("open"),null);
    await q.locator("summary").click();assert((await q.locator("details").innerText()).includes(answer));
    await noOverflow(page,"resistor code "+i+" "+width);
    await q.locator("summary").click();assert.equal(await q.locator("details").getAttribute("open"),null);
   }
   const result=group.locator('details').last();await result.locator("summary").click();assert.deepEqual(await result.locator(".ea-sheet-bar-track span").evaluateAll(els=>els.map(el=>parseFloat(el.style.width))),[100,50]);
   await noOverflow(page,"resistor current "+width);
   await group.locator('[data-action="book-topic"][data-target="ohm"]').click();await waitVisible(page,"#book-quiz");assert.equal(await group.count(),0);
   assert.equal(await page.evaluate(()=>JSON.stringify(Object.entries(localStorage).sort())),before);
  }
  console.log("OK: resistor color names, answer reveal, current comparison, related topic and responsive layout");
  // Contact comparison: two conditions, answer reveal, reciprocal book links and unchanged storage.
  for(const width of [320,1280]){
   await page.setViewportSize({width,height:900});await openHome();await click(page,"book-open","all");await click(page,"book-topic","wire");await waitVisible(page,"#book-quiz");
   const group=page.locator('[aria-label="導線の芯と絶縁被覆"]'),before=await page.evaluate(()=>JSON.stringify(Object.entries(localStorage).sort()));
   for(const [state,lit] of [["metal","true"],["cover","false"]]){
    const card=group.locator('[data-wire-case="'+state+'"]');assert.equal(await card.locator("details").getAttribute("open"),null);
    await card.locator("summary").click();assert(await card.locator("svg").isVisible());
    assert.equal(await card.locator("svg").getAttribute("data-wire-lit"),lit);
    await noOverflow(page,"wire contact "+state+" "+width);
    await card.locator("summary").click();assert.equal(await card.locator("details").getAttribute("open"),null);
   }
   await group.locator('[data-action="book-topic"][data-target="materials"]').click();await waitVisible(page,"#book-quiz");
   assert.equal(await group.count(),1);assert.equal(await group.locator("[data-wire-case]").count(),2);
   assert.equal(await page.evaluate(()=>JSON.stringify(Object.entries(localStorage).sort())),before);
  }
  console.log("OK: wire and insulator comparison, responsive diagrams and reciprocal topics");
  // Battery inquiry: two fair comparisons, results initially closed, reciprocal topic.
  for(const width of [320,1280]){
   await page.setViewportSize({width,height:900});await openHome();await click(page,"book-open","all");await click(page,"book-topic","cell-wiring");await waitVisible(page,"#book-quiz");
   const group=page.locator('[aria-label="乾電池の数とつなぎ方の比較"]'),before=await page.evaluate(()=>JSON.stringify(Object.entries(localStorage).sort()));
   assert.equal(await group.locator("[data-cell-case] svg").count(),3);
   const reveal=group.locator("[data-cell-reveal]");assert.equal(await reveal.getAttribute("open"),null);assert(!(await reveal.locator("[data-cell-result]").first().isVisible()));
   await reveal.locator("summary").first().click();assert(await reveal.locator("[data-cell-result]").first().isVisible());
   const widths=await reveal.locator(".ea-sheet-bar-track span").evaluateAll(els=>els.map(el=>parseFloat(el.style.width)));
   assert.equal(widths.length,3);assert.equal(widths[1],100);assert(widths[1]>widths[2]&&widths[2]>widths[0]);
   await noOverflow(page,"cell comparison "+width);await reveal.locator("summary").last().click();await noOverflow(page,"cell advanced "+width);
   await group.locator('[data-action="book-topic"][data-target="battery"]').click();await waitVisible(page,"#book-quiz");assert.equal(await group.count(),1);assert.equal(await group.locator("[data-cell-case]").count(),3);
   assert.equal(await group.locator("[data-cell-reveal]").getAttribute("open"),null);
   assert.equal(await page.evaluate(()=>JSON.stringify(Object.entries(localStorage).sort())),before);
  }
  console.log("OK: battery connection diagrams, answer reveal, relative bars and reciprocal topic");
  // Motor inquiry: hidden results, explicit direction, worksheet and actual mission links.
  for(const width of [320,1280]){
   await page.setViewportSize({width,height:900});await openHome();await click(page,"book-open","all");await click(page,"book-topic","motor");await waitVisible(page,"#book-quiz");
   const group=page.locator('[aria-label="モーターと電流の向きの比較"]'),before=await page.evaluate(()=>JSON.stringify(Object.entries(localStorage).sort()));
   for(const [state,dir] of [["forward","clockwise"],["reverse","counterclockwise"],["off","stop"]]){
    const c=group.locator('[data-motor-case="'+state+'"]');assert.equal(await c.locator("details").getAttribute("open"),null);assert(!(await c.locator("svg").isVisible()));
    await c.locator("summary").click();assert(await c.locator("svg").isVisible());assert.equal(await c.locator("svg").getAttribute("data-motor-direction"),dir);
    await noOverflow(page,"motor direction "+state+" "+width);
   }
   await group.locator("[data-motor-explanation] summary").click();await noOverflow(page,"motor explanation "+width);
   assert.equal(await page.evaluate(()=>JSON.stringify(Object.entries(localStorage).sort())),before);
   await group.locator('[data-action="book-topic"][data-target="galvanometer"]').click();await waitVisible(page,"#book-quiz");assert.equal(await group.count(),0);
  }
  console.log("OK: motor direction answer reveal, stopped condition, related topic and responsive layout");
  // Electromagnet: valid control pairs, pole reversal, no answer initially visible and responsive diagrams.
  for(const width of [320,1280]){
   await page.setViewportSize({width,height:900});await openHome();await click(page,"book-open","all");await click(page,"book-topic","electromagnet");await waitVisible(page,"#book-quiz");
   const fair=page.locator('[aria-label="電磁石の条件制御チャレンジ"]'),group=page.locator('[aria-label="電磁石の極と電流の向き"]'),before=await page.evaluate(()=>JSON.stringify(Object.entries(localStorage).sort()));
   for(const [kind,pair] of [["turns","AB"],["current","AC"]]){
    const c=fair.locator('[data-coil-fair="'+kind+'"]');assert.equal(await c.locator("details").getAttribute("open"),null);
    await c.locator("summary").click();assert(await c.locator('[data-fair-valid="true"]').isVisible());assert.equal(await c.locator('[data-fair-valid="true"]').getAttribute("data-fair-pair"),pair);await noOverflow(page,"fair coil test "+kind+" "+width);
   }
   for(const [state,left,right] of [["forward","N","S"],["reverse","S","N"],["off","none","none"]]){
    const c=group.locator('[data-pole-case="'+state+'"]');assert.equal(await c.locator("details").getAttribute("open"),null);assert(!(await c.locator("svg").isVisible()));
    await c.locator("summary").click();assert(await c.locator("svg").isVisible());assert.equal(await c.locator("svg").getAttribute("data-pole-left"),left);assert.equal(await c.locator("svg").getAttribute("data-pole-right"),right);await noOverflow(page,"pole inquiry "+state+" "+width);
   }
   await group.locator("[data-pole-explanation] summary").click();await noOverflow(page,"pole explanation "+width);
   assert.equal(await page.evaluate(()=>JSON.stringify(Object.entries(localStorage).sort())),before);
   await group.locator('[data-action="book-topic"][data-target="compass"]').click();await waitVisible(page,"#book-quiz");assert.equal(await group.count(),0);
  }
  console.log("OK: fair coil comparisons, pole reversal and no current, related topic and responsive layout");
  // Grade-6 energy path: hidden results, navigation, responsive charts and unchanged storage.
  for(const width of [320,1280]){
   await page.setViewportSize({width,height:900});await openHome();await click(page,"book-open","all");await click(page,"book-topic","generator");await waitVisible(page,"#book-quiz");
   const nav=page.locator('[aria-label="電気をつくる・ためる・使う"]'),before=await page.evaluate(()=>JSON.stringify(Object.entries(localStorage).sort()));
   const gen=page.locator('[aria-label="手回し発電の速さと電圧"]');assert.equal(await gen.locator("[data-generator-case]").count(),3);assert(!(await gen.locator("[data-generator-result]").first().isVisible()));await gen.locator("summary").click();
   assert.deepEqual(await gen.locator("[data-generator-result] b").allTextContents(),["0.0 V","1.0 V","2.0 V"]);await noOverflow(page,"grade6 generator "+width);
   await nav.locator('[data-target="capacitor"]').click();await waitVisible(page,"#book-quiz");
   const cap=page.locator('[aria-label="コンデンサーの充電と放電"]');assert(!(await cap.locator(".ea-energy-curve").isVisible()));await cap.locator("summary").first().click();assert(await cap.locator(".ea-energy-curve").isVisible());assert.equal(await cap.locator("[data-energy-curve]").count(),2);assert.equal(await cap.locator("[data-charge-time]").count(),4);await noOverflow(page,"grade6 capacitor "+width);
   await nav.locator('[data-target="led"]').click();await waitVisible(page,"#book-quiz");
   const use=page.locator('[aria-label="同じエネルギーで点灯時間を比較"]');assert(!(await use.locator("[data-energy-duration]").first().isVisible()));await use.locator("summary").click();assert.deepEqual(await use.locator("[data-energy-duration] b").evaluateAll(els=>els.map(el=>{const n=el.cloneNode(true);n.querySelectorAll("rt,rp").forEach(x=>x.remove());return n.textContent})),["120 秒","20 秒"]);await noOverflow(page,"grade6 energy "+width);
   await nav.locator('[data-target="solar"]').click();await waitVisible(page,"#book-quiz");assert.equal(await nav.count(),1);assert.equal(await page.evaluate(()=>JSON.stringify(Object.entries(localStorage).sort())),before);
  }
  console.log("OK: grade-6 energy learning path and responsive charts");
  // Middle-school comparison: reveal graphs and measurements, verify layout and navigation.
  for(const width of [320,1280]){
   await page.setViewportSize({width,height:900});await openHome();await click(page,"book-open","all");await click(page,"book-topic","ohm");await waitVisible(page,"#book-quiz");
   const ohm=page.locator('[aria-label="オームの法則のグラフ比較"]'),net=page.locator('[aria-label="抵抗器の直列と並列の比較"]'),before=await page.evaluate(()=>JSON.stringify(Object.entries(localStorage).sort()));
   assert(!(await ohm.locator("svg").isVisible()));await ohm.locator("summary").click();assert(await ohm.locator("svg").isVisible());assert.equal(await ohm.locator("[data-ohm-line]").count(),2);assert.equal(await ohm.locator("[data-ohm-voltage]").count(),4);await noOverflow(page,"ohm graph "+width);
   for(const [kind,value] of [["series","30.00 Ω"],["parallel","6.67 Ω"]]){
    const c=net.locator('[data-network-case="'+kind+'"]');assert(await c.locator("svg").isVisible());assert(!(await c.locator("[data-network-equivalent]").isVisible()));await c.locator("summary").click();assert.equal(await c.locator("[data-network-equivalent]").textContent(),value);await noOverflow(page,"resistor network "+kind+" "+width);
   }
   await ohm.locator('[data-target="resistor"]').click();await waitVisible(page,"#book-quiz");assert.equal(await net.count(),1);assert.equal(await page.evaluate(()=>JSON.stringify(Object.entries(localStorage).sort())),before);
  }
  console.log("OK: middle school Ohm comparison, series/parallel measurement, links and responsive layout");
  // Middle-school quantitative inquiries: hidden answers, numeric checks and mobile layout.
  for(const width of [320,1280]){
   await page.setViewportSize({width,height:900});await openHome();await click(page,"book-open","all");await click(page,"book-topic","power");await waitVisible(page,"#book-quiz");
   const before=await page.evaluate(()=>JSON.stringify(Object.entries(localStorage).sort()));
   const power=page.locator('[aria-label="電力と電力量の条件比較"]');assert(!(await power.locator("[data-mid-power]").first().isVisible()));await power.locator("summary").click();
   assert.deepEqual(await power.locator("[data-mid-power] b").allTextContents(),["1.5 W","3.0 W","1.5 W"]);assert.deepEqual(await power.locator("[data-mid-wh] b").allTextContents(),["0.25 Wh","0.50 Wh","0.50 Wh"]);await noOverflow(page,"mid power "+width);
   await click(page,"book-back");await click(page,"book-topic","induction");await waitVisible(page,"#book-quiz");
   const ind=page.locator('[aria-label="電磁誘導の速さと向き"]');
   for(const [speed,v] of [[-5,-1],[0,0],[5,1],[10,2]]){const c=ind.locator('[data-induction-case="'+speed+'"]');assert(!(await c.locator("svg").isVisible()));await c.locator("summary").click();assert(await c.locator("svg").isVisible());assert.equal(await c.locator("svg").getAttribute("data-induction-voltage"),String(v));await noOverflow(page,"induction "+speed+" "+width);}
   await ind.locator('[data-target="ac"]').click();await waitVisible(page,"#book-quiz");const ac=page.locator('[aria-label="直流と交流の波形比較"]');
   for(const f of [0,1,3]){const c=ac.locator('[data-ac-case="'+f+'"]');assert(!(await c.locator("svg").isVisible()));await c.locator("summary").click();assert(await c.locator("svg").isVisible());assert.equal(await c.locator("svg").getAttribute("data-ac-wave"),String(f));await noOverflow(page,"ac "+f+" "+width);}
   await click(page,"book-back");await click(page,"book-topic","compass");await waitVisible(page,"#book-quiz");const field=page.locator('[aria-label="直線電流と距離の磁界比較"]');assert(!(await field.locator("[data-mid-field]").first().isVisible()));await field.locator("summary").click();assert.deepEqual(await field.locator("[data-mid-field] b").allTextContents(),["10 μT","20 μT","5 μT"]);await noOverflow(page,"straight wire field "+width);
   assert.equal(await page.evaluate(()=>JSON.stringify(Object.entries(localStorage).sort())),before);
  }
  console.log("OK: middle-school power, induction, AC and magnetic field responsive inquiries");
  // Real touch-sized buttons share the same model as fine sliders, with no permanent writes.
  for(const width of [320,1280]){
   await page.setViewportSize({width,height:900});await openHome();await page.locator('.grade-entry[data-course="g5"]').click();await page.locator('.mission-list [data-lesson="5-1"]').first().click();await waitVisible(page,"#lab-result");
   const card=page.locator('[data-lab-control="n"]'),before=await page.evaluate(()=>JSON.stringify(Object.entries(localStorage).sort()));
   await click(page,"lab-preset","n:160");assert.equal(await card.locator('input').inputValue(),"160");assert.equal(await card.locator('[data-target="n:160"]').getAttribute("aria-pressed"),"true");assert((await page.locator("#lab-result .readout strong").textContent()).includes("80"));
   await click(page,"lab-step","n:-1");assert.equal(await card.locator('input').inputValue(),"150");assert.equal(await card.locator('[data-target="n:160"]').getAttribute("aria-pressed"),"false");
   await setRange(page,'#lab-range-n',100);assert.equal(await card.locator('[data-target="n:100"]').getAttribute("aria-pressed"),"true");
   assert((await card.locator('.lab-choices button').first().boundingBox()).height>=44);await noOverflow(page,"touch coil "+width);
   await page.emulateMedia({media:"print"});assert(await card.locator("output").isVisible());assert(!(await card.locator(".lab-choices").isVisible()));await page.emulateMedia({media:"screen"});
   assert.equal(await page.evaluate(()=>JSON.stringify(Object.entries(localStorage).sort())),before);
   await openHome();await page.locator('.grade-entry[data-course="g6"]').click();await page.locator('.mission-list [data-lesson="6-3"]').first().click();await waitVisible(page,"#lab-result");
   const mode=page.locator('[data-lab-control="mode"]');await click(page,"lab-preset","mode:1");assert.equal(await mode.locator('[data-target="mode:1"]').getAttribute("aria-pressed"),"true");assert((await page.locator("#lab-result .readout strong").textContent()).includes("3"));
   await click(page,"lab-preset","t:6");assert.equal(await page.locator("#lab-range-t").inputValue(),"6");await click(page,"lab-preset","mode:0");assert.equal(await mode.locator('[data-target="mode:0"]').getAttribute("aria-pressed"),"true");await noOverflow(page,"touch charging "+width);
   await openHome();await page.locator('.grade-entry[data-course="mid"]').click();await page.locator('.mission-list [data-lesson="m-8"]').first().click();await waitVisible(page,"#lab-result");
   await click(page,"lab-preset","speed:-5");assert.equal(await page.locator("#lab-range-speed").inputValue(),"-5");assert((await page.locator("#lab-result .readout strong").textContent()).includes("-1"));await click(page,"lab-preset","speed:0");assert.equal(await page.locator("#lab-range-speed").inputValue(),"0");await noOverflow(page,"touch induction "+width);
  }
  console.log("OK: touch controls, shared range state, charge/discharge, signed induction and responsive layout");
  // Direct terminal drag and tap fallback, undo, switch shortcuts, cancellation and keyboard access.
  for(const width of [390,1280]){
   await page.setViewportSize({width,height:900});await openHome();await page.locator('.grade-entry[data-course="g3"]').click();await page.locator('.mission-list [data-lesson="3-1"]').first().click();await waitVisible(page,"#circuit");
   await page.locator("#circuit").scrollIntoViewIfNeeded();
   const before=await page.evaluate(()=>JSON.stringify(Object.entries(localStorage).sort()));
   const terminal=key=>page.locator('#circuit [data-terminal="'+key+'"] .terminal');
   const center=async key=>{const r=await terminal(key).boundingBox();return {x:r.x+r.width/2,y:r.y+r.height/2}};
   const drag=async(from,to)=>{const a=await center(from),b=await center(to);await page.mouse.move(a.x,a.y);await page.mouse.down();await page.mouse.move(b.x,b.y,{steps:12});assert.equal(await page.locator("#terminal-drag-layer .terminal-drag-preview").count(),1);await page.mouse.up()};
   await drag("b:a","l:a");assert.equal(await page.locator("#circuit .wire-group").count(),1);
   await drag("b:a","l:a");assert.equal(await page.locator("#circuit .wire-group").count(),1);
   await drag("b:b","l:b");assert.equal(await page.locator("#circuit .wire-group").count(),2);
   await page.locator('.board-quick-tools [data-action="undo"]').click();assert.equal(await page.locator("#circuit .wire-group").count(),1);
   await page.locator('#circuit [data-terminal="b:b"]').focus();await page.keyboard.press("Enter");assert.equal(await page.locator('#circuit [data-terminal="b:b"] .terminal.pending').count(),1);
   await page.locator('.board-quick-tools [data-action="board-cancel-wire"]').click();assert.equal(await page.locator("#circuit .terminal.pending").count(),0);
   await page.locator('#circuit [data-terminal="b:b"]').focus();await page.keyboard.press("Enter");await page.locator('#circuit [data-terminal="l:b"]').focus();await page.keyboard.press("Enter");assert.equal(await page.locator("#circuit .wire-group").count(),2);
   await noOverflow(page,"direct wire "+width);assert.equal(await page.evaluate(()=>JSON.stringify(Object.entries(localStorage).sort())),before);
   await openHome();await page.locator('.grade-entry[data-course="g3"]').click();await page.locator('.mission-list [data-lesson="3-3"]').first().click();await waitVisible(page,"#circuit");
   const directSwitch=page.locator('#circuit [data-part="s"]'),shortcut=page.locator('.board-quick-tools [data-action="board-switch"]');
   assert.equal(await directSwitch.getAttribute("aria-pressed"),"false");await directSwitch.focus();await page.keyboard.press("Enter");assert.equal(await shortcut.getAttribute("aria-pressed"),"true");await shortcut.click();assert.equal(await directSwitch.getAttribute("aria-pressed"),"false");
   await noOverflow(page,"direct switch "+width);
  }
  console.log("OK: wire dragging, duplicate rejection, tap/keyboard fallback, undo and switch shortcut");
  // Direct apparatus drags in real Chromium, stable SVG node, synced controls and cancel.
  for(const width of [390,1280]){
   await page.setViewportSize({width,height:900});
   const openLab=async(grade,id)=>{await openHome();await page.locator('.grade-entry[data-course="'+grade+'"]').click();await page.locator('.mission-list [data-lesson="'+id+'"]').first().click();await waitVisible(page,"#lab-apparatus-svg");await page.locator("#lab-apparatus-svg").scrollIntoViewIfNeeded()};
   const point=async(x,y)=>await page.locator("#lab-apparatus-svg").evaluate((el,p)=>{const m=el.getScreenCTM(),q=el.createSVGPoint();q.x=p[0];q.y=p[1];const v=q.matrixTransform(m);return {x:v.x,y:v.y}},[x,y]);
   const move=async(x,y)=>{const p=await point(x,y);await page.mouse.move(p.x,p.y)};
   await openLab("g6","6-1");const before=await page.evaluate(()=>JSON.stringify(Object.entries(localStorage).sort()));
   await page.locator("#lab-apparatus-svg").evaluate(el=>el.dataset.qaStable="1");
   await move(158,88);await page.mouse.down();await page.waitForTimeout(65);await move(144,121);await page.waitForTimeout(65);await move(111,135);await page.mouse.up();
   assert(Number(await page.locator("#lab-range-rpm").inputValue())>0);assert.equal(await page.locator("#lab-apparatus-svg").getAttribute("data-qa-stable"),"1");
   assert.notEqual(await page.locator("#lab-crank").getAttribute("transform"),"rotate(0 111 88)");
   await click(page,"lab-apparatus-stop");assert.equal(await page.locator("#lab-range-rpm").inputValue(),"0");await noOverflow(page,"direct generator "+width);assert.equal(await page.evaluate(()=>JSON.stringify(Object.entries(localStorage).sort())),before);
   await openLab("g6","6-2");await move(88,157);await page.mouse.down();await move(280,157);await page.mouse.up();assert.equal(await page.locator("#lab-range-sun").inputValue(),"100");assert.equal(await page.locator("#lab-light-beam").getAttribute("opacity"),"1");
   await click(page,"lab-preset","sun:25");assert.equal(await page.locator("#lab-light-beam").getAttribute("opacity"),"0.25");await noOverflow(page,"direct solar "+width);
   await openLab("mid","m-8");await move(94,88);await page.mouse.down();await page.waitForTimeout(60);await move(145,88);await page.mouse.up();assert(Number(await page.locator("#lab-range-speed").inputValue())>0);
   await move(145,88);await page.mouse.down();await page.waitForTimeout(60);await move(65,88);await page.mouse.up();assert(Number(await page.locator("#lab-range-speed").inputValue())<0);
   await click(page,"lab-apparatus-stop");assert.equal(await page.locator("#lab-range-speed").inputValue(),"0");
   const beforePose=await page.locator("#lab-magnet-handle").getAttribute("transform");await move(65,88);await page.mouse.down();await page.waitForTimeout(60);await move(120,88);await page.keyboard.press("Escape");await page.mouse.up();assert.equal(await page.locator("#lab-range-speed").inputValue(),"0");assert.equal(await page.locator("#lab-magnet-handle").getAttribute("transform"),beforePose);
   await noOverflow(page,"direct induction "+width);
  }
  console.log("OK: direct crank, light control, magnet movement, model synchronization and Escape cancellation");
  // Play/pause the real charge clock and move the crane with both buttons and a pointer.
  for(const width of [390,1280]){
   await page.setViewportSize({width,height:900});
   const openNewLab=async(grade,id)=>{await openHome();await page.locator('.grade-entry[data-course="'+grade+'"]').click();await page.locator('.mission-list [data-lesson="'+id+'"]').first().click();await waitVisible(page,"#lab-result")};
   await openNewLab("g6","6-3");let before=await page.evaluate(()=>JSON.stringify(Object.entries(localStorage).sort()));
   await click(page,"lab-charge-play","charge");await page.waitForFunction(()=>Number(document.querySelector("#lab-range-t").value)>=.5);
   await click(page,"lab-charge-play","toggle");const elapsed=await page.locator("#lab-range-t").inputValue();assert(Number(elapsed)>=.5);await page.waitForTimeout(650);assert.equal(await page.locator("#lab-range-t").inputValue(),elapsed);
   assert(Number(await page.locator("#lab-charge-fill").getAttribute("width"))>0);
   await click(page,"lab-charge-play","discharge");assert.equal(await page.locator('[data-lab-control="mode"] [data-target="mode:1"]').getAttribute("aria-pressed"),"true");await page.waitForFunction(()=>Number(document.querySelector("#lab-range-t").value)>=.5);
   await click(page,"lab-preset","t:6");await page.waitForTimeout(600);assert.equal(await page.locator("#lab-range-t").inputValue(),"6");
   assert(Math.abs(Number(await page.locator("#lab-charge-fill").getAttribute("width"))-260*Math.exp(-3))<1e-6);
   await click(page,"lab-charge-play","reset");assert.equal(await page.locator("#lab-range-t").inputValue(),"0");assert.equal(await page.locator("#lab-charge-fill").getAttribute("width"),"260");
   await noOverflow(page,"charge playback "+width);assert.equal(await page.evaluate(()=>JSON.stringify(Object.entries(localStorage).sort())),before);
   await openNewLab("g5","5-1");before=await page.evaluate(()=>JSON.stringify(Object.entries(localStorage).sort()));
   await click(page,"lab-preset","n:200");assert.equal(await page.locator("#lab-crane-count").textContent(),"0 / 4");await click(page,"lab-crane-move","lower");assert.equal(await page.locator("#lab-crane-count").textContent(),"4 / 4");
   await click(page,"lab-crane-move","lift");assert.equal(await page.locator("#lab-crane-magnet").getAttribute("transform"),"translate(160 55)");
   await click(page,"lab-preset","n:40");assert.equal(await page.locator("#lab-crane-count").textContent(),"1 / 4");await click(page,"lab-preset","n:200");assert.equal(await page.locator("#lab-crane-count").textContent(),"1 / 4");
   await page.locator("#lab-crane-svg").scrollIntoViewIfNeeded();
   const pos=async(y)=>page.locator("#lab-crane-svg").evaluate((el,y)=>{const p=el.createSVGPoint();p.x=160;p.y=y;const q=p.matrixTransform(el.getScreenCTM());return {x:q.x,y:q.y}},y);
   const a=await pos(55),b=await pos(113);await page.mouse.move(a.x,a.y);await page.mouse.down();await page.mouse.move(b.x,b.y,{steps:8});await page.mouse.up();assert.equal(await page.locator("#lab-crane-count").textContent(),"4 / 4");
   await click(page,"lab-crane-move","reset");assert.equal(await page.locator("#lab-crane-count").textContent(),"0 / 4");
   await noOverflow(page,"coil crane "+width);assert.equal(await page.evaluate(()=>JSON.stringify(Object.entries(localStorage).sort())),before);
   await openNewLab("g5","5-2");await click(page,"lab-preset","i:1");await click(page,"lab-crane-move","lower");assert.equal(await page.locator("#lab-crane-count").textContent(),"4 / 4");await noOverflow(page,"current crane "+width);
  }
  console.log("OK: charge clock playback and manual pause, independent crane pickup, lift, drag and storage");
  // Watch the actual lamps turn off, pause, change speed and reset on narrow/wide screens.
  for(const width of [320,1280]){
   await page.setViewportSize({width,height:900});await openHome();await page.locator('.grade-entry[data-course="g6"]').click();await page.locator('.mission-list [data-lesson="6-4"]').first().click();await waitVisible(page,"#lab-lamp-panel");
   const before=await page.evaluate(()=>JSON.stringify(Object.entries(localStorage).sort()));
   const led=page.locator('[data-lamp-card="led"]'),bulb=page.locator('[data-lamp-card="bulb"]');
   await click(page,"lab-preset","energy:1");assert.equal(await led.getAttribute("data-on"),"false");
   await click(page,"lab-energy-play","1");assert.equal(await page.locator('#lab-lamp-panel [data-target="1"]').getAttribute("aria-pressed"),"true");
   await click(page,"lab-energy-play","start");assert.equal(await led.getAttribute("data-on"),"true");assert.equal(await bulb.getAttribute("data-on"),"true");
   await click(page,"lab-energy-play","toggle");const paused=await page.locator("#lab-lamp-time").textContent();await page.waitForTimeout(250);assert.equal(await page.locator("#lab-lamp-time").textContent(),paused);
   await click(page,"lab-energy-play","10");await click(page,"lab-energy-play","toggle");
   await page.waitForFunction(()=>document.querySelector('[data-lamp-card="bulb"]').dataset.on==="false");
   assert.equal(await led.getAttribute("data-on"),"true");assert(await bulb.locator("[data-lamp-duration]").isVisible());
   await page.waitForFunction(()=>document.querySelector('[data-lamp-card="led"]').dataset.on==="false");
   assert.equal(await led.locator("[data-lamp-energy]").textContent(),"0.00 J");assert(await led.locator("[data-lamp-duration]").isVisible());
   await click(page,"lab-energy-play","reset");assert.equal(await led.locator("[data-lamp-energy]").textContent(),"1.00 J");assert(!(await led.locator("[data-lamp-duration]").isVisible()));
   await click(page,"lab-energy-play","start");await click(page,"lab-preset","energy:6");assert.equal(await led.getAttribute("data-on"),"false");assert.equal(await led.locator("[data-lamp-energy]").textContent(),"6.00 J");
   await noOverflow(page,"lamp time comparison "+width);assert.equal(await page.evaluate(()=>JSON.stringify(Object.entries(localStorage).sort())),before);
  }
  console.log("OK: real LED and bulb clock, off thresholds, pause, speed change and condition reset");
  // Direct toolbox-to-board placement, visible ghost, invalid drop, cancel and keyboard fallback.
  for(const width of [390,1280]){
   await page.setViewportSize({width,height:900});await openHome();await page.locator('.grade-entry[data-course="g3"]').click();await page.locator('.mission-list [data-lesson="3-1"]').first().click();await waitVisible(page,"#circuit");
   await page.locator(".palette-section").evaluate(el=>el.scrollIntoView({block:"start",behavior:"instant"}));
   const before=await page.evaluate(()=>JSON.stringify(Object.entries(localStorage).sort()));
   const tile=page.locator('.palette-tile[data-add="switch"]'),count=()=>page.locator("#circuit [data-part-instance]").count();
   const point=async(x,y)=>page.locator("#circuit").evaluate((el,p)=>{const q=el.createSVGPoint();q.x=p[0];q.y=p[1];const v=q.matrixTransform(el.getScreenCTM());return {x:v.x,y:v.y}},[x,y]);
   const drag=async(x,y)=>{const r=await tile.boundingBox(),b=await point(x,y);await page.mouse.move(r.x+r.width/2,r.y+r.height/2);await page.mouse.down();await page.mouse.move(b.x,b.y,{steps:10});};
   assert.equal(await count(),2);
   await drag(220,220);assert.equal(await page.locator("#palette-ghost-layer .palette-ghost").count(),1);assert.equal(await page.locator("#palette-ghost-layer .palette-ghost.invalid").count(),0);assert.equal(await count(),2);await page.mouse.up();assert.equal(await count(),3);
   assert.equal(await page.locator('#circuit [data-part-instance] .component[aria-pressed="false"]').count(),1);
   await page.locator('.board-quick-tools [data-action="undo"]').click();assert.equal(await count(),2);
   await page.locator(".palette-section").evaluate(el=>el.scrollIntoView({block:"start",behavior:"instant"}));
   await drag(90,85);assert.equal(await page.locator("#palette-ghost-layer .palette-ghost.invalid").count(),1);await page.mouse.up();assert.equal(await count(),2);
   await drag(220,220);await page.keyboard.press("Escape");await page.mouse.up();assert.equal(await count(),2);assert.equal(await page.locator("#palette-ghost-layer .palette-ghost").count(),0);
   await tile.focus();await page.keyboard.press("Enter");assert.equal(await count(),3);
   await noOverflow(page,"palette drop "+width);assert.equal(await page.evaluate(()=>JSON.stringify(Object.entries(localStorage).sort())),before);
  }
  console.log("OK: direct palette placement, no-overlap, cancellation, undo and keyboard fallback");
  // Activity-first layout: optional art is absent until opened, stays synced and clears on close.
  for(const width of [320,1280]){
   await page.setViewportSize({width,height:900});await openHome();await page.locator('.grade-entry[data-course="g6"]').click();await page.locator('.mission-list [data-lesson="6-3"]').first().click();await waitVisible(page,"#lab-charge-panel");
   const stage=page.locator(".lab-direct-stage"),support=page.locator("#lab-support"),body=page.locator("#lab-support-content"),before=await page.evaluate(()=>JSON.stringify(Object.entries(localStorage).sort()));
   assert.equal(await support.getAttribute("open"),null);assert.equal(await body.locator(".dv-lab-panel").count(),0);assert(await stage.locator("#lab-charge-panel").isVisible());assert(await stage.locator('[data-lab-control="t"]').isVisible());assert(await stage.locator("#lab-result .readout").isVisible());
   const cols=await stage.evaluate(el=>getComputedStyle(el).gridTemplateColumns.split(" ").length);assert.equal(cols,width===320?1:2);
   await support.locator("summary").click();await body.locator(".dv-lab-panel").waitFor({state:"visible"});assert.equal(await body.locator(".graph-panel").count(),1);
   await click(page,"lab-preset","t:6");assert((await body.locator(".dv-charge").textContent()).includes("6"));
   await support.locator("summary").click();await page.waitForFunction(()=>document.querySelector("#lab-support-content").innerHTML==="");
   assert(await action(page,"clear-record").isDisabled());await click(page,"record");assert(!(await action(page,"clear-record").isDisabled()));assert((await page.locator("#lab-record-count").textContent()).includes("1"));await click(page,"lab-preset","t:2");await click(page,"record");assert.equal(await page.locator("#observations tbody tr").count(),2);
   const memo=page.locator(".reflection-memo");assert.equal(await memo.getAttribute("open"),null);await memo.locator("summary").click();await page.locator("#memo").fill("QA memo");await page.locator('[data-quiz="0"]').click();assert.equal(await page.locator("#memo").inputValue(),"QA memo");assert(await page.locator("#memo").isVisible());
   await noOverflow(page,"compact direct lab "+width);assert.equal(await page.evaluate(()=>JSON.stringify(Object.entries(localStorage).sort())),before);
  }
  console.log("OK: compact stage, lazy support, live graph, recording and reflection memo");
  // Quick launches and image-led mission cards are direct navigation, not a second selection step.
  for(const width of [320,1280]){
   await page.setViewportSize({width,height:900});await openHome();
   const quick=page.locator(".home-quick-card");assert.equal(await quick.count(),4);
   await quick.filter({has:page.locator('[data-visual-id="generator"]')}).click();await waitVisible(page,"#lab-apparatus-svg");assert.equal(await page.locator("#lab-apparatus").getAttribute("data-apparatus"),"generator");
   await click(page,"back");const cards=page.locator(".mission-list .mission-visual-card");
   assert.equal(await cards.count(),4);assert.equal(await cards.locator(".mission-thumbnail img").count(),4);
   assert(await cards.first().evaluate(el=>el.getBoundingClientRect().top<document.querySelector("#visual-demo").getBoundingClientRect().top));
   assert((await cards.first().boundingBox()).height>=44);
   await cards.filter({has:page.locator('[data-visual-id="solar"]')}).click();await waitVisible(page,"#lab-apparatus-svg");assert.equal(await page.locator("#lab-apparatus").getAttribute("data-apparatus"),"solar");
   await click(page,"back");await noOverflow(page,"image led course "+width);
  }
  console.log("OK: quick launch, mission illustration links, touch size and course-first layout");
  // Preview buttons never replace the direct launch and are keyboard-accessible.
  for(const width of [320,1280]){
   await page.setViewportSize({width,height:900});await openHome();await page.locator('.grade-entry[data-course="g6"]').click();
   const cards=page.locator(".mission-list .mission-visual-card"),buttons=page.locator(".mission-preview-button"),dialog=page.locator("#mission-preview-dialog");
   assert.equal(await cards.count(),4);assert.equal(await buttons.count(),4);assert.equal(await cards.locator(".mission-cue").count(),4);assert(!(await dialog.isVisible()));
   const before=await page.evaluate(()=>JSON.stringify(Object.entries(localStorage).sort()));
   const trigger=page.locator('[data-action="mission-preview-open"][data-target="6-1"]');await trigger.click();
   assert(await dialog.isVisible());assert.equal(await dialog.locator(".mp-step").count(),2);assert.equal(await dialog.locator(".mp-graphic").count(),2);
   assert.equal(await dialog.locator(".mp-after").evaluate(el=>getComputedStyle(el).animationName),"none");
   await click(page,"mission-preview-replay","6-1");assert(await dialog.isVisible());await noOverflow(page,"mission preview "+width);
   await page.keyboard.press("Escape");assert(!(await dialog.isVisible()));assert(await trigger.evaluate(el=>el===document.activeElement));
   assert.equal(await page.evaluate(()=>JSON.stringify(Object.entries(localStorage).sort())),before);
   await click(page,"mission-preview-open","6-2");await dialog.locator('[data-lesson="6-2"]').click();await waitVisible(page,"#lab-apparatus-svg");
   assert.equal(await page.locator("#lab-apparatus").getAttribute("data-apparatus"),"solar");assert.equal(await dialog.count(),0);
  }
  console.log("OK: preview dialog, reduced motion, replay, Escape focus and direct lesson navigation");
  // Live goal status changes with actual operations, but only explicit completion saves a record.
  for(const width of [320,1280]){
   await page.setViewportSize({width,height:900});await openHome();await page.locator('.grade-entry[data-course="g6"]').click();await page.locator('.mission-list [data-lesson="6-3"]').first().click();await waitVisible(page,"#mission-live");
   const live=page.locator("#mission-live"),before=await page.evaluate(()=>JSON.stringify(Object.entries(localStorage).sort()));
   assert.equal(await live.getAttribute("data-goal-state"),"try");await click(page,"lab-preset","t:6");assert.equal(await live.getAttribute("data-goal-state"),"ready");
   await page.locator("#lab-support summary").click();const marker=page.locator("#lab-support-content .lab-graph-marker");await marker.waitFor({state:"visible"});assert.equal(await marker.getAttribute("data-marker-x"),"6");assert(Math.abs(Number(await marker.getAttribute("data-marker-y"))-3*(1-Math.exp(-3)))<1e-6);
   await click(page,"lab-preset","mode:1");assert(Math.abs(Number(await marker.getAttribute("data-marker-y"))-3*Math.exp(-3))<1e-6);assert.equal(await page.locator("#lab-support-content .graph-panel").getAttribute("data-graph-y-max"),"3");
   await click(page,"lab-preset","t:2");assert.equal(await live.getAttribute("data-goal-state"),"try");
   await click(page,"mission-reflect");assert(await page.locator("#mission-reflection-title").evaluate(el=>el===document.activeElement));assert.equal(await page.evaluate(()=>JSON.stringify(Object.entries(localStorage).sort())),before);await noOverflow(page,"live charge goal "+width);
   await openHome();await page.locator('.grade-entry[data-course="g3"]').click();await page.locator('.mission-list [data-lesson="3-1"]').first().click();await waitVisible(page,"#mission-live");
   assert.equal(await live.getAttribute("data-goal-state"),"try");for(const t of ["b:a","b:b"]){await page.locator('#circuit [data-terminal="'+t+'"]').focus();await page.keyboard.press("Enter");}assert.equal(await live.getAttribute("data-goal-state"),"warning");
   await page.locator('.board-quick-tools [data-action="undo"]').click();assert.equal(await live.getAttribute("data-goal-state"),"try");
   for(const t of ["b:a","l:a","b:b","l:b"]){await page.locator('#circuit [data-terminal="'+t+'"]').focus();await page.keyboard.press("Enter");}assert.equal(await live.getAttribute("data-goal-state"),"ready");await noOverflow(page,"live board goal "+width);
   await openHome();await page.locator('.grade-entry[data-course="code"]').click();await page.locator('.mission-list [data-lesson="p-1"]').first().click();await waitVisible(page,"#mission-live");assert.equal(await live.getAttribute("data-goal-state"),"try");await click(page,"program-operator","lt");assert.equal(await live.getAttribute("data-goal-state"),"ready");
  }
  console.log("OK: live goal state for board, lab and program, warning, graph sync and reflection focus");
  // Direct micro:bit controls and live execution branch, with actual LED output and no storage changes.
  for(const width of [320,1280]){
   await page.setViewportSize({width,height:900});await openHome();await page.locator('.grade-entry[data-course="code"]').click();
   const openProgram=async id=>{await page.locator('.mission-list [data-lesson="'+id+'"]').first().click();await waitVisible(page,"#program-trace")};
   await openProgram("p-1");const before=await page.evaluate(()=>JSON.stringify(Object.entries(localStorage).sort()));
   const trace=page.locator("#program-trace");await click(page,"program-operator","lt");await click(page,"program-value","threshold:100");
   await click(page,"program-value","sensor:0");assert.equal(await page.locator("#sensor").inputValue(),"0");assert.equal(await trace.getAttribute("data-program-branch"),"on");assert.equal(await page.locator(".micro-led").first().getAttribute("fill"),"#f75c5c");
   await click(page,"program-boundary");assert.equal(await page.locator("#sensor").inputValue(),"100");assert.equal(await trace.getAttribute("data-program-branch"),"off");assert.equal(await page.locator("#program-trace-relation").textContent(),"=");
   await click(page,"program-value","sensor:255");assert.equal(await page.locator('[data-target="sensor:255"]').getAttribute("aria-pressed"),"true");assert.equal(await page.locator('[data-program-output="off"]').getAttribute("aria-current"),"step");
   assert.equal(await page.evaluate(()=>JSON.stringify(Object.entries(localStorage).sort())),before);await noOverflow(page,"program light trace "+width);await click(page,"back");
   for(const [id,value] of [["p-2","40"],["p-3","240"]]){await openProgram(id);await click(page,"program-operator","gt");await click(page,"program-value","sensor:"+value);assert.equal(await trace.getAttribute("data-program-branch"),"on");await click(page,"program-boundary");assert.equal(await trace.getAttribute("data-program-branch"),"off");await noOverflow(page,id+" trace "+width);await click(page,"back")}
   await openProgram("p-4");await click(page,"program-operator","gt");await click(page,"program-value","sensor:1");assert.equal(await trace.getAttribute("data-program-branch"),"on");await click(page,"button-a");assert.equal(await trace.getAttribute("data-program-branch"),"off");assert.equal(await page.locator("#sensor").inputValue(),"0");await noOverflow(page,"program button "+width);await click(page,"back");
   await openProgram("p-5");await click(page,"program-value","delay:500");assert.equal(await page.locator("#delay-out").textContent(),"500ms");assert.equal(await trace.getAttribute("data-program-branch"),"stopped");await click(page,"blink");await page.waitForFunction(()=>document.querySelector("#program-trace").dataset.programBranch==="on");await page.waitForFunction(()=>document.querySelector("#program-trace").dataset.programBranch==="off");await click(page,"blink");assert.equal(await trace.getAttribute("data-program-branch"),"stopped");assert.equal(await page.locator(".micro-led").first().getAttribute("fill"),"#4c5358");await noOverflow(page,"program blink "+width);
  }
  console.log("OK: virtual sensor choices, strict equality, active branch, button and timed loop");
  // Hands-on invention workbench: independent virtual inputs, logic trace and pattern choices.
  for(const width of [320,1280]){
   await page.setViewportSize({width,height:900});await openHome();await click(page,"invent-list");await click(page,"invent-open","eco-light");await waitVisible(page,".iv-workbench");
   const before=await page.evaluate(()=>JSON.stringify(Object.entries(localStorage).sort()));
   await click(page,"invent-op","light:lte");await click(page,"invent-value","light:80");await click(page,"invent-value","button:1");await click(page,"invent-join","and");await click(page,"invent-pattern","lamp");
   assert.equal(await page.locator("#iv-threshold-light").inputValue(),"80");assert.equal(await page.locator(".iv-pattern-choices [data-target='lamp'] .iv-pattern-grid .lit").count(),25);
   await click(page,"invent-trial","free");await click(page,"invent-trial-value","light:80");await click(page,"invent-trial-value","button:0");
   const trace=page.locator("#iv-preview .iv-trace");assert.equal(await trace.getAttribute("data-trace-on"),"false");assert.equal(await trace.locator('[data-rule-sensor="light"]').getAttribute("data-rule-ok"),"true");assert.equal(await trace.locator('[data-rule-sensor="button"]').getAttribute("data-rule-ok"),"false");
   await click(page,"invent-trial-value","button:1");assert.equal(await trace.getAttribute("data-trace-on"),"true");assert.equal(await page.locator("#iv-preview .iv-led.lit").count(),25);
   await setRange(page,"#iv-trial-light",81);assert.equal(await trace.getAttribute("data-trace-on"),"false");assert.equal(await page.locator("#iv-threshold-light").inputValue(),"80");
   await click(page,"invent-test");await waitVisible(page,"#iv-result.iv-pass");await click(page,"invent-trial-value","light:0");assert(await page.locator("#iv-result.iv-pass").isVisible());
   await click(page,"invent-case","0");assert.equal(await page.locator(".iv-trial-controls").count(),0);await click(page,"invent-join","or");assert.equal(await page.locator("#iv-result").count(),0);
   assert.equal(await page.evaluate(()=>JSON.stringify(Object.entries(localStorage).sort())),before);await noOverflow(page,"invention workbench "+width);
  }
  console.log("OK: invention direct choices, LED patterns, free trial, AND trace, test isolation and storage");
  // New progressive invention challenges: OR truth table and three-input AND, no automatic record writes.
  for(const width of [320,1280]){
   await page.setViewportSize({width,height:900});await openHome();await click(page,"invent-list");
   const list=page.locator(".iv-level");assert.equal(await list.count(),3);assert.equal(await list.nth(0).locator(".iv-task").count(),4);assert.equal(await list.nth(1).locator(".iv-task").count(),5);assert.equal(await list.nth(2).locator(".iv-task").count(),1);await noOverflow(page,"progressive inventions "+width);
   const before=await page.evaluate(()=>JSON.stringify(Object.entries(localStorage).sort()));
   await click(page,"invent-open","manual-assist");await click(page,"invent-op","light:lte");await click(page,"invent-value","light:80");await click(page,"invent-value","button:1");await click(page,"invent-join","or");await click(page,"invent-pattern","lamp");await click(page,"invent-test");await waitVisible(page,"#iv-result.iv-pass");
   await click(page,"invent-trial","free");await click(page,"invent-trial-value","light:81");await click(page,"invent-trial-value","button:1");assert.equal(await page.locator("#iv-preview .iv-trace").getAttribute("data-trace-on"),"true");await click(page,"invent-trial-value","light:80");assert.equal(await page.locator("#iv-preview .iv-trace").getAttribute("data-trace-on"),"true");
   await click(page,"invent-list");await click(page,"invent-open","study-light");await click(page,"invent-op","light:lte");await click(page,"invent-value","light:80");await click(page,"invent-op","sound:lte");await click(page,"invent-value","sound:70");await click(page,"invent-value","button:1");await click(page,"invent-join","and");await click(page,"invent-pattern","lamp");await click(page,"invent-test");await waitVisible(page,"#iv-result.iv-pass");
   await click(page,"invent-trial","free");await click(page,"invent-trial-value","light:80");await click(page,"invent-trial-value","sound:70");await click(page,"invent-trial-value","button:1");const trace=page.locator("#iv-preview .iv-trace");assert.equal(await trace.getAttribute("data-trace-on"),"true");assert.equal(await trace.locator('[data-rule-ok="true"]').count(),3);
   await click(page,"invent-trial-value","sound:71");assert.equal(await trace.getAttribute("data-trace-on"),"false");assert.equal(await trace.locator('[data-rule-ok="true"]').count(),2);await noOverflow(page,"three-rule invention "+width);assert.equal(await page.evaluate(()=>JSON.stringify(Object.entries(localStorage).sort())),before);
  }
  console.log("OK: progressive invention groups, inclusive OR, three-input AND, boundaries and storage");
  // Free creation: choose inputs, draw the LED pattern, try both outcomes, save only when requested.
  for(const width of [320,1280]){
   await page.setViewportSize({width,height:900});await openHome();await click(page,"invent-list");await click(page,"invent-open","free-invention");await waitVisible(page,".iv-free-sensors");
   const before=await page.evaluate(()=>JSON.stringify(Object.entries(localStorage).sort()));
   await page.locator("#iv-name").fill("QA free invention");await click(page,"invent-free-sensor","button");await click(page,"invent-op","light:lte");await click(page,"invent-value","light:80");await click(page,"invent-value","button:1");await click(page,"invent-join","and");
   for(const pixel of ["0","12","24"])await click(page,"invent-free-pixel",pixel);
   assert.equal(await page.locator(".iv-pixel-grid button[aria-pressed=true]").count(),3);assert.equal(await page.locator("#iv-name").inputValue(),"QA free invention");
   await click(page,"invent-trial-value","light:80");await click(page,"invent-trial-value","button:0");assert.equal(await page.locator("#iv-preview .iv-led.lit").count(),0);await click(page,"invent-trial-value","button:1");assert.equal(await page.locator("#iv-preview .iv-led.lit").count(),3);
   assert.equal(await page.locator('[data-action="invent-test"]').count(),0);assert.equal(await page.evaluate(()=>JSON.stringify(Object.entries(localStorage).sort())),before);
   await click(page,"invent-list");await click(page,"invent-open","free-invention");assert.equal(await page.locator(".iv-pixel-grid button[aria-pressed=true]").count(),3);
   await noOverflow(page,"free invention "+width);
  }
  console.log("OK: free creation, custom LED editing, live output, no implicit save and session retention");

  // Combination cards stay optional; selection changes trial input, never the saved design.
  async function checkMapFocus(target,label){
   const card=page.locator('[data-action="invent-condition-scene"][data-target="'+target+'"]');
   const bounds=await card.evaluate(el=>{const r=el.getBoundingClientRect();return {focused:document.activeElement===el,top:r.top,bottom:r.bottom,height:innerHeight}});
   assert(bounds.focused&&bounds.top>=0&&bounds.bottom<=bounds.height,label+" focused card outside viewport: "+JSON.stringify(bounds));
  }
  for(const width of [320,1280]){
   await page.setViewportSize({width,height:width===320?700:900});await openHome();await click(page,"invent-list");await click(page,"invent-open","eco-light");
   const storedBefore=await page.evaluate(()=>JSON.stringify(Object.entries(localStorage).sort()));
   await page.locator("#iv-condition-map summary").click();
   await action(page,"invent-condition-scene","11").scrollIntoViewIfNeeded();await click(page,"invent-condition-scene","11");
   await checkMapFocus("11","first fixed-task selection "+width);
   await page.keyboard.press("Shift+Tab");await page.keyboard.press("Enter");await checkMapFocus("10","keyboard selection "+width);
   assert.equal(await action(page,"invent-condition-scene","10").getAttribute("aria-pressed"),"true");
   assert.equal(await page.evaluate(()=>JSON.stringify(Object.entries(localStorage).sort())),storedBefore);
   await page.screenshot({path:path.join(ROOT,"visual-qa","invention-condition-map-focus-"+width+".png")});
   await openHome();await click(page,"invent-list");await click(page,"invent-open","free-invention");await waitVisible(page,".iv-free-sensors");
   const before=await page.evaluate(()=>JSON.stringify(Object.entries(localStorage).sort()));
   for(const sid of ["temp","sound","button"])await click(page,"invent-free-sensor",sid);
   await click(page,"invent-op","light:lte");await click(page,"invent-value","light:80");
   await click(page,"invent-op","temp:gte");await click(page,"invent-value","temp:30");
   await click(page,"invent-op","sound:lt");await click(page,"invent-value","sound:70");await click(page,"invent-value","button:1");
   await click(page,"invent-join","and");await click(page,"invent-free-pixel","12");
   const map=page.locator("#iv-condition-map"),cards=map.locator(".iv-map-card");
   assert.equal(await map.getAttribute("open"),null);await map.locator("summary").click();
   assert.equal(await cards.count(),16);assert.equal(await map.locator('[data-iv-condition-output="true"]').count(),1);
   await click(page,"invent-condition-scene","1111");assert.notEqual(await map.getAttribute("open"),null);
   assert.equal(await map.locator('[data-target="1111"]').getAttribute("aria-pressed"),"true");
   assert.equal(await page.locator("#iv-trial-light").inputValue(),"80");assert.equal(await page.locator("#iv-trial-sound").inputValue(),"69");
   assert.equal(await page.locator("#iv-preview .iv-led.lit").count(),1);
   await checkMapFocus("1111","four-input selection "+width);
   await page.screenshot({path:path.join(ROOT,"visual-qa","invention-condition-map-four-inputs-"+width+".png")});
   await click(page,"invent-condition-scene","0000");assert.equal(await page.locator("#iv-preview .iv-led.lit").count(),0);
   await click(page,"invent-join","or");assert.equal(await map.locator('[data-iv-condition-output="true"]').count(),15);
   await click(page,"invent-condition-scene","1000");assert.equal(await page.locator("#iv-preview .iv-led.lit").count(),1);
   await setRange(page,"#iv-trial-light",81);assert.equal(await map.locator('[data-target="0000"]').getAttribute("aria-pressed"),"true");
   assert.equal(await page.locator("#iv-preview .iv-led.lit").count(),0);
   await setRange(page,"#iv-threshold-light",255);assert.equal(await cards.count(),8);assert(await map.locator(".iv-map-limit").isVisible());
   await noOverflow(page,"condition map "+width);assert.equal(await page.evaluate(()=>JSON.stringify(Object.entries(localStorage).sort())),before);
   await openHome();await click(page,"invent-list");await click(page,"invent-open","eco-light");await waitVisible(page,"#iv-preview");
   await click(page,"invent-op","light:lte");await click(page,"invent-value","light:80");await click(page,"invent-value","button:1");await click(page,"invent-join","and");await click(page,"invent-pattern","lamp");
   await click(page,"invent-test");await waitVisible(page,"#iv-result.iv-pass");
   await page.locator("#iv-condition-map summary").click();await click(page,"invent-condition-scene","00");
   assert(await page.locator("#iv-result.iv-pass").isVisible());assert.equal(await page.locator("#iv-preview .iv-led.lit").count(),0);
   assert.equal(await page.evaluate(()=>JSON.stringify(Object.entries(localStorage).sort())),before);
  }
  console.log("OK: combination explorer on 320/1280px, visible click/keyboard focus, boundary reachability, live trial and grading retention");
  // Audit actual decoded and painted images, not merely the presence of CSS classes.
  const out=path.join(ROOT,"visual-qa");fs.mkdirSync(out,{recursive:true});
  async function checkArt(label){
   await page.waitForFunction(()=>Array.from(document.querySelectorAll("img[data-dv-image]")).every(img=>img.complete&&img.naturalWidth===1774&&img.naturalHeight===887&&img.classList.contains("dv-loaded")),{},{timeout:10000});
   const result=await page.evaluate(()=>Array.from(document.querySelectorAll("img[data-dv-image]")).map(img=>{
    const frame=img.closest(".dv-art"),r=frame.getBoundingClientRect(),i=img.getBoundingClientRect(),cs=getComputedStyle(img);
    return {id:frame.dataset.visualId,w:r.width,h:r.height,ok:r.width>=24&&r.height>=24&&i.left<=r.left+2&&i.top<=r.top+2&&i.right>=r.right-2&&i.bottom>=r.bottom-2&&Number(cs.opacity)===1&&getComputedStyle(frame).overflow==="hidden"}
   }));
   assert(result.every(x=>x.ok),label+" failed image bounds "+JSON.stringify(result.filter(x=>!x.ok)));
   await page.waitForFunction(()=>Array.from(document.querySelectorAll("img[data-book-image]")).every(img=>img.complete&&img.naturalWidth===Number(img.getAttribute("width"))&&img.naturalHeight===Number(img.getAttribute("height"))&&img.closest(".dv-dedicated").classList.contains("dv-ready")),{},{timeout:10000});
   const bookImages=await page.locator("img[data-book-image]").evaluateAll(nodes=>nodes.map(img=>{const r=img.closest(".dv-dedicated").getBoundingClientRect();return r.width>=24&&r.height>=24&&Number(getComputedStyle(img).opacity)===1}));
   assert(bookImages.every(Boolean),label+" reviewed image bounds");
   return result.length+bookImages.length;
  }
  async function painted(locator,label){
   const shot=await locator.screenshot({type:"png",animations:"disabled"});
   const metrics=await page.evaluate(async data=>{const image=new Image();image.src="data:image/png;base64,"+data;await image.decode();const c=document.createElement("canvas");c.width=c.height=64;const ctx=c.getContext("2d");ctx.drawImage(image,0,0,64,64);const a=ctx.getImageData(0,0,64,64).data;let sum=0,sum2=0;const colors=new Set();for(let i=0;i<a.length;i+=4){const v=.2126*a[i]+.7152*a[i+1]+.0722*a[i+2];sum+=v;sum2+=v*v;colors.add((a[i]>>4)+","+(a[i+1]>>4)+","+(a[i+2]>>4))}const n=a.length/4;return {deviation:Math.sqrt(Math.max(0,sum2/n-(sum/n)**2)),colors:colors.size}},shot.toString("base64"));
   assert(metrics.deviation>8&&metrics.colors>=12,label+" appears blank: "+JSON.stringify(metrics));
  }
  async function capture(name,selector){
   const f=path.join(out,name+".png");
   if(selector)await page.locator(selector).first().screenshot({path:f,animations:"disabled"});
   else await page.screenshot({path:f,animations:"disabled",fullPage:true});
  }
  const courses=["g3","g4","g5","g6","code","mid","high"],counts={courses:0,missions:0,topics:0,comparisons:0,inventions:0,images:0};
  for(const width of [390,1280]){
   await page.setViewportSize({width,height:900});await openHome();counts.images+=await checkArt("home "+width);
   if(width===1280){const cardImages=page.locator(".extra-learning-entries .dv-art");assert.equal(await cardImages.count(),4);for(let i=0;i<4;i++)await painted(cardImages.nth(i),"home feature "+i)}
   await capture("home-"+width);
   for(const id of courses){
    await openHome();await page.locator('.grade-entry[data-course="'+id+'"]').click();
    await waitVisible(page,"#visual-demo");await noOverflow(page,"course "+id+" "+width);counts.images+=await checkArt("course "+id);
    const options=page.locator('#visual-demo [data-action="visual-demo-step"]');const n=await options.count();assert(n>=2);
    for(let i=0;i<n;i++){await click(page,"visual-demo-step",id+":"+i);assert.equal(await page.locator('#visual-demo [data-target="'+id+':'+i+'"]').getAttribute("aria-pressed"),"true");await checkArt("demo "+id)}
    const lessons=await page.locator(".mission-list [data-lesson]").evaluateAll(nodes=>nodes.map(x=>x.dataset.lesson));
    await capture("course-"+id+"-"+width,"#visual-demo");if(id==="mid"&&width===1280){await capture("mid-feature-cards",".extra-learning-entries");const jpg=await page.locator(".extra-learning-entries").screenshot({type:"jpeg",quality:45,animations:"disabled"});console.log("VISUAL_CARD_PREVIEW:"+jpg.toString("base64"));const graph=await page.locator("#visual-demo").screenshot({type:"jpeg",quality:45,animations:"disabled"});console.log("VISUAL_GRAPH_PREVIEW:"+graph.toString("base64"))}
    counts.courses++;
    for(const lesson of lessons){
     await page.locator('.mission-list [data-lesson="'+lesson+'"]').first().click();await waitVisible(page,"#workspace");await noOverflow(page,"mission "+lesson+" "+width);counts.images+=await checkArt("mission "+lesson);
     if(width===1280)await capture("mission-"+lesson,"#workspace");const detail=page.locator("#lab-support");if(await detail.count()){await detail.locator("summary").click();await waitVisible(page,"#lab-support-content .dv-lab-panel");counts.images+=await checkArt("mission support "+lesson);await noOverflow(page,"mission support "+lesson+" "+width);}const ops=page.locator(".program-operator button");if(await ops.count()){assert.equal(await ops.count(),2);await ops.nth(0).click();assert.equal(await ops.nth(0).getAttribute("aria-pressed"),"true");await ops.nth(1).click();assert.equal(await ops.nth(1).getAttribute("aria-pressed"),"true")}
     const controls=page.locator("#workspace input[data-lab]");if(await controls.count()){const first=controls.first();const max=await first.getAttribute("max");await setRange(page,"#workspace input[data-lab]",Number(max)).catch(async()=>{await first.evaluate(el=>{el.value=el.max;el.dispatchEvent(new Event("input",{bubbles:true}))})});await checkArt("mission changed "+lesson);await noOverflow(page,"changed mission "+lesson)}
     counts.missions++;await click(page,"back");await waitVisible(page,".mission-list");
    }
   }
   await openHome();await click(page,"free");await waitVisible(page,"#visual-demo");await click(page,"visual-demo-step","free:1");await noOverflow(page,"free "+width);
   await openHome();await click(page,"book-open","all");await waitVisible(page,".eb-grid");counts.images+=await checkArt("book list "+width);await noOverflow(page,"book list "+width);
   const topics=await page.locator(".eb-card").evaluateAll(nodes=>nodes.map(x=>x.dataset.target));assert.equal(topics.length,27);
   await capture("book-list-"+width);
   for(const id of topics){await click(page,"book-topic",id);await waitVisible(page,"#book-quiz");await noOverflow(page,"book "+id+" "+width);counts.images+=await checkArt("book "+id);assert.equal(await page.locator(".eb-feature-visual [data-visual-kind]").count(),1);const observation=page.locator(".eb-observation-card");assert.equal(await observation.count(),3,id+" observation cards");for(let i=0;i<3;i++){const card=observation.nth(i);assert.equal(await card.getAttribute("open"),null);await card.locator("summary").click();assert(await card.locator("p").isVisible(),id+" observation "+i);await card.locator("summary").click();assert.equal(await card.getAttribute("open"),null)}await noOverflow(page,"observation "+id+" "+width);if(width===1280)await capture("book-"+id,".eb-feature");counts.topics++;await click(page,"book-back")}
   await openHome();await click(page,"compare-open");
   const comparisons=await page.locator(".cl-topics [data-target]").evaluateAll(nodes=>nodes.map(x=>x.dataset.target));assert.equal(comparisons.length,5);
   for(const id of comparisons){await click(page,"compare-open",id);await click(page,"compare-predict","skip");await click(page,"compare-measure");await waitVisible(page,"#compare-result");await noOverflow(page,"compare "+id+" "+width);if(width===1280)await capture("compare-"+id,".cl-pair");counts.comparisons++}
   await openHome();await click(page,"invent-list");await capture("inventions-"+width);
   const inventions=await page.locator(".iv-task").evaluateAll(nodes=>nodes.map(x=>x.dataset.target));assert.equal(inventions.length,10);
   for(const id of inventions){await click(page,"invent-open",id);await waitVisible(page,"#invent-workspace");await noOverflow(page,"invention "+id+" "+width);if(width===1280)await capture("invent-"+id,"#iv-preview");counts.inventions++;await click(page,"invent-list")}
  }
  assert.equal(counts.courses,14);assert.equal(counts.missions,78);assert.equal(counts.topics,54);assert.equal(counts.comparisons,10);assert.equal(counts.inventions,20);
  fs.writeFileSync(path.join(out,"coverage.json"),JSON.stringify(counts,null,2));console.log("VISUAL COVERAGE "+JSON.stringify(counts));assert.deepEqual(errors,[],"browser JS errors after visual audit");assert.deepEqual(badLocal,[],"missing local assets after visual audit");
  await context.close();console.log("OK: browser 6 viewport widths, circuit, encyclopedia, comparison, invention, download/restore and offline");
 }finally{if(browser)await browser.close();await new Promise(r=>server.close(r))}
}
main().catch(e=>{console.error(e);process.exitCode=1});
