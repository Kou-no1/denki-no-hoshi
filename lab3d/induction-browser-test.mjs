import assert from "node:assert/strict";
import {chromium} from "playwright";
import {spawn} from "node:child_process";
import {mkdir} from "node:fs/promises";
await mkdir("lab3d-qa",{recursive:true});
const server=spawn("python3",["-m","http.server","8768","--bind","127.0.0.1"],{stdio:"ignore"});const base="http://127.0.0.1:8768/lab3d/",url=base+"induction.html";let b;
try{
 for(let i=0;i<60;i++){try{if((await fetch(url)).ok)break}catch{}await new Promise(r=>setTimeout(r,100))}
 b=await chromium.launch({headless:true,args:["--use-angle=swiftshader","--enable-unsafe-swiftshader"]});const context=await b.newContext({viewport:{width:320,height:760},reducedMotion:"reduce"});const p=await context.newPage(),errors=[];p.on("pageerror",e=>errors.push(String(e)));
 await p.goto(base);await p.getByRole("link",{name:"磁石を動かして電気をつくる"}).click();await p.evaluate(()=>localStorage.setItem("denki-qa-sentinel","keep"));
 assert.match(await p.locator("#condition").innerText(),/向きと速さの両方/);assert.equal(await p.locator("#measure").isDisabled(),true);assert.equal(await p.locator("#step").isDisabled(),true);assert.equal(await p.locator("#viewport canvas").count(),0);
 const predict=async(sign,size)=>{await p.locator('#sign-predictions button[data-value="'+sign+'"]').click();await p.locator('#size-predictions button[data-value="'+size+'"]').click()};
 await predict("reverse","larger");await p.locator("#step").click();assert.match(await p.locator("#result").innerText(),/未記録/);assert.equal(await p.locator(".record").nth(1).locator("strong").innerText(),"未記録");await p.locator("#step").click();assert.equal(await p.locator(".record").nth(1).locator("strong").innerText(),"−2.0 V");
 await p.locator('[data-side="A"]').click();await p.locator("#measure").click();assert.match(await p.locator("#result").innerText(),/反対の符号/);assert.match(await p.locator("#result").innerText(),/大きい/);assert.equal(await p.locator(".record").nth(0).locator("strong").innerText(),"+1.0 V");
 await p.screenshot({path:"lab3d-qa/12-induction-2d.png",fullPage:true});assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
 await p.locator('[data-side="B"]').click();await p.locator("#start3d").click();await p.waitForFunction(()=>!document.querySelector("#camera").hidden,{},{timeout:20000});await p.getByRole("button",{name:"横から",exact:true}).click();await p.locator("#step").click();await p.locator("#step").click();await p.locator("#stage").screenshot({path:"lab3d-qa/13-induction-3d.png"});
 await p.locator("#restart").click();await p.locator("#play").click();await p.waitForFunction(()=>document.querySelector("#motion-note").textContent.includes("移動終了"),{},{timeout:10000});
 await p.locator('#speeds button[data-value="0"]').click();assert.match(await p.locator("#condition").innerText(),/速さだけ/);assert.equal(await p.locator('#directions button[data-value="1"]').isDisabled(),true);assert.equal(await p.locator("#measure").isDisabled(),true);await predict("zero","smaller");assert.equal(await p.locator("#play").isDisabled(),true);await p.locator("#measure").click();assert.equal(await p.locator(".record").nth(1).locator("strong").innerText(),"0.0 V");
 await p.evaluate(()=>document.querySelector("canvas").dispatchEvent(new Event("webglcontextlost",{cancelable:true})));await p.waitForFunction(()=>!document.querySelector("#diagram").hidden);assert.equal(await p.locator("#viewport canvas").count(),0);
 await p.locator("#offline").click();await p.waitForFunction(()=>document.querySelector("#offline-status").textContent.includes("準備しました"),{},{timeout:20000});await context.setOffline(true);await p.reload();await p.locator("#start3d").click();await p.waitForFunction(()=>!document.querySelector("#camera").hidden,{},{timeout:20000});
 await p.setViewportSize({width:1280,height:900});await p.screenshot({path:"lab3d-qa/14-induction-desktop.png",fullPage:true});assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);assert.deepEqual(await p.evaluate(()=>Object.entries(localStorage)),[["denki-qa-sentinel","keep"]]);assert.deepEqual(errors,[]);console.log("induction 2D/3D, crossing, zero, signed compare, offline, fallback: PASS");
}finally{await b?.close();server.kill()}
