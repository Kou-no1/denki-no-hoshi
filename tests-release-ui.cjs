const assert=require("node:assert/strict"),R=require("./release-ui.js");
async function run(){
 const url=R.canonical;
 for(const href of [url,url+"?source=private#answer",url+"index.html?other=note"]){assert.equal(R.publicURL(href),url);assert.deepEqual(R.shareData(href),{title:"でんきのほし｜まなびたね",url})}
 for(const href of ["","http://manabitane.jp/denki-no-hoshi/","https://manabitane.jp.evil.invalid/denki-no-hoshi/","https://manabitane.jp/other/","http://localhost/denki-no-hoshi/","https://user@manabitane.jp/denki-no-hoshi/"]){assert.equal(R.publicURL(href),null);assert.equal(R.shareButton(href),"");assert.equal(await R.share(href,{share(){throw Error("must not call")}}),"unavailable")}
 let count=0,copy=0;const nav={share:async data=>{assert.equal(data.url,url);count++},clipboard:{writeText:async data=>{assert.equal(data,url);copy++}}};
 assert.equal(await R.share(url,nav),"shared");assert.equal(count,1);assert.equal(copy,0);
 assert.equal(await R.share(url,{...nav,share:async()=>{const e=Error("cancel");e.name="AbortError";throw e}}),"cancelled");assert.equal(copy,0);
 assert.equal(await R.share(url,{...nav,canShare:()=>false}),"copied");assert.equal(copy,1);
 assert.equal(await R.share(url,{...nav,share:async()=>{throw Error("unsupported")}}),"copied");
 assert.equal(await R.share(url,{clipboard:{writeText:async()=>{throw Error("blocked")}}}),"manual");
 assert.equal(await R.share(url,{}),"manual");
 assert(R.support(url).includes('data-action="share-material"'));assert(!R.support("http://localhost").includes('data-action="share-material"'));assert(!R.support(url).includes("data-draft-preview"));assert(R.support(url).includes("data-action=\"asset-review\""));

 const data={inquiry:[{id:"switch",title:"<script>QA</script>",saved:true,dirty:true,progress:"1 / 2 回",note:"PRIVATE DO NOT RENDER"},{id:"cell-count",title:"Saved",saved:true,dirty:false},{id:"empty",title:"Empty",saved:false,dirty:false}],research:[{id:"charge-time",title:"研究",saved:false,dirty:true}],invention:[{id:"eco-light",title:"発明",saved:true,dirty:false}]};
 const before=JSON.stringify(data),d=R.workIndex(data);assert.equal(d.saved,3);assert.equal(d.dirty,2);assert.equal(d.total,4);assert.equal(d.groups[0].items[0].id,"switch");
 const html=R.workPage(data);assert(html.includes("&lt;script&gt;QA&lt;/script&gt;"));assert(!html.includes("<script>"));assert(!html.includes("PRIVATE DO NOT RENDER"));assert(!html.includes('data-work-id="empty"'));assert(html.includes('data-action="inquiry-open"'));assert(html.includes('data-action="research-open"'));assert(html.includes('data-action="invent-open"'));
 assert.equal(JSON.stringify(data),before);assert.equal(R.pendingWork({}),"");assert(R.pendingWork(data).includes("未保存の編集が 2 件"));assert(R.workEntry(data).includes("保存済み 3件"));assert.equal(R.workIndex({}).total,0);
 console.log("OK: canonical-only share, cancel/fallback, local record index, escaped labels, no memo disclosure or mutation");
}
run().catch(e=>{console.error(e);process.exitCode=1});
