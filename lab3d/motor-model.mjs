export function motorModel(Circuit){
 const parts=Object.freeze([
  {id:"case",name:"ケース",description:"中の部品を支え、守る。実際の製品では形や構造が異なる。"},
  {id:"magnet",name:"固定磁石（固定子）",description:"回転する部分の周りに磁界をつくる。模型では向かい合うN極・S極の2極。"},
  {id:"rotor",name:"コイルと鉄心（回転子）",description:"電流が流れるコイルは磁界から力を受ける。鉄心とともに回転する。"},
  {id:"shaft",name:"回転軸",description:"回転子の運動を外へ伝える。回転子と整流子と同じ軸で動く。"},
  {id:"commutator",name:"整流子",description:"軸とともに回る二つの導電部分。ブラシとの接触が切り替わり、コイルの電流の向きを切り替える。"},
  {id:"brush",name:"ブラシ",description:"固定された接点。整流子に電流を伝える。ブラシ自体は回らない。"}
 ]);
 const names=Object.freeze(["組立状態","ケースを外した模型","部品を離した模型"]);
 const initial=()=>({level:0,power:false,polarity:1,paused:true,prediction:null,observed:false,selected:"rotor"});
 const fixed=[{id:"b",type:"battery",value:1.5},{id:"m",type:"motor",value:8}];
 function current(polarity,power){if(![-1,1].includes(polarity))throw RangeError("polarity");const wires=power?(polarity===1?[["b:a","m:a"],["b:b","m:b"]]:[["b:a","m:b"],["b:b","m:a"]]):[];return Circuit.solve(fixed,wires).results.m.current}
 // Solver results cached for the three permissible conditions.
 const currents={1:current(1,true),"-1":current(-1,true),0:current(1,false)};
 function output(s){const i=currents[s.power&&s.level===0?s.polarity:0];const sign=Math.abs(i)<1e-7?0:Math.sign(i);return {current:i,sign,unit:"A",direction:sign===0?"停止":sign===1?"正方向（軸先から反時計回り）":"逆方向（軸先から時計回り）"}}
 function change(s,action,value){
  if(action==="open"||action==="assemble")return {...s,level:Math.max(0,Math.min(2,s.level+(action==="open"?1:-1))),power:false,paused:true};
  if(action==="select"){if(!parts.some(p=>p.id===value))throw RangeError("part");return {...s,selected:value}}
  if(action==="predict"){if(!["reverse","same","stop","unknown"].includes(value))throw RangeError("prediction");return {...s,prediction:value,observed:false}}
  if(action==="forward"){if(s.level!==0)return s;return {...s,power:true,polarity:1,paused:true,observed:false}}
  if(action==="reverse"){if(s.level!==0||!s.prediction)return s;return {...s,power:true,polarity:-1,paused:true,observed:true}}
  if(action==="off")return {...s,power:false,paused:true};
  if(action==="play"){if(!output(s).sign)return s;return {...s,paused:false}}
  if(action==="pause")return {...s,paused:true};
  if(action==="reset")return initial();
  throw RangeError("action")
 }
 function stepAngle(angle,s,elapsed){if(!Number.isFinite(angle)||!Number.isFinite(elapsed)||elapsed<0)throw RangeError("time");return (angle+output(s).sign*elapsed*Math.PI/2)%(Math.PI*2)}
 function compare(){return {a:currents[1],b:currents[-1]}}
 return {parts,names,initial,current,output,change,stepAngle,compare};
}
