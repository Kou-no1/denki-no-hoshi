import {inductionModel} from "./induction-model.mjs";
const M=inductionModel(Experiments),$=id=>document.getElementById(id),reduced=matchMedia("(prefers-reduced-motion: reduce)");
let s=M.initial(),view=null,token=0,loading=false,frame=0,last=null;
const signs=[["same","同じ符号"],["reverse","反対の符号"],["zero","0になる"],["unknown","まだ分からない"]];
const sizes=[["larger","大きくなる"],["smaller","小さくなる"],["same","同じ大きさ"],["unknown","まだ分からない"]];
function button(parent,id,label,fn){const b=document.createElement("button");b.dataset.value=String(id);b.textContent=label;b.setAttribute("aria-pressed","false");b.onclick=fn;parent.append(b)}
for(const [d,l] of [[1,"近づける"],[-1,"遠ざける"]])button($("directions"),d,l,()=>change("direction",d));
for(const m of M.magnitudes)button($("speeds"),m,m===0?"0（止める）":String(m),()=>change("magnitude",m));
for(const [id,label] of signs)button($("sign-predictions"),id,label,()=>change("sign",id));
for(const [id,label] of sizes)button($("size-predictions"),id,label,()=>change("size",id));
for(const p of M.parts)button($("parts"),p.id,p.name,()=>change("part",p.id));
function change(a,v){const old=s;s=M.change(s,a,v);if((a==="direction"||a==="magnitude")&&old!==s||a==="reset")$("reason").value="";render()}
const fmt=v=>v===0?"0.0":(v>0?"+":"−")+Math.abs(v).toFixed(1);
function condition(v){return v===0?"止める（速さ0）":(v>0?"近づける":"遠ざける")+"・速さ"+Math.abs(v)+"（相対値）"}
function sx(x){return 230+x*63}
function diagram(){const hi=id=>s.selected===id?' stroke="#8b4a16" stroke-width="3"':' stroke="#486675" stroke-width="1.2"';const ref=sx(M.geometry.reference);const coil=M.geometry;const v=M.speed(s);
 const windings=Array.from({length:coil.turns},(_,i)=>'<ellipse cx="'+sx(coil.coilCenter-coil.coilLength/2+coil.coilLength*i/(coil.turns-1))+'" cy="114" rx="8" ry="32" fill="none" stroke="#b86221" stroke-width="1.8"/>').join("");
 $("diagram").innerHTML='<svg viewBox="0 0 360 238" role="img" aria-label="N極をコイルに向けた棒磁石、巻き線、基準位置の模式図。移動の条件：'+condition(v)+'。">'+
 '<path d="M40 114H330" stroke="#9db1ba" stroke-dasharray="4 4"/><path d="M'+ref+' 58V175" stroke="#547c8c" stroke-dasharray="5 3" stroke-width="'+(s.selected==="reference"?3:2)+'"/><text x="'+ref+'" y="44" font-size="12" text-anchor="middle" fill="#18323e">基準位置</text>'+
 '<g'+hi("coil")+'><rect x="'+sx(coil.coilCenter-coil.coilLength/2)+'" y="81" width="'+(coil.coilLength*63)+'" height="66" rx="7" fill="#b4d0da" fill-opacity=".17"/>'+windings+'</g>'+
 '<g id="moving-magnet"><rect x="-31.5" y="98" width="31.5" height="32" rx="2" fill="#347d9d"'+hi("magnet")+'/><rect x="0" y="98" width="31.5" height="32" rx="2" fill="#b64d35"'+hi("magnet")+'/><g fill="white" font-size="14" font-weight="bold" text-anchor="middle"><text x="-16" y="119">S</text><text x="16" y="119">N</text></g></g>'+
 '<g'+hi("terminals")+'><path d="M'+sx(coil.coilCenter-coil.coilLength/2)+' 147V175H252V190 M'+sx(coil.coilCenter+coil.coilLength/2)+' 147V175H288V190" fill="none" stroke="#8e5a32"/><circle cx="252" cy="190" r="6" fill="#b64d35"/><circle cx="288" cy="190" r="6" fill="#304957"/></g>'+
 '<g text-anchor="middle" font-size="12" fill="#18323e"><text x="265" y="65">コイル</text><text x="270" y="211">端子（起電力）</text><text x="104" y="211">'+(v===0?"停止":v>0?"近づける →":"← 遠ざける")+'</text></g></svg>';
}
function showPosition(){const x=M.position(s);$("moving-magnet")?.setAttribute("transform","translate("+sx(x)+" 0)");view?.setPosition(x)}
function stopAnim(){if(frame)cancelAnimationFrame(frame);frame=0;last=null}
function animate(t){frame=0;if(!s.playing||document.hidden)return;const old=s;if(last!==null)s=M.change(s,"tick",Math.min(.05,(t-last)/1000));last=t;showPosition();if(s.observations!==old.observations||s.playing!==old.playing){render();return}frame=requestAnimationFrame(animate)}
function sync(){stopAnim();if(s.playing&&!document.hidden)frame=requestAnimationFrame(animate)}
function result(){const el=$("result");el.replaceChildren();const grid=document.createElement("div");grid.className="record-grid";
 for(const side of ["A","B"]){const v=s.observations[side],box=document.createElement("div");box.className="record";const label=document.createElement("span");label.textContent="条件"+side;const value=document.createElement("strong");value.textContent=v===null?"未記録":fmt(v)+" V";box.append(label,value);
 if(v!==null){const track=document.createElement("div");track.className="signed-track";track.setAttribute("aria-hidden","true");const bar=document.createElement("span");bar.className=v<0?"negative":"";bar.style.left=(v<0?50+v/4*100:50)+"%";bar.style.width=Math.abs(v)/4*100+"%";track.append(bar);const scale=document.createElement("div");scale.className="scale";for(const label of ["−2","0","+2 V"]){const sp=document.createElement("span");sp.textContent=label;scale.append(sp)}box.append(track,scale)}grid.append(box)}el.append(grid);
 const r=M.result(s);if(r){const p=document.createElement("p");p.textContent="Aと比べてBは"+({same:"同じ符号",reverse:"反対の符号",zero:"0 V"}[r.sign])+"。大きさ（絶対値）は"+({larger:"大きい",smaller:"小さい",same:"同じ"}[r.size])+"。予想と見比べよう。";el.append(p)}else{const p=document.createElement("p");p.textContent="条件AとBの両方を記録すると比較できます。";el.append(p)}
}
function render(){const v=M.speed(s),part=M.parts.find(p=>p.id===s.selected),ready=M.ready(s);
 for(const [id,val] of [["directions",s.direction],["speeds",s.magnitude],["sign-predictions",s.signPrediction],["size-predictions",s.sizePrediction],["parts",s.selected]])for(const b of $(id).children)b.setAttribute("aria-pressed",String(b.dataset.value===String(val)));document.querySelectorAll("[data-side]").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.side===s.side)));
 const changes=M.changedConditions(s);const labels=changes.map(x=>x==="speed"?"速さ":"向き").join("・");$("condition").textContent="条件B："+condition(M.speed(s,"B"))+"。"+(changes.length===0?"Aと同じ条件です。":changes.length===2?"向きと速さの両方が変わっています。原因を調べるときは一つずつ変えよう。":"変えた条件："+labels+"だけ。");for(const b of $("directions").children)b.disabled=s.magnitude===0;$("prediction-status").textContent=ready?"予想を選べました。AとBを確かめよう。":"符号と大きさの予想を選んでね。分からないでも大丈夫。";
 $("selected-condition").textContent="条件"+s.side+"："+condition(v);$("part-detail").replaceChildren();const name=document.createElement("strong");name.textContent=part.name;const p=document.createElement("p");p.textContent=part.description;$("part-detail").append(name,p);
 $("play").disabled=!ready||!v||s.playing;$("pause").disabled=!s.playing;$("step").disabled=!ready||!v||s.playing||s.progress===1;$("measure").disabled=!ready;$("motion-note").textContent=!v?"磁石は停止。磁束が変わらなければ起電力は0 V。":s.playing?"移動中。基準位置を通る瞬間のモデル値だけ記録します。":s.progress===1?"移動終了。磁石は停止。記録は通過時の値です。":"表示は一時停止。記録は設定した移動条件の基準位置での値です。";
 diagram();view?.update(s,M.position(s));showPosition();result();sync();
}
function stop3d(msg="2D図解に戻りました。"){token++;loading=false;view?.dispose();view=null;s=M.change(s,"pause");$("viewport").hidden=true;$("diagram").hidden=false;$("camera").hidden=true;$("stop3d").hidden=true;$("start3d").disabled=false;$("view-status").textContent=msg;render()}
$("start3d").onclick=async()=>{if(loading||view)return;const g=++token;loading=true;$("start3d").disabled=true;$("stop3d").hidden=false;$("view-status").textContent="3Dを準備中…";try{const {createInductionView}=await import("./induction-view.mjs");if(g!==token)return;$("viewport").hidden=false;view=createInductionView($("viewport"),()=>stop3d("3D表示が停止したため、2Dで学習を続けます。"),M.geometry);$("diagram").hidden=true;$("camera").hidden=false;$("view-status").textContent="3D表示中。視点ボタンや横ドラッグで観察。赤がN極、青がS極。";render()}catch{if(g===token)stop3d("3Dを利用できません。2Dで同じ課題を学習できます。")}finally{if(g===token)loading=false}};
$("stop3d").onclick=()=>stop3d();for(const b of document.querySelectorAll("[data-move]"))b.onclick=()=>view?.move(b.dataset.move);document.querySelectorAll("[data-side]").forEach(b=>b.onclick=()=>change("side",b.dataset.side));
for(const a of ["play","pause","step","restart","measure"])$(a).onclick=()=>change(a);$("reset").onclick=()=>{stop3d();change("reset")};document.addEventListener("visibilitychange",sync);window.addEventListener("pagehide",()=>stop3d());reduced.addEventListener?.("change",e=>{if(e.matches)change("pause")});
$("offline").onclick=async()=>{try{if(!("serviceWorker"in navigator))throw Error();const reg=await navigator.serviceWorker.register("./sw.js",{scope:"./"});const worker=reg.installing||reg.waiting||reg.active;if(!worker)throw Error();const report=()=>{$("offline-status").textContent=worker.state==="activated"?"オフライン用キャッシュを準備しました。":"準備状態："+worker.state};worker.addEventListener("statechange",report);report()}catch{$("offline-status").textContent="準備できませんでした。接続して学習してください。"}};
render();
