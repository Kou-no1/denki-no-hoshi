const assert=require("node:assert/strict"),fs=require("node:fs"),vm=require("node:vm");
const mods=["circuit.js","lessons.js","experiments.js","learning-nav.js","visual-kit.js","comparison-lab.js","electricity-book.js","invention-lab.js","inquiry-lab.js","research-lab.js","classroom-lab.js"];
const c=vm.createContext({console});
vm.runInContext(mods.map(f=>fs.readFileSync(f,"utf8")).join("\n")+"\nthis.T=ClassroomLab;this.B=ElectricityBook;",c);
const {T,B}=c;
assert.equal(T.ids.length,17);assert.equal(new Set(T.ids).size,17);
assert.equal(T.stages.reduce((n,s)=>n+s.time,0),45);
let transitions=0;
for(const id of T.ids){
 const plan=T.plan(id),sheet=B.worksheetData(id),s=T.start(id);
 assert.equal(plan.sheet.id,id);assert.equal(JSON.stringify(plan.sheet.rows),JSON.stringify(sheet.rows));assert.equal(plan.stages.at(-1).end,45);
 assert(T.render(s).includes("TEACHER ONLY"));
 const project=T.mode(s,true);assert(T.valid(project));assert(!T.render(project).includes('id="tc-result"'));assert.equal(T.reveal(project,true),project);
 for(let step=0;step<5;step++){
  const moved=T.move(project,step),html=T.render(moved);
  assert(!html.includes('id="tc-result"'));assert(!html.includes("先生用の考察例を確認"));assert(!html.includes("TEACHER ONLY"));assert(!html.includes('data-action="worksheet-open"'));
  const result=T.reveal(moved,true);
  assert.equal(result.revealed,step>=2);
  if(step>=2){
   const shown=T.render(result);
   assert(shown.includes('id="tc-result"'));assert(shown.includes(B.worksheetAnswerVisual(sheet)));
   for(const row of sheet.rows)for(const cell of row)assert(shown.includes(String(cell).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;")));
   assert(!T.render(T.move(result,1)).includes('id="tc-result"'));
   assert(!T.render(T.reveal(result,false)).includes('id="tc-result"'));
   assert.equal(T.mode(T.mode(result,false),true).revealed,false);
  }
  assert.equal(T.move(moved,-1),moved);assert.equal(T.move(moved,5),moved);transitions++;
 }
 const paper=T.printPreview(s);assert(paper.includes("授業進行の目安"));assert(paper.includes(B.worksheetInputVisual(sheet)));assert(!paper.includes(B.worksheetAnswerVisual(sheet)));
}
assert.equal(transitions,85);assert.equal(T.start("unknown"),null);assert.equal(T.plan("unknown"),null);
for(const group of T.groups){assert.equal((T.catalog(group.id).match(/data-action="classroom-open"/g)||[]).length,group.ids.length)}
assert.equal((T.catalog().match(/data-action="classroom-open"/g)||[]).length,17);
console.log("OK: 17 worksheet-aligned classroom plans, 85 stage checks, separate answer reveal, teacher print and fixed 45-minute schedule");
