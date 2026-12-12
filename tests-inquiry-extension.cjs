const assert=require("node:assert/strict");
const I=require("./inquiry-lab.js");
const expected={
 "coil-turns":[[20,60],[40,80]],
 "coil-current":[[20,60],[40,80]],
 "generator-speed":[[1,2],[1.5,3]],
 "solar-light":[[.25,.75],[.2,.8]],
 "charge-time":[[3*(1-Math.exp(-1)),3*(1-Math.exp(-3))],[3*(1-Math.exp(-.5)),3*(1-Math.exp(-2))]],
 "lamp-duration":[[2/.05,2/.3],[6/.05,6/.3]]
};
assert.equal(I.ids.length,11);
let pairs=0,store=I.emptyStore();
for(const [id,values] of Object.entries(expected)){
 const start=I.start(id);assert(start);
 for(const n of [0,1]){
  let base=start;
  if(n)base=I.next(I.answer(I.measure(I.predict(base,"unsure")),"a"));
  for(const a of [0,1])for(const b of [0,1]){
   let state=I.choose(I.choose(base,"a",a),"b",b);
   let d=I.derive(state);
   assert.equal(d.scene.circuit,false);assert.equal(d.circuits,null);assert.equal(d.cellVoltage,null);
   assert.equal(d.controlled,a!==b);
   assert(Math.abs(d.measurements.a.value-values[n][a])<1e-9);
   assert(Math.abs(d.measurements.b.value-values[n][b])<1e-9);
   const answer=values[n][a]===values[n][b]?"same":values[n][a]>values[n][b]?"a":"b";
   assert.equal(d.winner,answer);
   for(const k of ["a","b"])assert(I.diagram(d.scene,state.rounds[n][k]).includes(d.scene.options[state.rounds[n][k]]));
   state=I.answer(I.measure(I.predict(state,"unsure")),answer);
   assert.equal(I.derive(state).evidenceCorrect,true);
   if(n)store=I.save(store,state,"2026-12-12T04:00:00.000Z");
   pairs++;
  }
 }
}
assert.equal(pairs,48);assert.equal(Object.keys(store.entries).length,6);
I.validateStore(JSON.parse(JSON.stringify(store)));
console.log("OK: 6 new inquiry topics, 48 independent comparison pairs, diagrams and saved round compatibility");
