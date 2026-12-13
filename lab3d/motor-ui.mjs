import {motorModel} from "./motor-model.mjs";
const M=motorModel(Circuit),$=x=>document.getElementById(x),reduced=matchMedia("(prefers-reduced-motion: reduce)");
let s=M.initial(),view=null,token=0,loading=false,angle=0,frame=0,last=null;
function change(action,value){s=M.change(s,action,value);if(s.level>0||action==="reset")angle=0;render()}
const predictions=[["reverse","反対向きに回る"],["same","同じ向きに回る"],["stop","止まる"],["unknown","まだ分からない"]];
function choice(parent,id,label,onClick){const b=document.createElement("button");b.textContent=label;b.dataset.value=id;b.setAttribute("aria-pressed","false");b.addEventListener("click",onClick);parent.append(b)}
for(const p of M.parts)choice($("parts"),p.id,p.name,()=>change("select",p.id));
for(const [id,label] of predictions)choice($("predictions"),id,label,()=>change("predict",id));
function diagram(){
 const level=s.level,off=level===2,caseY=level?33:117,rotorY=off?145:117,magnetY=off?208:117,commY=off?208:117,shaftY=off?78:117;
 function item(id,body){return '<g data-part="'+id+'" opacity="'+(s.selected===id?1:.75)+'">'+body+'</g>'}
 function label(x,y,text){return '<text x="'+x+'" y="'+y+'" font-size="12" text-anchor="middle" fill="#18323e">'+text+'</text>'}
 const o=M.output(s),arrow=o.sign===1?"↺":o.sign===-1?"↻":"—";
 const content=item("case",'<rect x="74" y="'+(caseY-23)+'" width="210" height="46" rx="18" fill="#aac0ca" fill-opacity=".20" stroke="#526f7d" stroke-width="2" stroke-dasharray="5 3"/>'+ (level?label(179,caseY+4,"ケース"):""))+
 item("magnet",'<rect x="94" y="'+(magnetY-43)+'" width="128" height="12" rx="3" fill="#b64d35"/><rect x="94" y="'+(magnetY+31)+'" width="128" height="12" rx="3" fill="#347b99"/>'+label(87,magnetY-33,"N")+label(87,magnetY+42,"S"))+
 item("shaft",'<path d="M45 '+shaftY+'H310" stroke="#657e89" stroke-width="7" stroke-linecap="round"/>')+
 item("rotor",'<rect x="120" y="'+(rotorY-13)+'" width="85" height="26" rx="6" fill="#a2b0b8"/><rect x="112" y="'+(rotorY-22)+'" width="100" height="44" rx="7" fill="none" stroke="#b35d19" stroke-width="4"/>')+
 item("commutator",'<rect x="231" y="'+(commY-10)+'" width="18" height="8" fill="#be7630"/><rect x="231" y="'+(commY+2)+'" width="18" height="8" fill="#be7630"/>')+
 item("brush",'<rect x="234" y="'+(commY-24)+'" width="12" height="12" rx="2" fill="#3d4650"/><rect x="234" y="'+(commY+12)+'" width="12" height="12" rx="2" fill="#3d4650"/>')+
 '<g transform="translate(315 59)"><circle r="20" fill="none" stroke="#486675"/><path id="rotor-marker" d="M0 -14L0 14" stroke="#a64b15" stroke-width="3"/><text x="0" y="-26" text-anchor="middle" font-size="18">'+arrow+'</text></g>'+
 label(180,274,"部品の配置は模式図・軸先からの向きは右上");
 $("diagram").innerHTML='<svg viewBox="0 0 360 285" role="img" aria-label="モーターの部品配置の模式図。'+M.names[level]+'。回転方向：'+o.direction+'">'+content+'</svg>';
}
function showAngle(){view?.setAngle(angle);$("rotor-marker")?.setAttribute("transform","rotate("+(-angle*180/Math.PI)+")")}
function stopAnim(){if(frame)cancelAnimationFrame(frame);frame=0;last=null}
function animate(t){frame=0;if(s.paused||!M.output(s).sign||document.hidden)return;if(last!==null)angle=M.stepAngle(angle,s,Math.min(.05,(t-last)/1000));last=t;showAngle();frame=requestAnimationFrame(animate)}
function sync(){stopAnim();if(!s.paused&&M.output(s).sign&&!document.hidden)frame=requestAnimationFrame(animate)}
function render(){
 const o=M.output(s),p=M.parts.find(p=>p.id===s.selected),connected=s.level===0;
 $("level").textContent=M.names[s.level]+(connected?"":"（通電停止）");$("open").textContent=s.level===0?"ケースを外す":"部品を離す";$("open").disabled=s.level===2;$("assemble").textContent=s.level===2?"部品を元の位置へ":"ケースを戻す";$("assemble").disabled=s.level===0;
 for(const b of $("parts").children)b.setAttribute("aria-pressed",String(b.dataset.value===s.selected));
 $("part-detail").replaceChildren();const strong=document.createElement("strong");strong.textContent=p.name;const desc=document.createElement("p");desc.textContent=p.description;$("part-detail").append(strong,desc);
 for(const b of $("predictions").children)b.setAttribute("aria-pressed",String(b.dataset.value===s.prediction));
 $("forward").disabled=!connected;$("reverse").disabled=!connected||!s.prediction;$("off").disabled=!s.power;$("play").disabled=!o.sign||!s.paused;$("pause").disabled=!o.sign||s.paused;$("step").disabled=!o.sign||!s.paused;
 const fmt=i=>i.toFixed(3);$("output").textContent="モデルの電流："+fmt(o.current)+" A（端子a→bを正） ／ "+o.direction;
 $("motion-note").textContent=o.sign?(s.paused?"通電中・回転表示は一時停止。再生または一コマ回すで観察できます。":"回転表示中（速さは説明用）"):"電流を流していないので、模型は停止します。";
 $("comparison").hidden=!s.observed;const pair=M.compare();$("comparison").textContent=s.observed?"同じ条件での比較：正の結線 "+fmt(pair.a)+" A、逆の結線 "+fmt(pair.b)+" A。電流の大きさは同じ、向きが反対。模型の回転方向も反対。予想を結果と見比べよう。":"";
 diagram();view?.update({level:s.level,selected:s.selected,angle});showAngle();sync();
}
function stop3d(msg="2D図解に戻りました。"){token++;loading=false;view?.dispose();view=null;s=M.change(s,"pause");$("viewport").hidden=true;$("diagram").hidden=false;$("camera").hidden=true;$("stop3d").hidden=true;$("start3d").disabled=false;$("view-status").textContent=msg;render()}
$("start3d").onclick=async()=>{if(loading||view)return;const g=++token;loading=true;$("start3d").disabled=true;$("stop3d").hidden=false;$("view-status").textContent="3Dを準備中…";try{const {createMotorView}=await import("./motor-view.mjs");if(g!==token)return;$("viewport").hidden=false;view=createMotorView($("viewport"),()=>stop3d("3D表示が停止したため、2Dで学習を続けます。"));$("diagram").hidden=true;$("camera").hidden=false;$("view-status").textContent="3D表示中。視点ボタンまたは横ドラッグで観察。";render()}catch{if(g===token)stop3d("3Dを利用できません。2Dで同じ課題を学習できます。")}finally{if(g===token)loading=false}};
$("stop3d").onclick=()=>stop3d();for(const b of document.querySelectorAll("[data-move]"))b.onclick=()=>view?.move(b.dataset.move);
for(const a of ["open","assemble","forward","reverse","off","play","pause"])$(a).onclick=()=>change(a);
$("step").onclick=()=>{if(!s.paused||!M.output(s).sign)return;angle=M.stepAngle(angle,s,.5);showAngle()};
$("reset").onclick=()=>{$("reason").value="";stop3d();change("reset")};document.addEventListener("visibilitychange",sync);window.addEventListener("pagehide",()=>stop3d());reduced.addEventListener?.("change",e=>{if(e.matches)change("pause")});
$("offline").onclick=async()=>{try{if(!("serviceWorker"in navigator))throw Error();const reg=await navigator.serviceWorker.register("./sw.js",{scope:"./"});const worker=reg.installing||reg.waiting||reg.active;if(!worker)throw Error();const report=()=>{$("offline-status").textContent=worker.state==="activated"?"オフライン用キャッシュを準備しました。":"準備状態："+worker.state};worker.addEventListener("statechange",report);report()}catch{$("offline-status").textContent="準備できませんでした。接続して学習してください。"}};
render();
