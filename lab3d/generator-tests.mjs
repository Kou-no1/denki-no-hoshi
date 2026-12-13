import assert from "node:assert/strict";
import {createRequire} from "node:module";
import {generatorModel} from "./generator-model.mjs";
const M=generatorModel(createRequire(import.meta.url)("../experiments.js"));let n=0;
function check(v,m){assert.ok(v,m);n++}
for(const rpm of M.speeds){check(M.voltage(rpm)===rpm/60,"existing voltage");const p=M.compare(rpm);check(p.a===1&&p.b===rpm/60,"pair");check(p.comparison===(rpm===60?"same":rpm<60?"A":"B"),"comparison");const g=M.gearRpm(rpm);check(g.input===rpm&&g.output===(rpm===0?0:-rpm*2),"gear ratio")}
let s=M.initial();check(M.change(s,"measure")===s,"predict first");s=M.change(s,"predict","unknown");s=M.change(s,"measure");check(s.measured,"unknown allowed");s=M.change(s,"step");check(s.angle===Math.PI/4,"step");check(M.angles(s.angle).output===-Math.PI/2,"gear phase");s=M.change(s,"speed",0);check(!s.measured&&!s.playing&&s.prediction===null&&s.angle===0,"condition reset");check(M.change(s,"play")===s,"zero play");check(M.change(s,"step")===s,"zero step");s=M.change(s,"side","A");check(M.selectedRpm(s)===60,"A fixed");s=M.change(s,"play");s=M.change(s,"tick",1);check(Math.abs(s.angle-Math.PI/2)<1e-10,"1/4 speed display");s=M.change(s,"pause");check(M.change(s,"tick",1)===s,"paused");for(const p of M.parts)check(M.change(s,"part",p.id).selected===p.id,"part selection");check(!M.change(s,"case").caseVisible,"case");
for(const f of [()=>M.voltage(999),()=>M.change(s,"side","X"),()=>M.change(s,"predict","X"),()=>M.change(s,"tick",-1),()=>M.change(s,"part","X")]){assert.throws(f);n++}
console.log(n+" generator model checks passed");
