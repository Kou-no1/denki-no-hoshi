export function inductionModel(experiments){
 const magnitudes=Object.freeze([0,2,5,10]),baseline=5;
 const geometry=Object.freeze({far:-2.7,near:-1.3,reference:-2,coilCenter:.55,coilLength:1.3,magnetLength:1,turns:20});
 const parts=Object.freeze([
  {id:"magnet",name:"棒磁石",description:"コイル側がN極。向きは変えず、近づける・遠ざける・止めるを比べる。"},
  {id:"coil",name:"コイル",description:"導線を巻いた部分。コイルを貫く磁束が変わると、両端に起電力が生じる。巻き数は固定。"},
  {id:"terminals",name:"コイルの端子",description:"端子間の誘導起電力の向きを、基準とした結線で＋・−として表す。電流の測定ではない。"},
  {id:"reference",name:"基準位置",description:"AとBを同じ位置で比べるための目印。磁石の中心がここを通る瞬間のモデル値を記録する。"}
 ]);
 function signed(direction,magnitude){if(![-1,1].includes(direction)||!magnitudes.includes(magnitude))throw RangeError("condition");return magnitude===0?0:direction*magnitude}
 function voltage(speed){if(![-10,-5,-2,0,2,5,10].includes(speed))throw RangeError("speed");return experiments.induction.calc({speed}).value}
 function initial(){return {magnitude:10,direction:-1,side:"B",signPrediction:null,sizePrediction:null,observations:{A:null,B:null},progress:0,playing:false,selected:"magnet"}}
 function speed(s,side=s.side){if(side==="A")return baseline;if(side!=="B")throw RangeError("side");return signed(s.direction,s.magnitude)}
 function ready(s){return s.signPrediction!==null&&s.sizePrediction!==null}
 function position(s){const v=speed(s);if(!v)return geometry.reference;return v>0?geometry.far+(geometry.near-geometry.far)*s.progress:geometry.near-(geometry.near-geometry.far)*s.progress}
 function sample(s){return {...s,observations:{...s.observations,[s.side]:voltage(speed(s))}}}
 function advance(s,delta){const p=Math.min(1,s.progress+delta);let next={...s,progress:p,playing:s.playing&&p<1};if(s.progress<.5&&p>=.5)next=sample(next);return next}
 function change(s,action,value){
  switch(action){
   case "magnitude":signed(s.direction,value);if(s.magnitude===value)return s;return {...s,magnitude:value,signPrediction:null,sizePrediction:null,observations:{A:null,B:null},progress:0,playing:false};
   case "direction":signed(value,s.magnitude);if(s.direction===value)return s;return {...s,direction:value,signPrediction:null,sizePrediction:null,observations:{A:null,B:null},progress:0,playing:false};
   case "side":if(!["A","B"].includes(value))throw RangeError("side");return s.side===value?s:{...s,side:value,progress:0,playing:false};
   case "sign":if(!["same","reverse","zero","unknown"].includes(value))throw RangeError("sign prediction");return {...s,signPrediction:value,observations:{A:null,B:null},playing:false,progress:0};
   case "size":if(!["larger","smaller","same","unknown"].includes(value))throw RangeError("size prediction");return {...s,sizePrediction:value,observations:{A:null,B:null},playing:false,progress:0};
   case "measure":return ready(s)?sample({...s,playing:false,progress:.5}):s;
   case "play":return ready(s)&&speed(s)?{...s,playing:true,progress:s.progress===1?0:s.progress}:s;
   case "pause":return {...s,playing:false};
   case "step":return ready(s)&&speed(s)&&!s.playing&&s.progress<1?advance(s,.25):s;
   case "tick":if(!Number.isFinite(value)||value<0)throw RangeError("time");return s.playing?advance(s,Math.abs(speed(s))*value/12):s;
   case "restart":return {...s,progress:0,playing:false};
   case "part":if(!parts.some(p=>p.id===value))throw RangeError("part");return {...s,selected:value};
   case "reset":return initial();
   default:throw RangeError("action")
  }
 }
 function result(s){const {A,B}=s.observations;if(A===null||B===null)return null;return {A,B,sign:B===0?"zero":Math.sign(A)===Math.sign(B)?"same":"reverse",size:Math.abs(B)>Math.abs(A)?"larger":Math.abs(B)<Math.abs(A)?"smaller":"same"}}
 function changedConditions(s){const out=[];if(s.magnitude!==baseline)out.push("speed");if(s.magnitude!==0&&s.direction!==1)out.push("direction");return out}
 return {magnitudes,baseline,geometry,parts,signed,voltage,initial,speed,ready,position,change,result,changedConditions}
}
