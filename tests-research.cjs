const assert=require("node:assert/strict"),fs=require("node:fs"),vm=require("node:vm");
const R=require("./research-lab.js"),clone=x=>JSON.parse(JSON.stringify(x));
const expected={"coil-turns":[10,20,40,60,80],"generator-speed":[0,.5,1,2,3],"solar-light":[0,.25,.5,.75,1],"charge-time":[0,1,2,4,8].map(t=>3*(1-Math.exp(-t/2)))};
let count=0;
for(const id of R.ids){
 const initial=R.start(id);assert.equal(R.measure(initial,0),initial);assert(R.derive(initial).rows.every(r=>r.value===null));
 for(let mask=0;mask<32;mask++){
  let s=initial;for(let i=0;i<5;i++)if(s.choices.includes(i)!==!!(mask&(1<<i)))s=R.toggle(s,i);
  const before=JSON.stringify(s),n=s.choices.length;
  s=R.predict(s,"unsure");
  if(n<3){assert.equal(JSON.stringify(s),before);continue}
  for(const i of [...s.choices].reverse()){
   const old=s;s=R.measure(s,i);assert.notEqual(s,old);assert.equal(R.measure(s,i),s);assert.equal(R.toggle(s,i),s);assert.equal(R.predict(s,"increase"),s);
   for(const row of R.derive(s).rows)assert(row.value===null||Math.abs(row.value-expected[id][row.i])<1e-9);
   count++;
  }
  assert(R.derive(s).complete);assert.equal(R.derive(s).rows.length,n);
 }
}
assert.equal(count,220);
const time="2026-12-12T06:00:00.000Z",s=R.note(R.measure(R.predict(R.start("coil-turns"),"increase"),0),"question","<script>QA</script>");
const store=R.save(R.emptyStore(),s,time);assert.deepEqual(R.resume(store,s.id),s);assert.equal(Object.keys(R.remove(store,s.id).entries).length,0);
assert(!R.render(s).includes("<script>QA</script>"));assert(R.printPreview(s).includes("未測定"));assert(R.printPreview(s).includes("実物の観察欄"));
for(const mutate of [x=>x.schemaVersion=9,x=>x.choices=[0,0,2],x=>x.measured=[3],x=>x.prediction=null,x=>x.question="x".repeat(161),x=>x.extra=true]){const bad=clone(s);mutate(bad);assert.throws(()=>R.validateState(bad))}
const context=vm.createContext({console});
const mods=["circuit.js","lessons.js","experiments.js","learning-nav.js","visual-kit.js","comparison-lab.js","electricity-book.js","invention-lab.js","inquiry-lab.js","research-lab.js","backup.js"];
vm.runInContext(mods.map(f=>fs.readFileSync(f,"utf8")).join("\n")+"\nthis.B=DenkiBackup;",context);
const B=context.B,prefix=B.prefix,old={completed:{"3-1":true}},oldRaw=JSON.stringify(old.completed,null,2);
const map=new Map([[prefix+"completed",oldRaw]]);
const storage={getItem:k=>map.has(k)?map.get(k):null,setItem:(k,v)=>map.set(k,v),removeItem:k=>map.delete(k)};
const payload=records=>JSON.stringify({appId:"denki-no-hoshi",schemaVersion:1,createdAt:time,records});
const current=B.snapshot(storage),plan=B.plan(current,B.parse(payload({research:store})));assert.equal(plan.added.research,1);assert(B.apply(storage,plan).ok);assert.equal(storage.getItem(prefix+"completed"),oldRaw);
const raw=storage.getItem(prefix+"research");
const conflict=R.save(R.emptyStore(),R.note(s,"question","another"),time);
const merge=B.plan(B.snapshot(storage),B.parse(payload({research:conflict})));assert.equal(merge.conflicts.research,1);assert(B.apply(storage,merge).ok);assert.equal(storage.getItem(prefix+"research"),raw);
assert(B.apply(storage,B.plan(B.snapshot(storage),B.parse(payload(old)))).ok);assert.equal(storage.getItem(prefix+"research"),raw);
const guard=B.createGuard(()=>storage);guard.read("research",R.emptyStore());storage.setItem(prefix+"research",JSON.stringify(conflict));assert(!guard.write("research",store));assert.equal(storage.getItem(prefix+"research"),JSON.stringify(conflict));
storage.setItem(prefix+"research",'{broken');const broken=B.createGuard(()=>storage);broken.read("research",R.emptyStore());assert(!broken.write("research",store));assert.equal(storage.getItem(prefix+"research"),'{broken');
console.log("OK: 64 valid research plans, 220 sequential measurements, strict validation, model/real print separation and non-destructive backup");
