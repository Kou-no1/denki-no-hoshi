import assert from "node:assert/strict";
import {chromium} from "playwright";
import {spawn} from "node:child_process";
import {mkdir} from "node:fs/promises";
await mkdir("lab3d-qa",{recursive:true});
const server=spawn("python3",["-m","http.server","8769","--bind","127.0.0.1"],{stdio:"ignore"});const base="http://127.0.0.1:8769/lab3d/",url=base+"plate.html";let b;
try{
 for(let i=0;i<60;i++){try{if((await fetch(url)).ok)break}catch{}await new Promise(r=>setTimeout(r,100))}
 b=await chromium.launch({headless:true,args:["--use-angle=swiftshader","--enable-unsafe-swiftshader"]});const context=await b.newContext({viewport:{width:320,height:760},reducedMotion:"reduce"});const p=await context.newPage(),errors=[];p.on("pageerror",e=>errors.push(String(e)));
 await p.goto(base);await p.getByRole("link",{name:"コンデンサーと電場を観察する"}).click();await p.evaluate(()=>localStorage.setItem("denki-qa-sentinel","keep"));
 assert.equal(await p.locator("#measure").isDisabled(),true);assert.equal(await p.locator("#viewport canvas").count(),0);assert.match(await p.locator("#scene-label").innerText(),/60 cm²、間隔 5 mm/);
 const measure=async()=>{await p.getByRole("button",{name:"まだ分からない",exact:true}).click();await p.locator("#measure").click()};
 await measure();assert.match(await p.locator("#result").innerText(),/A 5\.3124 pF ／ B 10\.625 pF/);assert.match(await p.locator("#result").innerText(),/電荷量（pC）/);
 await p.locator('[data-side="A"]').click();assert.match(await p.locator("#scene-label").innerText(),/30 cm²/);assert.match(await p.locator("#result").innerText(),/Bが大きい/);
 await p.screenshot({path:"lab3d-qa/15-plate-area-2d.png",fullPage:true});assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
 await p.locator("#start3d").click();await p.waitForFunction(()=>!document.querySelector("#camera").hidden,{},{timeout:20000});await p.getByRole("button",{name:"板の正面",exact:true}).click();await p.locator("#arrows").click();assert.equal(await p.locator("#arrows").getAttribute("aria-pressed"),"false");await p.locator("#arrows").click();
 await p.locator('#topics button[data-value="gapCap"]').click();await measure();assert.match(await p.locator("#result").innerText(),/Aが大きい/);await p.getByRole("button",{name:"元の視点",exact:true}).click();await p.locator("#stage").screenshot({path:"lab3d-qa/16-plate-gap-3d.png"});
 await p.locator('#topics button[data-value="voltage"]').click();await measure();assert.match(await p.locator("#result").innerText(),/A 400 V\/m ／ B 800 V\/m/);assert.doesNotMatch(await p.locator("#result").innerText(),/電荷量（pC）/);
 await p.locator('#topics button[data-value="gapField"]').click();await measure();assert.match(await p.locator("#result").innerText(),/A 400 V\/m ／ B 200 V\/m/);assert.match(await p.locator("#scene-label").innerText(),/10 cm/);
 await p.evaluate(()=>document.querySelector("canvas").dispatchEvent(new Event("webglcontextlost",{cancelable:true})));await p.waitForFunction(()=>!document.querySelector("#diagram").hidden);assert.equal(await p.locator("#viewport canvas").count(),0);
 for(const [topic,values] of [["gapCap",[1,2,5,10]],["gapField",[1,2,5,10]]]){await p.locator('#topics button[data-value="'+topic+'"]').click();for(const v of values){await p.locator('#conditions button[data-value="'+v+'"]').click();const arrows=await p.locator("[data-field-arrow]").evaluateAll(nodes=>nodes.map(el=>[Number(el.getAttribute("x1")),Number(el.getAttribute("x2"))]));assert.equal(arrows.length,3);assert.ok(arrows.every(([x1,x2])=>x2>x1))}}
 await p.locator("#offline").click();await p.waitForFunction(()=>document.querySelector("#offline-status").textContent.includes("準備しました"),{},{timeout:20000});await context.setOffline(true);await p.reload();await p.locator("#start3d").click();await p.waitForFunction(()=>!document.querySelector("#camera").hidden,{},{timeout:20000});await p.setViewportSize({width:1280,height:900});await p.screenshot({path:"lab3d-qa/17-plate-desktop.png",fullPage:true});assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
 assert.deepEqual(await p.evaluate(()=>Object.entries(localStorage)),[["denki-qa-sentinel","keep"]]);assert.deepEqual(errors,[]);console.log("plate 4 tasks, one factor, 2D/3D, offline, fallback: PASS");
}finally{await b?.close();server.kill()}
