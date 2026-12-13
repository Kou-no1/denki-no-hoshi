export function plateModel(Experiments){
 const tasks=Object.freeze({
  area:{id:"h-3",lab:"capacitor",title:"板の面積と容量",question:"板の面積を大きくすると、静電容量は？",key:"s",unit:"cm²",values:[10,30,60,100],a:30,b:60,fixed:{d:5},fixedText:"板の間隔5 mm・真空・電位差3 V（電荷量を比べる場合）"},
  gapCap:{id:"h-3",lab:"capacitor",title:"板の間隔と容量",question:"板の間隔を広げると、静電容量は？",key:"d",unit:"mm",values:[1,2,5,10],a:5,b:10,fixed:{s:30},fixedText:"板の面積30 cm²・真空・電位差3 V（電荷量を比べる場合）"},
  voltage:{id:"h-2",lab:"field",title:"電圧と電場",question:"電位差を大きくすると、電場は？",key:"v",unit:"V",values:[10,20,40,100],a:20,b:40,fixed:{d:5},fixedText:"板の間隔5 cm・電場は一様と仮定"},
  gapField:{id:"h-2",lab:"field",title:"板の間隔と電場",question:"同じ電位差で板の間隔を広げると、電場は？",key:"d",unit:"cm",values:[1,2,5,10],a:5,b:10,fixed:{v:20},fixedText:"電位差20 V・電場は一様と仮定"}
 });
 const parts=Object.freeze([{id:"positive",name:"＋の極板",description:"電位の高い側。電場の矢印はここから−の極板へ向かう。"},
 {id:"negative",name:"−の極板",description:"電位の低い側。2枚の板は直接つながっていない。"},
 {id:"gap",name:"板の間",description:"この模型では真空。端の影響を無視した理想的な平行板のモデル。"},
 {id:"field",name:"電場の矢印",description:"電場の向きを示す。矢印の本数は固定で、強さは数値の比較で確認する。"}]);
 function task(id){if(!Object.hasOwn(tasks,id))throw RangeError("task");return tasks[id]}
 function condition(id,value){const t=task(id);if(!t.values.includes(value))throw RangeError("condition");return {...t.fixed,[t.key]:value}}
 function measure(id,value){const t=task(id),c=condition(id,value),r=Experiments[t.lab].calc(c);return {value:r.value,unit:r.unit,label:r.label,model:Experiments[t.lab].model,charge:t.lab==="capacitor"?r.value*3:null,energy:t.lab==="capacitor"?r.value*9/2:null}}
 function pair(id,b){const t=task(id),A=measure(id,t.a),B=measure(id,b);return {A,B,comparison:Math.abs(A.value-B.value)<1e-10?"same":B.value>A.value?"B":"A"}}
 function initial(id="area"){return {id,b:task(id).b,side:"B",prediction:null,measured:false,selected:"gap",arrows:true}}
 function change(s,action,value){switch(action){
 case "task":return initial(value);
 case "condition":condition(s.id,value);return value===s.b?s:{...s,b:value,prediction:null,measured:false};
 case "predict":if(!["A","B","same","unknown"].includes(value))throw RangeError("prediction");return {...s,prediction:value,measured:false};
 case "measure":return s.prediction===null?s:{...s,measured:true};
 case "side":if(!["A","B"].includes(value))throw RangeError("side");return {...s,side:value};
 case "part":if(!parts.some(p=>p.id===value))throw RangeError("part");return {...s,selected:value};
 case "arrows":return {...s,arrows:!s.arrows};
 case "reset":return initial(s.id);
 default:throw RangeError("action");
 }}
 function scene(s){const t=task(s.id),c=condition(s.id,s.side==="A"?t.a:s.b),cap=t.lab==="capacitor";const area=cap?c.s:100, gapCm=cap?c.d/10:c.d;
 // one geometry unit per 5 cm (field); capacitor gap is exaggerated 5x for visibility.
 return {area,gap:cap?gapCm: c.d, gapUnit:cap?"mm":"cm",gapDisplay:c.d,gapCm,sideLength:Math.sqrt(area)/5,spacing:gapCm/5*(cap?5:1),voltage:cap?3:c.v,exaggeration:cap?5:1,arrows:s.arrows,selected:s.selected,cap};
 }
 // Coordinates for the 2D arrows: endpoints must remain within the gap at every permitted setting.
 function arrowSegment(left,right){if(!Number.isFinite(left)||!Number.isFinite(right)||right<=left)throw RangeError("gap");const gap=right-left,start=left+gap*.12,end=right-gap*.12;return {start,end,head:Math.min(4,gap*.26),stroke:Math.min(1.6,gap*.12)}}
 return {tasks,parts,task,condition,measure,pair,initial,change,scene,arrowSegment}
}
