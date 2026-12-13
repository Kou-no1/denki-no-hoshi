import assert from "node:assert/strict";
import {chromium} from "playwright";
import {spawn} from "node:child_process";
import {mkdir} from "node:fs/promises";
await mkdir("lab3d-qa",{recursive:true});
const server=spawn("python3",["-m","http.server","8767","--bind","127.0.0.1"],{stdio:"ignore"});const base="http://127.0.0.1:8767/lab3d/",url=base+"generator.html";let b;
try{
 for(let i=0;i<60;i++){try{if((await fetch(url)).ok)break}catch{}await new Promise(r=>setTimeout(r,100))}
 b=await chromium.launch({headless:true,args:["--use-angle=swiftshader","--enable-unsafe-swiftshader"]});
 const context=await b.newContext({viewport:{width:320,height:760},reducedMotion:"reduce"});const p=await context.newPage(),errors=[];p.on("pageerror",e=>errors.push(String(e)));
 await p.goto(base);await p.getByRole("link",{name:"手回し発電機を観察する"}).click();await p.evaluate(()=>localStorage.setItem("denki-qa-sentinel","keep"));
 assert.equal(await p.locator("#measure").isDisabled(),true);assert.equal(await p.locator("#viewport canvas").count(),0);assert.equal(await p.locator("#result").innerText(),"");
 await p.getByRole("button",{name:"まだ分からない",exact:true}).click();await p.locator("#measure").click();assert.match(await p.locator("#result").innerText(),/A 1 V ／ B 2 V/);assert.equal(await p.locator(".compare-row").count(),2);
 await p.locator("#step").click();assert.equal(await p.locator("#gear-in").getAttribute("transform"),"rotate(-45)");assert.equal(await p.locator("#gear-out").getAttribute("transform"),"rotate(81)");
 await p.getByRole("button",{name:"B 0 回/分",exact:true}).click();assert.equal(await p.locator("#measure").isDisabled(),true);assert.equal(await p.locator("#step").isDisabled(),true);assert.equal(await p.locator("#play").isDisabled(),true);assert.match(await p.locator("#gear-result").innerText(),/両方停止/);
 await p.getByRole("button",{name:"B 180 回/分",exact:true}).click();await p.getByRole("button",{name:"Bが大きい",exact:true}).click();await p.locator("#measure").click();assert.match(await p.locator("#result").innerText(),/B 3 V/);assert.match(await p.locator("#gear-result").innerText(),/出力 360 回\/分/);
 await p.locator("#case").click();assert.equal(await p.locator("#case").getAttribute("aria-pressed"),"false");await p.getByRole("button",{name:"小さい歯車（20歯）",exact:true}).click();assert.match(await p.locator("#part-detail").innerText(),/2倍/);
 await p.screenshot({path:"lab3d-qa/09-generator-2d.png",fullPage:true});assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
 await p.locator("#start3d").click();await p.waitForFunction(()=>!document.querySelector("#camera").hidden,{},{timeout:20000});await p.getByRole("button",{name:"正面",exact:true}).click();await p.locator("#stage").screenshot({path:"lab3d-qa/10-generator-3d.png"});await p.locator("#step").click();await p.locator("#play").click();assert.equal(await p.locator("#pause").isEnabled(),true);await p.locator("#pause").click();
 await p.evaluate(()=>document.querySelector("canvas").dispatchEvent(new Event("webglcontextlost",{cancelable:true})));await p.waitForFunction(()=>!document.querySelector("#diagram").hidden);assert.equal(await p.locator("#viewport canvas").count(),0);
 await p.locator("#offline").click();await p.waitForFunction(()=>document.querySelector("#offline-status").textContent.includes("準備しました"),{},{timeout:20000});await context.setOffline(true);await p.reload();await p.locator("#start3d").click();await p.waitForFunction(()=>!document.querySelector("#camera").hidden,{},{timeout:20000});await p.setViewportSize({width:1280,height:900});await p.screenshot({path:"lab3d-qa/11-generator-desktop.png",fullPage:true});assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);assert.deepEqual(await p.evaluate(()=>Object.entries(localStorage)),[["denki-qa-sentinel","keep"]]);assert.deepEqual(errors,[]);console.log("generator 2D/3D, comparison, gear step, zero, offline, fallback: PASS");
}finally{await b?.close();server.kill()}
