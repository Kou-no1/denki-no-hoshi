/* Guided comparisons share one circuit model. No storage, grading diagnosis or network. */
const InquiryLab=(function inquiryFactory(){
 const comparison=typeof ComparisonLab!=="undefined"?ComparisonLab:require("./comparison-lab.js");
 const solver=typeof Circuit!=="undefined"?Circuit:require("./circuit.js");

 const experiments=typeof Experiments!=="undefined"?Experiments:require("./experiments.js");
 const extraScenes=[{"id":"coil-turns","course":"g5","title":"コイルをたくさん巻くと？","variable":"コイルの巻き数","experiment":"coil","related":"5-1","metric":"磁力の目安","unit":"相対値","options":[["40回","120回"],["80回","160回"]],"inputs":[[{"n":40},{"n":120}],[{"n":80},{"n":160}]],"fixed":["電流0.5 A・同じ形のモデル","電流0.5 A・同じ形のモデル"],"context":["40回と120回","80回と160回"],"explain":"同じ電流なら、このモデルでは巻き数が多いほど磁力の目安が大きくなる。実物では鉄心・形・距離にも左右される。","intro":"先生が選んだコイル、鉄心、鉄クリップ、低電圧電源と計器。","art":"coil"},{"id":"coil-current","course":"g5","title":"電流を大きくすると？","variable":"コイルを流れる電流","experiment":"coilCurrent","related":"5-2","metric":"磁力の目安","unit":"相対値","options":[["0.2 A","0.6 A"],["0.4 A","0.8 A"]],"inputs":[[{"i":0.2},{"i":0.6}],[{"i":0.4},{"i":0.8}]],"fixed":["巻き数100回・同じ形のモデル","巻き数100回・同じ形のモデル"],"context":["0.2 Aと0.6 A","0.4 Aと0.8 A"],"explain":"巻き数が同じなら、このモデルでは電流が大きいほど磁力の目安が大きくなる。実物では定格を超えないようにする。","intro":"先生が選んだコイル、鉄心、鉄クリップ、低電圧電源と計器。","art":"coil"},{"id":"generator-speed","course":"g6","title":"発電機を速く回すと？","variable":"発電機を回す速さ","experiment":"generator","related":"6-1","metric":"無負荷の電圧","unit":"V","options":[["60回/分","120回/分"],["90回/分","180回/分"]],"inputs":[[{"rpm":60},{"rpm":120}],[{"rpm":90},{"rpm":180}]],"fixed":["同じ発電機・無負荷モデル","同じ発電機・無負荷モデル"],"context":["60回/分と120回/分","90回/分と180回/分"],"explain":"このモデルでは回す速さが2倍になると無負荷電圧も2倍。電圧だけでは発電した電力量は分からない。","intro":"先生が指定した手回し発電機と適合する測定器。","art":"generator"},{"id":"solar-light","course":"g6","title":"光の強さを変えると？","variable":"光の強さ","experiment":"solar","related":"6-2","metric":"発電電力","unit":"W","options":[["25%","75%"],["20%","80%"]],"inputs":[[{"sun":25},{"sun":75}],[{"sun":20},{"sun":80}]],"fixed":["同じ光電池・負荷・温度（モデル）","同じ光電池・負荷・温度（モデル）"],"context":["25%と75%","20%と80%"],"explain":"このモデルでは光が強いほど発電電力が大きい。光の強さは相対的な設定で実際の照度・効率ではない。","intro":"先生が指定した光電池、光源と測定器。光を集める器具は使わない。","art":"solar"},{"id":"charge-time","course":"g6","title":"充電する時間を変えると？","variable":"充電時間","experiment":"charge","related":"6-3","metric":"コンデンサーの電圧","unit":"V","options":[["2秒","6秒"],["1秒","4秒"]],"inputs":[[{"t":2,"mode":0},{"t":6,"mode":0}],[{"t":1,"mode":0},{"t":4,"mode":0}]],"fixed":["0 Vから充電・上限3 V・時定数2秒","0 Vから充電・上限3 V・時定数2秒"],"context":["2秒と6秒","1秒と4秒"],"explain":"時間が長いほど、このモデルの電圧は3 Vに近づく。時間を2倍にしても電圧が必ず2倍になるわけではない。","intro":"先生が指定した低電圧器具。実物の残留電荷、極性、定格は先生が確認する。","art":"capacitor"},{"id":"lamp-duration","course":"g6","title":"同じ電気で長く光るのは？","variable":"点灯する器具","experiment":"energy","related":"6-4","metric":"点灯時間","unit":"秒","options":[["LED","豆電球"],["LED","豆電球"]],"inputs":[[{"energy":2,"device":"LED"},{"energy":2,"device":"豆電球"}],[{"energy":6,"device":"LED"},{"energy":6,"device":"豆電球"}]],"fixed":["各器具に独立して2 J・同じ明るさを仮定","各器具に独立して6 J・同じ明るさを仮定"],"context":["それぞれ2 J","それぞれ6 J"],"explain":"同じ明るさを仮定した一定電力モデルでは、使う電力が小さいLEDの点灯時間が長い。実物の点灯時間や同じ明るさを保証しない。","intro":"先生が指定したLED、豆電球と適合する低電圧器具。定格と安全な接続は先生が確認する。","art":"energy"}];
 const scene=(id,round=0)=>{
  const old=comparison.scene(id);
  if(old)return {...old,circuit:true,context:"電池1個 "+(round===0?"1.5":"1.2")+" V",fixedLabel:old.fixed+"・電池1個は"+(round===0?"1.5":"1.2")+" V",model:"豆電球は固定抵抗10 Ω、電池1個の内部抵抗は0.15 Ω。電力は明るさの目安で、実物の明るさ・温度・電池の寿命を再現するものではありません。"};
  const item=extraScenes.find(s=>s.id===id);if(!item||![0,1].includes(round))return null;
  return {...item,circuit:false,key:"value",options:item.options[round],fixed:item.fixed[round],fixedLabel:item.fixed[round],context:item.context[round],inputs:item.inputs[round],model:experiments[item.experiment].model};
 };
 const scenes=[...comparison.scenes.map(s=>scene(s.id)),...extraScenes.map(s=>scene(s.id))];
 function labMeasure(s,choice){
  const input=s.inputs[choice],result=experiments[s.experiment].calc(input);
  return {value:s.experiment==="energy"?result.bars.find(b=>b[0]===input.device)[1]:result.value};
 }
 const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"})[c]);
 function diagram(s,choice,measured=false,result=null,settings={}){
  if(s.circuit)return comparison.diagram(s.id,choice,measured,result,settings);
  const label=s.options[choice],art=s.art;
  let shape="";
  if(art==="coil")shape='<path d="M45 79H275" stroke="#8c9da3" stroke-width="18" stroke-linecap="round"/><path d="M35 110V80H60'+Array.from({length:7},()=> 'c-9 -34 35 -34 26 0').join("")+'H285V110" stroke="#a2662d" stroke-width="5" fill="none"/>';
  if(art==="generator")shape='<rect x="88" y="38" width="144" height="78" rx="12" fill="#e0e9ed" stroke="#36576c" stroke-width="3"/><circle cx="160" cy="77" r="24" fill="#fff" stroke="#36576c" stroke-width="3"/><path d="M160 77L182 59H207V44" stroke="#36576c" fill="none" stroke-width="6" stroke-linecap="round"/><circle cx="207" cy="44" r="6" fill="#a2662d"/>';
  if(art==="solar")shape='<g fill="none" stroke="#a2662d" stroke-width="3"><circle cx="71" cy="42" r="17"/><path d="M71 14V5M43 42H34M99 42H108M51 22L43 14M91 22L99 14M71 70V79M88 61L110 85"/></g><rect x="125" y="39" width="125" height="81" rx="4" fill="#36576c" stroke="#203d4d" stroke-width="3"/><path d="M125 66H250M125 93H250M156 39V120M187 39V120M218 39V120" stroke="#d6e6ed" fill="none" stroke-width="2"/>';
  if(art==="capacitor")shape='<path d="M47 80H85M85 45V115M99 45V115M99 80H137" stroke="#36576c" fill="none" stroke-width="5"/><circle cx="211" cy="80" r="39" fill="#fff" stroke="#36576c" stroke-width="3"/><path d="M211 54V80L229 92" stroke="#a2662d" stroke-width="4" fill="none" stroke-linecap="round"/>';
  if(art==="energy")shape=label==="LED"?'<path d="M65 80H127M127 52V108L182 80ZM182 52V108M182 80H250M192 46L213 25M213 25L202 27M213 25L211 36M216 55L237 34M237 34L226 36M237 34L235 45" stroke="#36576c" stroke-width="4" fill="none"/>':'<path d="M65 80H119M201 80H255" stroke="#36576c" stroke-width="4"/><circle cx="160" cy="80" r="41" fill="#fff" stroke="#36576c" stroke-width="3"/><path d="M136 56L184 104M184 56L136 104" stroke="#36576c" stroke-width="4"/>';
  return '<svg class="cl-diagram" viewBox="0 0 320 204" role="img" aria-label="'+esc(s.title+" "+label+"・条件の模式図")+'"><rect x="8" y="8" width="304" height="188" rx="12" fill="#fffdf8" stroke="#a5bac4"/>'+shape+'<text x="160" y="151" text-anchor="middle" style="font-size:19px;font-weight:bold" fill="#254c5c">'+esc(label)+'</text><text x="160" y="178" text-anchor="middle" style="font-size:13px" fill="#435a68">条件の模式図（数・速さは表示値）</text></svg>';
 }
 const ids=scenes.map(s=>s.id),choices=["a","b","same"],predictions=[...choices,"unsure"];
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
  const topic=scene(state.id,roundIndex),current=state.rounds[roundIndex],cellVoltage=topic.circuit?(roundIndex===0?1.5:1.2):null,settings=topic.circuit?{cellVoltage}:{};
  const circuits=topic.circuit?{a:comparison.build(state.id,current.a,settings),b:comparison.build(state.id,current.b,settings)}:null;
  const measurements=topic.circuit?{a:comparison.measure(state.id,current.a,solver,settings),b:comparison.measure(state.id,current.b,solver,settings)}:{a:labMeasure(topic,current.a),b:labMeasure(topic,current.b)};
  const difference=measurements.a[topic.key]-measurements.b[topic.key],winner=Math.abs(difference)<1e-7?"same":difference>0?"a":"b";
  const first=current.attempts[0];
  return {scene:topic,current,cellVoltage,settings,circuits,measurements,winner,controlled:current.a!==current.b,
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
 return {ids,scenes,scene,diagram,maxAttempts,maxNoteChars,start,choose,predict,measure,answer,hint,note,next,restart,derive,progress,validateState,emptyStore,validateStore,save,resume,remove};
})();
if(typeof module!=="undefined")module.exports=InquiryLab;
