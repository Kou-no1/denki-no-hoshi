import {createRequire} from "node:module";
import {plateModel} from "./plate-model.mjs";
const M=plateModel(createRequire(import.meta.url)("../experiments.js"));
let n=0;function check(v,l){if(!v)throw Error(l);n++}
for(const [id,t] of Object.entries(M.tasks)){
 for(const v of t.values){const c=M.condition(id,v),r=M.measure(id,v);const expected=t.lab==="capacitor"?8.854e-12*(c.s*1e-4)/(c.d*1e-3)*1e12:c.v/(c.d*.01);
 check(Math.abs(r.value-expected)<1e-9,"SI independent equation");check(r.unit===(t.lab==="capacitor"?"pF":"V/m"),"unit");
 const a=M.condition(id,t.a);check(Object.keys(c).filter(k=>c[k]!==a[k]).length===(v===t.a?0:1),"one factor");
 check(M.pair(id,v).comparison===(v===t.a?"same":(id==="area"||id==="voltage")?(v>t.a?"B":"A"):(v<t.a?"B":"A")),"comparison");
 let s=M.change(M.initial(id),"condition",v),g=M.scene(s);check(Math.abs(g.sideLength**2*25-g.area)<1e-9,"square area geometry");check(Math.abs(g.spacing-g.gapCm/5*g.exaggeration)<1e-10,"gap geometry");
 if(t.lab==="capacitor"){check(Math.abs(r.charge-r.value*3)<1e-10,"charge pC");check(Math.abs(r.energy-r.value*4.5)<1e-10,"energy pJ");check(g.gapDisplay===c.d&&g.gapUnit==="mm"&&g.exaggeration===5,"mm scale");}
 else {check(r.charge===null&&r.energy===null,"no charge inference in field task");check(g.gapDisplay===c.d&&g.gapUnit==="cm"&&g.exaggeration===1,"cm scale");}
 check(M.change(s,"measure")===s,"prediction first");s=M.change(s,"predict","unknown");s=M.change(s,"measure");check(s.measured,"unknown accepted");
 s=M.change(s,"side","A");check(s.measured&&M.scene(s).gapDisplay===a.d,"A retains result");
 s=M.change(s,"condition",t.values.find(x=>x!==s.b));check(!s.measured&&s.prediction===null,"reset condition");
 }
}
let s=M.initial();for(const p of M.parts)check(M.change(s,"part",p.id).selected===p.id,"select part");check(!M.change(s,"arrows").arrows,"toggle");for(const f of [()=>M.task("missing"),()=>M.condition("area",55),()=>M.change(s,"side","X"),()=>M.change(s,"predict","X"),()=>M.change(s,"part","X")]){let ok=false;try{f()}catch{ok=true}check(ok,"reject")}
for(const [id,t] of Object.entries(M.tasks))for(const v of t.values){const g=M.scene(M.change(M.initial(id),"condition",v));const a=90-g.spacing*24,b=90+g.spacing*24,z=M.arrowSegment(a,b);check(a<z.start&&z.start<z.end&&z.end<b,"arrow stays in gap, points positive to negative");check(z.end-z.head>=z.start&&z.stroke>0,"arrow head and stroke fit")}
console.log(n+" plate model checks passed");