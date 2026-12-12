const assert=require("node:assert/strict");
const I=require("./inquiry-lab.js");
const clone=x=>JSON.parse(JSON.stringify(x));
let cases=0;
for(const id of ["charge-time","lamp-duration"]){
 for(let n=0;n<2;n++){
  let base=I.start(id);
  assert.equal(I.observationConfig(I.derive(base)),null);
  if(n)base=I.next(I.answer(I.measure(I.predict(base,"unsure")),"a"));
  for(const a of [0,1])for(const b of [0,1]){
   const unmeasured=I.choose(I.choose(base,"a",a),"b",b);
   assert.equal(I.observationConfig(I.derive(unmeasured)),null);
   const state=I.measure(I.predict(unmeasured,"unsure")),before=JSON.stringify(state),d=I.derive(state),config=I.observationConfig(d),start=I.observationFrame(config,0);
   assert(config.maxTime>0);
   assert.equal(I.observationFrame(config,NaN),null);
   assert.deepEqual(I.observationFrame(config,-1),start);
   for(const track of config.tracks){
    const s=start.tracks.find(t=>t.side===track.side);
    assert.equal(s.ended,false);
    assert.equal(s.value,id==="charge-time"?0:track.energy);
    const at=I.observationFrame(config,track.end).tracks.find(t=>t.side===track.side);
    assert.equal(at.ended,true);
    assert.equal(at.value,id==="charge-time"?d.measurements[track.side].value:0);
    const half=I.observationFrame(config,track.end/2).tracks.find(t=>t.side===track.side);
    const expected=id==="charge-time"?3*(1-Math.exp(-track.end/4)):track.energy/2;
    assert(Math.abs(half.value-expected)<1e-9);
    assert.equal(half.ended,false);
   }
   for(let i=0;i<=100;i++){
    const frame=I.observationFrame(config,config.maxTime*i/100);
    assert(frame.tracks.every(t=>Number.isFinite(t.value)&&t.fraction>=0&&t.fraction<=1));
   }
   assert.equal(JSON.stringify(state),before);
   const end=I.observationFrame(config,config.maxTime);
   assert(end.tracks.every(t=>t.ended));
   assert.deepEqual(I.observationFrame(config,config.maxTime+1),end);
   cases++;
  }
 }
}
assert.equal(cases,16);
for(const id of ["coil-turns","coil-current","generator-speed","solar-light","charge-time"]){
 const s=I.scene(id,0),a=I.diagram(s,0),b=I.diagram(s,1);
 assert.notEqual(a,b,id+" visible input diagram");
 const attribute={"coil-turns":"data-iq-coil-turns","coil-current":"data-iq-current-setting","generator-speed":"data-iq-crank-setting","solar-light":"data-iq-light-setting","charge-time":"data-iq-charge-setting"}[id];
 assert(a.includes(attribute)&&b.includes(attribute));
}
console.log("OK: 16 two-round playback condition pairs, exact boundaries, 1616 timeline frames and input diagrams");
