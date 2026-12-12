/* Backups use synthetic records only. No browser or existing learner storage. */
const fs=require("node:fs"),path=require("node:path"),vm=require("node:vm"),assert=require("node:assert/strict");
const context=vm.createContext({console});
const modules=["circuit.js","lessons.js","experiments.js","learning-nav.js","visual-kit.js","comparison-lab.js","inquiry-lab.js","electricity-book.js","invention-lab.js","research-lab.js","backup.js"];
vm.runInContext(modules.map(file=>fs.readFileSync(path.join(__dirname,file),"utf8")).join("\n")+"\nthis.subject={DenkiBackup,InquiryLab,InventionLab,ResearchLab};",context);
const {DenkiBackup:BK,InquiryLab:IQ,InventionLab:IL}=context.subject;
const clone=value=>JSON.parse(JSON.stringify(value)),prefix=BK.prefix;
const legacyKeys=["completed","albums","encyclopedia","inventions","learning-nav","course-motion"];
const time="2026-12-12T03:00:00.000Z",later="2026-12-12T03:10:00.000Z";
const storage=(initial={})=>{
 const values=new Map(Object.entries(initial));
 const result={values,writes:[],beforeSet:null,afterSet:null,
  getItem:key=>values.has(key)?values.get(key):null,
  setItem(key,value){result.writes.push([key,value]);result.beforeSet?.(key,value);values.set(key,value);result.afterSet?.(key,value)},
  removeItem(key){result.writes.push([key,null]);values.delete(key)}
 };
 return result;
};
const raw=store=>Object.fromEntries([...store.values].sort(([a],[b])=>a.localeCompare(b)));
const legacyRaw=store=>Object.fromEntries(legacyKeys.map(key=>[key,store.getItem(prefix+key)]));
const payload=records=>({appId:"denki-no-hoshi",schemaVersion:1,createdAt:time,records});
const parse=records=>BK.parse(JSON.stringify(payload(records)));
const checkpoint=(id,reason="QA 合成の記録",second=false)=>{
 let state=IQ.note(IQ.answer(IQ.measure(IQ.predict(IQ.start(id),"unsure")),"b"),reason);
 if(second){state=IQ.next(state);state=IQ.hint(state);state=IQ.predict(state,"a");state=IQ.measure(state);state=IQ.answer(state,"a");state=IQ.note(state,"QA 別の条件で確かめた記録");state=IQ.note(state,"QA 次に調べたいこと","question")}
 return state;
};
const saved=(id="switch",reason="QA 合成の記録",at=time,second=false)=>IQ.save(IQ.emptyStore(),checkpoint(id,reason,second),at);
const fixtureStore=()=>{
 let store=IQ.emptyStore();
 for(const id of IQ.ids)store=IQ.save(store,checkpoint(id,"QA "+id,true),time);
 return store;
};
const oldCircuit={name:"QA 旧回路",date:"2026/12/9",parts:[{id:"b",type:"battery",x:100,y:100,value:1.5},{id:"l",type:"bulb",x:350,y:100,value:10}],wires:[["b:a","l:a"],["b:b","l:b"]]};
const oldRecords={
 completed:{"3-1":{date:"2026-12-09",memo:"QA 以前のメモ"}},albums:[oldCircuit],
 encyclopedia:{schemaVersion:1,mastered:{battery:true}},
 inventions:IL.saveRecord(null,"streetlight",IL.start("streetlight").design,time),
 "learning-nav":{schemaVersion:1,course:"g3",last:"3-1"},"course-motion":false
};
const oldRaw=Object.fromEntries(Object.entries(oldRecords).map(([key,value])=>[prefix+key,JSON.stringify(value,null,2)]));

// A v1 file from before inquiry existed remains valid and does not create the new key.
assert.deepEqual(clone(BK.keys),[...legacyKeys,"inquiry","research"]);
assert.deepEqual(clone(parse(oldRecords).records),clone(oldRecords));
const legacy=storage({"unrelated-key":"QA leave untouched"});
const legacyPlan=BK.plan(BK.snapshot(legacy),parse(oldRecords));
assert.equal(legacyPlan.before.inquiry,0);assert.equal(legacyPlan.after.inquiry,0);assert(!Object.hasOwn(legacyPlan.changes,"inquiry"));
assert(BK.apply(legacy,legacyPlan).ok);assert.equal(legacy.getItem(prefix+"inquiry"),null);
for(const key of legacyKeys)assert.deepEqual(JSON.parse(legacy.getItem(prefix+key)),clone(oldRecords[key]),key+" legacy record");
assert.equal(legacy.getItem("unrelated-key"),"QA leave untouched");
const oldExport=BK.makeBackup(BK.snapshot(legacy),time);
assert.equal(oldExport.schemaVersion,1);assert(!Object.hasOwn(oldExport.records,"inquiry"));
assert.deepEqual(clone(BK.parse(JSON.stringify(oldExport))),clone(oldExport));

// Importing a new checkpoint preserves all six existing raw strings byte for byte.
const onlyNew=storage({...oldRaw,"unrelated-key":"QA keep"}),beforeOld=legacyRaw(onlyNew);
const twoRounds=saved("switch","QA initial and transfer",time,true);
const newPlan=BK.plan(BK.snapshot(onlyNew),parse({inquiry:twoRounds}));
assert.deepEqual(Object.keys(newPlan.changes),["inquiry"]);assert.equal(newPlan.added.inquiry,1);assert.equal(newPlan.conflicts.inquiry,0);
assert(BK.apply(onlyNew,newPlan).ok);assert.deepEqual(legacyRaw(onlyNew),beforeOld);assert.equal(onlyNew.getItem("unrelated-key"),"QA keep");
assert.deepEqual(clone(IQ.resume(JSON.parse(onlyNew.getItem(prefix+"inquiry")),"switch")),clone(twoRounds.entries.switch.state));
assert.equal(twoRounds.entries.switch.state.round,1);assert.equal(twoRounds.entries.switch.state.rounds.length,2);
const withNewExport=BK.makeBackup(BK.snapshot(onlyNew),later);
assert.equal(withNewExport.schemaVersion,1);assert.deepEqual(clone(BK.parse(JSON.stringify(withNewExport))),clone(withNewExport));
const beforeLegacyImport=onlyNew.getItem(prefix+"inquiry");
assert(BK.apply(onlyNew,BK.plan(BK.snapshot(onlyNew),parse(oldRecords))).ok);
assert.equal(onlyNew.getItem(prefix+"inquiry"),beforeLegacyImport,"old backup cannot clear new notes");

// Identical records are not conflicts. Different checkpoints with the same theme retain current data.
let current=IQ.save(saved("switch","QA current",time),checkpoint("cell-count","QA identical"),time);
let incoming=IQ.save(saved("switch","QA incoming",later),checkpoint("cell-count","QA identical"),time);
incoming=IQ.save(incoming,checkpoint("cell-connection","QA additional"),later);
const mixed=storage({...oldRaw,[prefix+"inquiry"]:JSON.stringify(current,null,2)}),mixedBefore=raw(mixed);
const merge=BK.plan(BK.snapshot(mixed),parse({inquiry:incoming}));
assert.equal(merge.before.inquiry,2);assert.equal(merge.after.inquiry,3);assert.equal(merge.added.inquiry,1);assert.equal(merge.conflicts.inquiry,1);
assert.equal(merge.conflicts.completed,0);assert.equal(merge.conflicts.inventions,0);assert.equal(merge.conflicts.settings,0);
assert.deepEqual(clone(merge.next.inquiry.entries.switch),clone(current.entries.switch));
assert.deepEqual(clone(merge.next.inquiry.entries["cell-connection"]),clone(incoming.entries["cell-connection"]));
assert.deepEqual(raw(mixed),mixedBefore,"planning is read-only");
incoming.entries["cell-connection"].state.rounds[0].reason="QA changed after planning";
assert.equal(merge.next.inquiry.entries["cell-connection"].state.rounds[0].reason,"QA additional","incoming records are cloned");
assert(BK.apply(mixed,merge).ok);assert.deepEqual(legacyRaw(mixed),beforeOld);
const repeated=BK.plan(BK.snapshot(mixed),parse({inquiry:clone(merge.next.inquiry)}));
assert.equal(Object.keys(repeated.changes).length,0);assert.equal(repeated.conflicts.inquiry,0);
const duplicateBefore=raw(mixed);assert(BK.apply(mixed,repeated).ok);assert.deepEqual(raw(mixed),duplicateBefore);

// Every allowed theme fits without removing or evicting another note.
const full=fixtureStore();assert.equal(Object.keys(full.entries).length,IQ.ids.length);
const fullTarget=storage(oldRaw),fullPlan=BK.plan(BK.snapshot(fullTarget),parse({inquiry:full}));
assert.equal(fullPlan.added.inquiry,IQ.ids.length);assert(BK.apply(fullTarget,fullPlan).ok);assert.equal(BK.summarize(BK.snapshot(fullTarget).data).inquiry,IQ.ids.length);
assert.deepEqual(legacyRaw(fullTarget),beforeOld);
const sixth=clone(full);sixth.entries.unknown=clone(full.entries.switch);
assert.throws(()=>parse({inquiry:sixth}),/inquiry/);
const summaryHTML=BK.renderSummary(merge);
assert(summaryHTML.includes("比較実験ノート 1件"));assert(summaryHTML.includes("全"+IQ.ids.length+"件まで"));
assert(BK.page(BK.summarize(BK.snapshot(fullTarget).data)).includes("保存ボタンで残した内容が対象"));
console.log("OK: v1 backup compatibility, two-round notes, current-first merge, duplicates and five-theme capacity");

// Reject a malformed whole record; never normalize away unsupported or damaged fields.
const invalid=[];
const mutate=fn=>{const value=clone(twoRounds);fn(value);invalid.push(value)};
mutate(v=>v.schemaVersion=2);
mutate(v=>v.extra=true);
mutate(v=>v.entries=[]);
mutate(v=>v.entries=null);
mutate(v=>v.entries.switch.extra=true);
mutate(v=>v.entries.switch.savedAt="2026-02-31T03:00:00.000Z");
mutate(v=>v.entries.switch.savedAt="2026-12-12");
mutate(v=>v.entries.switch.savedAt=0);
mutate(v=>v.entries.switch.state.id="cell-count");
mutate(v=>v.entries.switch.state.schemaVersion=2);
mutate(v=>v.entries.switch.state.extra="unknown");
mutate(v=>v.entries.switch.state.round=2);
mutate(v=>v.entries.switch.state.rounds.pop());
mutate(v=>v.entries.switch.state.rounds[0].prediction=null);
mutate(v=>v.entries.switch.state.rounds[0].a=2);
mutate(v=>v.entries.switch.state.rounds[0].reason="x".repeat(IQ.maxNoteChars+1));
mutate(v=>v.entries.switch.state.rounds[1].attempts=Array.from({length:IQ.maxAttempts+1},()=>({answer:"a",hintUsed:true})));
mutate(v=>v.entries.switch.state.rounds[1].hintUsed=false);
mutate(v=>v.entries.switch.state.rounds[1].evidence="b");
mutate(v=>{v.entries.constructor=v.entries.switch;delete v.entries.switch});
invalid.push(sixth,JSON.parse('{"schemaVersion":1,"entries":{"__proto__":{}}}'));
for(const [index,value] of invalid.entries()){
 const unchanged=JSON.stringify(value);
 assert.throws(()=>BK.validate("inquiry",value),/inquiry/,"strict invalid "+index);
 assert.throws(()=>parse({inquiry:value}),/inquiry/,"invalid backup "+index);
 assert.equal(JSON.stringify(value),unchanged,"validation cannot mutate malformed record "+index);
}
assert.equal(BK.validate("inquiry",twoRounds),twoRounds,"validation returns the original valid object");
const injection=saved("switch","<script>QA synthetic</script>");assert.doesNotThrow(()=>parse({inquiry:injection}));

// An unread, corrupt, future-version or unavailable key is never silently overwritten.
const unread=storage(oldRaw),unreadGuard=BK.createGuard(()=>unread);
assert.equal(unreadGuard.write("inquiry",twoRounds),false);assert.equal(unread.getItem(prefix+"inquiry"),null);assert.equal(unread.writes.length,0);
for(const damagedRaw of ["{broken-json",JSON.stringify({...clone(twoRounds),schemaVersion:2}),JSON.stringify(invalid[4])]){
 const damaged=storage({...oldRaw,[prefix+"inquiry"]:damagedRaw}),guard=BK.createGuard(()=>damaged),before=raw(damaged),fallback=IQ.emptyStore();
 assert.equal(guard.read("inquiry",fallback),fallback);assert.equal(guard.issues().inquiry,"invalid");
 assert.equal(guard.write("inquiry",twoRounds),false);assert.deepEqual(raw(damaged),before);assert.equal(damaged.writes.length,0);
 assert.throws(()=>BK.snapshot(damaged),/inquiry/);assert.deepEqual(raw(damaged),before);
 const recovery=BK.rawRecovery(damaged,time);assert.equal(recovery.raw.inquiry,damagedRaw);assert.equal(recovery.kind,"raw-recovery-not-importable");
 assert.throws(()=>BK.parse(JSON.stringify(recovery)));
 assert.deepEqual(clone(guard.read("completed",{})),clone(oldRecords.completed),"another valid key remains readable");
}
const unavailableGuard=BK.createGuard(()=>{throw Error("blocked storage")});
assert.deepEqual(clone(unavailableGuard.read("inquiry",IQ.emptyStore())),clone(IQ.emptyStore()));
assert.equal(unavailableGuard.write("inquiry",twoRounds),false);assert.equal(unavailableGuard.issues().inquiry,"invalid");
console.log("OK: strict inquiry validation, damaged/future records, raw recovery and guarded reads");

// Saving and removing a checkpoint are explicit. Failed writes leave the stored value available.
const explicit=storage({...oldRaw,[prefix+"inquiry"]:JSON.stringify(current)}),guard=BK.createGuard(()=>explicit);
const loaded=guard.read("inquiry",IQ.emptyStore()),loadedRaw=explicit.getItem(prefix+"inquiry");
assert.equal(explicit.writes.length,0);
const resumed=IQ.resume(loaded,"switch"),edited=IQ.note(resumed,"QA explicitly edited");
assert.equal(explicit.getItem(prefix+"inquiry"),loadedRaw);assert.equal(loaded.entries.switch.state.rounds[0].reason,"QA current");
const editedStore=IQ.save(loaded,edited,later);assert(guard.write("inquiry",editedStore));assert.deepEqual(legacyRaw(explicit),beforeOld);
const removed=IQ.remove(editedStore,"switch");assert(guard.write("inquiry",removed));
assert.equal(IQ.resume(JSON.parse(explicit.getItem(prefix+"inquiry")),"switch"),null);
assert.equal(Object.keys(JSON.parse(explicit.getItem(prefix+"inquiry")).entries).length,1);assert.deepEqual(legacyRaw(explicit),beforeOld);
const quota=storage({...oldRaw,[prefix+"inquiry"]:JSON.stringify(current)}),quotaGuard=BK.createGuard(()=>quota),quotaBefore=raw(quota);
quotaGuard.read("inquiry",IQ.emptyStore());quota.beforeSet=key=>{if(key===prefix+"inquiry")throw Error("quota")};
assert.equal(quotaGuard.write("inquiry",twoRounds),false);assert.equal(quotaGuard.issues().inquiry,"write");assert.deepEqual(raw(quota),quotaBefore);
quota.beforeSet=null;assert(quotaGuard.write("inquiry",twoRounds));assert.equal(quotaGuard.issues().inquiry,undefined);

// A second tab can save a new note without the first tab replacing it from an old baseline.
const tabs=storage({...oldRaw,[prefix+"inquiry"]:JSON.stringify(current)}),tabA=BK.createGuard(()=>tabs),tabB=BK.createGuard(()=>tabs);
tabA.read("inquiry",IQ.emptyStore());tabB.read("inquiry",IQ.emptyStore());
assert(tabB.write("inquiry",twoRounds));const fromB=tabs.getItem(prefix+"inquiry");
assert.equal(tabA.write("inquiry",editedStore),false);assert.equal(tabA.issues().inquiry,"conflict");assert.equal(tabs.getItem(prefix+"inquiry"),fromB);assert.deepEqual(legacyRaw(tabs),beforeOld);
const invalidWrite=storage({...oldRaw,[prefix+"inquiry"]:fromB}),invalidWriteGuard=BK.createGuard(()=>invalidWrite),validRaw=raw(invalidWrite);
invalidWriteGuard.read("inquiry",IQ.emptyStore());assert.equal(invalidWriteGuard.write("inquiry",invalid[0]),false);assert.deepEqual(raw(invalidWrite),validRaw);

// New-key changes invalidate even a legacy-only restore plan before any write happens.
const stale=storage({...oldRaw,[prefix+"inquiry"]:JSON.stringify(current)});
const stalePlan=BK.plan(BK.snapshot(stale),parse({completed:{"3-2":true}}));
stale.values.set(prefix+"inquiry",JSON.stringify(twoRounds));const staleBefore=raw(stale);
const staleResult=BK.apply(stale,stalePlan);assert.equal(staleResult.stale,true);assert.equal(staleResult.ok,false);assert.deepEqual(raw(stale),staleBefore);assert.equal(stale.writes.length,0);
console.log("OK: explicit save/remove, quota recovery, multi-tab conflicts and stale backup plans");

// A late inquiry write failure rolls earlier legacy changes back to their exact original bytes.
const restoreRecords={completed:{"3-2":true},encyclopedia:{schemaVersion:1,mastered:{motor:true}},inquiry:IQ.save(twoRounds,checkpoint("resistance","QA additional restore"),later)};
for(const existingInquiry of [null,JSON.stringify(current,null,2)]){
 const initial={...oldRaw};if(existingInquiry!==null)initial[prefix+"inquiry"]=existingInquiry;
 const failed=storage(initial),before=raw(failed),plan=BK.plan(BK.snapshot(failed),parse(restoreRecords));
 failed.beforeSet=key=>{if(key===prefix+"inquiry")throw Error("quota")};
 const result=BK.apply(failed,plan);assert.equal(result.ok,false);assert.equal(result.rollback,true);assert.deepEqual(raw(failed),before);
}
// Also cover a write that committed before an exception, including removal of a newly created key.
const committed=storage(oldRaw),committedBefore=raw(committed),committedPlan=BK.plan(BK.snapshot(committed),parse(restoreRecords));
let rejected=false;committed.afterSet=key=>{if(key===prefix+"inquiry"&&!rejected){rejected=true;throw Error("post-write failure")}};
const committedResult=BK.apply(committed,committedPlan);assert.equal(committedResult.ok,false);assert.equal(committedResult.rollback,true);assert.deepEqual(raw(committed),committedBefore);

// Rollback never overwrites a third party's intervening update.
const interrupted=storage(oldRaw),interruptedPlan=BK.plan(BK.snapshot(interrupted),parse(restoreRecords)),thirdParty=JSON.stringify({"3-4":true});
interrupted.beforeSet=key=>{if(key===prefix+"inquiry"){interrupted.values.set(prefix+"completed",thirdParty);throw Error("quota with concurrent change")}};
const interruptedResult=BK.apply(interrupted,interruptedPlan);assert.equal(interruptedResult.ok,false);assert.equal(interruptedResult.rollback,false);
assert.equal(interrupted.getItem(prefix+"completed"),thirdParty);assert.equal(interrupted.getItem(prefix+"inquiry"),null);
assert.equal(interrupted.getItem(prefix+"encyclopedia"),oldRaw[prefix+"encyclopedia"]);

// A successful restore can rebase the guard to the newly committed raw value.
const rebased=storage({...oldRaw,[prefix+"inquiry"]:JSON.stringify(current)}),rebaseGuard=BK.createGuard(()=>rebased);
rebaseGuard.read("inquiry",IQ.emptyStore());const rebasePlan=BK.plan(BK.snapshot(rebased),parse({inquiry:full}));assert(BK.apply(rebased,rebasePlan).ok);
assert.equal(rebaseGuard.write("inquiry",twoRounds),false);rebaseGuard.rebase(BK.snapshot(rebased));
const rebasedStore=JSON.parse(rebased.getItem(prefix+"inquiry"));assert(rebaseGuard.write("inquiry",IQ.save(rebasedStore,checkpoint("switch","QA after restore"),later)));
assert.equal(Object.keys(JSON.parse(rebased.getItem(prefix+"inquiry")).entries).length,IQ.ids.length);assert.deepEqual(legacyRaw(rebased),beforeOld);
console.log("OK: rollback before/after commit, concurrent-update preservation and guard rebase");
console.log("PASS: inquiry backup isolation and compatibility");

 // Separate session-draft format: restores editing state only, never via the ordinary backup.
 {
  const R=context.subject.ResearchLab;
  const drafts={inquiry:saved("switch","QA unsaved draft"),research:R.save(R.emptyStore(),R.measure(R.predict(R.start("charge-time"),"increase"),0),time),inventions:IL.saveRecord(null,"streetlight",IL.start("streetlight").design,time)};
  const d=BK.makeDraftBundle(drafts,time),json=JSON.stringify(d),parsed=BK.parseDraftBundle(json);
  assert.equal(parsed.kind,"session-drafts");assert.throws(()=>BK.parse(json));assert.throws(()=>BK.parseDraftBundle(JSON.stringify(payload(drafts))));
  const before=JSON.stringify(parsed),p=BK.planDraftBundle(parsed,{inquiry:["switch"]});
  assert.equal(p.added,2);assert.equal(p.skipped,1);assert.equal(p.counts.inquiry.skipped,1);
  assert(!Object.hasOwn(p.incoming.inquiry,"switch"));assert(p.incoming.research["charge-time"]);assert(p.incoming.inventions.streetlight);
  p.incoming.research["charge-time"].state.question="modified clone";assert.equal(JSON.stringify(parsed),before);
  for(const mutate of [x=>x.schemaVersion=2,x=>x.kind="backup",x=>x.createdAt="not a date",x=>x.extra=1,x=>x.records.completed={},x=>x.records.inquiry.entries.switch.savedAt="bad",x=>x.records.inventions.designs.streetlight.savedAt="bad",x=>x.records.research.entries["charge-time"].state.extra=true,x=>x.records={}]){const bad=clone(d);mutate(bad);assert.throws(()=>BK.parseDraftBundle(JSON.stringify(bad)))}
  const no=BK.planDraftBundle(d,{inquiry:["switch"],research:["charge-time"],inventions:["streetlight"]});assert.equal(no.added,0);assert.equal(no.skipped,3);
  assert.throws(()=>BK.makeDraftBundle({},time));assert.throws(()=>BK.parseDraftBundle("x".repeat(BK.maxChars+1)));
  console.log("OK: isolated draft archive format, strict validation, current unsaved priority, no normal backup overwrite");
 }
