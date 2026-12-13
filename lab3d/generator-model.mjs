export function generatorModel(experiments){
 const speeds=Object.freeze([0,30,60,120,180]),baseline=60;
 const gears=Object.freeze({input:40,output:20,ratio:2});
 const parts=Object.freeze([
  {id:"handle",name:"ハンドル",description:"手で回すと入力軸が回り、運動のエネルギーが伝わる。"},
  {id:"input",name:"大きい歯車（40歯）",description:"ハンドルと同じ軸で回る。隣の小さい歯車に回転を伝える。"},
  {id:"output",name:"小さい歯車（20歯）",description:"大きい歯車と反対向きに、2倍の速さで回る。この歯数は説明用の設定。"},
  {id:"generator",name:"発電する部分",description:"軸が回り、磁石とコイルの間の磁束が変化すると起電力が生じる。ここでは内部を簡略表示する。"},
  {id:"terminals",name:"出力端子",description:"発電した電気を外の回路へ伝える部分。この実験では何もつながない無負荷の電圧を比べる。"},
  {id:"case",name:"ケース",description:"軸や歯車を支えて守る。透明・非表示は観察用で、実物の分解をすすめるものではない。"}
 ]);
 function validRpm(rpm){if(!speeds.includes(rpm))throw RangeError("rpm");return rpm}
 function voltage(rpm){return experiments.generator.calc({rpm:validRpm(rpm)}).value}
 function compare(b){const a=voltage(baseline),z=voltage(b);return {a,b:z,unit:"V",comparison:z>a?"B":z<a?"A":"same",model:experiments.generator.model}}
 function initial(){return {b:120,side:"B",prediction:null,measured:false,playing:false,angle:0,selected:"handle",caseVisible:true}}
 function selectedRpm(s){return s.side==="A"?baseline:validRpm(s.b)}
 function gearRpm(rpm){validRpm(rpm);return {input:rpm,output:rpm===0?0:-rpm*gears.ratio}}
 function angles(angle){if(!Number.isFinite(angle))throw RangeError("angle");return {input:angle,output:-angle*gears.ratio}}
 function change(s,action,value){
  switch(action){
   case "speed":validRpm(value);return value===s.b?s:{...s,b:value,prediction:null,measured:false,playing:false,angle:0};
   case "side":if(!["A","B"].includes(value))throw RangeError("side");return value===s.side?s:{...s,side:value,playing:false,angle:0};
   case "predict":if(!["A","B","same","unknown"].includes(value))throw RangeError("prediction");return {...s,prediction:value,measured:false};
   case "measure":if(s.prediction===null)return s;return {...s,measured:true};
   case "play":return selectedRpm(s)===0?s:{...s,playing:true};
   case "pause":return {...s,playing:false};
   case "step":return selectedRpm(s)===0||s.playing?s:{...s,angle:(s.angle+Math.PI/4)%(2*Math.PI)};
   case "tick":if(!Number.isFinite(value)||value<0)throw RangeError("time");return !s.playing?s:{...s,angle:(s.angle+selectedRpm(s)*2*Math.PI/60*value/4)%(2*Math.PI)};
   case "part":if(!parts.some(x=>x.id===value))throw RangeError("part");return {...s,selected:value};
   case "case":return {...s,caseVisible:!s.caseVisible};
   case "reset":return initial();
   default:throw RangeError("action")
  }
 }
 return {speeds,baseline,gears,parts,voltage,compare,initial,selectedRpm,gearRpm,angles,change}
}
