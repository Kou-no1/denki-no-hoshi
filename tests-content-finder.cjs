const assert=require("node:assert/strict"),fs=require("node:fs"),vm=require("node:vm");
const modules=["circuit.js","lessons.js","experiments.js","learning-nav.js","visual-kit.js","comparison-lab.js","electricity-book.js","invention-lab.js","inquiry-lab.js","research-lab.js","content-finder.js"];
const c=vm.createContext({console});
vm.runInContext(modules.map(x=>fs.readFileSync(x,"utf8")).join("\n")+"\nthis.subject={ContentFinder,Curriculum,ElectricityBook,InquiryLab,ResearchLab,InventionLab}",c);
const {ContentFinder:C,Curriculum:D,ElectricityBook:B,InquiryLab:I,ResearchLab:R,InventionLab:V}=c.subject;
const f=C.create({lessons:D.lessons,book:B,inquiry:I,research:R,invention:V}),count=f.count;
assert.equal(count,138);assert.equal(new Set(f.rows.map(x=>x.key)).size,count);
assert.equal(f.rows.filter(x=>x.source==="lesson").length,39);assert.equal(f.rows.filter(x=>x.source==="book").length,27);assert.equal(f.rows.filter(x=>x.source==="appliance").length,12);
assert.equal(f.rows.filter(x=>x.source==="inquiry").length,22);assert.equal(f.rows.filter(x=>x.source==="research").length,4);assert.equal(f.rows.filter(x=>x.source==="invention").length,11);assert.equal(f.rows.filter(x=>x.source==="worksheet").length,23);
for(const row of f.rows){
 assert.equal(f.get(row.key),row);assert(f.search(row.title).some(x=>x.key===row.key),row.key+" exact title");
 assert(!Object.hasOwn(row,"answer"));assert(!Object.hasOwn(row,"quiz"));
}
assert(f.search("でんじしゃく","g5","research").some(x=>x.key==="research:coil-turns"));
assert(f.search("でんじしゃく","g3","research").length===0);
assert(f.search("ＬＥＤ").some(x=>x.kind==="lesson"));assert(f.search("microbit").some(x=>x.source==="book"));
assert(f.search("発電","g6","inquiry").some(x=>x.id==="generator-speed"));
assert(f.search("まめでんきゅう","g3","book").some(x=>x.id==="bulb"));
assert.equal(f.search("___qa-no-result___").length,0);
let checks=0;
for(const [grade] of C.grades)for(const [kind] of C.kinds){
 const state=f.normalize({query:"",grade,kind,page:999});assert(state.page===state.pages-1);assert(state.visible.length<=C.pageSize);
 assert(state.results.every(x=>(grade==="all"||x.bands.includes(grade))&&(kind==="all"||x.kind===kind)));
 checks++;
}
const seen=[];for(let page=0;page<f.normalize({}).pages;page++)seen.push(...f.normalize({page}).visible.map(x=>x.key));
assert.deepEqual(seen,Array.from(f.rows,x=>x.key));assert.equal(seen.length,count);
assert.equal(f.normalize({query:"a".repeat(100),grade:"unknown",kind:"bad",page:-1}).query.length,80);
const html=C.page(f.normalize({query:'"><script>QA</script>'}),count);assert(!html.includes("<script>"));assert(html.includes("&lt;script&gt;"));assert(C.resultsHTML(f.normalize({query:"___qa-no-result___"})).includes("見つかりません"));
assert.equal(f.get("unknown"),null);
console.log("OK: 138 indexed entries, "+checks+" grade/type combinations, kana/width normalization, pagination, valid destinations and escaped input");
