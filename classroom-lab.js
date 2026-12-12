/* Teacher-only preparation and a separate projection view. No storage, timers, or learner grades. */
const ClassroomLab=(()=>{
 const B=typeof ElectricityBook!=="undefined"?ElectricityBook:null;
 const grades=["g3","g4","g5","g6","code"];
 const short={g3:"小3",g4:"小4",g5:"小5",g6:"小6",code:"小6〜・プログラミング"};
 const groups=grades.map(id=>{const d=B.worksheetPrepData(id);return {id,label:d.label,ids:d.ids}});
 const ids=groups.flatMap(g=>g.ids);
 const stages=[
  {id:"question",label:"問題",time:5,prompt:"何をくらべるのかな？"},
  {id:"predict",label:"予想",time:8,prompt:"AとBはどうなる？　理由も考えよう。"},
  {id:"observe",label:"実験",time:17,prompt:"変える条件は一つ。結果を記録しよう。"},
  {id:"discuss",label:"考察",time:10,prompt:"結果を根拠に、分かったことを説明しよう。"},
  {id:"reflect",label:"振り返り",time:5,prompt:"今日の発見を、次の問いにつなげよう。"}
 ];
 const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[c]);
 function plan(id){
  if(!ids.includes(id))return null;
  const sheet=B.worksheetData(id),bridge=B.worksheetBridgeData(id),group=groups.find(g=>g.ids.includes(id)),guide=B.worksheetGuideData(group.id);
  const schedule=[
   "問いとA・Bの図を提示。変える条件と同じにする条件を見つける。",
   "個人で予想と理由を記入してから、考えを交流する。まだ結果を示さない。",
   bridge.digital+" "+bridge.real,
   "表や図を根拠に、予想と結果を比べる。実物とモデルの違いも区別する。",
   bridge.assessment+" 次に調べたいことを一つ書く。"
  ];
  return {id,sheet,bridge,group,guide,stages:stages.map((s,i)=>({...s,detail:schedule[i],start:stages.slice(0,i).reduce((n,x)=>n+x.time,0),end:stages.slice(0,i+1).reduce((n,x)=>n+x.time,0)}))};
 }
 function valid(s){return !!s&&ids.includes(s.id)&&Number.isInteger(s.step)&&s.step>=0&&s.step<stages.length&&typeof s.revealed==="boolean"&&typeof s.project==="boolean"&&(!s.revealed||s.step>=2)}
 function start(id){return ids.includes(id)?{id,step:0,revealed:false,project:false}:null}
 function move(s,step){
  if(!valid(s)||!Number.isInteger(step)||step<0||step>=stages.length||step===s.step)return s;
  return {...s,step,revealed:step<2?false:s.revealed};
 }
 function reveal(s,show){
  if(!valid(s)||!s.project||s.step<2||typeof show!=="boolean"||s.revealed===show)return s;
  return {...s,revealed:show};
 }
 function mode(s,project){
  if(!valid(s)||typeof project!=="boolean"||s.project===project)return s;
  // Entering projection always starts with the results hidden.
  return {...s,project,revealed:false};
 }
 const btn=(action,label,target=null,style="secondary",more="")=>'<button type="button" class="'+style+'" data-action="'+action+'"'+(target===null?"":' data-target="'+esc(target)+'"')+' '+more+'>'+label+'</button>';
 function entry(group=null){
  if(group&&!grades.includes(group))return "";
  const count=group?groups.find(g=>g.id===group).ids.length:ids.length;
  return '<button class="iq-entry tc-entry" data-action="classroom-list"'+(group?' data-target="'+group+'"':'')+'><span class="tc-entry-icon" aria-hidden="true">▤</span><span><small>先生向け / '+count+'テーマ</small><strong>授業を進める・投影する →</strong><span>45分の流れ、条件A・B、予想、結果提示、振り返り。</span></span></button>';
 }
 function catalog(group=null){
  const list=groups.filter(g=>!group||g.id===group);
  return '<section class="tc-shell iq-shell"><header class="lesson-head"><p class="eyebrow">CLASSROOM / TEACHER STUDIO</p><h1>授業進行スタジオ</h1><p>既存の教材に合わせて、準備と教室への投影を分けて使えます。</p></header><div class="iq-options iq-grade-filters" role="group" aria-label="学年でしぼる">'+btn("classroom-list","すべて（"+ids.length+"）",null,"secondary",'aria-pressed="'+(!group)+'"')+groups.map(g=>btn("classroom-list",esc(short[g.id])+"（"+g.ids.length+"）",g.id,"secondary",'aria-pressed="'+(group===g.id)+'"')).join("")+'</div>'+list.map(g=>'<section class="tc-catalog-group"><h2>'+esc(g.label)+'</h2><div class="iq-catalog">'+g.ids.map(id=>{const p=plan(id);return '<button class="iq-theme tc-topic" data-action="classroom-open" data-target="'+id+'"><span class="tc-topic-art" aria-hidden="true">'+B.worksheetInputVisual(p.sheet)+'</span><span class="iq-theme-copy"><strong>'+esc(p.sheet.title)+'</strong><span>'+esc(p.sheet.variable)+'</span><b>授業の準備 →</b></span></button>'}).join("")+'</div></section>').join("")+'<p class="iq-note">この画面は先生向けの参考案です。児童の名前、出欠、成績、学習記録は扱いません。</p></section>';
 }
 function controls(s){
  const p=plan(s.id);
  return '<nav class="tc-stages" aria-label="授業の流れ">'+p.stages.map((st,i)=>btn("classroom-step",'<span>'+String(i+1)+'</span><strong>'+st.label+'</strong><small>'+st.start+'〜'+st.end+'分</small>',String(i),"tc-stage",'aria-current="'+(s.step===i?"step":"false")+'"')).join("")+'</nav>';
 }
 function condition(p){return '<dl class="tc-conditions"><div><dt>変える条件</dt><dd>'+esc(p.sheet.variable)+'</dd></div><div><dt>同じにする条件</dt><dd>'+esc(p.sheet.fixed)+'</dd></div></dl>'}
 function result(p){
  const s=p.sheet,rows=s.rows;
  return '<section id="tc-result" class="tc-result" tabindex="-1"><h2>モデルの結果</h2>'+B.worksheetAnswerVisual(s)+'<div class="iq-table-wrap"><table class="iq-table"><caption>ワークシートと同じ条件のモデル値</caption><thead><tr><th scope="col">観察すること</th><th scope="col">A：'+esc(s.a)+'</th><th scope="col">B：'+esc(s.b)+'</th></tr></thead><tbody>'+rows.map(r=>'<tr><th scope="row">'+esc(r[0])+'</th><td>'+esc(r[1])+'</td><td>'+esc(r[2])+'</td></tr>').join("")+'</tbody></table></div><p class="iq-note">実物の測定値・動作を保証するものではありません。</p></section>';
 }
 function preparation(s){
  const p=plan(s.id),q=p.sheet,b=p.bridge,st=p.stages[s.step];
  return '<section class="tc-shell iq-shell" data-tc-mode="prepare"><header class="lesson-head"><p class="eyebrow">TEACHER ONLY / '+esc(short[p.group.id])+'</p><h1>'+esc(q.title)+'</h1><p>先生用の授業準備画面です。投影するときは下の専用ボタンを押してください。</p></header><div class="tc-toolbar">'+btn("classroom-project","教室に投影する →",null,"primary")+btn("classroom-list","テーマ一覧",p.group.id)+btn("classroom-print","授業メモを印刷")+'</div>'+controls(s)+'<section class="iq-panel tc-teacher-panel"><p class="eyebrow">45分の授業例 / '+st.start+'〜'+st.end+'分</p><h2>'+st.label+'</h2><p>'+esc(st.detail)+'</p><p><strong>見取りの視点：</strong>'+esc(b.assessment)+'</p></section><section class="iq-panel"><h2>今日の問題</h2><p>'+esc(q.question)+'</p>'+condition(p)+B.worksheetInputVisual(q)+'</section><section class="iq-panel"><h2>準備するもの・安全</h2><p>'+esc(b.preparation)+'</p><p>'+esc(b.safety)+'</p><p class="iq-note">モデルと実物の違い：'+esc(b.limit)+'</p><details><summary>先生用の考察例を確認</summary><p>'+esc(q.answer)+'</p>'+result(p)+'</details></section><section class="iq-panel"><h2>関連教材</h2><div class="tc-links">'+btn("worksheet-open","児童用・教師用ワークシート",q.id)+btn("worksheet-bridge","実物とデジタルの観察ガイド",q.id)+btn("worksheet-prep","単元の授業準備室",p.group.id)+(q.lesson?btn("worksheet-lab","デジタル実験を開く",q.lesson):btn("compare-open","比較実験を開く",q.compare))+'</div><p class="iq-note">教材からコース一覧へ戻り、授業進行スタジオで同じテーマを選べば進行位置を再開できます（同じ画面セッション内）。</p></section></section>';
 }
 function projection(s){
  const p=plan(s.id),q=p.sheet,st=p.stages[s.step],show=s.step>=2&&s.revealed;
  const extra=s.step===0?"まず、AとBの違いを見つけよう。":s.step===1?"ノートに予想と理由を書こう。":s.step===2?"実物や実験画面で確かめてから、結果を比べよう。":s.step===3?"どの結果から、そう言えるかな？":"次に変えて調べたい条件はあるかな？";
  return '<section class="tc-shell tc-project" data-tc-mode="projection"><header class="tc-project-heading"><p>'+esc(short[p.group.id])+' / '+st.label+' / '+st.start+'〜'+st.end+'分（目安）</p><h1>'+esc(q.question)+'</h1></header><p id="tc-prompt" class="tc-prompt" tabindex="-1">'+esc(st.prompt)+'</p><div class="tc-project-visual">'+condition(p)+B.worksheetInputVisual(q)+'</div><p class="tc-project-task">'+esc(extra)+'</p>'+(s.step>=2?'<div class="tc-reveal">'+btn(show?"classroom-hide":"classroom-reveal",show?"モデルの結果をかくす":"モデルの結果を表示",null,"primary",'aria-expanded="'+show+'"')+'</div>':"")+(show?result(p):"")+'<footer class="tc-project-footer">'+controls(s)+'<div class="tc-toolbar">'+btn("classroom-prev","← 前へ",null,"secondary",s.step===0?"disabled":"")+btn("classroom-next","次へ →",null,"primary",s.step===stages.length-1?"disabled":"")+btn("classroom-prepare","先生用の準備画面へ")+'</div></footer></section>';
 }
 function render(s){if(!valid(s))return "";return s.project?projection(s):preparation(s)}
 function printPreview(s){
  if(!valid(s))return "";
  const p=plan(s.id),q=p.sheet,b=p.bridge;
  const rows=p.stages.map(st=>'<tr><th scope="row">'+st.start+'〜'+st.end+'分</th><td><strong>'+esc(st.label)+'</strong><br>'+esc(st.detail)+'</td></tr>').join("");
  return '<section class="iq-print-preview tc-print"><div class="iq-print-toolbar no-print"><h1>先生用・授業メモ</h1><p>45分の参考案。児童用教材とは分けて配布・管理してください。</p><div class="iq-bottom-actions">'+btn("print","A4印刷 / PDFに保存",null,"primary")+btn("classroom-return","授業準備にもどる")+'</div></div><article class="iq-print-sheet"><header class="iq-print-heading"><div><p>でんきのほし / 先生用・授業進行</p><h2>'+esc(q.title)+'</h2></div><strong>'+esc(short[p.group.id])+'<br>45分（例）</strong></header><p><strong>問題：</strong>'+esc(q.question)+'</p>'+condition(p)+'<div class="tc-print-visual">'+B.worksheetInputVisual(q)+'</div><p><strong>準備：</strong>'+esc(b.preparation)+'</p><div class="iq-table-wrap"><table class="iq-table tc-print-table"><caption>授業進行の目安</caption><tbody>'+rows+'</tbody></table></div><p><strong>見取り：</strong>'+esc(b.assessment)+'</p><p><strong>安全：</strong>'+esc(b.safety)+'</p><p><strong>モデルの限界：</strong>'+esc(b.limit)+'</p><footer class="iq-print-foot">🌱まなびたね/manabitane.jp　先生用の独自参考案。学校の計画・器具に合わせて調整。</footer></article></section>';
 }
 return {ids,grades,groups,stages,plan,start,valid,move,reveal,mode,entry,catalog,render,printPreview};
})();
if(typeof module!=="undefined")module.exports=ClassroomLab;
