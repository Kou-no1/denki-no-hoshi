/* でんきのほし — controlled comparison using the existing DC solver. */
const ComparisonLab=(function comparisonFactory(){
 const scenes=[
  {id:"switch",course:"g3",title:"スイッチを入れると？",variable:"スイッチ",options:["開いている（切）","閉じている（入）"],fixed:"乾電池1個・同じ豆電球・同じ配線",metric:"豆電球の電力（明るさの目安）",key:"power",unit:"W",explain:"スイッチを閉じると電気の通り道が輪になり、電流が流れる。開くと電流がほぼ流れなくなる。",related:"3-3"},
  {id:"cell-count",course:"g4",title:"乾電池を1個から2個に",variable:"乾電池の数",options:["1個","2個（直列）"],fixed:"同じ種類の乾電池・同じ豆電球",metric:"豆電球の電力（明るさの目安）",key:"power",unit:"W",explain:"同じ乾電池を同じ向きに直列につなぐと起電力が増え、このモデルでは豆電球を流れる電流と電力が大きくなる。",related:"4-1"},
  {id:"cell-connection",course:"g4",title:"乾電池の直列と並列",variable:"乾電池2個のつなぎ方",options:["直列つなぎ","並列つなぎ"],fixed:"同じ乾電池2個・同じ豆電球",metric:"豆電球の電力（明るさの目安）",key:"power",unit:"W",explain:"直列では2個分の起電力が加わる。並列では起電力は1個分と同じだが、この内部抵抗モデルでは電圧降下が小さくなる。",related:"4-2"},
  {id:"bulb-connection",course:"mid",title:"豆電球2個の直列と並列",variable:"豆電球2個のつなぎ方",options:["直列つなぎ","並列つなぎ"],fixed:"同じ乾電池1個・同じ豆電球2個",metric:"豆電球1個あたりの電力（明るさの目安）",key:"power",unit:"W",explain:"並列では各豆電球が電源の両端につながる。直列では同じ電流が2個を通る。このモデルでは並列の各電球の電力が大きい。",related:"m-5"},
  {id:"resistance",course:"mid",title:"抵抗を大きくすると？",variable:"抵抗値",options:["10 Ω","20 Ω"],fixed:"同じ乾電池1個・同じ配線",metric:"抵抗器を流れる電流",key:"current",unit:"A",explain:"同じ電源では抵抗が大きいほど電流は小さくなる。内部抵抗を含むため電源の端子電圧もわずかに変化する。",related:"m-1"}
 ];
 const scene=id=>scenes.find(x=>x.id===id);
 const part=(id,type,value,closed=false)=>({id,type,value,closed});
 const battery=(id,voltage=1.5)=>part(id,"battery",voltage);
 const bulb=id=>part(id,"bulb",10);
 function build(id,choice,settings={}){
  if(!scene(id)||![0,1].includes(choice)||!settings||typeof settings!=="object"||Array.isArray(settings)||Object.keys(settings).some(k=>k!=="cellVoltage"))return null;
  const cellVoltage=settings.cellVoltage===undefined?1.5:settings.cellVoltage;
  if(![1.2,1.5].includes(cellVoltage))return null;
  const cell=id=>battery(id,cellVoltage);
  let top=[[bulb("l")]],bottom=[[cell("b")]];
  if(id==="switch")top=[[bulb("l"),part("s","switch",0,choice===1)]];
  if(id==="cell-count"&&choice===1)bottom=[[cell("b"),cell("b2")]];
  if(id==="cell-connection")bottom=choice===0?[[cell("b"),cell("b2")]]:[[cell("b")],[cell("b2")]];
  if(id==="bulb-connection")top=choice===0?[[bulb("l"),bulb("l2")]]:[[bulb("l")],[bulb("l2")]];
  if(id==="resistance")top=[[part("l","resistor",choice===0?10:20)]];
  const branches=[...top,...bottom],parts=branches.flat(),wires=[];
  for(const row of branches)for(let i=0;i<row.length-1;i++)wires.push([row[i].id+":b",row[i+1].id+":a"]);
  for(const row of branches.slice(1)){
   wires.push([branches[0][0].id+":a",row[0].id+":a"]);
   wires.push([branches[0].at(-1).id+":b",row.at(-1).id+":b"]);
  }
  return {top,bottom,parts,wires};
 }
 function measure(id,choice,solver=Circuit,settings={}){
  const circuit=build(id,choice,settings);if(!circuit)return null;
  const solved=solver.solve(circuit.parts,circuit.wires),r=solved.results.l;
  const clean=x=>Math.abs(x)<1e-6?0:Math.abs(x);
  return {current:clean(r.current),voltage:clean(r.voltage),power:clean(r.power),warning:solved.warning};
 }
 const start=id=>scene(id)?{id,a:0,b:1,prediction:null,measured:false,note:""}:null;
 function choose(state,side,value){
  if(!state||!["a","b"].includes(side)||![0,1].includes(value)||state[side]===value)return state;
  return {...state,[side]:value,prediction:null,measured:false};
 }
 const predict=(state,value)=>state&&!state.measured&&["a","b","same","skip"].includes(value)?{...state,prediction:value}:state;
 const reveal=state=>state&&state.prediction!==null?{...state,measured:true}:state;
 function compare(state,solver=Circuit){
  const s=scene(state?.id);if(!s)return null;
  const a=measure(s.id,state.a,solver),b=measure(s.id,state.b,solver),diff=a[s.key]-b[s.key];
  return {a,b,winner:Math.abs(diff)<1e-7?"same":diff>0?"a":"b",controlled:state.a!==state.b};
 }
 function diagnose(parts,wires,solution){
  const sources=parts.filter(p=>p.type==="battery"),loads=parts.filter(p=>["bulb","motor","led","resistor","coil"].includes(p.type));
  function wireConnected(a,b){
   const seen=new Set(),stack=[a];while(stack.length){const t=stack.pop();if(t===b)return true;if(seen.has(t))continue;seen.add(t);for(const [x,y] of wires){if(x===t)stack.push(y);if(y===t)stack.push(x)}}return false;
  }
  if(sources.some(p=>wireConnected(p.id+":a",p.id+":b")))return {kind:"danger",title:"電池の両端が導線だけでつながっている",hint:"ショートの状態。画面内で配線を見直そう。実物では絶対に試さないでね。"};
  if(solution.warning)return {kind:"danger",title:"安全・計算の警告",hint:solution.warning};
  if(!sources.length)return {kind:"check",title:"電源がないよ",hint:"電池など、電気を供給する部品を確認しよう。"};
  if(!loads.length)return {kind:"check",title:"観察する部品がないよ",hint:"豆電球など、電気を使う部品を確認しよう。"};
  const active=loads.filter(p=>Math.abs(solution.results[p.id]?.current||0)>1e-5);
  if(active.length===loads.length)return {kind:"ok",title:"観察する部品に電流が流れているよ",hint:"電流・電圧を見て、予想した動きとくらべよう。配線の正しさや実物での安全を保証するものではないよ。"};
  const hints=["電池の＋極から−極まで、電気の通り道が輪になっているか確認しよう。"];
  if(parts.some(p=>p.type==="switch"&&!p.closed))hints.push("開いているスイッチがあるよ。");
  if(loads.some(p=>p.type==="led"&&!active.includes(p)))hints.push("LEDの向きと電圧を確認しよう。");
  if(parts.some(p=>p.type==="conductor"&&!p.value))hints.push("電気を通さない試料が入っているよ。");
  return {kind:"check",title:active.length?"電流がほぼ流れない部品があるよ":"電気を使う部品に電流がほぼ流れていないよ",hint:hints.join("")};
 }
 const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[c]);
 const fmt=x=>Number.isFinite(x)?x.toFixed(3):"—";
 function diagram(id,choice,measured=false,result=null,settings={}){
  const b=build(id,choice,settings);if(!b)return "";
  const rows=[...b.top,...b.bottom],ys=rows.length===2?[38,168]:[38,103,168];
  const left=28,right=292;
  const parts=[],lines=[`<path d="M${left} ${ys[0]}V${ys.at(-1)}M${right} ${ys[0]}V${ys.at(-1)}"/>`],dots=[];
  const label=(x,y,t)=>`<text x="${x}" y="${y}" text-anchor="middle">${esc(t)}</text>`;
  rows.forEach((row,i)=>{
   const y=ys[i],xs=row.length===1?[160]:[108,212];let prev=left;
   row.forEach((p,j)=>{
    const x=xs[j],a=x-26,end=x+26;
    lines.push(`<path d="M${prev} ${y}H${a}"/>`);prev=end;
    if(p.type==="battery")parts.push(`<g transform="translate(${x} ${y})"><path d="M-26 0H-5M5 0H26M-5 -15V15M5 -9V9" class="cl-symbol"/><text x="-14" y="-12">+</text><text x="14" y="-12">−</text></g>${label(x,y+29,p.value+" V")}`);
    else if(p.type==="bulb"){
     const glow=measured&&result?Math.min(.95,Math.sqrt(result.power/.85)*.9):0;
     parts.push(`<g transform="translate(${x} ${y})"><circle r="24" fill="#f5cf63" opacity="${glow}"/><path d="M-26 0H-16M16 0H26" class="cl-symbol"/><circle r="16" fill="${glow>0?"#fff1b7":"#fffdf8"}" stroke="#314e5b" stroke-width="2.3"/><path d="M-11-11L11 11M11-11L-11 11" class="cl-symbol"/></g>${label(x,y+31,"豆電球")}`);
    }else if(p.type==="switch")parts.push(`<g transform="translate(${x} ${y})"><path d="M-26 0H-12M12 0H26M-12 0L12 ${p.closed?0:-17}" class="cl-symbol"/><circle cx="-12" r="3" fill="#314e5b"/><circle cx="12" r="3" fill="#314e5b"/></g>${label(x,y+27,p.closed?"入":"切")}`);
    else parts.push(`<g transform="translate(${x} ${y})"><path d="M-26 0H-18M18 0H26" class="cl-symbol"/><rect x="-18" y="-8" width="36" height="16" rx="1" fill="#fffdf8" stroke="#314e5b" stroke-width="2"/></g>${label(x,y+27,p.value+" Ω")}`);
   });
   lines.push(`<path d="M${prev} ${y}H${right}"/>`);
   if(i>0&&i<rows.length-1)dots.push(`<circle cx="${left}" cy="${y}" r="3.2"/><circle cx="${right}" cy="${y}" r="3.2"/>`);
  });
  return `<svg class="cl-diagram" viewBox="0 0 320 204" role="img" aria-label="${esc(scene(id).title+"："+scene(id).options[choice])}"><g class="cl-wires">${lines.join("")}</g><g fill="#486e7d">${dots.join("")}</g>${parts.join("")}</svg>`;
 }
 function entry(course=null){
  const candidates=scenes.filter(s=>!course||s.course===course);if(!candidates.length)return "";
  return `<button class="cl-entry" data-action="compare-open" data-target="${candidates[0].id}">${DenkiVisual.featureArt("compare")}<span><small>比較実験室 ${course?"・この学年":"・5テーマ"}</small><strong>2つの回路をくらべる →</strong><span>予想してから、同じ条件で結果を測ってみよう。</span></span></button>`;
 }
 function render(state){
  const s=scene(state.id),r=state.measured?compare(state):null;
  const side=(key,label)=>{const n=state[key],z=r?.[key];
   return `<section class="cl-side"><h3>条件 ${label}</h3><div class="cl-options no-print" role="group" aria-label="条件 ${label}">${s.options.map((o,i)=>`<button data-action="compare-choice" data-target="${key}:${i}" aria-pressed="${i===n}">${esc(o)}</button>`).join("")}</div><p class="cl-chosen">選んだ条件：<strong>${esc(s.options[n])}</strong></p>${diagram(s.id,n,state.measured,z)}${z?`<p class="tiny">観察する部品1個の測定値</p><dl class="cl-readings"><div><dt>電流</dt><dd>${fmt(z.current)} A</dd></div><div><dt>電圧</dt><dd>${fmt(z.voltage)} V</dd></div><div><dt>電力</dt><dd>${fmt(z.power)} W</dd></div></dl>`:'<p class="cl-hidden-result">測定するまで数値は表示しないよ。</p>'}</section>`;
  };
  const predictionLabels={a:"Aのほうが大きい",b:"Bのほうが大きい",same:"同じ",skip:"予想せずに測る"};
  let resultHTML="";
  if(r){
   const max=Math.max(r.a[s.key],r.b[s.key],1e-9),winner=r.winner==="same"?"AとBは同じ":r.winner==="a"?"Aのほうが大きい":"Bのほうが大きい";
   const bars=["a","b"].map(k=>`<div class="cl-bar-row"><b>${k.toUpperCase()}</b><span class="cl-track"><span style="width:${100*r[k][s.key]/max}%"></span></span><strong>${fmt(r[k][s.key])} ${s.unit}</strong></div>`).join("");
   const feedback=state.prediction==="skip"?"結果を見て、理由を考えよう。":r.winner===state.prediction?"予想と同じ結果になったね。理由を考えよう。":"予想と違ったね。何が関係しているか考えよう。";
   resultHTML=`<section class="cl-result" tabindex="-1" id="compare-result"><h2>3. 結果から考える</h2><p><strong>${esc(s.metric)}：${winner}</strong></p>${bars}<p>${esc(feedback)}</p><p>${r.controlled?esc(s.explain):"A・Bが同じ条件なので同じ結果だよ。条件を一つ変えて再測定してみよう。"}</p><p class="tiny">モデルの測定値を小数第3位まで表示。豆電球は固定抵抗10 Ωで、電力は明るさの目安。実際の電球の明るさ・温度・寿命とは異なるよ。</p></section>`;
  }
  return `<div class="cl-shell"><header class="lesson-head"><p class="eyebrow">DUAL CIRCUIT LAB</p><h1>2つの回路をくらべる</h1><p>変える条件を一つにして、予想・測定・考察をしよう。</p></header><div class="cl-topics no-print" aria-label="比較するテーマ">${scenes.map(x=>`<button data-action="compare-open" data-target="${x.id}" aria-pressed="${x.id===s.id}"><small>${x.course==="g3"?"小3":x.course==="g4"?"小4":"中学・発展"}</small>${esc(x.title)}</button>`).join("")}</div><section class="cl-condition"><h2>1. ${esc(s.title)}</h2><p><strong>変える条件：</strong>${esc(s.variable)}</p><p><strong>同じにする条件：</strong>${esc(s.fixed)}</p><p class="cl-condition-status">${state.a===state.b?"A・Bは同じ条件。違う条件を選ぶと比較できるよ。":"A・Bは一つの条件だけが違うよ。"}</p><div class="cl-pair">${side("a","A")}${side("b","B")}</div></section><section class="cl-predict"><h2>2. 予想して測る</h2><p>${esc(s.metric)}はどうなるかな？</p>${state.prediction?`<p>予想：<strong>${esc(predictionLabels[state.prediction])}</strong></p>`:""}<div class="cl-options no-print" role="group" aria-label="予想">${Object.entries(predictionLabels).map(([k,v])=>`<button data-action="compare-predict" data-target="${k}" aria-pressed="${state.prediction===k}" ${state.measured?"disabled":""}>${esc(v)}</button>`).join("")}</div><p class="tiny no-print">条件を変えると予想・測定をやり直すよ。メモは残るよ。</p><button class="primary cl-measure no-print" data-action="compare-measure" ${state.prediction===null||state.measured?"disabled":""}>${state.measured?"測定済み":"AとBを同時に測定する"}</button>${state.prediction===null?'<p class="tiny no-print">上の予想を選ぶか「予想せずに測る」を選んでね。</p>':""}${state.measured?'<button class="secondary no-print" data-action="compare-retry">同じ条件でもう一度予想する</button>':""}</section>${resultHTML}<section class="cl-notes"><h2>実験ノート</h2><label for="compare-note">分かったこと・次にためしたいこと（任意）</label><textarea id="compare-note" rows="4" maxlength="2000" placeholder="わたしは…と考えた。">${esc(state.note)}</textarea><p id="compare-print-note" class="cl-print-note">${esc(state.note)}</p><p class="tiny">この画面のメモはページを開いている間だけ保持されるよ。残したいときは印刷・PDFに保存しよう。</p><div class="cl-note-actions no-print"><button class="secondary" data-action="print">実験ノートを印刷 / PDF</button>${["switch","cell-count","cell-connection"].includes(s.id)?`<button class="secondary" data-action="worksheet-open" data-target="circuit-${s.id}">授業用ワークシート →</button>`:""}<button class="secondary" data-lesson="${s.related}">関連する回路ミッションを開く →</button></div></section><p class="notice">画面内の低電圧・固定抵抗モデル。電池の内部抵抗は0.15 Ω。実際の配線は先生・保護者と器具の定格を確認し、家庭用電源・短絡・過負荷を実物で試さないこと。</p></div>`;
 }
 return {scenes,scene,build,measure,start,choose,predict,reveal,compare,diagnose,diagram,entry,render};
})();
if(typeof module!=="undefined")module.exports=ComparisonLab;
