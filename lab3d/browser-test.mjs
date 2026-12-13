import assert from "node:assert/strict";
import {chromium} from "playwright";
import {spawn} from "node:child_process";
import {mkdir} from "node:fs/promises";
await mkdir("lab3d-qa",{recursive:true});
const server=spawn("python3",["-m","http.server","8765","--bind","127.0.0.1"],{stdio:"ignore"});
const url="http://127.0.0.1:8765/lab3d/";let b;
try{
 for(let i=0;i<60;i++){try{if((await fetch(url)).ok)break}catch{}await new Promise(r=>setTimeout(r,100))}
 b=await chromium.launch({headless:true,args:["--use-angle=swiftshader","--enable-unsafe-swiftshader"]});
 const context=await b.newContext({viewport:{width:320,height:760}});const page=await context.newPage();const errors=[];page.on("pageerror",e=>errors.push(String(e)));
 await page.goto(url);await page.getByRole("button",{name:"まだ分からない"}).click();await page.getByRole("button",{name:"モデルで確かめる"}).click();
 assert.match(await page.locator("#result").innerText(),/2\.5 μT/);assert.equal(await page.locator(".compare-row").count(),2);await page.screenshot({path:"lab3d-qa/01-320-2d.png",fullPage:true});assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
 assert.equal(await page.locator("#viewport canvas").count(),0);
 await page.getByRole("button",{name:"3Dで見る"}).click();await page.waitForFunction(()=>document.querySelector("#camera").hidden===false,{},{timeout:20000});
 await page.getByRole("button",{name:"端から"}).click();await page.getByRole("button",{name:"拡大"}).click();await page.locator("#stage").screenshot({path:"lab3d-qa/02-wire-end-3d.png"});await page.getByRole("button",{name:"電磁石の巻き数"}).click();
 await page.getByRole("button",{name:"まだ分からない"}).click();await page.getByRole("button",{name:"モデルで確かめる"}).click();assert.match(await page.locator("#result").innerText(),/60 相対値/);await page.locator("#stage").screenshot({path:"lab3d-qa/03-coil-3d.png"});
 await page.getByRole("button",{name:"2D図解に戻る"}).click();assert.equal(await page.locator("#viewport canvas").count(),0);
 await page.getByRole("button",{name:"この観察室をオフライン用に準備"}).click();await page.waitForFunction(()=>document.querySelector("#offline-status").textContent.includes("準備しました"),{},{timeout:20000});
 await context.setOffline(true);await page.reload();await page.getByRole("button",{name:"まだ分からない"}).click();await page.getByRole("button",{name:"モデルで確かめる"}).click();assert.match(await page.locator("#result").innerText(),/2\.5 μT/);await page.getByRole("button",{name:"3Dで見る"}).click();await page.waitForFunction(()=>document.querySelector("#camera").hidden===false,{},{timeout:20000});
 await page.evaluate(()=>document.querySelector("canvas").dispatchEvent(new Event("webglcontextlost",{cancelable:true})));await page.waitForFunction(()=>document.querySelector("#diagram").hidden===false);assert.equal(await page.locator("#viewport canvas").count(),0);await page.setViewportSize({width:1280,height:900});await page.screenshot({path:"lab3d-qa/04-desktop-fallback.png",fullPage:true});assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);assert.equal(await page.evaluate(()=>localStorage.length),0);assert.deepEqual(errors,[]);console.log("320px, 2D, 3D, compare, offline, no storage: PASS");
}finally{await b?.close();server.kill()}
