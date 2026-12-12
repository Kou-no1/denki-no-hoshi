/* Guided observation screens. All numbers, pictures and comparisons use InquiryLab. */
const InquiryUI=(()=>{
 const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[c]);
 const fmt=n=>Number.isFinite(n)?n.toFixed(3):"—";
 const grades={g3:"小3・入門",g4:"小4",g5:"小5",g6:"小6",mid:"中学・発展",high:"高校・物理"};
 const answerLabels={a:"Aのほうが大きい",b:"Bのほうが大きい",same:"AとBは同じ",unsure:"まだわからない"};
 const safety="画面内の学習モデルです。実物の配線は先生・保護者と器具の定格・説明書を確認。家庭用電源、ショート、電池の種類・状態が違う並列接続は試さないでください。";
 const model="豆電球は固定抵抗10 Ω、電池1個の内部抵抗は0.15 Ω。電力は明るさの目安で、実物の明るさ・温度・電池の寿命を再現するものではありません。";
 function entry(course=null,store=null){
  if(course&&!InquiryLab.scenes.some(s=>s.course===course))return "";
  const topics=InquiryLab.scenes.filter(s=>!course||s.course===course),count=topics.filter(s=>store?.entries?.[s.id]).length;
  return `<button class="iq-entry" data-action="inquiry-list" ${course?`data-target="${esc(course)}"`:""}>${DenkiVisual.featureArt("compare")}<span><small>ガイド付き実験・${topics.length}テーマ</small><strong>予想から実験ノートをつくる →</strong><span>くらべた結果を、理由といっしょに残そう。</span><span class="iq-entry-progress">${count?`保存したノート ${count}件 ・続きから開けるよ`:"予想 → 測定 → 根拠 → 別の条件"}</span></span></button>`;
 }
 function catalog(store,course=null,sessions={}){
  const scenes=InquiryLab.scenes.filter(s=>!course||s.course===course).sort((a,b)=>Object.keys(grades).indexOf(a.course)-Object.keys(grades).indexOf(b.course));
  return `<section class="iq-shell"><header class="lesson-head"><p class="eyebrow">PREDICT / COMPARE / EXPLAIN</p><h1>予想から実験ノートをつくろう</h1><p>条件を一つ変えてくらべよう。結果を見たら、理由を考えて、別の条件でも確かめよう。</p></header><p class="iq-catalog-guide">${course?"この学年のテーマからえらぼう。":"はじめてなら「スイッチ」の実験がおすすめ。"}途中でも保存できるよ。</p><div class="iq-options iq-grade-filters" role="group" aria-label="学年でしぼる"><button data-action="inquiry-list" aria-pressed="${!course}">すべて（${InquiryLab.ids.length}）</button>${Object.entries(grades).map(([id,label])=>`<button data-action="inquiry-list" data-target="${id}" aria-pressed="${course===id}">${label}（${InquiryLab.scenes.filter(s=>s.course===id).length}）</button>`).join("")}</div><div class="iq-catalog">${scenes.map(s=>{
   const state=sessions[s.id]||store.entries[s.id]?.state,p=state?InquiryLab.progress(state):null;
   return `<button class="iq-theme" data-action="inquiry-open" data-target="${s.id}"><span class="iq-theme-visual" aria-hidden="true">${InquiryLab.diagram(s,1)}</span><span class="iq-theme-copy"><small>${grades[s.course]}</small><strong>${esc(s.title)}</strong><span>調べること：${esc(s.variable)}</span><b>${state?`${p.checkedRounds}/2回 記録 ・続きから →`:"予想してはじめる →"}</b></span></button>`;
  }).join("")}</div>${course?'<button class="secondary" data-action="inquiry-list">すべてのテーマを見る</button>':""}<p class="iq-note">ノートは「この端末に保存する」で残せます。名前は入力せず、共有端末では先生・保護者と管理してください。</p><div class="iq-bottom-actions"><button class="secondary" data-action="compare-open">自由に2つの回路をくらべる</button><button class="secondary" data-action="backup-page">保存した記録をバックアップ</button></div></section>`;
 }
 function readings(d,compact=false){
  const s=d.scene,r=d.current;
  if(!s.circuit)return `<div class="iq-table-wrap"><table class="iq-table"><caption>測定結果（モデル値）</caption><thead><tr><th scope="col">条件</th><th scope="col">${esc(s.metric)}（${esc(s.unit)}）</th></tr></thead><tbody>${["a","b"].map(k=>`<tr><th scope="row">${k.toUpperCase()}<span>${esc(s.options[r[k]])}</span></th><td>${fmt(d.measurements[k].value)}</td></tr>`).join("")}</tbody></table></div>`;
  return `<div class="iq-table-wrap"><table class="iq-table"><caption>${compact?"測定結果":"AとBの測定結果（観察する部品1個）"}</caption><thead><tr><th scope="col">条件</th><th scope="col">電流<br>A</th><th scope="col">電圧<br>V</th><th scope="col">電力<br>W</th></tr></thead><tbody>${["a","b"].map(k=>`<tr><th scope="row">${k.toUpperCase()}<span>${esc(s.options[r[k]])}</span></th><td>${fmt(d.measurements[k].current)}</td><td>${fmt(d.measurements[k].voltage)}</td><td>${fmt(d.measurements[k].power)}</td></tr>`).join("")}</tbody></table></div>`;
 }
 function chart(d){
  const max=Math.max(d.measurements.a[d.scene.key],d.measurements.b[d.scene.key],1e-9);
  return `<div class="iq-chart" aria-label="${esc(d.scene.metric)}の比較"><p class="iq-chart-title">${esc(d.scene.metric)}</p><p class="iq-chart-scale">棒の左は0。AとBを同じ目盛りで表示。</p>${["a","b"].map(k=>`<div class="iq-bar-row"><b>${k.toUpperCase()}</b><span class="iq-track" aria-hidden="true"><i style="width:${100*d.measurements[k][d.scene.key]/max}%"></i></span><strong>${fmt(d.measurements[k][d.scene.key])} ${d.scene.unit}</strong></div>`).join("")}</div>`;
 }
 function help(d,open){
  const content=d.current.hintUsed&&open?`<div id="iq-hint" class="iq-hint"><p><strong>見るところを決めよう。</strong></p><p>${d.current.measured?`表の「${d.scene.circuit?(d.scene.key==="current"?"電流 A":"電力 W"):esc(d.scene.metric)}」の列を見て、AとBの数をくらべよう。棒は左から長いほど大きいよ。`:`AとBで違うのは「${esc(d.scene.variable)}」。${d.scene.circuit?"配線を目でたどって、"+(d.scene.key==="current"?"電流":"明るさの目安")+"が変わるか考えてみよう。":"条件の図と数を見て、"+esc(d.scene.metric)+"がどう変わるか考えてみよう。"}`}</p><p>同じ条件を選んだら、同じ結果になるかを確かめられるよ。</p></div>`:"";
  return `<section class="iq-support"><h2>考える手がかり</h2><button class="secondary" data-action="inquiry-hint" aria-expanded="${!!content}" aria-controls="iq-hint">${content?"ヒントを閉じる":d.current.hintUsed?"ヒントをもう一度見る":"ヒントを見る"}</button>${content||'<div id="iq-hint" hidden></div>'}<p class="iq-note">ヒントを使っても、実験の条件や測定値は変わらないよ。</p></section>`;
 }
 function condition(d){
  const r=d.current,s=d.scene;
  return `<section class="iq-panel iq-conditions"><div class="iq-panel-title"><span class="iq-number">1</span><h2>くらべる条件をえらぶ</h2></div><dl class="iq-condition-summary"><div><dt>変える条件</dt><dd>${esc(s.variable)}</dd></div><div><dt>同じにする条件</dt><dd>${esc(s.fixedLabel)}</dd></div></dl><p class="iq-condition-status">${d.controlled?"AとBは、一つの条件が違うよ。":"AとBは同じ条件。まず同じ結果になるか確かめてもいいよ。"}</p><div class="iq-circuit-pair">${["a","b"].map(k=>`<section class="iq-circuit"><h3>条件 ${k.toUpperCase()}</h3><div class="iq-options" role="group" aria-label="条件 ${k.toUpperCase()}">${s.options.map((o,i)=>`<button data-action="inquiry-choice" data-target="${k}:${i}" aria-pressed="${r[k]===i}"><span class="iq-choice-mark" aria-hidden="true">${r[k]===i?"✓":"○"}</span><span class="iq-option-label">${esc(o)}</span></button>`).join("")}</div>${`<button type="button" class="iq-apparatus-toggle" data-action="inquiry-toggle" data-target="${k}" aria-label="条件 ${k.toUpperCase()} を ${esc(s.options[1-r[k]])} に変える"><span class="iq-apparatus-picture" aria-hidden="true">${InquiryLab.diagram(s,r[k],r.measured,r.measured?d.measurements[k]:null,d.settings)}</span><span class="iq-apparatus-next"><b>図を押して切り替え</b><span>${esc(s.options[1-r[k]])} へ →</span></span></button>`}</section>`).join("")}</div><p class="iq-note">図または上のボタンで条件を変えられます。測定後に条件を変えると、この回の予想と根拠の回答をやり直します。書いた文は残るので、条件に合わせて見直してね。</p></section>`;
 }
 function prediction(d){
  const r=d.current,s=d.scene;
  if(r.measured)return `<section class="iq-prediction-record"><strong>測る前の予想</strong><span>${answerLabels[r.prediction]}</span><span>予想と違っても大丈夫。結果を手がかりに考えよう。</span></section>`;
  return `<section class="iq-panel" id="iq-predict"><div class="iq-panel-title"><span class="iq-number">2</span><h2>予想してから測る</h2></div><p>${esc(s.metric)}は、どちらが大きくなるかな？</p><div class="iq-predictions" role="group" aria-label="測る前の予想">${Object.entries(answerLabels).map(([id,label])=>`<button data-action="inquiry-predict" data-target="${id}" aria-pressed="${r.prediction===id}">${esc(label)}</button>`).join("")}</div><button class="primary iq-main-action" data-action="inquiry-measure" ${r.prediction===null?"disabled":""}>AとBを測ってくらべる</button>${r.prediction===null?'<p class="iq-note">予想を一つえらぼう。「まだわからない」でも進めるよ。</p>':""}</section>`;
 }

 function observation(d){
  const config=InquiryLab.observationConfig(d);
  if(!config)return "";
  const initial=InquiryLab.observationFrame(config,0),lamp=config.kind==="lamp";
  return `<details class="iq-time-lab" data-iq-observation="${config.kind}"><summary>${lamp?"点灯時間を動かして観察する":"充電の経過を動かして観察する"}</summary><p class="iq-note">${lamp?"同じ量のエネルギーから始め、消灯する時点を比べよう。":"A・Bは0 Vから充電を開始し、それぞれの測定時点で表示を止めるモデルです。"}</p><div class="iq-time-head"><label for="iq-time-position">時間を動かす</label><output id="iq-time-readout">0.000 / ${fmt(config.maxTime)} 秒</output></div><input id="iq-time-position" type="range" min="0" max="1000" step="1" value="0" aria-valuetext="0秒"><div class="iq-time-presets" role="group" aria-label="観察する時点"><button type="button" data-iq-seek="start">最初</button><button type="button" data-iq-seek="a">Aの${lamp?"消灯":"測定"}時点</button><button type="button" data-iq-seek="b">Bの${lamp?"消灯":"測定"}時点</button><button type="button" data-iq-seek="end">最後</button></div><button type="button" class="secondary iq-time-play" data-iq-play aria-pressed="false">再生する（全体を約6秒）</button><div class="iq-time-tracks">${initial.tracks.map(track=>`<div class="iq-time-track" data-iq-track="${track.side}" data-ended="false"><strong>${track.side.toUpperCase()}：${esc(track.label)}</strong><span class="iq-time-symbol" aria-hidden="true">${lamp?"●":"▯"}</span><b data-iq-state>${lamp?"点灯中":"充電中"}</b><span class="iq-time-meter" aria-hidden="true"><i data-iq-fill style="width:${track.fraction*100}%"></i></span><span class="iq-time-value">${lamp?"残りのエネルギー":"電圧"} <strong data-iq-value>${fmt(track.value)} ${track.unit}</strong></span><small>${lamp?"消灯":"測定"}時点 ${fmt(track.end)} 秒</small></div>`).join("")}</div><p class="iq-note">再生時間は実際の時間と異なります。観察用の時刻は保存や判定に加えません。</p></details>`;
 }
 function hydrate(root,state){
  const panel=root?.querySelector?.("[data-iq-observation]");
  if(!panel||panel.dataset.iqBound||!state)return;
  const config=InquiryLab.observationConfig(InquiryLab.derive(state));
  if(!config)return;
  panel.dataset.iqBound="1";
  const range=panel.querySelector("#iq-time-position"),out=panel.querySelector("#iq-time-readout"),play=panel.querySelector("[data-iq-play]");
  let elapsed=0,frameId=null,startAt=null,startElapsed=0;
  const reduced=typeof matchMedia==="function"&&matchMedia("(prefers-reduced-motion: reduce)").matches;
  if(reduced)play.hidden=true;
  function paint(time){
   const frame=InquiryLab.observationFrame(config,time);if(!frame)return;
   elapsed=frame.elapsed;
   range.value=String(Math.round(1000*elapsed/frame.maxTime));
   range.setAttribute("aria-valuetext",fmt(elapsed)+"秒");
   out.textContent=fmt(elapsed)+" / "+fmt(frame.maxTime)+" 秒";
   for(const track of frame.tracks){
    const card=panel.querySelector('[data-iq-track="'+track.side+'"]');
    card.dataset.ended=String(track.ended);
    card.querySelector("[data-iq-state]").textContent=frame.kind==="lamp"?(track.ended?"消灯":"点灯中"):(track.ended?"測定時点":"充電中");
    card.querySelector("[data-iq-fill]").style.width=(100*track.fraction)+"%";
    card.querySelector("[data-iq-value]").textContent=fmt(track.value)+" "+track.unit;
   }
  }
  function pause(){
   if(frameId!==null)cancelAnimationFrame(frameId);
   frameId=null;startAt=null;play.setAttribute("aria-pressed","false");play.textContent="再生する（全体を約6秒）";
  }
  function tick(now){
   if(!panel.isConnected||!panel.open||document.hidden){pause();return}
   if(startAt===null)startAt=now;
   const time=Math.min(config.maxTime,startElapsed+(now-startAt)*config.maxTime/6000);
   paint(time);
   if(time>=config.maxTime)pause();else frameId=requestAnimationFrame(tick);
  }
  range.addEventListener("input",()=>{pause();paint(Number(range.value)*config.maxTime/1000)});
  panel.addEventListener("click",event=>{
   const button=event.target.closest("[data-iq-seek],[data-iq-play]");if(!button||!panel.contains(button))return;
   if(button.hasAttribute("data-iq-seek")){
    const target=button.dataset.iqSeek;pause();
    const time=target==="start"?0:target==="end"?config.maxTime:config.tracks.find(t=>t.side===target)?.end;
    if(Number.isFinite(time))paint(time);
   }else if(!reduced){
    if(frameId!==null){pause();return}
    if(elapsed>=config.maxTime)paint(0);
    startElapsed=elapsed;startAt=null;play.setAttribute("aria-pressed","true");play.textContent="一時停止";
    frameId=requestAnimationFrame(tick);
   }
  });
  panel.addEventListener("toggle",()=>{if(!panel.open)pause()});
  paint(0);
 }

 function results(d){
  if(!d.current.measured)return "";
  const r=d.current,checked=r.attempts.length>0;
  return `<section class="iq-panel iq-result" id="iq-results" tabindex="-1"><div class="iq-panel-title"><span class="iq-number">3</span><h2>結果から根拠をえらぶ</h2></div>${readings(d)}${chart(d)}${observation(d)}<p class="iq-note">小数第3位までのモデル値。比較は丸める前の値で行います。</p><fieldset class="iq-evidence"><legend>表とグラフから言えることは？</legend><div class="iq-evidence-options">${["a","b","same"].map(id=>`<button data-action="inquiry-answer" data-target="${id}" aria-pressed="${r.evidence===id}" ${r.attempts.length>=InquiryLab.maxAttempts?"disabled":""}>${answerLabels[id]}</button>`).join("")}</div></fieldset>${checked?`<div class="iq-feedback" id="iq-feedback" tabindex="-1" role="status"><strong>${d.evidenceCorrect?"測定結果と合っているね。":"表の数をもう一度見てみよう。"}</strong><p>${d.scene.circuit?(d.scene.key==="current"?"電流":"電力"):esc(d.scene.metric)}は A ${fmt(d.measurements.a[d.scene.key])} ${d.scene.unit}、B ${fmt(d.measurements.b[d.scene.key])} ${d.scene.unit}。${answerLabels[d.winner]}という結果だよ。</p><p>${d.controlled?esc(d.scene.explain):"今回は同じ条件を選んだので、結果も同じ。違いを調べるときは、条件を一つ変えてみよう。"}</p></div>`:""}${r.attempts.length>=InquiryLab.maxAttempts?'<p class="iq-note">この条件では12回確認したよ。説明を読んで次へ進むか、条件を変えて試してみよう。</p>':""}</section>`;
 }
 function notes(d){
  if(!d.current.attempts.length)return "";
  return `<section class="iq-panel" id="iq-notes"><div class="iq-panel-title"><span class="iq-number">4</span><h2>理由をことばにする</h2></div><label for="iq-reason">分かったこと・そう考えた理由（書かなくても進めるよ）</label><textarea id="iq-reason" rows="3" maxlength="1000" placeholder="AとBの結果は…だった。…を変えたことと関係がありそう。">${esc(d.current.reason)}</textarea><label for="iq-question">次に調べてみたいこと（任意）</label><textarea id="iq-question" rows="2" maxlength="1000" placeholder="次は…を変えるとどうなるかな。">${esc(d.current.question)}</textarea><p class="iq-note">おうちの人や先生に話したり、印刷した紙に絵でかいたりしてもいいよ。文の正しさは自動判定しません。</p>${d.round===0?`<div class="iq-next"><h3>${d.scene.circuit?"別の電池でも、同じ関係かな？":"別の条件でも、同じ関係かな？"}</h3><p>${d.scene.circuit?"次はAとBの電池をどちらも1.2 Vにするよ。":"次は"+esc(InquiryLab.scene(d.scene.id,1).context)+"。"}同じ回のA・Bでは、これまでと同じ一つの条件をくらべよう。</p><button class="primary iq-main-action" data-action="inquiry-next">${d.scene.circuit?"別の電池でも":"別の条件でも"}たしかめる →</button></div>`:`<div class="iq-finish" role="status"><h3>2回分の実験ノートがそろったよ</h3><p>最初の結果とくらべながら、考えを話してみよう。記録を保存すると、あとで続きから開けるよ。</p><button class="primary iq-main-action" data-action="inquiry-print-preview">2回分のノートを見くらべる →</button></div>`}</section>`;
 }
 function realWorld(d){
  const intro=!d.scene.circuit?d.scene.intro:d.scene.course==="mid"?"先生が選んだ低電圧の電源、抵抗器・豆電球、導線、計器。":"先生が選んだ乾電池、対応する豆電球・ソケット、導線、スイッチ。";
  return `<details class="iq-real-world"><summary>紙や実物につなげる（先生・保護者と）</summary><h3>通電しないでできる活動</h3><p>ノートを印刷し、AとBで違うところに丸をつけよう。同じにしたところも指で示して説明してみよう。</p>${["mid","high"].includes(d.scene.course)&&!d.scene.circuit?`<h3>式とモデルで確かめる</h3><p>${esc(d.scene.model)}</p><p>${esc(intro)}</p>`:`<h3>学校の器具で確かめるとき</h3><p><strong>用意：</strong>${intro}</p><p><strong>観察：</strong>先生が安全を確認した器具で、${esc(d.scene.variable)}だけを変えて観察。画面の数値と実物の結果は同じになるとは限らないよ。</p>`}<p>${safety}</p></details>`;
 }
 function management(state,opts){
  return `<section class="iq-save-panel"><h2>この実験を残す</h2><p id="iq-save-status" class="iq-save-status" role="status">${esc(opts.message||(opts.dirty?"この画面に未保存の記録があります。":"保存したところから開いています。"))}</p><button class="secondary" data-action="inquiry-save">この端末に保存する</button><button class="secondary" data-action="inquiry-export">ノートをJSONで書き出す</button><button class="secondary" data-action="inquiry-print-preview">印刷用のノートを見る</button><p class="iq-note">各テーマ1件・最大${InquiryLab.ids.length}件。保存すると、このテーマの以前の保存を更新します。ほかの学習記録には影響しません。</p><details class="iq-manage"><summary>やり直し・保存したノートの削除</summary><p>やり直す前に、必要な記録をJSONや印刷で残してね。</p><button class="secondary" data-action="inquiry-restart-request">この画面の実験をやり直す</button>${opts.saved?'<button class="danger" data-action="inquiry-delete-request">このテーマの保存を削除する</button>':""}</details></section>`;
 }
 function confirmation(opts){
  if(!opts.confirm)return "";
  const removing=opts.confirm==="delete";
  return `<section class="iq-confirm" id="iq-confirm" tabindex="-1" role="region" aria-label="ノートの確認"><h2>${removing?"このテーマの保存を削除しますか？":"この画面の記録を最初からやり直しますか？"}</h2><p>${removing?"この端末に保存した、このテーマのノート1件を削除します。画面内の記録は残ります。必要なら先に書き出してください。":"この画面で行った2回分の実験を初期化します。端末に保存したノートは、保存し直すまで残ります。"}</p><div class="iq-bottom-actions"><button class="secondary" data-action="inquiry-confirm-cancel">やめる</button><button class="danger" data-action="${removing?"inquiry-delete":"inquiry-restart"}">${removing?"保存した1件を削除する":"この画面をやり直す"}</button></div></section>`;
 }
 function render(state,opts={}){
  const d=InquiryLab.derive(state),s=d.scene;
  const stages=["条件・予想","測定","根拠・理由",s.circuit?"別の電池で再確認":"別の条件で再確認"],active=d.round===1?3:d.current.attempts.length?2:d.current.measured?2:d.current.prediction!==null?1:0;
  return `<section class="iq-shell"><header class="lesson-head"><p class="eyebrow">GUIDED EXPERIMENT / ${grades[s.course]}</p><h1>${esc(s.title)}</h1><p>予想と結果をくらべて、自分の実験ノートをつくろう。</p></header><div class="iq-topline"><strong>実験 ${d.round+1} / 2　${esc(s.context)}</strong><button class="secondary" data-action="inquiry-list">ほかのテーマをえらぶ</button></div><ol class="iq-steps" aria-label="実験の進め方">${stages.map((x,i)=>`<li ${i===active?'aria-current="step"':""}><span>${i+1}</span>${x}</li>`).join("")}</ol>${d.round===1?`<p class="iq-transfer-intro">${s.circuit?"最初は1.5 V、今回は両側とも1.2 Vの電池。":"最初は"+esc(InquiryLab.scene(s.id,0).context)+"、今回は"+esc(s.context)+"。"} A・Bの図と条件を見て、もう一度予想しよう。</p>`:""}${confirmation(opts)}<div class="iq-workbench"><div class="iq-main">${condition(d)}${prediction(d)}${help(d,opts.hintOpen)}${results(d)}${notes(d)}${realWorld(d)}</div><aside class="iq-aside" aria-label="手がかりと保存">${management(state,opts)}<details class="iq-model"><summary>モデル・単元との関係</summary><p>${esc(s.model)}</p>${s.circuit?"<p>2回目の1.2 Vは、別条件で考えるための画面内設定です。特定の電池製品・実物での交換手順を示していません。</p>":"<p>2回目は別のモデル条件を比べます。実測値ではありません。</p>"}<p>${s.course==="high"?"高校物理に関連する独自の発展活動です。":"学校の単元に関係する内容を、独自の順番で学ぶ活動です。小学校向けの電力・電圧の数値表示は発展内容です。"}</p><p>この記録は能力の診断や学習効果の証明には使いません。</p>${LearningNav.groups[s.course]?.source?`<a href="${esc(LearningNav.groups[s.course].source)}" target="_blank" rel="noopener noreferrer">文部科学省・学習指導要領解説</a>`:'<p>高校物理の発展モデルです。学校の履修順・配当は別途確認が必要です。</p>'}</details><div class="iq-bottom-actions">${s.circuit?`<button class="secondary" data-action="compare-open" data-target="${s.id}">自由に条件をくらべる</button>`:""}<button class="secondary" data-lesson="${s.related}">関連ミッションを試す</button></div></aside></div><p class="iq-safety">${safety}</p></section>`;
 }
 function printRound(state,i){
  const d=InquiryLab.derive(state,i),r=d.current,s=d.scene;
  const hasResult=r.measured;
  return `<article class="iq-print-sheet"><header class="iq-print-heading"><div><p>でんきのほし / 実験ノート / ${esc(s.id)}-${i+1}</p><h2>${esc(s.title)}</h2></div><strong>実験 ${i+1}<br>${esc(s.context)}</strong></header><dl class="iq-print-conditions"><div><dt>変える条件</dt><dd>${esc(s.variable)}</dd></div><div><dt>同じにする条件</dt><dd>${esc(s.fixedLabel)}</dd></div></dl><div class="iq-print-circuits">${["a","b"].map(k=>`<div><h3>${k.toUpperCase()}：${esc(s.options[r[k]])}</h3>${InquiryLab.diagram(s,r[k],hasResult,hasResult?d.measurements[k]:null,d.settings)}</div>`).join("")}</div><section class="iq-print-prediction"><h3>予想</h3><p>${r.prediction?answerLabels[r.prediction]:"これから予想する"}</p></section>${hasResult?readings(d,true)+chart(d):'<div class="iq-print-blank"><h3>測定結果</h3><p>まだ測定していません。あとで結果を書こう。</p></div>'}<section class="iq-print-evidence"><h3>結果からえらんだ根拠</h3><p>${r.evidence?`${answerLabels[r.evidence]}（${d.evidenceCorrect?"測定結果と一致":"測定結果とくらべ直そう"}）`:"これから結果を見て考える"}</p><p>ヒント：${r.hintUsed?"見た":"見ていない"} ／ 根拠を確かめた回数：${r.attempts.length}${r.attempts.length>1?` ／ 最初の回答：${answerLabels[r.attempts[0].answer]}`:""}</p></section><section class="iq-print-writing"><h3>分かったこと・理由（絵でもかけるよ）</h3><p>${esc(r.reason)||"　"}</p></section><section class="iq-print-writing"><h3>次に調べてみたいこと</h3><p>${esc(r.question)||"　"}</p></section><footer class="iq-print-foot"><p>${esc(s.model)}</p><p>${safety}</p><p>🌱まなびたね/manabitane.jp ・活動の記録。能力診断ではありません。</p></footer></article>`;
 }
 function printPreview(state){
  return `<section class="iq-print-preview"><div class="iq-print-toolbar no-print"><h1>実験ノートを見くらべる</h1><p>測定した条件・結果と、自分のことばを残そう。印刷後に絵や気づきを書き足せるよ。</p><div class="iq-bottom-actions"><button class="primary" data-action="print">印刷 / PDFに保存</button><button class="secondary" data-action="inquiry-return">実験にもどる</button><button class="secondary" data-action="inquiry-export">JSONで書き出す</button></div><p class="iq-note">通常は実験1回につきA4縦1ページ。長い記述は次のページに続きます。書き出し・印刷だけでは端末内には保存されません。</p></div>${Array.from({length:state.round+1},(_,i)=>printRound(state,i)).join("")}</section>`;
 }
 return {entry,catalog,render,printPreview,readings,chart,observation,hydrate};
})();
if(typeof module!=="undefined")module.exports=InquiryUI;
