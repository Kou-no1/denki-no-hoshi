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
 console.log("OK: canonical-only share, stripped URL, cancellation, clipboard and manual fallback");
}
run().catch(e=>{console.error(e);process.exitCode=1});
