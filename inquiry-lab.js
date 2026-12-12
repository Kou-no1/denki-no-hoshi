/* Guided comparisons share one circuit model. No storage, grading diagnosis or network. */
const InquiryLab=(function inquiryFactory(){
 const comparison=typeof ComparisonLab!=="undefined"?ComparisonLab:require("./comparison-lab.js");
 const solver=typeof Circuit!=="undefined"?Circuit:require("./circuit.js");
 const ids=comparison.scenes.map(s=>s.id),choices=["a","b","same"],predictions=[...choices,"unsure"];
 const maxAttempts=12,maxNoteChars=1000;
 const own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
 const clone=v=>JSON.parse(JSON.stringify(v));
 const check=(ok,message)=>{if(!ok)throw Error("実験ノートの保存形式を確認してください："+message)};
 function plain(v){
  if(!v||typeof v!=="object"||Array.isArray(v))return false;
  const p=Object.getPrototypeOf(v);
  return p===null||p===Object.prototype||(Object.getPrototypeOf(p)===null&&own(p,"constructor")&&typeof p.constructor==="function"&&p.constructor.name==="Object");
 }
 const fields=(v,keys)=>plain(v)&&Object.keys(v).length===keys.length&&keys.every(k=>own(v,k));
 const roundFields=["a","b","prediction","measured","evidence","attempts","hintUsed","reason","question"];
 const freshRound=n=>({a:n===0?0:1,b:n===0?1:0,prediction:null,measured:false,evidence:null,attempts:[],hintUsed:false,reason:"",question:""});
 function validateRound(r){
  check(fields(r,roundFields),"活動の項目");
  check([0,1].includes(r.a)&&[0,1].includes(r.b),"比較する条件");
  check(r.prediction===null||predictions.includes(r.prediction),"予想");
  check(typeof r.measured==="boolean"&&typeof r.hintUsed==="boolean","測定・支援の記録");
  check(r.evidence===null||choices.includes(r.evidence),"根拠");
  check(Array.isArray(r.attempts)&&r.attempts.length<=maxAttempts,"確かめた回数");
  check(typeof r.reason==="string"&&r.reason.length<=maxNoteChars&&typeof r.question==="string"&&r.question.length<=maxNoteChars,"記入した文");
  check(!r.measured||r.prediction!==null,"測定前の予想");
  check(r.measured||(!r.attempts.length&&r.evidence===null),"測定前の根拠");
  let supported=false;
  for(const attempt of r.attempts){
   check(fields(attempt,["answer","hintUsed"])&&choices.includes(attempt.answer)&&typeof attempt.hintUsed==="boolean","根拠の履歴");
   check(!supported||attempt.hintUsed,"支援の履歴");
   supported=supported||attempt.hintUsed;
  }
  check(!supported||r.hintUsed,"支援の状態");
  check(r.attempts.length?r.evidence===r.attempts.at(-1).answer:r.evidence===null,"根拠と履歴の一致");
  return r;
 }
 function validateState(state){
  check(fields(state,["schemaVersion","id","round","rounds"])&&state.schemaVersion===1&&ids.includes(state.id),"活動の版・ID");
  check([0,1].includes(state.round)&&Array.isArray(state.rounds)&&state.rounds.length===2,"活動の順序");
  state.rounds.forEach(validateRound);
  if(state.round===0){
   const r=state.rounds[1],f=freshRound(1);
   check(roundFields.every(k=>k==="attempts"?r.attempts.length===0:r[k]===f[k]),"未実施の活動");
  }else check(state.rounds[0].measured&&state.rounds[0].attempts.length>0,"最初の活動の記録");
  return state;
 }
 function start(id){return ids.includes(id)?{schemaVersion:1,id,round:0,rounds:[freshRound(0),freshRound(1)]}:null}
 function update(state,fn){
  validateState(state);
  const next=clone(state),r=next.rounds[next.round];
  if(fn(r,next)===false)return state;
  return validateState(next);
 }
 function choose(state,side,choice){
  return update(state,r=>{
   if(!["a","b"].includes(side)||![0,1].includes(choice)||r[side]===choice)return false;
   r[side]=choice;r.prediction=null;r.measured=false;r.evidence=null;r.attempts=[];
   // A hint already seen remains part of the current activity's support history.
  });
 }
 function predict(state,value){
  return update(state,r=>{if(r.measured||!predictions.includes(value)||r.prediction===value)return false;r.prediction=value});
 }
 function measure(state){return update(state,r=>{if(r.measured||r.prediction===null)return false;r.measured=true})}
 function answer(state,value){
  return update(state,r=>{
   if(!r.measured||!choices.includes(value)||r.attempts.length>=maxAttempts)return false;
   const last=r.attempts.at(-1);if(last?.answer===value&&last.hintUsed===r.hintUsed)return false;
   r.evidence=value;r.attempts.push({answer:value,hintUsed:r.hintUsed});
  });
 }
 function hint(state){return update(state,r=>{if(r.hintUsed)return false;r.hintUsed=true})}
 function note(state,text,field="reason"){
  return update(state,r=>{if(!["reason","question"].includes(field)||typeof text!=="string")return false;const value=text.slice(0,maxNoteChars);if(r[field]===value)return false;r[field]=value});
 }
 function next(state){
  return update(state,(r,s)=>{if(s.round!==0||!r.measured||!r.attempts.length)return false;s.round=1});
 }
 function restart(state){validateState(state);return start(state.id)}
 function progress(state){
  validateState(state);const current=state.rounds[state.round],checkedRounds=state.rounds.filter(r=>r.measured&&r.attempts.length>0).length;
  return {round:state.round,totalRounds:2,checkedRounds,completed:state.round===1&&checkedRounds===2,stage:current.attempts.length?"complete":current.measured?"explain":current.prediction!==null?"observe":"predict"};
 }
 function derive(state,roundIndex=state?.round){
  validateState(state);
  check([0,1].includes(roundIndex)&&roundIndex<=state.round,"表示する活動");
  const scene=comparison.scene(state.id),current=state.rounds[roundIndex],cellVoltage=roundIndex===0?1.5:1.2,settings={cellVoltage};
  const circuits={a:comparison.build(state.id,current.a,settings),b:comparison.build(state.id,current.b,settings)};
  const measurements={a:comparison.measure(state.id,current.a,solver,settings),b:comparison.measure(state.id,current.b,solver,settings)};
  const difference=measurements.a[scene.key]-measurements.b[scene.key],winner=Math.abs(difference)<1e-7?"same":difference>0?"a":"b";
  const first=current.attempts[0];
  return {scene,current,cellVoltage,settings,circuits,measurements,winner,controlled:current.a!==current.b,
   predictionCorrect:current.prediction===null||current.prediction==="unsure"?null:current.prediction===winner,
   evidenceCorrect:current.evidence===null?null:current.evidence===winner,
   firstEvidenceCorrect:first?first.answer===winner:null,supportUsed:current.hintUsed,
   independentEvidence:!!first&&first.answer===winner&&current.attempts.length===1&&!current.hintUsed,
   ...progress(state),round:roundIndex,stage:current.attempts.length?"complete":current.measured?"explain":current.prediction!==null?"observe":"predict"};
 }
 const emptyStore=()=>({schemaVersion:1,entries:{}});
 function validDate(value){
  return typeof value==="string"&&/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/.test(value)&&Number.isFinite(Date.parse(value))&&new Date(value).toISOString()===value;
 }
 function validateStore(store){
  check(fields(store,["schemaVersion","entries"])&&store.schemaVersion===1&&plain(store.entries),"ノートの版・一覧");
  check(Object.keys(store.entries).length<=ids.length,"ノートの件数");
  for(const [id,entry] of Object.entries(store.entries)){
   check(ids.includes(id)&&fields(entry,["state","savedAt"]),"ノートのID・項目");
   validateState(entry.state);check(entry.state.id===id&&validDate(entry.savedAt),"ノートのID・保存日時");
  }
  return store;
 }
 function save(store,state,savedAt){
  validateStore(store);validateState(state);check(validDate(savedAt),"保存日時");
  const result=clone(store);result.entries[state.id]={state:clone(state),savedAt};return validateStore(result);
 }
 function resume(store,id){validateStore(store);return own(store.entries,id)?clone(store.entries[id].state):null}
 function remove(store,id){validateStore(store);const result=clone(store);if(ids.includes(id))delete result.entries[id];return result}
 return {ids,maxAttempts,maxNoteChars,start,choose,predict,measure,answer,hint,note,next,restart,derive,progress,validateState,emptyStore,validateStore,save,resume,remove};
})();
if(typeof module!=="undefined")module.exports=InquiryLab;
