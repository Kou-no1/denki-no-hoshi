export function createModel(experiments){
 const tasks=Object.freeze({
  distance:{id:"m-7",lab:"magnet",title:"導線からの距離",question:"導線から遠くなると、磁界の強さは？",key:"d",unit:"cm",values:[1,2,5,8,10],a:2,b:8,fixed:{i:1},fixedText:"電流 1 A",measureUnit:"μT"},
  current:{id:"m-7",lab:"magnet",title:"電流の大きさ",question:"電流を大きくすると、磁界の強さは？",key:"i",unit:"A",values:[.5,1,2,3,5],a:1,b:3,fixed:{d:5},fixedText:"距離 5 cm",measureUnit:"μT"},
  turns:{id:"5-1",lab:"coil",title:"電磁石の巻き数",question:"電流が同じなら、巻き数を増やすと？",key:"n",unit:"回",values:[20,40,80,120,160],a:40,b:120,fixed:{},fixedText:"電流 0.5 A・鉄心と巻く範囲は同じ（模型）",measureUnit:"相対値"}
 });
 function task(id){if(!Object.hasOwn(tasks,id))throw new RangeError("unknown task");return tasks[id]}
 function condition(id,value){const t=task(id);if(!t.values.includes(value))throw new RangeError("unsupported value");return {...t.fixed,[t.key]:value}}
 function pair(id,b){const t=task(id),a=experiments[t.lab].calc(condition(id,t.a)),z=experiments[t.lab].calc(condition(id,b));return {a:a.value,b:z.value,unit:t.measureUnit,label:a.label,comparison:z.value>a.value?"B":z.value<a.value?"A":"same",model:experiments[t.lab].model}}
 function initial(id="distance"){const t=task(id);return {id,b:t.b,prediction:null,measured:false,direction:1,side:"B"}}
 function change(s,patch){const next={...s,...patch};const t=task(next.id);condition(next.id,next.b);if(![null,"A","B","same","unknown"].includes(next.prediction)||![-1,1].includes(next.direction)||!["A","B"].includes(next.side))throw new RangeError("invalid state");if(next.id!==s.id||next.b!==s.b) {next.prediction=null;next.measured=false;}return next}
 function measure(s){if(s.prediction===null)throw new Error("予想を選んでね");return {...s,measured:true}}
 function scene(s){const t=task(s.id),val=s.side==="A"?t.a:s.b;const c=condition(s.id,val);return t.lab==="coil"?{kind:"coil",n:c.n}:{kind:"wire",distance:c.d,current:c.i,direction:s.direction}}
 // Y is wire axis. At +X, a +Y current has B pointing -Z.
 function tangent(angle,direction){return {x:direction*Math.sin(angle),y:0,z:-direction*Math.cos(angle)}}
 return {tasks,task,condition,pair,initial,change,measure,scene,tangent}
}
