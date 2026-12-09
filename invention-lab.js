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
 ];
 const byId=new Map(tasks.map(t=>[t.id,t])),get=id=>byId.get(id)||null;
 const own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
 const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[c]);
 const ops={lt:"より小さい",lte:"以下",gt:"より大きい",gte:"以上",eq:"と同じ"};
 const operators=id=>id==="button"?["eq"]:["lt","lte","gt","gte"];
 const clamp=(v,min,max,initial)=>typeof v==="number"&&Number.isFinite(v)?Math.max(min,Math.min(max,Math.round(v))):initial;
 const cleanText=(v,max)=>typeof v==="string"?v.slice(0,max):"";
 const defaultRule=id=>({op:id==="button"?"eq":"gt",value:sensors[id].initial});
 function normalizeDesign(id,raw){
  const t=get(id);if(!t)return null;
  const rules={};for(const sid of t.sensorIds){
   const s=sensors[sid],r=raw?.rules?.[sid],def=defaultRule(sid);
   rules[sid]={op:operators(sid).includes(r?.op)?r.op:def.op,value:clamp(r?.value,s.min,s.max,def.value)};
  }
  return {rules,join:t.sensorIds.length===2&&raw?.join==="or"?"or":"and",pattern:typeof raw?.pattern==="string"&&own(patterns,raw.pattern)?raw.pattern:"lamp",note:cleanText(raw?.note,2000),prediction:cleanText(raw?.prediction,500)};
 }
 function normalizeStore(raw){
  const designs={};if(raw?.schemaVersion===1&&raw.designs&&typeof raw.designs==="object")for(const t of tasks){
   const d=raw.designs[t.id];if(d&&typeof d==="object"&&d.design&&typeof d.design==="object")designs[t.id]={design:normalizeDesign(t.id,d.design),savedAt:typeof d.savedAt==="string"&&/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d/.test(d.savedAt)?d.savedAt:""};
  }return {schemaVersion:1,designs};
 }
 function saveRecord(raw,id,design,savedAt){
  const store=normalizeStore(raw),d=normalizeDesign(id,design);
  if(!d)return store;store.designs[id]={design:d,savedAt:typeof savedAt==="string"?savedAt:""};return normalizeStore(store);
 }
 function start(id,stored){const t=get(id);if(!t)return null;return {id,design:normalizeDesign(id,stored?.design),caseIndex:0,tested:false,dirty:false,message:""}}
 function change(state,key,value){
  if(!state||!get(state.id))return state;
  const t=get(state.id),d=normalizeDesign(state.id,state.design);
  if(key==="join"){if(t.sensorIds.length!==2||!["and","or"].includes(value))return state;d.join=value}
  else if(key==="pattern"){if(!own(patterns,value))return state;d.pattern=value}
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
 function selectCase(state,index){const t=get(state?.id);return t&&Number.isInteger(index)&&index>=0&&index<t.tests.length?{...state,caseIndex:index}:state}
 function evaluate(id,design,inputs){
  const t=get(id);if(!t)return false;const d=normalizeDesign(id,design);
  if(!t.sensorIds.every(sid=>typeof inputs?.[sid]==="number"&&Number.isFinite(inputs[sid])))return false;
  const checks=t.sensorIds.map(sid=>{const v=inputs[sid],r=d.rules[sid];return r.op==="lt"?v<r.value:r.op==="lte"?v<=r.value:r.op==="gt"?v>r.value:r.op==="gte"?v>=r.value:v===r.value});
  return d.join==="or"?checks.some(Boolean):checks.every(Boolean);
 }
 function report(id,design){
  const t=get(id);if(!t)return null;const d=normalizeDesign(id,design),rows=t.tests.map(s=>({...s,actual:evaluate(id,d,s.inputs)}));
  const correct=rows.filter(r=>r.actual===r.expected).length,patternOK=d.pattern===t.output;
  return {rows,correct,total:rows.length,patternOK,passed:correct===rows.length&&patternOK,on:rows.filter(r=>r.actual).length};
 }
 function code(id,design){
  const t=get(id);if(!t)return "";const d=normalizeDesign(id,design),jsOps={lt:"<",lte:"<=",gt:">",gte:">=",eq:"==="};
  const condition=t.sensorIds.map(sid=>{const r=d.rules[sid];return `(${sensors[sid].code} ${jsOps[r.op]} ${r.value})`}).join(d.join==="and"?" && ":" || ");
  const pixels=patterns[d.pattern].rows.map(row=>"        "+row.split("").join(" ")).join("\n");
  return "basic.forever(function () {\n    if ("+condition+") {\n        basic.showLeds(`\n"+pixels+"\n        `)\n    } else {\n        basic.clearScreen()\n    }\n    basic.pause(100)\n})";
 }
 const art=()=>DenkiVisual.featureArt("invent");
 function entry(course){return course&&!["g6","code","mid"].includes(course)?"":`<button class="iv-entry" data-action="invent-list">${art()}<span><small>発明工房 ・ 5課題</small><strong>生活に役立つ装置をつくる →</strong><span>条件を組み合わせて、いろいろな場面で動作を確かめよう。</span></span></button>`}
 function list(raw,sessions={}){
  const store=normalizeStore(raw);
  return `<section class="iv-shell"><header class="lesson-head"><p class="eyebrow">INVENTION WORKSHOP</p><h1>発明工房</h1><p>身近な困りごとを電気とプログラムで解決しよう。</p><p>小6〜中学・発展 / 5課題 ・ 保存した設計 ${Object.keys(store.designs).length}件</p></header><div class="iv-task-grid">${tasks.map(t=>{const saved=store.designs[t.id],current=sessions[t.id],r=saved?report(t.id,saved.design):null;return `<button class="iv-task" data-action="invent-open" data-target="${t.id}">${DenkiVisual.taskArt(t.id)}<span><strong>${esc(t.name)}</strong><span>${esc(t.description)}</span><small>${current?.dirty?"編集途中・未保存":saved?(r.passed?"✓ 保存済み・全条件達成":"保存済み・改善できる"):"はじめる →"}</small></span></button>`}).join("")}</div><p class="notice">すべて仮想の学習装置です。安全・健康・防犯を保証する製品ではありません。実物への接続は先生・保護者と公式の手順で行ってね。</p></section>`;
 }
 function inputText(t,inputs){return t.sensorIds.map(sid=>sid==="button"?"ボタンA："+(inputs[sid]?"押している":"はなしている"):sensors[sid].name+"："+inputs[sid]+sensors[sid].unit).join(" / ")}
 function display(pattern,on){
  const rows=patterns[pattern].rows.join("").split("");
  return `<div class="iv-device" role="img" aria-label="${on?esc(patterns[pattern].name+"を表示中"):"LED消灯"}"><span class="iv-device-label">VIRTUAL micro:bit</span><div class="iv-led-grid">${rows.map(v=>`<span class="iv-led ${on&&v==="#"?"lit":""}"></span>`).join("")}</div><strong>${on?esc(patterns[pattern].name)+" 表示中":"消灯"}</strong></div>`;
 }
 function preview(state){
  const t=get(state.id),s=t.tests[state.caseIndex]||t.tests[0],on=evaluate(t.id,state.design,s.inputs);
  return `<div class="iv-preview-inner">${display(state.design.pattern,on)}<div><h3>${esc(s.name)}</h3><p>${esc(inputText(t,s.inputs))}</p><p>目標：${s.expected?"点灯・表示":"消灯"}</p><p><strong>${on===s.expected?"✓ 目標と一致":"△ 目標と異なる"}</strong></p><p class="tiny">これは選んだ1場面の確認。すべての場面でも確かめよう。</p></div></div>`;
 }
 function renderReport(state){
  if(!state.tested)return '<p>設計を変更したら、もう一度すべての場面でテストしよう。</p>';
  const t=get(state.id),r=report(t.id,state.design);
  return `<section class="iv-report ${r.passed?"iv-pass":""}" id="iv-result" tabindex="-1"><h3>${r.passed?"✓ 全場面で目標達成！":"設計を見直そう"}</h3><p>点灯・消灯の一致：<strong>${r.correct} / ${r.total}</strong>　表示の種類：${r.patternOK?"✓ 一致":"△ 目標と異なる"}</p><div class="table-scroll"><table><thead><tr><th>場面</th><th>目標</th><th>設計の結果</th><th>確認</th></tr></thead><tbody>${r.rows.map(s=>`<tr><th scope="row">${esc(s.name)}<small>${esc(inputText(t,s.inputs))}</small></th><td>${s.expected?"点灯":"消灯"}</td><td>${s.actual?"点灯":"消灯"}</td><td>${s.actual===s.expected?"✓ 一致":"△ 見直し"}</td></tr>`).join("")}</tbody></table></div>${t.id==="eco-light"?`<p>各場面を同じ長さと仮定すると、常時点灯 ${r.total}場面に対して、この設計では ${r.on}場面点灯するよ。これは点灯回数の比較で、実際の消費電力量・節電率ではないよ。</p>`:""}${!r.passed?`<p><strong>ヒント：</strong>${esc(t.hint)}${!r.patternOK?" 表示の種類も目標に合わせよう。":""}</p>`:"<p>どうしてこの条件でうまくいったか、実験ノートにまとめよう。</p>"}</section>`;
 }
 function render(state,saved=false){
  const t=get(state.id),d=state.design;
  const choice=(action,target,label,active)=>`<button data-action="${action}" data-target="${esc(target)}" aria-pressed="${active}">${esc(label)}</button>`;
  const rules=t.sensorIds.map(sid=>{const s=sensors[sid],r=d.rules[sid];return `<fieldset class="iv-rule"><legend>${esc(s.name)}の条件</legend>${sid==="button"?`<p>もしボタンAが…</p><div class="iv-options">${choice("invent-value",sid+":0","はなしている",r.value===0)}${choice("invent-value",sid+":1","押している",r.value===1)}</div>`:`<label for="iv-threshold-${sid}">基準の値 <output id="iv-value-${sid}">${r.value}${esc(s.unit)}</output></label><input class="iv-slider" id="iv-threshold-${sid}" data-invent-range="${sid}" type="range" min="${s.min}" max="${s.max}" step="1" value="${r.value}"><div class="iv-options">${operators(sid).map(op=>choice("invent-op",sid+":"+op,ops[op],r.op===op)).join("")}</div>`}</fieldset>`}).join("");
  return `<article class="iv-shell"><header class="lesson-head"><p class="eyebrow">発明工房 / DESIGN CHALLENGE</p><h1>${esc(t.name)}</h1><p>${esc(t.description)}</p></header><section class="iv-panel iv-goal"><h2>1. 解決したいこと</h2><p><strong>${esc(t.goal)}</strong></p><p>目標の表示：${esc(patterns[t.output].name)}</p><label for="iv-prediction">どんな条件なら動きそう？（予想・任意）</label><textarea id="iv-prediction" maxlength="500" rows="2">${esc(d.prediction)}</textarea><p id="iv-print-prediction" class="iv-print-text">${esc(d.prediction)}</p></section><section class="iv-panel"><h2>2. 装置を設計する</h2><p>もし（入力の条件）→ LEDを表示する。それ以外 → 消灯する。</p>${rules}${t.sensorIds.length===2?`<h3>二つの条件をつなぐ</h3><div class="iv-options">${choice("invent-join","and","AND：両方",d.join==="and")}${choice("invent-join","or","OR：どちらか",d.join==="or")}</div>`:""}<h3>表示の種類</h3><div class="iv-options">${Object.entries(patterns).map(([id,p])=>choice("invent-pattern",id,p.name,d.pattern===id)).join("")}</div></section><section class="iv-panel"><h2>3. 動作をためす</h2><div class="iv-options iv-cases">${t.tests.map((s,i)=>choice("invent-case",String(i),s.name,state.caseIndex===i)).join("")}</div><div id="iv-preview">${preview(state)}</div><button class="primary iv-run" data-action="invent-test">すべての場面でテストする →</button><div id="iv-report">${renderReport(state)}</div></section><section class="iv-panel"><h2>4. 振り返りと設計の保存</h2><label for="iv-note">わかったこと・改善したこと（任意）</label><textarea id="iv-note" maxlength="2000" rows="4">${esc(d.note)}</textarea><p id="iv-print-note" class="iv-print-text">${esc(d.note)}</p><div class="iv-save-state" id="iv-save-state" role="status">${esc(state.message||(state.dirty?"編集途中・未保存":saved?"この端末に保存済み":"まだ保存していません"))}</div><div class="iv-actions"><button class="primary" data-action="invent-save">${saved?"この課題の設計を上書き保存":"この課題の設計を保存"}</button><button class="secondary" data-action="print">印刷 / PDF</button></div><p class="tiny">課題ごとに1件の設計を端末内に保存するよ。未保存の設計はページの再読み込みで失われるよ。</p></section><section class="iv-panel"><h2>さらに学ぶ</h2><div class="iv-actions"><button class="secondary" data-action="book-topic" data-target="${t.book}">しくみ図鑑を見る →</button><button class="secondary" data-lesson="${t.lesson}">関連するプログラミング実験へ →</button><button class="secondary" data-action="free">自由回路実験へ →</button></div><details><summary>MakeCode向けJavaScript（試作コード）</summary><p>画面内の条件と同じ処理を行うコード。実機の動作・転送は未検証。音の実験はmicro:bit V2。ボタンAは利用中の合図として扱い、人の存在を測るセンサーではないよ。</p><pre>${esc(code(t.id,d))}</pre><a href="https://makecode.microbit.org/" target="_blank" rel="noopener noreferrer">MakeCodeを開く ↗</a></details></section><p class="notice">仮想入力は実際の計測値ではありません。家庭用電源や危険な配線を実物で試さないこと。温度・音の装置は安全や健康を守る警報器ではありません。</p></article>`;
 }
 return {sensors,patterns,tasks,get,normalizeDesign,normalizeStore,saveRecord,start,change,selectCase,evaluate,report,code,entry,list,render,preview,renderReport};
})();
if(typeof module!=="undefined")module.exports=InventionLab;
