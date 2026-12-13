import {createModel} from "./model.mjs";
const M=createModel(Experiments),$=id=>document.getElementById(id);
let s=M.initial(),view=null,loading=false,generation=0;
const choices=[["A","Aが大きい"],["B","Bが大きい"],["same","同じ"],["unknown","まだ分からない"]];
function btn(parent,text,pressed,action){const b=document.createElement("button");b.textContent=text;b.setAttribute("aria-pressed",String(pressed));b.onclick=action;parent.append(b)}
function fallback(){const z=M.scene(s);const desc=z.kind==="wire"?"導線の端から見た模式図。円の矢印は磁界の向き。":"横から見た模式図。線の間隔は巻き数の比較用。";
 const body=z.kind==="wire"?'<circle cx="180" cy="115" r="'+(z.distance*8+8)+'" fill="none" stroke="#12667d" stroke-width="3"/><circle cx="180" cy="115" r="9" fill="#a64b15"/><text x="180" y="119" text-anchor="middle" fill="white" font-size="14">'+(z.direction===1?'•':'×')+'</text><text x="180" y="25" text-anchor="middle" font-size="15" fill="#18323e">'+(z.direction===1?'手前向きの電流：反時計回り':'奥向きの電流：時計回り')+'</text><text x="180" y="220" text-anchor="middle" font-size="15">距離 '+z.distance+' cm</text>':'<rect x="55" y="88" width="250" height="52" rx="12" fill="#9aabb3"/>'+Array.from({length:Math.min(z.n,40)},(_,i)=>'<path d="M'+(75+i*210/(Math.min(z.n,40)-1))+' 72v84" stroke="#a64b15" stroke-width="2"/>').join("")+'<text x="180" y="200" text-anchor="middle" font-size="16">巻き数 '+z.n+' 回（線は省略表示）</text>';
 $("diagram").innerHTML='<svg viewBox="0 0 360 240" role="img" aria-label="'+desc+'">'+body+'</svg>';
}
function render(){const t=M.task(s.id);$("topics").replaceChildren();for(const [id,x] of Object.entries(M.tasks))btn($("topics"),x.title,s.id===id,()=>{s=M.initial(id);$("reason").value="";render()});
 $("question").textContent=t.question;$("fixed").textContent="そろえる条件： "+t.fixedText;$("conditions").replaceChildren();
 for(const v of t.values)btn($("conditions"),"B "+v+" "+t.unit,s.b===v,()=>{if(v!==s.b){s=M.change(s,{b:v});$("reason").value="";render()}});
 $("predictions").replaceChildren();for(const [id,label] of choices)btn($("predictions"),label,s.prediction===id,()=>{s={...M.change(s,{prediction:id}),measured:false};$("reason").value="";render()});
 $("measure").disabled=s.prediction===null;$("result").replaceChildren();const info=document.createElement("p");info.textContent="A： "+t.a+" "+t.unit+" ／ B： "+s.b+" "+t.unit;$("result").append(info);
 if(s.measured){const p=M.pair(s.id,s.b);const fmt=v=>Number(v.toPrecision(5)).toLocaleString("ja-JP");const answer=document.createElement("p");answer.textContent=p.label+"： A "+fmt(p.a)+" "+p.unit+"、B "+fmt(p.b)+" "+p.unit+"。 "+(p.comparison==="same"?"同じ値":p.comparison+"が大きい")+"。";$("result").append(answer);const note=document.createElement("p");note.textContent=p.model;$("result").append(note)}
 document.querySelectorAll("[data-side]").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.side===s.side)));
 $("reverse").hidden=t.lab!=="magnet";$("scene-label").textContent="条件"+s.side+"："+(s.side==="A"?t.a:s.b)+" "+t.unit;
 $("meaning").textContent=t.lab==="magnet"?"直線電流の周りの磁界は同心円。矢印は向きを示し、線の数・太さは強さを表さない。距離の表示はモデル条件。":"鉄心の周りを連続した線が巻いている。3Dの巻き数は条件通り、線径・寸法は模式化。磁力の目安は既存のモデルで比較し、空間の磁束密度を計算していない。";
 fallback();if(view)view.setScene(M.scene(s));
}
function stop(message="2D図解に戻りました。"){generation++;if(view){view.dispose();view=null}loading=false;$("start3d").disabled=false;$("viewport").hidden=true;$("diagram").hidden=false;$("camera").hidden=true;$("stop3d").hidden=true;$("status").textContent=message}
$("start3d").onclick=async()=>{if(loading||view)return;const g=++generation;loading=true;$("start3d").disabled=true;$("status").textContent="3Dを準備中…";$("stop3d").hidden=false;try{const {createView}=await import("./view.mjs");if(g!==generation)return;$("viewport").hidden=false;view=createView($("viewport"),()=>stop("3D描画が停止しました。2Dで同じ学習を続けられます。"),M.tangent);view.setScene(M.scene(s));$("diagram").hidden=true;$("camera").hidden=false;$("status").textContent="3D表示中。ボタンや横ドラッグで見方を変えられます。"}catch(e){if(g===generation)stop("3Dを利用できません。2D図解と比較結果で学習できます。")}finally{if(g===generation)loading=false}};
$("stop3d").onclick=()=>stop();document.querySelectorAll("[data-move]").forEach(b=>b.onclick=()=>view?.move(b.dataset.move));
document.querySelectorAll("[data-side]").forEach(b=>b.onclick=()=>{s=M.change(s,{side:b.dataset.side});render()});
$("reverse").onclick=()=>{s=M.change(s,{direction:-s.direction});render()};
$("measure").onclick=()=>{s=M.measure(s);render()};
$("restart").onclick=()=>{s=M.initial(s.id);$("reason").value="";render()};
window.addEventListener("pagehide",()=>stop());
$("offline").onclick=async()=>{try{if(!("serviceWorker"in navigator))throw Error();const reg=await navigator.serviceWorker.register("./sw.js",{scope:"./"});const worker=reg.installing||reg.waiting||reg.active;if(!worker)throw Error();const report=()=>{$("offline-status").textContent=worker.state==="activated"?"オフライン用キャッシュを準備しました。":"準備状態："+worker.state};worker.addEventListener("statechange",report);report()}catch{$("offline-status").textContent="準備できませんでした。接続して学習してください。"}};
render();
