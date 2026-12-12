const assert=require("node:assert/strict");
const Circuit=require("./circuit.js"),Comparison=require("./comparison-lab.js"),Inquiry=require("./inquiry-lab.js");
const copy=v=>JSON.parse(JSON.stringify(v));
const near=(actual,expected,message)=>assert(Math.abs(actual-expected)<1e-7,message+": "+actual+" / "+expected);
const freeze=value=>{if(value&&typeof value==="object"){Object.freeze(value);Object.values(value).forEach(freeze)}return value};
// Independent series/parallel formulas, deliberately not derived from the solver's graph.
function expected(id,choice,voltage){
 let current,resistance=10;
 if(id==="switch")current=choice?voltage/(10+.15+.02):0;
 if(id==="cell-count")current=choice?2*voltage/(10+.30):voltage/(10+.15);
 if(id==="cell-connection")current=choice?voltage/(10+.075):2*voltage/(10+.30);
 if(id==="bulb-connection")current=choice?voltage/(10+.30):voltage/(20+.15);
 if(id==="resistance"){resistance=choice?20:10;current=voltage/(resistance+.15)}
 return {current,voltage:current*resistance,power:current*current*resistance};
}
function measured(id="switch",prediction="unsure"){return Inquiry.measure(Inquiry.predict(Inquiry.start(id),prediction))}
function transfer(id){const first=measured(id);return Inquiry.next(Inquiry.answer(first,Inquiry.derive(first).winner))}
let numericalCases=0;
for(const id of Comparison.scenes.map(s=>s.id))for(const voltage of [1.5,1.2]){
 for(const choice of [0,1]){
  const model=Comparison.measure(id,choice,Circuit,{cellVoltage:voltage}),formula=expected(id,choice,voltage);
  for(const field of ["current","voltage","power"])near(model[field],formula[field],id+" "+choice+" "+voltage+" "+field);
  assert.equal(model.warning,"");
  const built=Comparison.build(id,choice,{cellVoltage:voltage});
  assert(built.parts.filter(p=>p.type==="battery").every(p=>p.value===voltage));
  const diagram=Comparison.diagram(id,choice,true,model,{cellVoltage:voltage});
  assert(diagram.includes(voltage+" V"));
  if(voltage===1.2)assert(!diagram.includes("1.5 V"));
  if(voltage===1.5)assert.deepEqual(model,Comparison.measure(id,choice,Circuit));
 }
 for(const a of [0,1])for(const b of [0,1]){
  let state=voltage===1.5?Inquiry.start(id):transfer(id);
  state=Inquiry.choose(Inquiry.choose(state,"a",a),"b",b);
  const derived=Inquiry.derive(state),key=derived.scene.key,left=expected(id,a,voltage),right=expected(id,b,voltage);
  const winner=left[key]===right[key]?"same":left[key]>right[key]?"a":"b";
  assert.equal(derived.winner,winner);assert.equal(derived.controlled,a!==b);assert.equal(derived.cellVoltage,voltage);
  near(derived.measurements.a[key],left[key],id+" A canonical");near(derived.measurements.b[key],right[key],id+" B canonical");
  state=Inquiry.answer(Inquiry.measure(Inquiry.predict(state,"unsure")),winner);
  const checked=Inquiry.derive(state);assert.equal(checked.predictionCorrect,null);assert.equal(checked.evidenceCorrect,true);
  assert.equal(checked.firstEvidenceCorrect,true);assert.equal(checked.independentEvidence,true);
  numericalCases++;
 }
}
assert.equal(numericalCases,40);
assert.equal(Comparison.build("switch",0,{cellVoltage:3}),null);
assert.equal(Comparison.build("switch",0,{cellVoltage:"1.2"}),null);
assert.equal(Comparison.build("switch",0,{extra:true}),null);
assert.equal(Comparison.build("switch",0,null),null);
assert.equal(Comparison.diagram("switch",0,false,null,{cellVoltage:99}),"");
assert.equal(Inquiry.start("unknown"),null);

const initial=freeze(Inquiry.start("switch"));
assert.equal(Inquiry.measure(initial),initial,"measurement requires a prediction or unsure");
assert.equal(Inquiry.answer(initial,"b"),initial,"evidence cannot be checked before observation");
assert.equal(Inquiry.next(initial),initial,"cannot skip first observation");
assert.equal(Inquiry.predict(initial,"invented"),initial);
assert.equal(Inquiry.choose(initial,"c",1),initial);
assert.equal(Inquiry.choose(initial,"a",2),initial);
let state=Inquiry.predict(initial,"a");
assert.equal(initial.rounds[0].prediction,null,"all editing is immutable");
assert.equal(Inquiry.progress(state).stage,"observe");
state=Inquiry.measure(state);
assert.equal(Inquiry.progress(state).stage,"explain");
assert.equal(Inquiry.derive(state).predictionCorrect,false,"a wrong prediction never blocks measurement");
assert.equal(Inquiry.predict(state,"b"),state,"prediction is fixed after measurement");
assert.equal(Inquiry.next(state),state,"reading the evidence is a distinct action");
state=Inquiry.answer(state,"a");
assert.equal(Inquiry.derive(state).evidenceCorrect,false);
assert.equal(Inquiry.derive(state).firstEvidenceCorrect,false);
const afterWrong=Inquiry.next(state);
assert.equal(afterWrong.round,1,"an explanation and a retry remain available without a pass/fail gate");
state=Inquiry.answer(state,"b");
assert.equal(Inquiry.derive(state).evidenceCorrect,true);
assert.equal(Inquiry.derive(state).independentEvidence,false,"a revised answer is not counted as first independent evidence");
assert.equal(state.rounds[0].attempts.length,2);
assert.equal(Inquiry.answer(state,"b"),state,"repeated clicks don't inflate attempts");
state=Inquiry.hint(state);
assert.equal(Inquiry.derive(state).supportUsed,true);
state=Inquiry.note(state,"電流の通り道が輪になったから。");
state=Inquiry.note(state,"別の電池なら？","question");
state=Inquiry.next(state);
assert.equal(state.round,1);assert.equal(state.rounds[0].reason,"電流の通り道が輪になったから。");
assert.equal(state.rounds[0].question,"別の電池なら？");
assert.deepEqual([state.rounds[1].a,state.rounds[1].b],[1,0]);
assert.equal(state.rounds[1].hintUsed,false,"support in the first round is not automatically applied to the second");
assert.equal(Inquiry.derive(state).cellVoltage,1.2);
state=Inquiry.answer(Inquiry.measure(Inquiry.predict(state,"a")),"a");
assert.equal(Inquiry.progress(state).completed,true);assert.equal(Inquiry.progress(state).checkedRounds,2);
assert.equal(Inquiry.derive(state).independentEvidence,true,"this property is explicitly per current round");
assert.equal(Inquiry.derive(state,0).cellVoltage,1.5,"the first round can be recomputed for printing without altering saved state");
assert.equal(Inquiry.derive(state,0).firstEvidenceCorrect,false);
assert.equal(Inquiry.derive(state,0).independentEvidence,false);
assert.equal(state.round,1);
assert.throws(()=>Inquiry.derive(initial,1),"the next round is not displayed before it is opened");
assert.throws(()=>Inquiry.derive(state,2));
assert.equal(Inquiry.next(state),state);
assert.deepEqual(Inquiry.restart(state),Inquiry.start("switch"));

let supported=Inquiry.hint(measured("resistance"));
supported=Inquiry.answer(supported,Inquiry.derive(supported).winner);
assert.equal(Inquiry.derive(supported).independentEvidence,false);
assert.equal(supported.rounds[0].attempts[0].hintUsed,true);
supported=Inquiry.choose(supported,"a",1);
assert.equal(supported.rounds[0].prediction,null);assert.equal(supported.rounds[0].measured,false);
assert.equal(supported.rounds[0].evidence,null);assert.deepEqual(supported.rounds[0].attempts,[]);
assert.equal(supported.rounds[0].hintUsed,true,"changing conditions must not erase previously seen support");
assert.equal(Inquiry.derive(supported).controlled,false);
supported=Inquiry.answer(Inquiry.measure(Inquiry.predict(supported,"same")),"same");
assert.equal(Inquiry.derive(supported).evidenceCorrect,true);
assert.equal(Inquiry.derive(supported).independentEvidence,false);
const largeNote=Inquiry.note(initial,"x".repeat(1001));
assert.equal(largeNote.rounds[0].reason.length,1000);
assert.equal(Inquiry.note(initial,null),initial);assert.equal(Inquiry.note(initial,"x","unknown"),initial);
let capped=measured();
for(let i=0;i<Inquiry.maxAttempts+3;i++)capped=Inquiry.answer(capped,i%2?"a":"b");
assert.equal(capped.rounds[0].attempts.length,Inquiry.maxAttempts);

const stamp="2026-12-12T03:00:00.000Z",empty=freeze(Inquiry.emptyStore());
const saved=Inquiry.save(empty,state,stamp);
assert.deepEqual(empty,{schemaVersion:1,entries:{}});assert.equal(Inquiry.validateStore(saved),saved);
const restored=Inquiry.resume(saved,"switch");assert.deepEqual(restored,state);assert.notEqual(restored,state);
restored.rounds[1].reason="別のコピー";assert.notEqual(restored.rounds[1].reason,saved.entries.switch.state.rounds[1].reason);
const storedTwice=Inquiry.save(saved,Inquiry.start("resistance"),stamp);
assert.equal(Object.keys(storedTwice.entries).length,2);assert.equal(Object.keys(saved.entries).length,1);
assert.equal(Inquiry.resume(saved,"constructor"),null);assert.equal(Inquiry.resume(saved,"__proto__"),null);
assert.deepEqual(Inquiry.remove(saved,"switch"),Inquiry.emptyStore());assert.equal(Object.keys(saved.entries).length,1);
assert.deepEqual(Inquiry.remove(saved,"unknown"),saved);
const invalidStates=[
 s=>s.schemaVersion=2,s=>s.extra=1,s=>delete s.rounds,s=>s.id="__proto__",s=>s.round=2,
 s=>s.rounds.pop(),s=>s.rounds[0].a="0",s=>s.rounds[0].b=NaN,s=>s.rounds[0].measured=true,
 s=>s.rounds[0].evidence="b",s=>s.rounds[0].prediction="skip",s=>s.rounds[0].hintUsed=1,
 s=>s.rounds[0].reason="x".repeat(1001),s=>s.rounds[0].question={},s=>s.rounds[1].prediction="a",
 s=>s.round=1,s=>s.rounds[0].attempts=[{answer:"a",hintUsed:false}],
 s=>s.rounds[0].abilityId="invented"
];
for(const mutate of invalidStates){const bad=Inquiry.start("switch");mutate(bad);assert.throws(()=>Inquiry.validateState(bad))}
const malformed=copy(state);malformed.rounds[1].attempts[0].answer="b";assert.throws(()=>Inquiry.validateState(malformed),"last evidence and attempt must agree");
const forgottenHint=copy(supported);forgottenHint.rounds[0].hintUsed=false;assert.throws(()=>Inquiry.validateState(forgottenHint));
const backwardsHint=copy(state);backwardsHint.rounds[0].attempts[0].hintUsed=true;backwardsHint.rounds[0].attempts[1].hintUsed=false;assert.throws(()=>Inquiry.validateState(backwardsHint));
const customProto=Object.assign(Object.create({inherited:true}),Inquiry.emptyStore());assert.throws(()=>Inquiry.validateStore(customProto));
for(const mutate of [
 b=>b.schemaVersion=2,b=>b.extra=1,b=>b.entries.switch.state.id="resistance",b=>b.entries.switch.savedAt="2026-02-30T03:00:00.000Z",
 b=>b.entries.switch.savedAt="today",b=>b.entries.switch.updatedAt=stamp,b=>b.entries.unknown=b.entries.switch,
 b=>b.entries.switch.state.rounds[1].measurements={power:100},b=>b.entries=[]
]){const bad=copy(saved);mutate(bad);assert.throws(()=>Inquiry.validateStore(bad));}
assert.throws(()=>Inquiry.validateStore(JSON.parse('{"schemaVersion":1,"entries":{"__proto__":{}}}')));
assert.throws(()=>Inquiry.save(Inquiry.emptyStore(),state,"2026-12-12"));
assert.throws(()=>Inquiry.validateState(null));assert.throws(()=>Inquiry.validateStore(null));
console.log("OK: inquiry 5 themes × 2 source voltages × 4 condition pairs; independent formulas, canonical labels, two-round transitions, support provenance and strict immutable storage");
