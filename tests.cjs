const fs=require("node:fs"), vm=require("node:vm"), assert=require("node:assert/strict"),path=require("node:path");
const read=n=>fs.readFileSync(path.join(__dirname,n),"utf8");
const fake={innerHTML:"",addEventListener(){},querySelectorAll(){return []},querySelector(){return null}};
const ctx=vm.createContext({document:{querySelector:s=>s==="#app"?fake:null,activeElement:null},window:{scrollTo(){}},localStorage:{getItem(){return null},setItem(){}},console,Math,Date,setTimeout,clearTimeout,setInterval,clearInterval});
const app=read("app.js").replace(/\n\s*home\(\);\s*\n}\)\(\);\s*$/,"\n return {begin,boardGoal,programGoal,codeText,setBoard:(p,w)=>{parts=p;wires=w},setProg:s=>{progState=s}};\n})();");
vm.runInContext(read("circuit.js")+"\n"+read("lessons.js")+"\n"+read("experiments.js")+"\nvar testApp="+app+"\nvar data={Circuit,Curriculum,Experiments,testApp};",ctx);
const {Circuit:C,Curriculum:D,Experiments:E,testApp:A}=ctx.data;
const near=(a,b)=>Math.abs(a-b)<1e-6;
const p=(id,type,value)=>({id,type,value});
const s=[p("b","battery",3),p("r","resistor",10),p("s","resistor",20)];
const w=D.loop("b","r","s");
assert(near(Math.abs(C.solve(s,w).results.r.current),3/30.15));
assert(near(C.solve(s,[["b:a","r:a"],["b:a","s:a"],["b:b","r:b"],["b:b","s:b"]]).results.r.current,3/(1+.15*(1/10+1/20))/10));
assert.equal(C.solve(s,w.slice(0,2)).results.r.current,0);
assert(C.solve([s[0]],[["b:a","b:b"]]).warning);
assert(C.solve([p("b","battery",3),p("l","led",1.8)],[["b:a","l:a"],["b:b","l:b"]]).results.l.current>.03);
assert.equal(C.solve([p("b","battery",3),p("l","led",1.8)],[["b:a","l:b"],["b:b","l:a"]]).results.l.current,0);
assert.equal(D.lessons.length,39);assert.equal(new Set(D.lessons.map(l=>l.id)).size,39);
const solutions={"3-1":l=>[l.parts,D.loop("b","l")],"3-2":l=>[l.parts,[["b:a","l:a"],["b:b","l:b"]]],"3-3":l=>[l.parts.map(p=>p.id==="s"?{...p,closed:true}:p),l.wires],"3-4":l=>[l.parts.map(p=>p.id==="m"?{...p,value:1}:p),l.wires],"3-5":l=>[l.parts.map(p=>p.id==="m"?{...p,value:0}:p),l.wires],"4-1":l=>[l.parts,D.loop("b","b2","l")],"4-2":l=>[l.parts,[["b:a","b2:a"],["b:b","b2:b"],["b:a","l:a"],["b:b","l:b"]]],"4-3":l=>[l.parts,D.loop("b","m")],"4-4":l=>[l.parts,[["b:a","m:b"],["b:b","m:a"]]],"4-5":l=>[l.parts,D.loop("b","l","a")],"m-1":l=>[l.parts.map(p=>p.id==="b"?{...p,value:4}:p),l.wires],"m-2":l=>[l.parts,D.loop("b","r","a")],"m-3":l=>[l.parts,[...l.wires,["r:a","v:a"],["r:b","v:b"]]],"m-4":l=>[l.parts,D.loop("b","r","r2")],"m-5":l=>[l.parts,[["b:a","r:a"],["b:b","r:b"],["b:a","r2:a"],["b:b","r2:b"]]],"h-8":l=>[l.parts,[["b:a","r:a"],["b:b","r:b"],["b:a","r2:a"],["b:b","r2:b"]]]};
let combos=0;
for(const l of D.lessons){
 A.begin(l);assert(fake.innerHTML.includes(l.title),l.id+" render");assert(l.answer>=0&&l.answer<l.options.length,l.id+" quiz");
 if(l.kind==="board"){A.setBoard(...solutions[l.id](l));assert(A.boardGoal(),l.id+" goal")}
 if(l.kind==="program"){A.setProg({sensor:0,threshold:l.program==="temp"?28:100,op:l.program==="light"?"<":">",delay:600,enabled:true});assert(A.programGoal(),l.id+" goal");assert(A.codeText().includes("basic.forever"))}
 if(l.kind==="lab"){const ex=E[l.experiment];let states=[{}];for(const c of ex.controls){const values=Array.from({length:Math.round((c.max-c.min)/c.step)+1},(_,i)=>+(c.min+i*c.step).toFixed(5));states=states.flatMap(s=>values.map(x=>({...s,[c.key]:x})))}
 let reachable=false;for(const s of states){const z=ex.calc(s);assert(typeof z.value==="string"||Number.isFinite(z.value),l.id+" finite");if(ex.goal(s))reachable=true;combos++}assert(reachable,l.id+" goal")}
}
console.log("OK: 6 circuit checks, 39 lesson renders and goals, "+combos+" experiment combinations");
