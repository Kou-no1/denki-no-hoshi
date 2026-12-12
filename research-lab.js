/* Independent research notebook: model predictions, one variable, explicit storage. */
const ResearchLab=(()=>{
 const E=typeof Experiments!=="undefined"?Experiments:require("./experiments.js");
 const I=typeof InquiryLab!=="undefined"?InquiryLab:require("./inquiry-lab.js");
 const specs=[
  ["coil-turns","n",[20,40,80,120,160],"回",{},{title:"巻き数と電磁石の強さ",question:"コイルの巻き数を変えると、電磁石の強さはどうなる？"}],
  ["generator-speed","rpm",[0,30,60,120,180],"回/分",{},{title:"回す速さと発電",question:"発電機を回す速さと発生する電圧には、どんな関係がある？"}],
  ["solar-light","sun",[0,25,50,75,100],"%",{},{title:"光の強さと発電",question:"光の強さを変えると、発電電力はどう変わる？"}],
  ["charge-time","t",[0,1,2,4,8],"秒",{mode:0},{title:"充電時間と電圧",question:"充電時間を長くしていくと、コンデンサーの電圧はどう変わる？"}]
 ];
 const topics=specs.map(([id,key,values,unit,fixed,copy])=>{
  const s=I.scene(id,0);
  return {id,key,values,unit,fixed,course:s.course,variable:s.variable,metric:s.metric,resultUnit:s.unit,conditions:s.fixedLabel,model:s.model,intro:s.intro,experiment:s.experiment,...copy};
 });
 const ids=topics.map(t=>t.id),topic=id=>topics.find(t=>t.id===id)||null;
 const predictions={increase:"大きくなる",decrease:"小さくなる",same:"変わらない",other:"別の変わり方",unsure:"まだわからない"};
 const limits={question:160,hypothesis:500,conclusion:800,nextQuestion:300};
 const own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k),obj=o=>o!==null&&typeof o==="object"&&!Array.isArray(o);
 const exact=(o,ks)=>obj(o)&&Object.keys(o).length===ks.length&&ks.every(k=>own(o,k));
 const check=(ok,msg)=>{if(!ok)throw Error("自由研究の記録形式を確認してください："+msg)};
 const copy=x=>JSON.parse(JSON.stringify(x));
 const ordered=a=>Array.isArray(a)&&a.every((n,i)=>Number.isInteger(n)&&n>=0&&n<5&&(i===0||a[i-1]<n));
 function validateState(s){
  check(exact(s,["schemaVersion","id","choices","prediction","measured",...Object.keys(limits)])&&s.schemaVersion===1&&ids.includes(s.id),"版・テーマ");
  check(ordered(s.choices)&&ordered(s.measured)&&s.measured.every(n=>s.choices.includes(n)),"条件");
  check(s.prediction===null||own(predictions,s.prediction),"予想");
  check(!s.measured.length||s.choices.length>=3&&s.prediction!==null,"測定前の計画");
  for(const [k,n] of Object.entries(limits))check(typeof s[k]==="string"&&s[k].length<=n,k);
  return s;
 }
 function start(id){if(!topic(id))return null;return {schemaVersion:1,id,choices:[0,2,4],prediction:null,measured:[],question:"",hypothesis:"",conclusion:"",nextQuestion:""}}
 function edit(s,fn){validateState(s);const n=copy(s);return fn(n)===false?s:validateState(n)}
 function toggle(s,i){return edit(s,n=>{
  if(n.measured.length||!Number.isInteger(i)||i<0||i>4)return false;
  n.choices=n.choices.includes(i)?n.choices.filter(x=>x!==i):[...n.choices,i].sort((a,b)=>a-b);n.prediction=null;
 })}
 function predict(s,p){return edit(s,n=>{if(n.measured.length||n.choices.length<3||!own(predictions,p)||n.prediction===p)return false;n.prediction=p})}
 function note(s,k,v){return edit(s,n=>{if(!own(limits,k)||typeof v!=="string"||n[k]===v.slice(0,limits[k]))return false;n[k]=v.slice(0,limits[k])})}
 function measure(s,i){return edit(s,n=>{if(n.choices.length<3||n.prediction===null||!n.choices.includes(i)||n.measured.includes(i))return false;n.measured=[...n.measured,i].sort((a,b)=>a-b)})}
 function derive(s){
  validateState(s);const t=topic(s.id);
  const rows=s.choices.map(i=>({i,label:t.values[i]+t.unit,value:s.measured.includes(i)?E[t.experiment].calc({...t.fixed,[t.key]:t.values[i]}).value:null}));
  return {topic:t,rows,canMeasure:s.choices.length>=3&&s.prediction!==null,locked:s.measured.length>0,complete:s.choices.length>=3&&s.measured.length===s.choices.length};
 }
 const emptyStore=()=>({schemaVersion:1,entries:{}});
 const dateOK=v=>typeof v==="string"&&/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d\.\d{3}Z$/.test(v)&&Number.isFinite(Date.parse(v))&&new Date(v).toISOString()===v;
 function validateStore(s){
  check(exact(s,["schemaVersion","entries"])&&s.schemaVersion===1&&obj(s.entries),"保存の版");
  for(const [id,r] of Object.entries(s.entries)){check(ids.includes(id)&&exact(r,["state","savedAt"])&&dateOK(r.savedAt),"保存項目");check(validateState(r.state).id===id,"テーマID")}
  return s;
 }
 function save(store,s,date){validateStore(store);validateState(s);check(dateOK(date),"日時");const n=copy(store);n.entries[s.id]={state:copy(s),savedAt:date};return validateStore(n)}
 function resume(store,id){validateStore(store);return own(store.entries,id)?copy(store.entries[id].state):null}
 function remove(store,id){validateStore(store);const n=copy(store);if(ids.includes(id))delete n.entries[id];return n}
 const esc=x=>String(x??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[c]);
 const fmt=x=>x===null?"—":x.toFixed(3);
 function art(t,i){
  const s=I.scene(t.id,0),label=t.values[i]+t.unit,input={...t.fixed,[t.key]:t.values[i]};
  // Diagram is an input illustration; no calculated result is passed.
  return I.diagram({...s,options:[label],inputs:[input]},0);
 }
 function entry(course,store){
  const list=topics.filter(t=>!course||t.course===course);if(!list.length)return "";
  const n=list.filter(t=>store.entries[t.id]).length;
  return '<button class="iq-entry rs-entry" data-action="research-list"'+(course?' data-target="'+course+'"':'')+'><span class="rs-entry-icon" aria-hidden="true">🔎</span><span><small>自由研究スタジオ・'+list.length+'テーマ</small><strong>自分の実験を計画する →</strong><span>調べたい条件をえらんで、自分のグラフをつくろう。</span><span class="iq-entry-progress">'+(n?'保存した研究 '+n+'件':'計画 → 予想 → 測定 → 考察')+'</span></span></button>';
 }
 function catalog(store,course=null,sessions={}){
  const list=topics.filter(t=>!course||t.course===course);
  return '<section class="iq-shell rs-shell"><header class="lesson-head"><p class="eyebrow">MY SCIENCE PROJECT</p><h1>自由研究スタジオ</h1><p>気になることを、3〜5つの条件で調べてみよう。</p></header><div class="iq-catalog">'+list.map(t=>{
   const state=sessions[t.id]||store.entries[t.id]?.state;
   return '<button class="iq-theme" data-action="research-open" data-target="'+t.id+'"><span class="iq-theme-visual" aria-hidden="true">'+art(t,2)+'</span><span class="iq-theme-copy"><small>'+ (t.course==="g5"?"小5":"小6")+'</small><strong>'+esc(t.title)+'</strong><span>'+esc(t.question)+'</span><b>'+(state?state.measured.length+'/'+state.choices.length+' 条件測定・続きから →':'研究をはじめる →')+'</b></span></button>';
  }).join("")+'</div>'+(course?'<button class="secondary" data-action="research-list">全テーマを見る</button>':'')+'<p class="iq-note">画面のモデル値は実物の測定値ではありません。研究は名前を入れず、必要な記録だけこの端末に保存できます。</p></section>';
 }
 function resultTable(d,real=false){
  return '<div class="iq-table-wrap"><table class="iq-table rs-table"><caption>'+(real?"実物の観察欄（先生・保護者と）":"モデルの測定結果")+'</caption><thead><tr><th scope="col">'+esc(d.topic.variable)+'</th><th scope="col">'+(real?"観察したこと・数値・単位":esc(d.topic.metric)+"（"+esc(d.topic.resultUnit)+"）")+'</th></tr></thead><tbody>'+d.rows.map(r=>'<tr><th scope="row">'+esc(r.label)+'</th><td>'+(real?"　":r.value===null?"未測定":fmt(r.value))+'</td></tr>').join("")+'</tbody></table></div>';
 }
 function graph(d){
  if(!d.rows.some(r=>r.value!==null))return "";
  const max=Math.max(...d.rows.map(r=>r.value??0),1e-9);
  return '<div class="iq-chart rs-chart"><p class="iq-chart-title">'+esc(d.topic.metric)+'（'+esc(d.topic.resultUnit)+'）</p><p class="iq-chart-scale">測定した条件だけを同じ目盛り（0から）で表示。</p>'+d.rows.filter(r=>r.value!==null).map(r=>'<div class="rs-bar"><b>'+esc(r.label)+'</b><span class="iq-track" aria-hidden="true"><i style="width:'+100*r.value/max+'%"></i></span><strong>'+fmt(r.value)+'</strong></div>').join("")+'</div>';
 }
 const area=(id,label,value)=>'<label for="rs-'+id+'">'+label+'</label><textarea id="rs-'+id+'" data-research-note="'+id+'" maxlength="'+limits[id]+'" rows="2">'+esc(value)+'</textarea>';
 const panel=(n,title,content)=>'<section class="iq-panel"><div class="iq-panel-title"><span class="iq-number">'+n+'</span><h2>'+title+'</h2></div>'+content+'</section>';
 function render(state,opts={}){
  const d=derive(state),t=d.topic,s=state;
  const choices=t.values.map((v,i)=>'<button class="rs-choice" data-action="research-choice" data-target="'+i+'" aria-pressed="'+s.choices.includes(i)+'" '+(d.locked?'disabled':'')+'><span aria-hidden="true">'+art(t,i)+'</span><strong>'+esc(v+t.unit)+'</strong><span>'+(s.choices.includes(i)?'✓ 選択中':'選ぶ')+'</span></button>').join("");
  const pred=Object.entries(predictions).map(([k,v])=>'<button data-action="research-predict" data-target="'+k+'" aria-pressed="'+(s.prediction===k)+'" '+(s.choices.length<3||d.locked?'disabled':'')+'>'+esc(v)+'</button>').join("");
  const measureButtons=d.rows.map(r=>'<button data-action="research-measure" data-target="'+r.i+'" '+(!d.canMeasure||r.value!==null?'disabled':'')+'><strong>'+esc(r.label)+'</strong><span>'+(r.value===null?"測定する":"✓ 測定済み")+'</span></button>').join("");
  const confirm=opts.confirm?'<section id="rs-confirm" class="iq-confirm" tabindex="-1"><h2>'+(opts.confirm==="restart"?"この画面の研究を最初からやり直す？":"保存した研究1件を削除する？")+'</h2><p>'+(opts.confirm==="restart"?"画面の計画・予想・測定・メモを初期化します。保存した記録は保存し直すまで残ります。":"端末に保存したこのテーマの1件だけを削除します。画面の研究は残ります。")+'</p><div class="iq-bottom-actions"><button class="secondary" data-action="research-cancel">やめる</button><button class="danger" data-action="research-confirm">確認して実行</button></div></section>':"";
  return '<section class="iq-shell rs-shell"><header class="lesson-head"><p class="eyebrow">MY SCIENCE PROJECT / '+(t.course==="g5"?"小5":"小6")+'</p><h1>'+esc(t.title)+'</h1><p>'+esc(t.question)+'</p></header><div class="iq-topline"><strong>'+s.measured.length+' / '+s.choices.length+' 条件を測定</strong><button class="secondary" data-action="research-list">テーマ一覧</button></div>'+confirm+
   panel(1,"研究の計画",area("question","自分の問い（任意）",s.question)+'<dl class="iq-condition-summary"><div><dt>変える条件</dt><dd>'+esc(t.variable)+'</dd></div><div><dt>同じにする条件</dt><dd>'+esc(t.conditions)+'</dd></div></dl><p class="iq-condition-status">'+(d.locked?"測定を始めたので条件を固定しています。変更するには保存・印刷してからやり直します。":"3〜5つの条件を選ぼう。現在 "+s.choices.length+" 個。")+'</p><div class="rs-choice-grid" role="group" aria-label="調べる条件">'+choices+'</div>')+
   panel(2,"予想する",'<p>'+esc(t.variable)+'を増やすと、'+esc(t.metric)+'は？</p><div class="iq-predictions" role="group" aria-label="予想">'+pred+'</div>'+area("hypothesis","予想の理由（任意）",s.hypothesis)+(d.locked?"<p class=\"iq-note\">測定前に選んだ予想は固定しています。メモは追記・見直しできます。</p>":""))+
   panel(3,"一つずつ測定する",'<p class="iq-note">3条件以上を選び、予想してから測定できます。各条件を独立に計算するシミュレーションです。</p><div class="rs-measure-grid">'+measureButtons+'</div><div id="rs-results" tabindex="-1">'+resultTable(d)+graph(d)+'</div>')+
   panel(4,"考察・次の問い",'<p class="iq-note">'+(d.complete?"選んだ条件をすべて測定したね。グラフを見て、自分のことばで考えよう。":"結果がそろう前でも、気づいたことを記録できます。")+' 正誤や能力は自動判定しません。</p>'+area("conclusion","分かったこと・考えたこと",s.conclusion)+area("nextQuestion","次に調べたいこと",s.nextQuestion))+
   '<section class="iq-save-panel rs-save"><h2>研究を残す</h2><p id="rs-save-status" role="status">'+esc(opts.message||(opts.dirty?"未保存の編集があります。":"保存したところから開いています。"))+'</p><div class="rs-measure-grid"><button class="primary" data-action="research-save">この端末に保存する</button><button class="secondary" data-action="research-print">実験ノートを見る・印刷</button><button class="secondary" data-action="research-export">JSONで書き出す</button></div><p class="iq-note">各テーマ1件、最大4件。保存するとこのテーマの記録を更新します。別の学習記録には影響しません。</p><details><summary>研究をやり直す・保存を削除する</summary><p>必要な記録は先にJSONや印刷で残してください。</p><button class="secondary" data-action="research-restart-request">この画面をやり直す</button>'+(opts.saved?'<button class="danger" data-action="research-delete-request">このテーマの保存を削除</button>':'')+'</details></section><details class="iq-model"><summary>モデル・実物の安全について</summary><p>'+esc(t.model)+'</p><p>'+esc(t.intro)+'</p><p>実物の観察は先生・保護者と器具の定格・説明書を確認し、家庭用電源やショートを試さない。数値は画面のモデルであり実物の結果ではありません。</p></details></section>';
 }
 function printPreview(s){
  const d=derive(s),t=d.topic;
  const box=(label,v)=>'<section class="iq-print-writing"><h3>'+label+'</h3><p>'+esc(v||"　")+'</p></section>';
  const header=(suffix)=>'<header class="iq-print-heading"><div><p>でんきのほし / 自由研究スタジオ</p><h2>'+esc(t.title)+'</h2></div><strong>'+suffix+'</strong></header>';
  const fixed='<dl class="iq-print-conditions"><div><dt>変える条件</dt><dd>'+esc(t.variable)+'</dd></div><div><dt>同じにする条件</dt><dd>'+esc(t.conditions)+'</dd></div></dl>';
  const footer='<footer class="iq-print-foot"><p>🌱まなびたね/manabitane.jp　活動の記録。能力の診断ではありません。</p></footer>';
  return '<section class="iq-print-preview rs-print"><div class="iq-print-toolbar no-print"><h1>自由研究ノート</h1><p>1枚目は画面内の研究。2枚目は実物の観察用です。長いメモは次のページへ続きます。</p><div class="iq-bottom-actions"><button class="primary" data-action="print">印刷 / PDFに保存</button><button class="secondary" data-action="research-return">研究にもどる</button></div></div><article class="iq-print-sheet">'+header("モデルの記録")+'<p>'+esc(s.question||t.question)+'</p>'+fixed+box("予想・理由",(s.prediction?predictions[s.prediction]:"未記入")+(s.hypothesis?" / "+s.hypothesis:""))+resultTable(d)+graph(d)+box("分かったこと・考えたこと",s.conclusion)+box("次に調べたいこと",s.nextQuestion)+'<p class="iq-note">'+esc(t.model)+'</p>'+footer+'</article><article class="iq-print-sheet">'+header("実物の観察用")+'<p>'+esc(s.question||t.question)+'</p>'+fixed+'<p>実物の器具・条件・測り方は先生・保護者と決める。画面の数値を実測値として書かない。</p><div class="rs-print-art" aria-hidden="true">'+art(t,2)+'</div>'+box("実際に使う器具・安全・測り方","")+resultTable(d,true)+box("気づき・画面との違い","")+box("次に確かめたいこと","")+'<p>家庭用電源・ショートは試さない。器具の定格・説明書に従い、先生・保護者と安全を確認する。</p>'+footer+'</article></section>';
 }
 return {ids,topics,topic,predictions,limits,validateState,start,toggle,predict,note,measure,derive,emptyStore,validateStore,save,resume,remove,entry,catalog,render,printPreview};
})();
if(typeof module!=="undefined")module.exports=ResearchLab;
