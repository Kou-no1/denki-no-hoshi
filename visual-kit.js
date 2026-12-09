/* Explicit raster illustrations; technical graphs are data-derived. */
const DenkiVisual=(function visualFactory(){
 const source="./assets/course-illustrations.png?v=0.7.0",W=1774,H=887;
 const courseIds=["g3","g4","g5","g6","code","mid","high","free"],names=["豆電球と乾電池","乾電池とモーター","電磁石","発電・蓄電","micro:bit","電流・電圧の計器","交流・電磁気","回路の部品"],crops={},courseNames={};
 courseIds.forEach((id,i)=>{crops[id]=[i%4*443.5,Math.floor(i/4)*443.5,443.5,443.5];courseNames[id]=names[i]});
 Object.assign(crops,{battery:[48,270,359,129],bulb:[202,38,219,237],wire:[4,142,190,245],switch:[1455,651,207,172],motor:[627,50,252,339],coil:[906,108,403,154],generator:[1460,4,310,270],solar:[1332,202,216,201],capacitor:[1552,257,100,159],led:[1646,247,123,172],resistor:[532,708,311,147],microbit:[9,467,418,344]});
 Object.assign(crops,{"feature-book":[1331,477,443,375],"feature-compare":[0,53,443,384],"feature-invent":[0,456,443,420]});
 const bookCrops={battery:"battery",bulb:"bulb",wire:"wire",switch:"switch",motor:"motor",coil:"coil",electromagnet:"g5",generator:"generator",solar:"solar",capacitor:"capacitor",led:"led",resistor:"resistor",microbit:"microbit"};
 const concept={materials:["金属","通しやすい","樹脂・ガラス","通しにくい"],"cell-wiring":["直列","起電力が加わる","並列","同じ極同士"],compass:["磁針","N・S","磁界","向きを知る"],ammeter:["A","電流","直列","通り道に入れる"],voltmeter:["V","電圧","並列","両端につなぐ"],galvanometer:["0","電流なし","＋ / −","向きの違い"],induction:["磁束の変化","原因","誘導起電力","結果"],ohm:["V = IR","抵抗一定","I = V ÷ R","電流を求める"],power:["P = VI","電力（W）","E = Pt","電力量（J）"],ac:["DC","向きが一定","AC","向きが交替"],"light-sensor":["明るさ","入力","基準と比較","LED出力"],"temperature-sensor":["温度","入力","基準と比較","注意表示"],"sound-sensor":["音","入力","基準と比較","合図"],"button-loop":["ボタン","入力","条件・反復","出力"]};
 const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[c]),pc=(n,d)=>Number((n/d*100).toFixed(5))+"%";
 function photo(id,label,extra=""){
  const c=crops[id]||crops.g3,[x,y,w,h]=c;
  return `<span class="dv-art ${extra}" data-visual-kind="raster" data-visual-id="${esc(id)}" style="--dv-ratio:${w}/${h};--dv-aspect:${w/h};--dv-w:${pc(W,w)};--dv-h:${pc(H,h)};--dv-x:${pc(-x,w)};--dv-y:${pc(-y,h)}"><span class="dv-fallback">${esc(label||courseNames[id]||id)}<small>器具イメージ</small></span><img src="${source}" width="${W}" height="${H}" alt="" decoding="async" draggable="false" data-dv-image data-crop="${c.join(",")}"></span>`;
 }
 function hydrate(root){
  for(const img of root.querySelectorAll("img[data-dv-image]")){
   if(img.dataset.dvBound)continue;img.dataset.dvBound="1";
   const update=()=>{const loaded=img.complete&&img.naturalWidth>0;img.classList.toggle("dv-loaded",loaded);const parent=img.closest(".dv-art");parent?.classList.toggle("dv-missing",img.complete&&!img.naturalWidth);parent?.classList.toggle("dv-ready",loaded)};
   img.addEventListener("load",update);img.addEventListener("error",update);update();
  }
 }
 function featureArt(id){return photo(id==="book"?"feature-book":id==="compare"?"feature-compare":"feature-invent",id==="book"?"電気の道具":id==="compare"?"回路をくらべる":"プログラミング","dv-feature-art")}
 function conceptArt(values,id){return `<span class="dv-concept" data-visual-kind="concept" data-visual-id="${esc(id)}"><span class="dv-concept-cell"><strong>${esc(values[0])}</strong><small>${esc(values[1])}</small></span><span class="dv-concept-arrow" aria-hidden="true">·</span><span class="dv-concept-cell"><strong>${esc(values[2])}</strong><small>${esc(values[3])}</small></span></span>`}
 function bookArt(item){return bookCrops[item.id]?photo(bookCrops[item.id],item.name,"dv-book-art"):conceptArt(concept[item.id]||[item.name,"しくみ","実験","確かめる"],item.id)}
 function bookCaption(item){return bookCrops[item.id]?"器具の外観イメージ（生成イラスト・配線指示ではありません）":"働き・関係を表す学習図（実物の断面ではありません）"}
 const tasks={streetlight:["明るさ","暗いとき","ライト","点灯"],temperature:["温度","高いとき","注意","表示"],"sound-indicator":["音","大きいとき","合図","表示"],"button-signal":["ボタン","押したとき","合図","表示"],"eco-light":["暗さ ＋ 利用中","AND","ライト","点灯"]};
 function taskArt(id){return conceptArt(tasks[id]||tasks.streetlight,id)}
 const demos={
  g3:{title:"スイッチで電気の通り道を変える",choices:["切（開く）","入（閉じる）"],lesson:"3-3",note:"画面内の簡易回路。電球の明るさは電力を目安にしているよ。"},
  g4:{title:"同じ豆電球で乾電池のつなぎ方を比べる",choices:["1個","2個・直列","2個・並列"],lesson:"4-1",note:"同じ種類・状態の1.5V電池、豆電球10Ω、電池の内部抵抗を含むモデル。"},
  g5:{title:"巻き数だけを変えて磁力の目安を調べる",choices:["40回","120回","200回"],lesson:"5-1",note:"電流0.5A一定の相対モデル。実物では鉄心、形、距離などにも左右されるよ。"},
  g6:{title:"発電機を回す速さと電圧を比べる",choices:["60回/分","120回/分","180回/分"],lesson:"6-1",note:"同じ発電機の無負荷電圧の簡易モデル（60回/分で1Vと仮定）。"},
  code:{title:"明るさによってLEDの表示を変える",choices:["暗い 20","境界 80","明るい 200"],lesson:"p-1",note:"仮想明るさの値。80以下で点灯する例。実際の照度（lx）ではないよ。"},
  mid:{title:"オームの法則：抵抗10Ωで電圧を変える",choices:["1 V","3 V","6 V"],lesson:"m-1",note:"抵抗器の両端の電圧を指定する理想的なモデル。I=V÷R。"},
  high:{title:"交流：1秒間の波の数を変える",choices:["1 Hz","2 Hz","3 Hz"],lesson:"m-9",note:"最大電圧5Vの正弦波の例。周波数は1秒あたりの周期の回数。"},
  free:{title:"回路の通り道がつながるとどうなる？",choices:["開いた回路","閉じた回路"],lesson:"3-1",note:"回路の途中を開閉する例。実物の短絡や家庭用電源で実験しないこと。"}
 };
 const fmt=(v,n=2)=>Number(v.toFixed(n)).toString();
 const metric=(label,value,unit="")=>`<span class="dv-metric"><small>${esc(label)}</small><strong>${esc(value)}<small>${esc(unit)}</small></strong></span>`;
 function chart(kind,selection){
  const ohm=kind==="mid",v=ohm?[1,3,6][selection]:5,f=[1,2,3][selection],L=60,R=500,T=26,B=224;
  const X=x=>L+x/(ohm?6:1)*(R-L),Y=y=>B-(y-(ohm?0:-5))/(ohm?.6:10)*(B-T);
  const xs=ohm?[0,1,2,3,4,5,6]:[0,.25,.5,.75,1],ys=ohm?[0,.1,.2,.3,.4,.5,.6]:[-5,-2.5,0,2.5,5];
  const path=ohm?`M${X(0)} ${Y(0)}L${X(6)} ${Y(.6)}`:Array.from({length:181},(_,i)=>`${i?"L":"M"}${fmt(X(i/180),3)} ${fmt(Y(5*Math.sin(2*Math.PI*f*i/180)),3)}`).join(" ");
  return `<svg viewBox="0 0 530 270" role="img" aria-label="${ohm?`電圧と電流のグラフ、${v}Vで${v/10}A`:`${f}ヘルツの交流の電圧波形`}" class="dv-chart"><rect x="60" y="26" width="440" height="198" rx="4" fill="#fff"/>${xs.map(x=>`<path d="M${X(x)} ${T}V${B}" class="dv-gridline"/><text x="${X(x)}" y="245" text-anchor="middle">${x}</text>`).join("")}${ys.map(y=>`<path d="M${L} ${Y(y)}H${R}" class="${y===0?"dv-axis":"dv-gridline"}"/><text x="48" y="${Y(y)+5}" text-anchor="end">${y}</text>`).join("")}<path d="M${L} ${T}V${B}H${R}" class="dv-axis"/><path d="${path}" class="dv-plot"/>${ohm?`<path d="M${X(v)} ${B}V${Y(v/10)}H${L}" stroke="#bf8134" stroke-width="2" stroke-dasharray="5 4" fill="none"/><circle cx="${X(v)}" cy="${Y(v/10)}" r="7" fill="#b97224" stroke="white" stroke-width="2"/>`:""}<text x="10" y="16">${ohm?"電流（A）":"電圧（V）"}</text><text x="500" y="263" text-anchor="end">${ohm?"電圧（V）":"時間（秒）"}</text></svg>`;
 }
 function model(id,selection){
  const d=demos[id];if(!d)return null;const i=Number.isInteger(selection)&&selection>=0&&selection<d.choices.length?selection:0;
  if(id==="g3"||id==="free"||id==="g4"){
   const scene=id==="g4"?(i===2?"cell-connection":"cell-count"):"switch",choice=id==="g4"?(i===2?1:i):i,z=ComparisonLab.measure(scene,choice);
   return {i,art:ComparisonLab.diagram(scene,choice,true,z),metrics:metric("電流",fmt(z.current,3)," A")+metric("豆電球の電力",fmt(z.power,3)," W"),observation:z.current<1e-6?"電気の通り道が切れているよ。":id==="g4"?"同じ豆電球の電流・電力を比べよう。":"閉じた回路になって電流が流れるよ。"};
  }
  if(id==="mid"){const v=[1,3,6][i];return {i,art:chart("mid",i),metrics:metric("抵抗",10," Ω")+metric("電圧",v," V")+metric("電流",fmt(v/10)," A"),observation:"電圧を増やすと電流も同じ割合で増えるよ。"}}
  if(id==="high"){const f=[1,2,3][i],z=Experiments.ac.calc({f,v:5});return {i,art:chart("high",i),metrics:metric("周波数",f," Hz")+metric("最大電圧",5," V")+metric("実効値",fmt(z.value)," V"),observation:"1秒の範囲で山と谷を数えてみよう。"}}
  if(id==="g5"||id==="g6"){const x=id==="g5"?[40,120,200][i]:[60,120,180][i],z=id==="g5"?Experiments.coil.calc({n:x}):Experiments.generator.calc({rpm:x}),max=id==="g5"?100:3;return {i,art:`<div class="dv-real-demo">${photo(id==="g5"?"g5":"generator",courseNames[id])}<div class="dv-real-measure"><span>${esc(z.label)}</span><strong>${fmt(z.value)} <small>${esc(z.unit)}</small></strong><div class="dv-scale" role="img" aria-label="${esc(z.label)} ${fmt(z.value)} ${esc(z.unit)}"><span style="width:${100*z.value/max}%"></span></div><div class="dv-scale-label"><span>0</span><span>${max} ${esc(z.unit)}</span></div></div></div>`,metrics:metric(id==="g5"?"巻き数":"回す速さ",x,id==="g5"?" 回":" 回/分")+metric(z.label,fmt(z.value)," "+z.unit),observation:id==="g5"?"巻き数が多いほど、磁力の目安が大きくなるよ。":"回す速さが2倍になると、このモデルの電圧も2倍になるよ。"}}
  const value=[20,80,200][i],on=value<=80;
  return {i,art:`<div class="dv-control-demo"><div>${photo("microbit","micro:bit")}<p>器具イメージ</p></div><div class="dv-led-display"><span>仮想LED表示</span><span class="dv-led-grid">${Array.from({length:25},()=>`<i class="${on?"lit":""}"></i>`).join("")}</span><strong>${on?"点灯":"消灯"}</strong></div></div>`,metrics:metric("明るさ",value)+metric("条件","80以下")+metric("結果",on?"点灯":"消灯"),observation:on?"暗さの条件が成り立つので点灯。":"暗さの条件が成り立たないので消灯。"};
 }
 function demo(id,selection=0){
  const d=demos[id],m=model(id,selection);if(!d||!m)return "";
  return `<section class="dv-demo lab-demo" id="visual-demo" data-demo-id="${id}" aria-labelledby="lab-demo-title"><div class="dv-demo-head"><p class="eyebrow">さわってわかる / MINI LAB</p><h2 id="lab-demo-title">${d.title}</h2><p>条件を選んで、結果がどう変わるか確かめよう。</p></div><div class="dv-demo-options" role="group" aria-label="実験条件">${d.choices.map((v,i)=>`<button data-action="visual-demo-step" data-target="${id}:${i}" aria-pressed="${m.i===i}">${esc(v)}</button>`).join("")}</div><div class="dv-demo-content"><div class="dv-demo-visual">${m.art}</div><div class="dv-demo-info"><div class="dv-metrics">${m.metrics}</div><p class="dv-observation" role="status">${esc(m.observation)}</p><p class="tiny">${esc(d.note)}</p><button class="secondary" data-lesson="${d.lesson}">自分で実験する →</button></div></div></section>`;
 }
 return {courseIds,courseNames,crops,source,photo,hydrate,featureArt,bookArt,bookCaption,taskArt,demos,model,demo};
})();
if(typeof module!=="undefined")module.exports=DenkiVisual;
