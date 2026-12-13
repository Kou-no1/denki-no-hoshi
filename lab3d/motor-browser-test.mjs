import assert from "node:assert/strict";
import {chromium} from "playwright";
import {spawn} from "node:child_process";
import {mkdir} from "node:fs/promises";
await mkdir("lab3d-qa",{recursive:true});
const server=spawn("python3",["-m","http.server","8766","--bind","127.0.0.1"],{stdio:"ignore"});
const url="http://127.0.0.1:8766/lab3d/motor.html";let b;
try{
 for(let i=0;i<60;i++){try{if((await fetch(url)).ok)break}catch{}await new Promise(r=>setTimeout(r,100))}
 b=await chromium.launch({headless:true,args:["--use-angle=swiftshader","--enable-unsafe-swiftshader"]});
 const context=await b.newContext({viewport:{width:320,height:760},reducedMotion:"reduce"});const p=await context.newPage();const errors=[];p.on("pageerror",e=>errors.push(String(e)));
 await p.goto(url);await p.evaluate(()=>localStorage.setItem("denki-qa-sentinel","keep"));
 assert.equal(await p.locator("#viewport canvas").count(),0);assert.equal(await p.locator("#reverse").isDisabled(),true);
 await p.locator("#forward").click();assert.match(await p.locator("#output").innerText(),/0\.184 A/);
 await p.locator("#step").click();assert.equal(await p.locator("#rotor-marker").getAttribute("transform"),"rotate(-45)");await p.locator("#open").click();assert.match(await p.locator("#output").innerText(),/0\.000 A/);assert.equal(await p.locator("#forward").isDisabled(),true);
 await p.locator("#open").click();assert.equal(await p.locator("#open").isDisabled(),true);await p.getByRole("button",{name:"整流子",exact:true}).click();assert.match(await p.locator("#part-detail").innerText(),/ブラシ/);
 await p.screenshot({path:"lab3d-qa/05-motor-exploded-2d.png",fullPage:true});
 await p.locator("#start3d").click();await p.waitForFunction(()=>!document.querySelector("#camera").hidden,{},{timeout:20000});
 await p.getByRole("button",{name:"縮小",exact:true}).click();await p.locator("#stage").screenshot({path:"lab3d-qa/06-motor-exploded-3d.png"});
 await p.locator("#assemble").click();await p.locator("#assemble").click();assert.match(await p.locator("#output").innerText(),/0\.000 A/);
 await p.getByRole("button",{name:"まだ分からない",exact:true}).click();await p.locator("#reverse").click();assert.match(await p.locator("#output").innerText(),/-0\.184 A/);assert.match(await p.locator("#comparison").innerText(),/向きが反対/);
 await p.locator("#play").click();assert.equal(await p.locator("#pause").isEnabled(),true);await p.locator("#pause").click();await p.getByRole("button",{name:"元の視点",exact:true}).click();await p.locator("#stage").screenshot({path:"lab3d-qa/07-motor-assembled-3d.png"});
 await p.evaluate(()=>document.querySelector("canvas").dispatchEvent(new Event("webglcontextlost",{cancelable:true})));await p.waitForFunction(()=>!document.querySelector("#diagram").hidden);assert.equal(await p.locator("#viewport canvas").count(),0);
 assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
 await p.locator("#offline").click();await p.waitForFunction(()=>document.querySelector("#offline-status").textContent.includes("準備しました"),{},{timeout:20000});
 await context.setOffline(true);await p.reload();await p.locator("#start3d").click();await p.waitForFunction(()=>!document.querySelector("#camera").hidden,{},{timeout:20000});
 await p.setViewportSize({width:1280,height:900});await p.screenshot({path:"lab3d-qa/08-motor-desktop.png",fullPage:true});assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
 assert.deepEqual(await p.evaluate(()=>Object.entries(localStorage)),[["denki-qa-sentinel","keep"]]);assert.deepEqual(errors,[]);console.log("motor 2D/3D, safety, prediction, reverse, animation, fallback, offline, sentinel: PASS");
}finally{await b?.close();server.kill()}
