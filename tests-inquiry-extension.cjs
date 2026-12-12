const assert=require("node:assert/strict");
const I=require("./inquiry-lab.js");
const expected={
 "coil-turns":[[20,60],[40,80]],
 "coil-current":[[20,60],[40,80]],
 "generator-speed":[[1,2],[1.5,3]],
 "solar-light":[[.25,.75],[.2,.8]],
 "charge-time":[[3*(1-Math.exp(-1)),3*(1-Math.exp(-3))],[3*(1-Math.exp(-.5)),3*(1-Math.exp(-2))]],
 "lamp-duration":[[2/.05,2/.3],[6/.05,6/.3]],
"power-voltage":[[1.5,3],[2,4]],"magnet-distance":[[20,10],[13.333333333333334,6.666666666666667]],"induction-speed":[[0.4,1.2],[0.8,1.6]],"ac-amplitude":[[1.414213562373095,2.82842712474619],[2.1213203435596424,4.242640687119285]],"coulomb-distance":[[3.5950199999999994,0.8987549999999999],[1.5977866666666667,0.39944666666666667]],"field-gap":[[3000,1500],[2000,1000]],"cap-gap":[[26.562,13.281],[17.708,8.854]],"rc-resistance":[[1,2],[1.5,3]],"rlc-frequency":[[0.07379732040017051,0.49956986435657474],[0.49956986435657474,0.10423127208685656]],"transformer-turns":[[3,6],[9,18]],"lorentz-angle":[[0,1.602176634],[0.801088317,1.602176634]]
};
assert.equal(I.ids.length,22);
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
assert.equal(pairs,136);assert.equal(Object.keys(store.entries).length,17);
I.validateStore(JSON.parse(JSON.stringify(store)));
console.log("OK: 17 non-circuit inquiry topics, 136 independent comparison pairs, diagrams and saved round compatibility");
