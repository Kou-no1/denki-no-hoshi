/* でんきのほし — scenario-based virtual invention workshop. */
const InventionLab=(function inventionFactory(){
 const sensors={
  light:{name:"明るさ",min:0,max:255,step:5,initial:100,unit:"（相対値）",code:"input.lightLevel()"},
  temp:{name:"温度",min:0,max:50,step:1,initial:30,unit:"℃",code:"input.temperature()"},
  sound:{name:"音の大きさ",min:0,max:255,step:5,initial:100,unit:"（相対値）",code:"input.soundLevel()"},
  button:{name:"ボタンA",min:0,max:1,step:1,initial:1,unit:"",code:"(input.buttonIsPressed(Button.A) ? 1 : 0)"}
 };
 const patterns={
  lamp:{name:"ライト",rows:["#####","#####","#####","#####","#####"]},
  alert:{name:"注意マーク",rows:["..#..","..#..","..#..",".....","..#.."]},
  check:{name:"合図マーク",rows:[".....","....#","...#.","#.#..",".#..."]}
 };
 const scene=(name,inputs,expected)=>({name,inputs,expected});
 const tasks=[
 {id:"streetlight",name:"自動街灯をつくる",description:"明るいときは消え、暗いときだけ光る街灯を考えよう。",goal:"明るさの仮想値が80以下のときに点灯する。",sensorIds:["light"],output:"lamp",book:"light-sensor",lesson:"p-1",hint:"小さい値が暗い状態。80でも光るように、境界を考えよう。",tests:[scene("とても明るい",{light:250},false),scene("夕方",{light:120},false),scene("境界の外",{light:81},false),scene("境界",{light:80},true),scene("暗い夜",{light:10},true)]},
 {id:"temperature",name:"温度お知らせ装置",description:"温度が高くなったらLEDの注意マークを表示しよう。",goal:"仮想温度が30℃以上のときに表示する。",sensorIds:["temp"],output:"alert",book:"temperature-sensor",lesson:"p-2",hint:"高いときに光るので、大きい値に反応する条件を選ぼう。30℃も含めるよ。",tests:[scene("すずしい",{temp:15},false),scene("ふつう",{temp:25},false),scene("境界の外",{temp:29},false),scene("境界",{temp:30},true),scene("高い温度",{temp:40},true)]},
 {id:"sound-indicator",name:"音に反応する合図",description:"音が大きくなったときだけLEDで合図を出そう。",goal:"仮想音レベルが150以上のときに表示する。",sensorIds:["sound"],output:"check",book:"sound-sensor",lesson:"p-3",hint:"音の大きい場合を選ぼう。音レベル150も合図に含めるよ。",tests:[scene("しずか",{sound:0},false),scene("小さな音",{sound:70},false),scene("境界の外",{sound:149},false),scene("境界",{sound:150},true),scene("大きな音",{sound:220},true)]},
 {id:"button-signal",name:"押すと光る合図",description:"ボタンAを押したときだけ、合図マークを出そう。",goal:"ボタンAを押している間だけ表示する。",sensorIds:["button"],output:"check",book:"button-loop",lesson:"p-4",hint:"ボタンの値は押していないと0、押していると1。",tests:[scene("はなす",{button:0},false),scene("押す",{button:1},true),scene("もう一度はなす",{button:0},false)]},
 {id:"eco-light",name:"省エネ照明をつくる",description:"暗いときに、利用中の合図としてボタンAが押されている場合だけ光らせよう。",goal:"明るさ80以下、かつボタンAが押されているときだけ点灯する。",sensorIds:["light","button"],output:"lamp",book:"microbit",lesson:"p-1",hint:"二つとも成り立つ AND を使うと、暗くても利用していないときは消えるよ。",tests:[scene("昼・利用なし",{light:220,button:0},false),scene("昼・利用中",{light:220,button:1},false),scene("夜・利用なし",{light:10,button:0},false),scene("夜・利用中",{light:10,button:1},true),scene("境界・利用中",{light:80,button:1},true),scene("境界の外・利用中",{light:81,button:1},false)]}
,
 {"id":"manual-assist","name":"手動でも光る案内ライト","description":"暗いときは自動で、明るくてもボタンを押せば光る案内ライト。","goal":"明るさ80以下、またはボタンAを押しているときに点灯する。両方のときも点灯する。","sensorIds":["light","button"],"output":"lamp","book":"light-sensor","lesson":"p-1","hint":"どちらか一つ以上の条件が合えば点灯するOR。両方が合う場合も点灯するよ。",tests:[scene("明るい・離す",{"light":81,"button":0},false),scene("暗い・離す",{"light":80,"button":0},true),scene("明るい・押す",{"light":81,"button":1},true),scene("暗い・押す",{"light":80,"button":1},true),scene("昼・離す",{"light":255,"button":0},false),scene("夜・離す",{"light":0,"button":0},true)]},
 {"id":"dual-signal","name":"音でもボタンでも合図","description":"音が大きいとき、またはボタンを押したときに合図マークを出す。","goal":"音レベル150以上、またはボタンAを押しているときに表示する。","sensorIds":["sound","button"],"output":"check","book":"sound-sensor","lesson":"p-3","hint":"ORで音とボタンをつなごう。150を含み、149ではボタンがなければ消灯するよ。",tests:[scene("149・離す",{"sound":149,"button":0},false),scene("150・離す",{"sound":150,"button":0},true),scene("149・押す",{"sound":149,"button":1},true),scene("150・押す",{"sound":150,"button":1},true),scene("静か・離す",{"sound":0,"button":0},false),scene("大きな音・離す",{"sound":255,"button":0},true)]},
 {"id":"warm-use","name":"利用中の温度お知らせ","description":"利用中の合図があり、仮想温度が高いときだけ注意マークを出す。","goal":"温度30℃以上、かつボタンAを押しているときだけ表示する。","sensorIds":["temp","button"],"output":"alert","book":"temperature-sensor","lesson":"p-2","hint":"二つの条件がすべて合うAND。温度30℃を含めよう。これは安全用の警報器ではないよ。",tests:[scene("29℃・離す",{"temp":29,"button":0},false),scene("30℃・離す",{"temp":30,"button":0},false),scene("29℃・押す",{"temp":29,"button":1},false),scene("30℃・押す",{"temp":30,"button":1},true),scene("すずしい・押す",{"temp":15,"button":1},false),scene("高温・押す",{"temp":40,"button":1},true)]},
 {"id":"quiet-reading","name":"静かな読書タイムの合図","description":"暗くて静かな場面を選び、読書タイムの合図マークを表示する学習装置。","goal":"明るさ80以下、かつ音レベル70以下のときだけ表示する。","sensorIds":["light","sound"],"output":"check","book":"microbit","lesson":"p-3","hint":"小さい数値の条件を二つ作り、ANDで組み合わせよう。80と70の境界も含める。",tests:[scene("明るい・音あり",{"light":81,"sound":71},false),scene("暗い・音あり",{"light":80,"sound":71},false),scene("明るい・静か",{"light":81,"sound":70},false),scene("暗い・静か",{"light":80,"sound":70},true),scene("夜・静か",{"light":10,"sound":0},true),scene("昼・静か",{"light":220,"sound":0},false),scene("夜・大きな音",{"light":10,"sound":220},false)]},
 {"id":"study-light","name":"3条件の学習ライト","description":"暗い・静か・利用中の三つの条件を組み合わせてライトを制御する仮想課題。","goal":"明るさ80以下、音レベル70以下、ボタンAを押している、のすべてが成立するときだけ点灯する。","sensorIds":["light","sound","button"],"output":"lamp","book":"microbit","lesson":"p-1","hint":"三つの条件がすべて成立したときだけ点灯。どれか一つでも成立しない場合は消灯する。",tests:[scene("明・音あり・離す",{"light":81,"sound":71,"button":0},false),scene("明・音あり・押す",{"light":81,"sound":71,"button":1},false),scene("明・静か・離す",{"light":81,"sound":70,"button":0},false),scene("明・静か・押す",{"light":81,"sound":70,"button":1},false),scene("暗・音あり・離す",{"light":80,"sound":71,"button":0},false),scene("暗・音あり・押す",{"light":80,"sound":71,"button":1},false),scene("暗・静か・離す",{"light":80,"sound":70,"button":0},false),scene("暗・静か・押す",{"light":80,"sound":70,"button":1},true),scene("夜・静か・押す",{"light":0,"sound":0,"button":1},true),scene("昼・静か・押す",{"light":255,"sound":0,"button":1},false)]}
 ];
 const freeId="free-invention",freeTask={id:freeId,name:"自由発明ラボ",description:"センサーとLEDを自分で組み合わせよう。",sensorIds:["light"],book:"microbit",lesson:"p-1"};
 const byId=new Map(tasks.map(t=>[t.id,t])),get=id=>id===freeId?freeTask:byId.get(id)||null;
 const own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
 const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[c]);
 const ops={lt:"より小さい",lte:"以下",gt:"より大きい",gte:"以上",eq:"と同じ"};
 const operators=id=>id==="button"?["eq"]:["lt","lte","gt","gte"];
 const clamp=(v,min,max,initial)=>typeof v==="number"&&Number.isFinite(v)?Math.max(min,Math.min(max,Math.round(v))):initial;
 const cleanText=(v,max)=>typeof v==="string"?v.slice(0,max):"";
 const defaultRule=id=>({op:id==="button"?"eq":"gt",value:sensors[id].initial});
 function activeSensors(id,raw){
  if(id!==freeId)return get(id)?.sensorIds||[];
  const ids=Object.keys(sensors).filter(sid=>raw?.rules&&own(raw.rules,sid));return ids.length?ids:["light"];
 }
 function taskFor(id,d){const t=get(id);return id===freeId?{...t,sensorIds:activeSensors(id,d)}:t}
 function patternRows(d){return d.pattern==="custom"?Array.from({length:5},(_,i)=>d.pixels.slice(i*5,i*5+5)):patterns[d.pattern].rows}
 function normalizeDesign(id,raw){
  const t=taskFor(id,raw);if(!t)return null;
  const rules={};for(const sid of t.sensorIds){
   const s=sensors[sid],r=raw?.rules?.[sid],def=defaultRule(sid);
   rules[sid]={op:operators(sid).includes(r?.op)?r.op:def.op,value:clamp(r?.value,s.min,s.max,def.value)};
  }
  const d={rules,join:t.sensorIds.length>=2&&raw?.join==="or"?"or":"and",pattern:typeof raw?.pattern==="string"&&own(patterns,raw.pattern)?raw.pattern:"lamp",note:cleanText(raw?.note,2000),prediction:cleanText(raw?.prediction,500)};
  if(id===freeId){d.pattern=raw?.pattern==="custom"?"custom":d.pattern;d.pixels=typeof raw?.pixels==="string"&&/^[.#]{25}$/.test(raw.pixels)?raw.pixels:".".repeat(25);d.name=cleanText(raw?.name,60)}
  return d;
 }
 function normalizeStore(raw){
  const designs={};if(raw?.schemaVersion===1&&raw.designs&&typeof raw.designs==="object")for(const t of [...tasks,freeTask]){
   const d=raw.designs[t.id];if(d&&typeof d==="object"&&d.design&&typeof d.design==="object")designs[t.id]={design:normalizeDesign(t.id,d.design),savedAt:typeof d.savedAt==="string"&&/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d/.test(d.savedAt)?d.savedAt:""};
  }return {schemaVersion:1,designs};
 }
 function saveRecord(raw,id,design,savedAt){
  const store=normalizeStore(raw),d=normalizeDesign(id,design);
  if(!d)return store;store.designs[id]={design:d,savedAt:typeof savedAt==="string"?savedAt:""};return normalizeStore(store);
 }
 function start(id,stored){const t=get(id);if(!t)return null;const design=normalizeDesign(id,stored?.design);return {id,design,caseIndex:0,trial:id===freeId?Object.fromEntries(activeSensors(id,design).map(s=>[s,sensors[s].initial])):null,tested:false,dirty:false,message:""}}
 function change(state,key,value){
  if(!state||!get(state.id))return state;
  const d=normalizeDesign(state.id,state.design),t=taskFor(state.id,d);
  if(key==="join"){if(t.sensorIds.length<2||!["and","or"].includes(value))return state;d.join=value}
  else if(key==="pattern"){if(!own(patterns,value)&&!(state.id===freeId&&value==="custom"))return state;d.pattern=value}
  else if(key==="name"&&state.id===freeId){d.name=cleanText(value,60);return {...state,design:d,dirty:true,message:""}}
  else if(key==="note"||key==="prediction"){d[key]=cleanText(value,key==="note"?2000:500);return {...state,design:d,dirty:true,message:""}}
  else {
   const [sid,field]=key.split(":");if(!t.sensorIds.includes(sid))return state;
   if(field==="op"){if(!operators(sid).includes(value))return state;d.rules[sid].op=value}
   else if(field==="value"){const s=sensors[sid];if(typeof value!=="number"||!Number.isFinite(value))return state;d.rules[sid].value=clamp(value,s.min,s.max,d.rules[sid].value)}
   else return state;
  }
  if(JSON.stringify(d)===JSON.stringify(state.design))return state;
  return {...state,design:d,tested:false,dirty:true,message:""};
 }
 function selectCase(state,index){const t=state?.id===freeId?null:get(state?.id);return t&&Number.isInteger(index)&&index>=0&&index<t.tests.length?{...state,caseIndex:index,trial:null}:state}
 // Trial inputs are transient observations, never part of the saved design or fixed test suite.
 function selectTrial(state){
  const t=get(state?.id);if(!t||state.id===freeId)return state;
  return {...state,trial:{...(state.trial||t.tests[state.caseIndex]?.inputs||t.tests[0].inputs)}};
 }
 function changeTrial(state,sid,value){
  const t=taskFor(state?.id,state?.design);if(!t||!state.trial||!t.sensorIds.includes(sid)||typeof value!=="number"||!Number.isFinite(value))return state;
  const s=sensors[sid];return {...state,trial:{...state.trial,[sid]:clamp(value,s.min,s.max,s.initial)}};
 }
 function ruleMatches(r,v){return r.op==="lt"?v<r.value:r.op==="lte"?v<=r.value:r.op==="gt"?v>r.value:r.op==="gte"?v>=r.value:v===r.value}
 function conditionTrace(id,design,inputs){
  const d=normalizeDesign(id,design),t=taskFor(id,d);if(!t)return {checks:[],join:"and",on:false,valid:false};
  const valid=t.sensorIds.every(sid=>typeof inputs?.[sid]==="number"&&Number.isFinite(inputs[sid]));
  const checks=t.sensorIds.map(sid=>{
   const v=inputs?.[sid],r=d.rules[sid],ok=valid&&ruleMatches(r,v);
   return {sid,input:v,op:r.op,value:r.value,ok};
  });
  return {checks,join:d.join,valid,on:valid&&(d.join==="or"?checks.some(c=>c.ok):checks.every(c=>c.ok))};
 }
 // Choose a real integer input nearest the threshold for each reachable truth value.
 // Impossible combinations are omitted rather than fabricating out-of-range readings.
 function conditionScenes(id,design){
  if(!get(id))return [];
  const d=normalizeDesign(id,design),ids=activeSensors(id,d);let rows=[{key:"",inputs:{}}];
  for(const sid of ids){
   const s=sensors[sid],r=d.rules[sid],best=[null,null];
   for(let v=s.min;v<=s.max;v++){
    const k=Number(ruleMatches(r,v));
    if(best[k]===null||Math.abs(v-r.value)<Math.abs(best[k]-r.value))best[k]=v;
   }
   rows=rows.flatMap(row=>best.flatMap((v,k)=>v===null?[]:[{key:row.key+k,inputs:{...row.inputs,[sid]:v}}]));
  }
  return rows.map(row=>({...row,...conditionTrace(id,d,row.inputs)}));
 }
 function selectConditionScene(state,key){
  if(!state||typeof key!=="string")return state;
  const row=conditionScenes(state.id,state.design).find(r=>r.key===key);
  return row?{...state,trial:{...row.inputs}}:state;
 }
 function evaluate(id,design,inputs){return conditionTrace(id,design,inputs).on}
 function report(id,design){
  const t=get(id);if(!t||id===freeId)return null;const d=normalizeDesign(id,design),rows=t.tests.map(s=>({...s,actual:evaluate(id,d,s.inputs)}));
  const correct=rows.filter(r=>r.actual===r.expected).length,patternOK=d.pattern===t.output;
  return {rows,correct,total:rows.length,patternOK,passed:correct===rows.length&&patternOK,on:rows.filter(r=>r.actual).length};
 }
 function code(id,design){
  const d=normalizeDesign(id,design),t=taskFor(id,d);if(!t)return "";const jsOps={lt:"<",lte:"<=",gt:">",gte:">=",eq:"==="};
  const condition=t.sensorIds.map(sid=>{const r=d.rules[sid];return `(${sensors[sid].code} ${jsOps[r.op]} ${r.value})`}).join(d.join==="and"?" && ":" || ");
  const pixels=patternRows(d).map(row=>"        "+row.split("").join(" ")).join("\n");
  return "basic.forever(function () {\n    if ("+condition+") {\n        basic.showLeds(`\n"+pixels+"\n        `)\n    } else {\n        basic.clearScreen()\n    }\n    basic.pause(100)\n})";
 }
 const art=()=>DenkiVisual.featureArt("invent");
 function entry(course){return course&&!["g6","code","mid"].includes(course)?"":`<button class="iv-entry" data-action="invent-list">${art()}<span><small>発明工房 ・ ${tasks.length}課題</small><strong>生活に役立つ装置をつくる →</strong><span>条件を組み合わせて、いろいろな場面で動作を確かめよう。</span></span></button>`}
 const levels=[
  {count:1,name:"レベル1　ひとつの条件",desc:"センサーとLEDの基本を試そう。"},
  {count:2,name:"レベル2　ふたつの条件",desc:"AND（すべて）とOR（一つ以上）を使い分けよう。"},
  {count:3,name:"レベル3　みっつの条件",desc:"三つの入力を組み合わせて、全場面を確かめよう。"}
 ];
 function list(raw,sessions={}){
  const store=normalizeStore(raw);
  const card=t=>{const saved=store.designs[t.id],current=sessions[t.id],r=saved?report(t.id,saved.design):null;
   return `<button class="iv-task" data-action="invent-open" data-target="${t.id}">${DenkiVisual.taskArt(t.id)}<span><strong>${esc(t.name)}</strong><span>${esc(t.description)}</span><span class="iv-task-meta">${t.sensorIds.length}条件 ・ ${t.tests.length}場面</span><small>${current?.dirty?"編集途中・未保存":saved?(r.passed?"✓ 保存済み・全条件達成":"保存済み・改善できる"):"はじめる →"}</small></span></button>`
  };
  return `<section class="iv-shell"><header class="lesson-head"><p class="eyebrow">INVENTION WORKSHOP</p><h1>発明工房</h1><p>身近な困りごとを電気とプログラムで解決しよう。</p><p>小6〜中学・発展 / ${tasks.length}課題 ・ 保存した設計 ${Object.keys(store.designs).length}件</p></header><section class="iv-free-entry"><button class="iv-free-open" data-action="invent-open" data-target="${freeId}"><span class="iv-free-symbol" aria-hidden="true">☀ ♪ A</span><span><strong>自由発明ラボ →</strong><small>${sessions[freeId]?.dirty?"編集途中・未保存":store.designs[freeId]?"保存した自由作品を開く":"センサーを選んで、自分の模様を描こう"}</small></span></button></section>${levels.map(l=>{const items=tasks.filter(t=>t.sensorIds.length===l.count),done=items.filter(t=>store.designs[t.id]&&report(t.id,store.designs[t.id].design).passed).length;return `<section class="iv-level" data-iv-level="${l.count}"><div class="iv-level-head"><h2>${esc(l.name)}</h2><span>${done} / ${items.length} 保存済み達成</span></div><p>${esc(l.desc)}</p><div class="iv-task-grid">${items.map(card).join("")}</div></section>`}).join("")}<p class="notice">すべて仮想の学習装置です。安全・健康・防犯を保証する製品ではありません。実物への接続は先生・保護者と公式の手順で行ってね。</p></section>`;
 }
 function inputText(t,inputs){return t.sensorIds.map(sid=>sid==="button"?"ボタンA："+(inputs[sid]?"押している":"はなしている"):sensors[sid].name+"："+inputs[sid]+sensors[sid].unit).join(" / ")}
 function display(pattern,on,pixels=".".repeat(25)){
  const name=pattern==="custom"?"オリジナル模様":patterns[pattern].name;
  const rows=pattern==="custom"?pixels.split(""):patterns[pattern].rows.join("").split("");
  return `<div class="iv-device" role="img" aria-label="${on?esc(name+"を表示中"):"LED消灯"}"><span class="iv-device-label">VIRTUAL micro:bit</span><div class="iv-led-grid">${rows.map(v=>`<span class="iv-led ${on&&v==="#"?"lit":""}"></span>`).join("")}</div><strong>${on?esc(name)+" 表示中":"消灯"}</strong></div>`;
 }
 const symbols={lt:"<",lte:"≤",gt:">",gte:"≥",eq:"="};
 const sampleValues={light:[0,50,80,100,150,200,255],temp:[0,15,20,25,30,40,50],sound:[0,50,70,100,150,200,220,255],button:[0,1]};
 const sceneSamples={light:[0,80,81,255],temp:[15,29,30,40],sound:[0,70,71,149,150,220],button:[0,1]};
 const sensorIcons={light:"☀",temp:"℃",sound:"♪",button:"A"};
 function valueLabel(sid,value){return sid==="button"?(value?"押している":"はなしている"):String(value)+(sid==="temp"?"℃":"")}
 function valueChoices(action,sid,values,current){return `<div class="iv-value-choices" role="group" aria-label="${esc(sensors[sid].name)}の値">${values.map(v=>`<button type="button" data-action="${action}" data-target="${sid}:${v}" aria-pressed="${v===current}">${esc(valueLabel(sid,v))}</button>`).join("")}</div>`}
 function patternChoices(d){
  return `<div class="iv-pattern-choices" role="group" aria-label="LEDの模様">${Object.entries(patterns).map(([id,p])=>`<button type="button" data-action="invent-pattern" data-target="${id}" aria-pressed="${d.pattern===id}"><span class="iv-pattern-grid" aria-hidden="true">${p.rows.join("").split("").map(v=>`<i class="${v==="#"?"lit":""}"></i>`).join("")}</span><strong>${esc(p.name)}</strong></button>`).join("")}</div>`;
 }
 function traceHTML(trace){
  return `<div class="iv-trace" data-trace-on="${trace.on}"><h3>入力 → 条件 → LED</h3><div class="iv-trace-rules">${trace.checks.map(c=>`<div class="iv-trace-rule" data-rule-sensor="${c.sid}" data-rule-ok="${c.ok}"><span class="iv-trace-sensor"><b aria-hidden="true">${sensorIcons[c.sid]}</b> ${esc(sensors[c.sid].name)}</span><strong>${c.sid==="button"?esc(valueLabel(c.sid,c.input))+" ＝ "+esc(valueLabel(c.sid,c.value)):esc(valueLabel(c.sid,c.input))+" "+esc(symbols[c.op])+" "+esc(valueLabel(c.sid,c.value))}</strong><span class="iv-rule-result">${c.ok?"✓ 条件に合う":"× 条件に合わない"}</span></div>`).join("")}</div>${trace.checks.length>=2?`<div class="iv-trace-join">${trace.join==="and"?"AND（すべて）":"OR（一つ以上）"} ・ ${trace.checks.filter(c=>c.ok).length} / ${trace.checks.length} 条件成立</div>`:""}<div class="iv-trace-output">${trace.on?"✓ LEDを表示する":"○ LEDを消す"}</div></div>`;
 }
 function preview(state){
  const t=taskFor(state.id,state.design),s=t.tests?.[state.caseIndex]||t.tests?.[0],trial=state.trial,inputs=trial||s?.inputs||{},trace=conditionTrace(t.id,state.design,inputs),on=trace.on;
  return `<div class="iv-preview-inner">${display(state.design.pattern,on,state.design.pixels)}<div class="iv-preview-copy"><h3>${trial?"自由にためす":esc(s.name)}</h3><p>${esc(inputText(t,inputs))}</p>${trial?(state.id===freeId?'<p class="tiny">自分の設計で動作を確かめよう。</p>':'<p class="tiny">自由入力の結果。全場面テストとは別だよ。</p>'):`<p>目標：${s.expected?"点灯・表示":"消灯"}</p><p><strong>${on===s.expected?"✓ 目標と一致":"△ 目標と異なる"}</strong></p>`}</div></div>${traceHTML(trace)}`;
 }
 function conditionMap(state){
  const rows=conditionScenes(state.id,state.design),ids=activeSensors(state.id,state.design);
  const active=state.trial?conditionTrace(state.id,state.design,state.trial).checks.map(c=>Number(c.ok)).join(""):"";
  const lit=rows.filter(r=>r.on).length,possible=2**ids.length;
  const blank=state.id===freeId&&state.design.pattern==="custom"&&!state.design.pixels.includes("#");
  return `<p class="iv-map-summary"><strong>${rows.length}通り</strong><span>表示条件成立 ${lit} / ${rows.length}</span></p><p class="tiny">カードを押すと、基準値の近くの入力でためせるよ。✓＝条件に合う、×＝合わない。</p>${rows.length<possible?'<p class="tiny iv-map-limit">入力範囲の端にある条件は、成立・不成立のどちらかしか試せないことがあるよ。</p>':""}${blank?'<p class="tiny">模様が空なので、条件が成立しても光るマスはありません。</p>':""}<div class="iv-map-grid" role="group" aria-label="条件の組み合わせ">${rows.map(r=>`<button type="button" class="iv-map-card" data-action="invent-condition-scene" data-target="${r.key}" aria-pressed="${active===r.key}" data-iv-condition-output="${r.on}" aria-label="${esc(r.checks.map(c=>sensors[c.sid].name+" "+valueLabel(c.sid,c.input)+" "+(c.ok?"成立":"不成立")).join("、")+"、"+(r.on?"表示条件成立":"表示条件不成立"))}"><span class="iv-map-chips">${r.checks.map(c=>`<span class="iv-map-chip" data-ok="${c.ok}"><b aria-hidden="true">${sensorIcons[c.sid]} ${c.ok?"✓":"×"}</b><small>${esc(sensors[c.sid].name)} ${esc(valueLabel(c.sid,c.input))}</small></span>`).join("")}</span><strong class="iv-map-out">${r.on?"✓ 表示条件成立":"○ 消灯"}</strong></button>`).join("")}</div>`;
 }
 function conditionMapPanel(state){return `<details id="iv-condition-map" class="iv-condition-map"><summary>組み合わせをまとめてためす</summary><div id="iv-condition-map-content">${conditionMap(state)}</div></details>`}
 function trialControls(state){
  if(!state.trial)return "";
  const t=taskFor(state.id,state.design);
  return `<div class="iv-trial-controls"><p class="tiny">好きな入力に変えて動作を観察しよう。</p>${t.sensorIds.map(sid=>{const s=sensors[sid],v=state.trial[sid];return `<div class="iv-trial-input"><label for="iv-trial-${sid}">${esc(s.name)} <output id="iv-trial-value-${sid}">${esc(valueLabel(sid,v))}</output></label>${valueChoices("invent-trial-value",sid,sceneSamples[sid],v)}${sid==="button"?"":`<input id="iv-trial-${sid}" data-iv-trial-range="${sid}" class="iv-slider" type="range" min="${s.min}" max="${s.max}" step="1" value="${v}">`}</div>`}).join("")}</div>`;
 }
 function renderReport(state){
  if(state.id===freeId)return "";
  if(!state.tested)return '<p>設計を変更したら、もう一度すべての場面でテストしよう。</p>';
  const t=get(state.id),r=report(t.id,state.design);
  return `<section class="iv-report ${r.passed?"iv-pass":""}" id="iv-result" tabindex="-1"><h3>${r.passed?"✓ 全場面で目標達成！":"設計を見直そう"}</h3><p>点灯・消灯の一致：<strong>${r.correct} / ${r.total}</strong>　表示の種類：${r.patternOK?"✓ 一致":"△ 目標と異なる"}</p><div class="table-scroll"><table><thead><tr><th>場面</th><th>目標</th><th>設計の結果</th><th>確認</th></tr></thead><tbody>${r.rows.map(s=>`<tr><th scope="row">${esc(s.name)}<small>${esc(inputText(t,s.inputs))}</small></th><td>${s.expected?"点灯":"消灯"}</td><td>${s.actual?"点灯":"消灯"}</td><td>${s.actual===s.expected?"✓ 一致":"△ 見直し"}</td></tr>`).join("")}</tbody></table></div>${t.id==="eco-light"?`<p>各場面を同じ長さと仮定すると、常時点灯 ${r.total}場面に対して、この設計では ${r.on}場面点灯するよ。これは点灯回数の比較で、実際の消費電力量・節電率ではないよ。</p>`:""}${!r.passed?`<p><strong>ヒント：</strong>${esc(t.hint)}${!r.patternOK?" 表示の種類も目標に合わせよう。":""}</p>`:"<p>どうしてこの条件でうまくいったか、実験ノートにまとめよう。</p>"}</section>`;
 }
 // A single named free-design slot, with dynamic sensor selection and a 25-dot pattern.
 function toggleFreeSensor(state,sid){
  if(state?.id!==freeId||!own(sensors,sid))return state;
  const d=normalizeDesign(freeId,state.design),trial={...state.trial};
  if(own(d.rules,sid)){
   if(Object.keys(d.rules).length<=1)return state;
   delete d.rules[sid];delete trial[sid];
  }else{d.rules[sid]=defaultRule(sid);trial[sid]=sensors[sid].initial}
  return {...state,design:normalizeDesign(freeId,d),trial,dirty:true,tested:false,message:""};
 }
 function editFreePixel(state,index){
  if(state?.id!==freeId||!Number.isInteger(index)||index<0||index>=25)return state;
  const d=normalizeDesign(freeId,state.design),bits=d.pixels.split("");
  bits[index]=bits[index]==="#"?".":"#";d.pixels=bits.join("");d.pattern="custom";
  return {...state,design:d,dirty:true,tested:false,message:""};
 }
 function clearFreePixels(state){
  if(state?.id!==freeId)return state;
  const d=normalizeDesign(freeId,state.design);d.pixels=".".repeat(25);d.pattern="custom";
  return {...state,design:d,dirty:true,tested:false,message:""};
 }
 function freePixelEditor(d){
  return `<div class="iv-free-pixels"><p class="tiny">25個のマスを押して、好きな模様を描こう。</p><div class="iv-pixel-grid" role="group" aria-label="オリジナルLED模様">${d.pixels.split("").map((v,i)=>`<button type="button" data-action="invent-free-pixel" data-target="${i}" aria-label="${Math.floor(i/5)+1}行${i%5+1}列" aria-pressed="${v==="#"}" class="${v==="#"?"lit":""}"></button>`).join("")}</div><button type="button" class="secondary" data-action="invent-free-clear">すべて消す</button><p class="tiny">模様：${d.pattern==="custom"?"オリジナル":"既製の模様を選択中"} ・ ${d.pixels.split("#").length-1} / 25 個</p>${d.pattern==="custom"&&!d.pixels.includes("#")?'<p class="tiny">模様が空なので、条件に合ってもLEDは光らないよ。</p>':""}</div>`;
 }
 function render(state,saved=false){
  const d=state.design,t=taskFor(state.id,d),free=state.id===freeId;
  const choice=(action,target,label,active)=>`<button type="button" data-action="${action}" data-target="${esc(target)}" aria-pressed="${active}">${esc(label)}</button>`;
  const rules=t.sensorIds.map(sid=>{const s=sensors[sid],r=d.rules[sid];return `<fieldset class="iv-rule"><legend><span aria-hidden="true">${sensorIcons[sid]}</span> ${esc(s.name)}の条件</legend>${sid==="button"?`<div class="iv-options">${choice("invent-value",sid+":0","はなしている",r.value===0)}${choice("invent-value",sid+":1","押している",r.value===1)}</div>`:`<div class="iv-options iv-op-options">${operators(sid).map(op=>choice("invent-op",sid+":"+op,ops[op],r.op===op)).join("")}</div><label for="iv-threshold-${sid}">基準の値 <output id="iv-value-${sid}">${r.value}${esc(s.unit)}</output></label>${valueChoices("invent-value",sid,sampleValues[sid],r.value)}<input class="iv-slider" id="iv-threshold-${sid}" data-invent-range="${sid}" type="range" min="${s.min}" max="${s.max}" step="1" value="${r.value}">`}</fieldset>`}).join("");
  return `<article class="iv-shell"><header class="lesson-head"><p class="eyebrow">発明工房 / DESIGN CHALLENGE</p><h1>${esc(t.name)}</h1><p>${esc(t.description)}</p></header><section class="iv-panel iv-goal"><h2>1. 解決したいこと</h2>${free?`<label for="iv-name">作品の名前（任意）</label><input class="iv-free-name" id="iv-name" maxlength="60" value="${esc(d.name)}" placeholder="ぼくの発明"><p id="iv-print-name" class="iv-print-text">${esc(d.name)}</p><h3>使う入力をえらぶ</h3><div class="iv-free-sensors">${Object.keys(sensors).map(sid=>`<button type="button" data-action="invent-free-sensor" data-target="${sid}" aria-pressed="${t.sensorIds.includes(sid)}" ${t.sensorIds.length===1&&t.sensorIds.includes(sid)?"disabled":""}><span aria-hidden="true">${sensorIcons[sid]}</span><strong>${esc(sensors[sid].name)}</strong></button>`).join("")}</div><p class="tiny">1〜4種類。少なくとも1つ使おう。</p>`:`<p><strong>${esc(t.goal)}</strong></p><p>目標の表示：${esc(patterns[t.output].name)}</p>`}</section><div class="iv-workbench"><section class="iv-panel iv-design"><h2>2. 条件を組み合わせる</h2><div class="iv-flow-label"><span>入力</span><span>→</span><span>条件</span><span>→</span><span>LED</span></div>${rules}${t.sensorIds.length>=2?`<h3>${t.sensorIds.length}つの条件をつなぐ</h3><div class="iv-options iv-join">${choice("invent-join","and","AND：すべて",d.join==="and")}${choice("invent-join","or","OR：一つ以上",d.join==="or")}</div>`:""}<h3>LEDの模様をえらぶ</h3>${patternChoices(d)}${free?`<div class="iv-options">${choice("invent-pattern","custom","オリジナルの模様",d.pattern==="custom")}</div>${freePixelEditor(d)}`:""}</section><section class="iv-panel iv-observe"><h2>3. 動作をためす</h2>${free?"":`<div class="iv-options iv-cases">${t.tests.map((s,i)=>choice("invent-case",String(i),s.name,!state.trial&&state.caseIndex===i)).join("")}${choice("invent-trial","free","自由にためす",!!state.trial)}</div>`}${trialControls(state)}<div id="iv-preview">${preview(state)}</div>${conditionMapPanel(state)}${free?'<p class="tiny">自由発明に決められた正解はないよ。入力を変えて、意図した動きか確かめよう。</p>':`<button class="primary iv-run" data-action="invent-test">すべての場面でテストする →</button><div id="iv-report">${renderReport(state)}</div>`}</section></div><section class="iv-panel"><h2>4. 振り返りと設計の保存</h2><label for="iv-prediction">どんな条件なら動きそう？（予想・任意）</label><textarea id="iv-prediction" maxlength="500" rows="2">${esc(d.prediction)}</textarea><p id="iv-print-prediction" class="iv-print-text">${esc(d.prediction)}</p><label for="iv-note">わかったこと・改善したこと（任意）</label><textarea id="iv-note" maxlength="2000" rows="4">${esc(d.note)}</textarea><p id="iv-print-note" class="iv-print-text">${esc(d.note)}</p><div class="iv-save-state" id="iv-save-state" role="status">${esc(state.message||(state.dirty?"編集途中・未保存":saved?"この端末に保存済み":"まだ保存していません"))}</div><div class="iv-actions"><button class="primary" data-action="invent-save">${free?(saved?"自由作品を上書き保存":"自由作品を保存"):(saved?"この課題の設計を上書き保存":"この課題の設計を保存")}</button><button class="secondary" data-action="print">印刷 / PDF</button></div><p class="tiny">${free?"自由作品は1件保存できるよ。":"課題ごとに1件の設計を端末内に保存するよ。"}未保存の設計はページの再読み込みで失われるよ。</p></section><section class="iv-panel"><h2>さらに学ぶ</h2><div class="iv-actions"><button class="secondary" data-action="book-topic" data-target="${t.book}">しくみ図鑑を見る →</button><button class="secondary" data-lesson="${t.lesson}">関連するプログラミング実験へ →</button><button class="secondary" data-action="free">自由回路実験へ →</button></div><details><summary>MakeCode向けJavaScript（試作コード）</summary><p>画面内の条件と同じ処理を行うコード。実機の動作・転送は未検証。音の実験はmicro:bit V2。ボタンAは利用中の合図として扱い、人の存在を測るセンサーではないよ。</p><pre>${esc(code(t.id,d))}</pre><a href="https://makecode.microbit.org/" target="_blank" rel="noopener noreferrer">MakeCodeを開く ↗</a></details></section><p class="notice">仮想入力は実際の計測値ではありません。家庭用電源や危険な配線を実物で試さないこと。温度・音の装置は安全や健康を守る警報器ではありません。</p></article>`;
 }
 return {sensors,patterns,tasks,freeId,get,activeSensors,patternRows,toggleFreeSensor,editFreePixel,clearFreePixels,normalizeDesign,normalizeStore,saveRecord,start,change,selectCase,selectTrial,changeTrial,conditionTrace,conditionScenes,selectConditionScene,conditionMap,valueLabel,evaluate,report,code,entry,list,render,preview,renderReport};
})();
if(typeof module!=="undefined")module.exports=InventionLab;
