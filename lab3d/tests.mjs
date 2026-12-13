import assert from "node:assert/strict";
import {createRequire} from "node:module";
import {createModel} from "./model.mjs";
const E=createRequire(import.meta.url)("../experiments.js"),M=createModel(E);
let checks=0;
function check(ok,label){assert.ok(ok,label);checks++}
for(const [id,t] of Object.entries(M.tasks)){
 for(const v of t.values){const p=M.pair(id,v);const expected=id==="distance"?20/v:id==="current"?20*v/5:v*.5;
 check(Math.abs(p.b-expected)<1e-10,id+" independent formula "+v);
 check(p.comparison===(v===t.a?"same":(id==="distance"?v<t.a:v>t.a)?"B":"A"),"comparison");
 const c1=M.condition(id,t.a),c2=M.condition(id,v);
 check(Object.keys(c1).filter(k=>c1[k]!==c2[k]).length===(v===t.a?0:1),"only one changed condition");
 }
 let s=M.initial(id);assert.throws(()=>M.measure(s));checks++;s=M.measure(M.change(s,{prediction:"unknown"}));check(s.measured,"unknown permits observe");s=M.change(s,{b:t.values.find(v=>v!==s.b)});check(!s.measured&&s.prediction===null,"reset on condition change");
}
for(const a of [0,Math.PI/2,Math.PI,Math.PI*1.5]){const d=M.tangent(a,1),r=M.tangent(a,-1);check(Math.abs(Math.cos(a)*d.x+Math.sin(a)*d.z)<1e-10,"orthogonal");check(Math.abs(d.x+r.x)+Math.abs(d.z+r.z)<1e-10,"reverse")}
check(M.tangent(0,1).z===-1,"right hand rule at +X");
assert.throws(()=>M.condition("distance",999));checks++;
console.log(checks+" checks passed");
