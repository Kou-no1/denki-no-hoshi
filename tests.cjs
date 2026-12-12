const fs=require("node:fs"), vm=require("node:vm"), assert=require("node:assert/strict"),path=require("node:path");
const read=n=>fs.readFileSync(path.join(__dirname,n),"utf8");
const fake={innerHTML:"",addEventListener(){},querySelectorAll(){return []},querySelector(){return null}};
const stored=new Map();let rejectWrites=false;const toast={innerHTML:"",classList:{add(){},remove(){}}};
const ctx=vm.createContext({document:{querySelector:s=>s==="#app"?fake:s==="#toast"?toast:null,activeElement:null},window:{scrollTo(){}},localStorage:{getItem(k){return stored.has(k)?stored.get(k):null},setItem(k,v){if(rejectWrites)throw Error("storage blocked");stored.set(k,v)}},console,Math,Date,setTimeout,clearTimeout,setInterval,clearInterval});
const polarityBoard=l=>{
 const parts=l.parts.map(p=>p.type==="switch"?{...p,closed:true}:p);
 const reversed=l.wires.map(w=>w.map(t=>t==="b:a"?"b:b":t==="b:b"?"b:a":t));
 return {parts,reversed};
};
const app=read("app.js").replace(/\n\s*home\(\);\s*\n}\)\(\);\s*$/,"\n return {begin,home,coursePage,comparePage,bookList,bookDetail,inventOpen,inventList,inventRange,inventText,backupPage,action,save,setAlbumsForTest:v=>{albums=v},getInvent:()=>({inventState,inventStore}),getBook:()=>({bookTopic,bookGrade,bookCategory,bookProgress,bookAnswers}),getCompareState:()=>compareState,boardHTML,boardGoal,programGoal,programTrace,setProgramValue,getProg:()=>progState,missionGoalState,labGraphView,setLab:s=>{labState=s},codeText,Routing,missionVisual,missionPreviewSpec,missionPreviewMarkup,labPresets,labSnap,apparatusValue,apparatusSolar,angleDelta,chargeElapsed,craneNext,lampComparison,lampElapsed,placementCandidate,findPlacement,addBoardPart,connectBoardTerminals,selectBoardPart,getBoard:()=>({parts,wires}),setBoard:(p,w)=>{parts=p;wires=w},setProg:s=>{progState=s}};\n})();");
vm.runInContext(read("circuit.js")+"\n"+read("lessons.js")+"\n"+read("experiments.js")+"\n"+read("learning-nav.js")+"\n"+read("visual-kit.js")+"\n"+read("comparison-lab.js")+"\n"+read("electricity-book.js")+"\n"+read("invention-lab.js")+"\n"+read("inquiry-lab.js")+"\n"+read("inquiry-ui.js")+"\n"+read("research-lab.js")+"\n"+read("classroom-lab.js")+"\n"+read("release-ui.js")+"\n"+read("content-finder.js")+"\n"+read("backup.js")+"\nvar testApp="+app+"\nvar data={Circuit,Curriculum,Experiments,ComparisonLab,ElectricityBook,InventionLab,DenkiBackup,DenkiVisual,testApp};",ctx);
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
const solutions={"3-1":l=>[l.parts,D.loop("b","l")],"3-2":l=>[l.parts,[["b:a","l:a"],["b:b","l:b"]]],"3-3":l=>[l.parts.map(p=>p.id==="s"?{...p,closed:true}:p),l.wires],"3-4":l=>[l.parts.map(p=>p.id==="m"?{...p,value:1}:p),l.wires],"3-5":l=>[l.parts.map(p=>p.id==="m"?{...p,value:0}:p),l.wires],"4-1":l=>[l.parts,D.loop("b","b2","l")],"4-2":l=>[l.parts,[["b:a","b2:a"],["b:b","b2:b"],["b:a","l:a"],["b:b","l:b"]]],"4-3":l=>[l.parts,D.loop("b","m")],"4-4":l=>[l.parts,[["b:a","m:b"],["b:b","m:a"]]],"4-5":l=>[l.parts,D.loop("b","l","a")],"5-3":l=>{const {parts,reversed}=polarityBoard(l);return [parts,reversed]},"m-1":l=>[l.parts.map(p=>p.id==="b"?{...p,value:4}:p),l.wires],"m-2":l=>[l.parts,D.loop("b","r","a")],"m-3":l=>[l.parts,[...l.wires,["r:a","v:a"],["r:b","v:b"]]],"m-4":l=>[l.parts,D.loop("b","r","r2")],"m-5":l=>[l.parts,[["b:a","r:a"],["b:b","r:b"],["b:a","r2:a"],["b:b","r2:b"]]],"h-8":l=>[l.parts,[["b:a","r:a"],["b:b","r:b"],["b:a","r2:a"],["b:b","r2:b"]]]};
let combos=0;
for(const l of D.lessons){
 A.begin(l);const rendered=fake.innerHTML.replace(/<rt>[\s\S]*?<\/rt>|<rp>[\s\S]*?<\/rp>/g,"").replace(/<\/?ruby>/g,"");assert(rendered.includes(l.title),l.id+" render");assert.equal(fake.innerHTML.includes("<ruby>"),l.course.startsWith("g")||l.course==="code",l.id+" furigana");assert(l.answer>=0&&l.answer<l.options.length,l.id+" quiz");
 if(l.kind==="board"){A.setBoard(...solutions[l.id](l));assert(A.boardGoal(),l.id+" goal")}
 if(l.kind==="program"){A.setProg({sensor:0,threshold:l.program==="temp"?28:100,op:l.program==="light"?"<":">",delay:600,enabled:true});assert(A.programGoal(),l.id+" goal");assert(A.codeText().includes("basic.forever"))}
 if(l.kind==="lab"){const ex=E[l.experiment];let states=[{}];for(const c of ex.controls){const values=Array.from({length:Math.round((c.max-c.min)/c.step)+1},(_,i)=>+(c.min+i*c.step).toFixed(5));states=states.flatMap(s=>values.map(x=>({...s,[c.key]:x})))}
 let reachable=false;for(const s of states){const z=ex.calc(s);assert(typeof z.value==="string"||Number.isFinite(z.value),l.id+" finite");if(ex.goal(s))reachable=true;combos++}assert(reachable,l.id+" goal")}
}
console.log("OK: 6 circuit checks, 39 lesson renders and goals, "+combos+" experiment combinations");

const routing=A.Routing;
const sample=[{id:"b",type:"battery",x:100,y:60},{id:"l",type:"bulb",x:380,y:60},{id:"x",type:"resistor",x:240,y:60}];
for(const style of ["curve","corner","line"]){const g=routing.geometry(sample,["b:b","l:a",{style,points:[]}]);assert(!g.fallback);assert.equal(g.points[0].x,142);assert.equal(g.points.at(-1).x,338);assert(g.points.slice(1).every((p,i)=>routing.clear(g.points[i],p,[routing.obstacle(sample[2])])));assert(routing.path(g).startsWith("M142 60")&&routing.path(g).endsWith("338 60"))}
const manual=routing.geometry(sample,["b:b","l:a",{style:"line",points:[{x:220,y:180}]}]);assert(manual.points.some(p=>p.x===220&&p.y===180));assert.equal(routing.terminal({...sample[0],flipped:true},"a").x,142);
const two=[{...sample[0],value:1.5},{...sample[1],value:10}],simple=[["b:a","l:a"],["b:b","l:b"]],withBends=simple.map(w=>[...w,{style:"curve",points:[{x:200,y:170}]}]);
assert(near(C.solve(two,simple).results.l.current,C.solve(two,withBends).results.l.current));console.log("OK: routing geometry, polarity and preserved electrical connectivity");

const seriesMission=D.lessons.find(l=>l.id==="4-1");
const parallelMission=D.lessons.find(l=>l.id==="4-2");
const cells=seriesMission.parts;
const seriesWires=D.loop("b","b2","l");
const parallelWires=solutions["4-2"](parallelMission)[1];
const oneCell=C.solve(cells,D.loop("b","l")).results;
const seriesCells=C.solve(cells,seriesWires).results;
const parallelCells=C.solve(cells,parallelWires).results;
assert(near(Math.abs(seriesCells.l.current),3/10.3));
assert(near(seriesCells.l.voltage,seriesCells.l.current*10));
assert(seriesCells.l.power>oneCell.l.power*3);
assert(near(Math.abs(parallelCells.l.current),1.5/10.075));
assert(Math.abs(Math.abs(parallelCells.l.voltage)-Math.abs(oneCell.l.voltage))<.02);
assert(near(-parallelCells.b.current,Math.abs(parallelCells.l.current)/2));
assert(near(parallelCells.b.current,parallelCells.b2.current));

A.begin(seriesMission);
A.setBoard(cells,parallelWires);
assert(!A.boardGoal(),"parallel must not pass the series mission");
A.setBoard(cells,[["b:b","b2:b"],["b:a","l:a"],["b2:a","l:b"]]);
assert(!A.boardGoal(),"opposing batteries must not pass the series mission");
A.setBoard(cells.map(cell=>cell.id==="b"?{...cell,value:3}:cell),D.loop("b","l"));
assert(!A.boardGoal(),"sufficient current alone must not pass the series mission");
A.begin(parallelMission);
A.setBoard(cells,seriesWires);
assert(!A.boardGoal(),"series must not pass the parallel mission");
console.log("OK: battery voltage, load current, split current and wiring-specific goals");

const polarityMission=D.lessons.find(l=>l.id==="5-3");
const polarity=polarityBoard(polarityMission);
assert.equal(C.solve(polarityMission.parts,polarityMission.wires).results.c.current,0);
assert(C.solve(polarity.parts,polarityMission.wires).results.c.current>.18);
assert(C.solve(polarity.parts,polarity.reversed).results.c.current<-.18);
A.begin(polarityMission);
const compassAngle=html=>Number(html.match(/class="compass-needle" data-angle="([^"]+)"/)[1]);
assert.equal(compassAngle(fake.innerHTML),0);
assert(!A.boardGoal());
A.setBoard(polarity.parts,polarityMission.wires);
assert(compassAngle(A.boardHTML())>0);
assert(!A.boardGoal());
A.setBoard(polarity.parts,polarity.reversed);
assert(compassAngle(A.boardHTML())<0);
assert(A.boardGoal());
console.log("OK: switched coil current, reversed poles and compass response");

const N=require("./learning-nav.js"),n=N.create(D.lessons);
const all=N.order.flatMap(id=>n.ids(id));
assert.equal(all.length,39);assert.equal(new Set(all).size,39);
assert.equal(all.slice().sort().join(","),D.lessons.map(l=>l.id).sort().join(","));
assert.equal(n.recommend("g3",{}),"3-1");
assert.equal(n.recommend("g3",{"3-1":true}),"3-2");
assert.equal(n.recommend("g3",Object.fromEntries(n.ids("g3").map(k=>[k,true]))),null);
assert.equal(n.normalize({course:"missing",last:"x"}).course,null);
assert.equal(n.normalize({course:"g5",last:"5-1"}).last,"5-1");
assert.equal(n.after("3-2",{"3-1":true,"3-2":true}),"3-3");
for(const c of N.order){A.coursePage(c);for(const id of n.ids(c))assert(fake.innerHTML.includes('data-lesson="'+id+'"'),id+" accessible");}
A.home();assert.equal((fake.innerHTML.match(/class="dv-art dv-grade-visual"/g)||[]).length,7);assert(fake.innerHTML.includes('data-action="free"'));assert(fake.innerHTML.includes('data-action="browse-courses"'));assert(fake.innerHTML.includes('data-action="nav-clear"'));
const controls=[{key:"x"},{key:"y"}],rec=(x,y)=>({state:{x,y},result:"1"});
assert.equal(N.compare(controls,rec(1,2),rec(2,2)).kind,"controlled");
assert.equal(N.compare(controls,rec(1,2),rec(1,2)).kind,"same");
assert.equal(N.compare(controls,rec(1,2),rec(2,3)).kind,"multiple");
assert.equal(N.compare(controls,null,rec(1,2)).kind,"missing");
console.log("OK: curriculum coverage, navigation and controlled comparison");

const CL=ctx.data.ComparisonLab;
assert.equal(CL.scenes.length,5);
for(const s of CL.scenes){
 const state=CL.start(s.id);
 assert(D.lessons.some(l=>l.id===s.related),s.id+" related lesson");
 for(const choice of [0,1]){
  const build=CL.build(s.id,choice);
  for(const [a,b] of build.wires)for(const t of [a,b])assert(build.parts.some(p=>t===p.id+":a"||t===p.id+":b"),"wire endpoint");
  const z=CL.measure(s.id,choice);
  for(const k of ["current","voltage","power"])assert(Number.isFinite(z[k])&&z[k]>=0,s.id+" finite "+k);
  assert.equal(z.warning,"");
  assert(CL.diagram(s.id,choice).includes("<svg"));
 }
 assert.equal(CL.reveal(state).measured,false);
 const next=CL.reveal(CL.predict(state,"skip"));assert(next.measured);
 assert(CL.render(next).includes("compare-result"));
 const same=CL.choose(next,"b",0);assert.equal(same.measured,false);assert.equal(same.prediction,null);
 assert.equal(CL.compare(same).winner,"same");assert.equal(CL.compare(same).controlled,false);
 A.comparePage(s.id);assert(fake.innerHTML.includes('id="comparison-workspace"'));
 assert(fake.innerHTML.includes('data-target="'+s.id+'"'));
 assert(!fake.innerHTML.includes('id="compare-result"'));
 assert.equal(CL.predict(next,"a"),next);
}
assert.equal(CL.compare(CL.start("switch")).winner,"b");
assert.equal(CL.compare(CL.start("cell-count")).winner,"b");
assert.equal(CL.compare(CL.start("cell-connection")).winner,"a");
assert.equal(CL.compare(CL.start("bulb-connection")).winner,"b");
assert.equal(CL.compare(CL.start("resistance")).winner,"a");
assert(near(CL.measure("cell-count",0).current,1.5/10.15));
assert(near(CL.measure("cell-count",1).current,3/10.3));
assert(near(CL.measure("cell-connection",1).current,1.5/10.075));
assert(near(CL.measure("bulb-connection",0).current,1.5/20.15));
assert(near(CL.measure("bulb-connection",1).current,1.5/(1+.15/5)/10));
assert(near(CL.measure("resistance",1).current,1.5/20.15));
assert.equal(CL.measure("switch",0).current,0);
assert(near(CL.measure("switch",1).current,1.5/10.17));
const open=CL.build("switch",0),closed=CL.build("switch",1);
assert.equal(CL.diagnose(open.parts,open.wires,C.solve(open.parts,open.wires)).kind,"check");
assert.equal(CL.diagnose(closed.parts,closed.wires,C.solve(closed.parts,closed.wires)).kind,"ok");
assert.equal(CL.diagnose([p("b","battery",1.5)],[["b:a","b:b"]],C.solve([p("b","battery",1.5)],[["b:a","b:b"]])).kind,"danger");
assert.equal(CL.diagnose([],[],C.solve([],[])).kind,"check");
const note={...CL.start("switch"),note:"<script>alert(1)</script>"};
assert(!CL.render(note).includes("<script>"));assert(CL.render(note).includes("&lt;script&gt;"));
A.home();assert(fake.innerHTML.includes('data-action="compare-open"'));
A.coursePage("g4");assert(fake.innerHTML.includes('data-target="cell-count"'));
console.log("OK: 5 dual-circuit scenarios, 10 circuit models, predictions, one-variable controls, diagnosis and note escaping");

A.comparePage("cell-connection");
A.action("compare-predict","a");
assert.equal(A.getCompareState().prediction,"a");
A.action("compare-measure");
assert.equal(A.getCompareState().measured,true);
A.action("compare-choice","b:0");
assert.equal(A.getCompareState().measured,false);
assert.equal(A.getCompareState().prediction,null);
A.action("compare-predict","same");
A.action("compare-measure");
assert.equal(CL.compare(A.getCompareState()).winner,"same");
A.action("compare-open","switch");
A.action("compare-open","cell-connection");
assert.equal(A.getCompareState().measured,true);
assert.equal(A.getCompareState().b,0);
A.action("compare-retry");
assert.equal(A.getCompareState().measured,false);
assert.equal(A.getCompareState().prediction,null);
console.log("OK: comparison action routing, remeasurement and session restoration");

const EB=ctx.data.ElectricityBook;
stored.set("denki-v1:completed",JSON.stringify({legacy:true}));stored.set("denki-v1:albums",JSON.stringify([{name:"legacy circuit"}]));
const oldKeys=[stored.get("denki-v1:completed"),stored.get("denki-v1:albums")];
assert.equal(EB.items.length,27);
assert.equal(new Set(EB.items.map(x=>x.id)).size,EB.items.length);
const emptyBook=EB.normalize(null);
assert.equal(Object.keys(emptyBook.mastered).length,0);
for(const x of EB.items){
 assert(x.parts.length>=3&&x.summary&&x.safety&&x.misconception&&x.prompt,x.id+" content");
 assert(x.gradeBands.every(g=>Object.hasOwn(EB.grades,g)),x.id+" grades");
 assert(Object.hasOwn(EB.categories,x.category),x.id+" category");
 assert(x.refs.every(k=>Object.hasOwn(EB.sources,k)),x.id+" references");
 assert(x.lessons.length&&x.lessons.every(k=>D.lessons.some(l=>l.id===k)),x.id+" links");
 if(x.compare)assert(CL.scene(x.compare),x.id+" comparison link");
 assert.equal(new Set(x.quiz.options).size,3);
 assert(x.quiz.answer>=0&&x.quiz.answer<3);
 for(let a=0;a<3;a++){
  const r=EB.record(emptyBook,x.id,a);
  assert.equal(r.valid,true);assert.equal(r.correct,a===x.quiz.answer);
  assert.equal(!!r.progress.mastered[x.id],a===x.quiz.answer);
 }
 const right=EB.record(emptyBook,x.id,x.quiz.answer);
 const wrong=EB.record(right.progress,x.id,(x.quiz.answer+1)%3);
 assert.equal(wrong.progress.mastered[x.id],true);
 assert.equal(EB.record(emptyBook,x.id,5).valid,false);
 A.bookDetail(x.id);
 assert(fake.innerHTML.includes('id="book-quiz"'),x.id+" detail");
 assert(fake.innerHTML.includes('data-lesson="'+x.lessons[0]+'"'),x.id+" lesson CTA");
 A.action("book-answer",String(x.quiz.answer));
 assert(A.getBook().bookProgress.mastered[x.id],x.id+" progress");
 assert(fake.innerHTML.includes("book-feedback"));
}
assert.equal(Object.keys(emptyBook.mastered).length,0);
assert.equal(Object.keys(EB.normalize({schemaVersion:1,mastered:{unknown:true,battery:true,bulb:1}}).mastered).join(","),"battery");
for(const g of Object.keys(EB.grades)){
 const subset=EB.select(g);assert(subset.length>0);assert(subset.every(x=>x.gradeBands.includes(g)));
}
for(const c of Object.keys(EB.categories))assert(EB.select("all",c).every(x=>x.category===c));
A.action("book-open","g5");assert.equal(A.getBook().bookGrade,"g5");
assert(fake.innerHTML.includes('data-target="electromagnet"'));assert(!fake.innerHTML.includes('data-target="battery"'));
A.action("book-category","magnet");assert.equal(A.getBook().bookCategory,"magnet");
A.action("book-topic","electromagnet");A.action("book-back");assert.equal(A.getBook().bookGrade,"g5");assert.equal(A.getBook().bookCategory,"magnet");
A.home();assert(fake.innerHTML.includes('data-action="book-open"'));
A.coursePage("g6");assert(fake.innerHTML.includes('data-action="book-open" data-target="g6"'));
assert.equal(Object.keys(A.getBook().bookProgress.mastered).length,EB.items.length);
console.log("OK: encyclopedia topics, filters, all quiz choices, mastery storage schema and mission links");

assert.equal(Object.keys(JSON.parse(stored.get("denki-v1:encyclopedia")).mastered).length,EB.items.length,"persisted topic count");
assert.equal(stored.get("denki-v1:completed"),oldKeys[0],"legacy completed key");
assert.equal(stored.get("denki-v1:albums"),oldKeys[1],"legacy albums key");
assert(EB.status("battery",A.getBook().bookProgress).includes("正解済み"),"topic status");
const shownText=()=>fake.innerHTML.replace(/<rt>[\s\S]*?<\/rt>/g,"").replace(/<rp>[\s\S]*?<\/rp>/g,"").replace(/<[^>]*>/g,"");
rejectWrites=true;A.bookDetail("battery");A.action("book-answer","1");
assert(shownText().includes("端末に記録を保存できませんでした"),"storage failure message");
A.action("book-answer","0");
assert(!shownText().includes("端末に記録を保存できませんでした"),"wrong answer no save message");
rejectWrites=false;A.action("book-answer","1");
assert(!shownText().includes("端末に記録を保存できませんでした"),"successful retry clears message");
console.log("OK: encyclopedia key isolation, persistence and failed-storage feedback");

const IL=ctx.data.InventionLab;
assert.equal(IL.tasks.length,10);
assert.equal(new Set(IL.tasks.map(t=>t.id)).size,10);
const expectedDesigns={
 streetlight:{rules:{light:{op:"lte",value:80}},pattern:"lamp"},
 temperature:{rules:{temp:{op:"gte",value:30}},pattern:"alert"},
 "sound-indicator":{rules:{sound:{op:"gte",value:150}},pattern:"check"},
 "button-signal":{rules:{button:{op:"eq",value:1}},pattern:"check"},
 "eco-light":{rules:{light:{op:"lte",value:80},button:{op:"eq",value:1}},join:"and",pattern:"lamp"},
 "manual-assist":{"rules":{"light":{"op":"lte","value":80},"button":{"op":"eq","value":1}},"join":"or","pattern":"lamp"},
 "dual-signal":{"rules":{"sound":{"op":"gte","value":150},"button":{"op":"eq","value":1}},"join":"or","pattern":"check"},
 "warm-use":{"rules":{"temp":{"op":"gte","value":30},"button":{"op":"eq","value":1}},"join":"and","pattern":"alert"},
 "quiet-reading":{"rules":{"light":{"op":"lte","value":80},"sound":{"op":"lte","value":70}},"join":"and","pattern":"check"},
 "study-light":{"rules":{"light":{"op":"lte","value":80},"sound":{"op":"lte","value":70},"button":{"op":"eq","value":1}},"join":"and","pattern":"lamp"}
};
for(const t of IL.tasks){
 assert(EB.get(t.book));assert(D.lessons.some(l=>l.id===t.lesson));
 const design=expectedDesigns[t.id],r=IL.report(t.id,design);
 assert(r.passed,t.id+" target design");
 assert.equal(r.correct,t.tests.length);
 assert(r.rows.every(s=>s.actual===s.expected));
 assert(!IL.report(t.id,{...design,pattern:design.pattern==="lamp"?"check":"lamp"}).passed);
 assert(IL.code(t.id,design).includes("basic.forever"));
 assert(IL.code(t.id,design).includes("basic.showLeds"));
 let state=IL.start(t.id);
 assert.equal(state.tested,false);
 assert.equal(IL.selectCase(state,999),state);
 state=IL.change(state,"note","<script>alert(1)</script>");
 assert(IL.render(state).includes("&lt;script&gt;"));
 assert(!IL.render(state).includes("<script>"));
 A.inventOpen(t.id);assert(fake.innerHTML.includes('id="invent-workspace"'));
 for(const [id,rule] of Object.entries(design.rules)){
  if(id!=="button")A.action("invent-op",id+":"+rule.op);
  A.action("invent-value",id+":"+rule.value);
 }
 A.action("invent-pattern",design.pattern);
 if(t.sensorIds.length>=2)A.action("invent-join",design.join||"and");
 A.action("invent-test");
 assert.equal(A.getInvent().inventState.tested,true);
 assert(IL.report(t.id,A.getInvent().inventState.design).passed);
 A.inventText("note","気づいたこと");
 A.action("invent-save");
 assert.equal(A.getInvent().inventState.dirty,false);
 assert.equal(A.getInvent().inventStore.designs[t.id].design.note,"気づいたこと");
}
const eco=expectedDesigns["eco-light"];
assert(!IL.report("eco-light",{...eco,join:"or"}).passed);
assert.equal(IL.report("eco-light",eco).on,2);
assert(!IL.report("streetlight",{rules:{light:{op:"lt",value:80}},pattern:"lamp"}).passed);
assert(!IL.report("temperature",{rules:{temp:{op:"gt",value:30}},pattern:"alert"}).passed);
assert.equal(IL.normalizeDesign("streetlight",{rules:{light:{op:"bad",value:999}},pattern:"unknown"}).rules.light.value,255);
assert.equal(IL.normalizeDesign("streetlight",{rules:{light:{op:"bad",value:999}},pattern:"unknown"}).pattern,"lamp");
assert.equal(Object.keys(IL.normalizeStore({schemaVersion:0,designs:{streetlight:{design:eco}}}).designs).length,0);
const beforeInventions=stored.get("denki-v1:inventions"),beforeBook=stored.get("denki-v1:encyclopedia");
A.inventOpen("streetlight");A.inventRange("light",75);assert.equal(A.getInvent().inventState.tested,false);
rejectWrites=true;A.action("invent-save");assert(A.getInvent().inventState.dirty);assert.equal(stored.get("denki-v1:inventions"),beforeInventions);
rejectWrites=false;A.inventRange("light",80);A.action("invent-save");assert(!A.getInvent().inventState.dirty);
assert.equal(Object.keys(JSON.parse(stored.get("denki-v1:inventions")).designs).length,10);
assert.equal(stored.get("denki-v1:encyclopedia"),beforeBook);
assert.equal(stored.get("denki-v1:completed"),oldKeys[0]);assert.equal(stored.get("denki-v1:albums"),oldKeys[1]);
A.inventList();assert(fake.innerHTML.includes('data-target="eco-light"'));
A.home();assert(fake.innerHTML.includes('data-action="invent-list"'));
A.coursePage("g6");assert(fake.innerHTML.includes('data-action="invent-list"'));
console.log("OK: ten invention challenges, boundary cases, AND/OR, MakeCode generation, storage isolation and failed-save recovery");

function simulateExport(id,design,values){
 let output=null,pause=null,cycles=0;
 const input={lightLevel:()=>values.light,temperature:()=>values.temp,soundLevel:()=>values.sound,buttonIsPressed:()=>!!values.button};
 const basic={forever:fn=>{cycles++;fn()},showLeds:s=>{output=s.trim().split(/\s+/).join("")},clearScreen:()=>{output=""},pause:ms=>{pause=ms}};
 new Function("input","basic","Button",IL.code(id,design))(input,basic,{A:0});
 assert.equal(cycles,1);assert.equal(pause,100);
 const expected=IL.evaluate(id,design,values)?IL.patterns[design.pattern].rows.join(""):"";
 assert.equal(output,expected,id+" generated program and model agree");
}
for(const t of IL.tasks){
 const design=expectedDesigns[t.id],persisted=IL.normalizeStore(JSON.parse(stored.get("denki-v1:inventions"))).designs[t.id];
 const restored=IL.start(t.id,persisted);
 assert.equal(restored.design.note,"気づいたこと");
 assert(IL.report(t.id,restored.design).passed,t.id+" restored design");
 assert(!restored.dirty);
 for(const s of t.tests)simulateExport(t.id,design,s.inputs);
 if(t.sensorIds.length>=2)for(const s of t.tests)simulateExport(t.id,{...design,join:design.join==="or"?"and":"or"},s.inputs);
}
const printable=IL.render({...IL.start("streetlight"),design:IL.normalizeDesign("streetlight",{note:"<example>\nsecond line",prediction:"prediction"})});
assert(printable.includes('id="iv-print-note"'));assert(printable.includes("&lt;example&gt;"));assert(printable.includes('id="iv-print-prediction"'));
console.log("OK: saved invention restoration, generated JS/model agreement using mocked micro:bit APIs, print note escaping");

const BK=ctx.data.DenkiBackup;
const memStorage=(initial={},failAt=0)=>{
 const values=new Map(Object.entries(initial));let writes=0;
 return {getItem:k=>values.has(k)?values.get(k):null,setItem(k,v){writes++;if(writes===failAt)throw Error("quota");values.set(k,v)},removeItem:k=>values.delete(k),values};
};
const circuitRecord={name:"旧回路",date:"2026/12/9",parts:[{id:"b",type:"battery",x:100,y:100,value:1.5},{id:"l",type:"bulb",x:350,y:100,value:10}],wires:[["b:a","l:a"],["b:b","l:b",{style:"curve",points:[{x:200,y:250}]}]]};
const oldComplete={"3-1":{date:"2026-12-09",memo:"old"}},oldDesign=IL.saveRecord(null,"streetlight",expectedDesigns.streetlight,"2026-12-09T00:00:00.000Z");
const existing=memStorage({"denki-v1:completed":JSON.stringify(oldComplete),"denki-v1:albums":JSON.stringify([circuitRecord]),"denki-v1:inventions":JSON.stringify(oldDesign),"denki-v1:course-motion":"false","unrelated-key":"untouched"});
const snap=BK.snapshot(existing),payload=BK.makeBackup(snap,"2026-12-09T00:00:00.000Z");
assert.equal(JSON.stringify(BK.parse(JSON.stringify(payload))),JSON.stringify(payload));
const incoming={appId:"denki-no-hoshi",schemaVersion:1,createdAt:"2026-12-09",records:{completed:{"3-1":{date:"2026-12-09",memo:"new"},"3-2":true},albums:[circuitRecord,{...circuitRecord,name:"追加作品"}],encyclopedia:{schemaVersion:1,mastered:{battery:true}},inventions:IL.saveRecord(IL.saveRecord(null,"streetlight",{...expectedDesigns.streetlight,note:"other"},"2026-12-09T00:00:00.000Z"),"eco-light",expectedDesigns["eco-light"],"2026-12-09T00:00:00.000Z"),"course-motion":true,"learning-nav":{schemaVersion:1,course:"g3",last:"3-2"}}};
const planned=BK.plan(snap,BK.parse(JSON.stringify(incoming)));
assert.equal(planned.added.completed,1);assert.equal(planned.added.albums,1);assert.equal(planned.added.encyclopedia,1);assert.equal(planned.added.inventions,1);
assert.equal(planned.conflicts.completed,1);assert.equal(planned.conflicts.inventions,1);assert.equal(planned.conflicts.settings,1);
assert.equal(planned.next.completed["3-1"].memo,"old");assert.equal(planned.next.inventions.designs.streetlight.design.note,"");
assert.equal(planned.next["course-motion"],false);
assert(BK.apply(existing,planned).ok);
assert.equal(existing.getItem("unrelated-key"),"untouched");
assert.equal(existing.getItem("denki-v1:course-motion"),"false");
assert.equal(JSON.parse(existing.getItem("denki-v1:albums")).length,2);
assert.equal(Object.keys(BK.plan(BK.snapshot(existing),incoming).changes).length,0);
const stale=memStorage(Object.fromEntries(snap.raw?Object.entries(snap.raw).filter(([k,v])=>v!==null).map(([k,v])=>["denki-v1:"+k,v]):[]));
const stalePlan=BK.plan(BK.snapshot(stale),incoming);stale.setItem("denki-v1:course-motion","true");
assert(BK.apply(stale,stalePlan).stale);assert.equal(stale.getItem("denki-v1:completed"),JSON.stringify(oldComplete));
const fail=memStorage(Object.fromEntries(Object.entries(snap.raw).filter(([k,v])=>v!==null).map(([k,v])=>["denki-v1:"+k,v])),2);
const failPlan=BK.plan(BK.snapshot(fail),incoming),failResult=BK.apply(fail,failPlan);
assert(!failResult.ok);assert(failResult.rollback);assert.equal(fail.getItem("denki-v1:completed"),JSON.stringify(oldComplete));assert.equal(fail.getItem("denki-v1:albums"),JSON.stringify([circuitRecord]));assert.equal(fail.getItem("denki-v1:encyclopedia"),null);
function rejects(fn){let rejected=false;try{fn()}catch{rejected=true}assert(rejected,"invalid data must be rejected")}
rejects(()=>BK.parse("{"));
rejects(()=>BK.parse(JSON.stringify({...incoming,appId:"other"})));
rejects(()=>BK.parse(JSON.stringify({...incoming,schemaVersion:2})));
rejects(()=>BK.parse(JSON.stringify({...incoming,records:{bad:{}}})));
rejects(()=>BK.parse(JSON.stringify({...incoming,records:{albums:[{...circuitRecord,parts:[{...circuitRecord.parts[0],id:'b" onclick="bad'}]}]}})));
rejects(()=>BK.parse(JSON.stringify({...incoming,records:{albums:[{...circuitRecord,wires:[["b:a","unknown:b"]]}]}})));
rejects(()=>BK.parse(JSON.stringify({...incoming,records:{albums:[{...circuitRecord,parts:[{...circuitRecord.parts[0],value:"x"}]}]}})));
rejects(()=>BK.parse(JSON.stringify({...incoming,records:{inventions:{schemaVersion:1,designs:{"streetlight":{design:{rules:{light:{op:"x",value:999}},pattern:"lamp"},savedAt:""}}}}})));
rejects(()=>BK.snapshot(memStorage({"denki-v1:completed":"not-json"})));
const full=memStorage({"denki-v1:albums":JSON.stringify(Array.from({length:80},(_,i)=>({...circuitRecord,name:"作品"+i})))});
rejects(()=>BK.plan(BK.snapshot(full),{...incoming,records:{albums:[{...circuitRecord,name:"new"}]}}));
assert.equal(JSON.parse(full.getItem("denki-v1:albums")).length,80);
const legacy=memStorage({"denki-v1:albums":JSON.stringify([circuitRecord]),"denki-v1:completed":JSON.stringify(oldComplete)});
assert.equal(BK.summarize(BK.snapshot(legacy).data).albums,1);
A.backupPage();assert(fake.innerHTML.includes('id="backup-file"'));
A.home();assert(fake.innerHTML.includes('data-action="backup-page"'));
const manifest=JSON.parse(read("manifest.webmanifest"));
assert.equal(manifest.start_url,"./");assert.equal(manifest.scope,"./");assert.equal(manifest.icons.length,2);
const html=read("index.html"),sw=read("sw.js");
for(const path of ["style.css","inquiry.css","inquiry-lab.js","inquiry-ui.js","research-lab.js","classroom-lab.js","release-ui.js","content-finder.js","circuit.js","lessons.js","experiments.js","learning-nav.js","visual-kit.js","comparison-lab.js","electricity-book.js","invention-lab.js","backup.js","app.js","pwa.js"]){
 assert(html.includes("./"+path+"?v=1.0.0-rc.3"),path+" version");
 assert(sw.includes('"./'+path+'?v=1.0.0-rc.3"'),path+" precache");
}
assert(!sw.includes("skipWaiting("));assert(sw.includes('url.origin!==scope.origin'));assert(sw.includes('key.startsWith(prefix)'));
console.log("OK: backup validation, legacy and duplicate merge, conflicts, stale plans, rollback, capacity and precache manifest");

const guarded=memStorage({"denki-v1:completed":JSON.stringify(oldComplete),"denki-v1:albums":"broken-json"});
const guard=BK.createGuard(()=>guarded);
assert.equal(guard.read("completed",{} )["3-1"].memo,"old");
assert.equal(guard.read("albums",[]).length,0);
assert.equal(guard.issues().albums,"invalid");
assert.equal(guard.write("albums",[]),false);
assert.equal(guarded.getItem("denki-v1:albums"),"broken-json");
guarded.setItem("denki-v1:completed",JSON.stringify({"3-2":true}));
assert.equal(guard.write("completed",oldComplete),false);
assert.equal(guard.issues().completed,"conflict");
assert.equal(JSON.parse(guarded.getItem("denki-v1:completed"))["3-2"],true);
const recovery=BK.rawRecovery(guarded,"2026-12-09");
assert.equal(recovery.raw.albums,"broken-json");
assert.equal(recovery.kind,"raw-recovery-not-importable");
rejects(()=>BK.parse(JSON.stringify(recovery)));
const okStore=memStorage(),okGuard=BK.createGuard(()=>okStore);
assert.equal(okGuard.read("completed",{} )["3-1"],undefined);
assert(okGuard.write("completed",oldComplete));assert(okGuard.write("completed",{"3-1":true}));
assert.equal(JSON.parse(okStore.getItem("denki-v1:completed"))["3-1"],true);
assert.equal(okGuard.write("completed",{"bad":true}),false);
assert.equal(JSON.parse(okStore.getItem("denki-v1:completed"))["3-1"],true);
const fullRecords=Array.from({length:80},(_,i)=>({...circuitRecord,name:"作品"+i}));
A.setAlbumsForTest(fullRecords);const oldAlbumRaw=stored.get("denki-v1:albums");A.save();
assert.equal(stored.get("denki-v1:albums"),oldAlbumRaw);
assert(toast.innerHTML.includes("80"));
assert.equal(fullRecords.length,80);
console.log("OK: corrupt local data preservation, stale-tab guard, explicit capacity stop, recovery export");

const DV=ctx.data.DenkiVisual;
assert.equal(DV.courseIds.length,8);
for(const [id,c] of Object.entries(DV.crops)){assert(c[0]>=0&&c[1]>=0&&c[2]>0&&c[3]>0&&c[0]+c[2]<=1774&&c[1]+c[3]<=887,id);assert(DV.photo(id,id).includes('data-dv-image'))}
for(const id of DV.courseIds){const def=DV.demos[id];assert(def.choices.length>=2);for(let i=0;i<def.choices.length;i++){const m=DV.model(id,i);assert(m.art&&m.metrics&&m.observation,id);assert(DV.demo(id,i).includes('data-demo-id="'+id+'"'))}}
for(const item of EB.items){const a=DV.bookArt(item);assert(a.includes('data-visual-id'));assert(a.includes('data-visual-kind'))}
for(const t of IL.tasks)assert(DV.taskArt(t.id).includes('data-visual-id="'+t.id+'"'));
assert(sw.includes('"./assets/course-illustrations.png?v=1.0.0-rc.3"'));
console.log("OK: explicit image crops, all 8 interactive course demos, 27 topic visuals, ten invention concepts");

for(const l of D.lessons.filter(l=>l.kind==="lab")){const ex=E[l.experiment],s=Object.fromEntries(ex.controls.map(c=>[c.key,c.start]));const h=DV.labVisual(l.experiment,s,ex.calc(s),"");assert(h.includes("dv-lab-"),l.id+" lab visual");A.begin(l);const direct=["generator","solar","induction","charge","coil","coilCurrent","energy"].includes(l.experiment);assert.equal(fake.innerHTML.includes('id="lab-support"'),direct);assert.equal(fake.innerHTML.includes("dv-lab-"),!direct);assert(fake.innerHTML.includes('id="lab-result"'));if(direct)assert(fake.innerHTML.includes('id="lab-support-content"></div>'))}
console.log("OK: all 17 lab visual panels");

A.begin(D.lessons.find(l=>l.id==="m-7"));assert(fake.innerHTML.includes("電流：手前向き（⊙）"));assert(fake.innerHTML.includes("92l-5 8m5-8 5 8"));console.log("OK: magnetic field illustration follows right-hand rule for current toward viewer");


// Mini-lab choices and lesson links must agree, including exact boundary values.
for(const id of DV.courseIds)for(let i=0;i<DV.demos[id].choices.length;i++){
 const html=DV.demo(id,i),links=[...html.matchAll(/data-lesson="([^"]+)"/g)].map(m=>m[1]);
 assert(links.length>0,id);for(const lessonId of links)assert(D.lessons.some(l=>l.id===lessonId),lessonId);
}
for(const [i,id] of ["3-1","4-1","4-2"].entries())assert(DV.demo("g4",i).includes('data-lesson="'+id+'"'));
assert(DV.demo("high",0).includes('data-lesson="m-9"'));assert(DV.demo("high",0).includes('data-lesson="h-5"'));
assert(DV.model("code",0).observation.includes("点灯"));assert(DV.model("code",1).observation.includes("消灯"));assert(DV.model("code",2).observation.includes("消灯"));assert(DV.demo("code",1).includes("境界 100"));
for(const id of ["ammeter","voltmeter"]){const h=DV.bookArt(EB.items.find(x=>x.id===id));const pos=Number(h.match(/data-meter-polarity="positive" x="(\d+)"/)[1]),neg=Number(h.match(/data-meter-polarity="negative" x="(\d+)"/)[1]);assert(pos<neg,id);assert(h.includes('data-battery-polarity="positive" x="124"'));assert(h.includes('data-battery-polarity="negative" x="176"'))}
console.log("OK: mini-lab curriculum links, strict light threshold and meter polarity");


// All eight inquiry challenges: the answer is derived from the existing numeric model.
const inquiryAnswers={g3:"more",g4:"less",g5:"more",g6:"more",code:"off",mid:"more",high:"more",free:"more"};
for(const id of DV.courseIds){
 const q=DV.inquiries[id],expected=inquiryAnswers[id],fresh=DV.inquiryState(id,null),result=DV.inquiryResult(id);
 assert(q.a!==q.b,id);assert(Number.isFinite(result.a.comparisonValue)&&Number.isFinite(result.b.comparisonValue),id);
 assert.equal(result.answer,expected,id);
 const html=DV.inquiryHTML(id,fresh);assert(html.includes('id="mini-inquiry"')&&!html.includes('id="mini-inquiry-result-title"'),id);
 const invalid=DV.inquiryStep(id,fresh,"predict","invalid");assert.equal(invalid.prediction,null);
 const predicted=DV.inquiryStep(id,fresh,"predict",expected);assert.equal(predicted.prediction,expected);assert.equal(predicted.revealed,false);
 const revealed=DV.inquiryStep(id,predicted,"reveal");assert.equal(revealed.revealed,true);
 const shown=DV.inquiryHTML(id,revealed);assert(shown.includes("予想と結果が一致")&&shown.includes(result.a.metrics)&&shown.includes(result.b.metrics),id);
 const wrong=DV.inquiryChoices(id).find(([k])=>k!==expected)[0];
 const wrongResult=DV.inquiryHTML(id,DV.inquiryStep(id,DV.inquiryStep(id,fresh,"predict",wrong),"reveal"));assert(wrongResult.includes("予想と違っても"),id);
 const skipped=DV.inquiryHTML(id,DV.inquiryStep(id,fresh,"reveal"));assert(skipped.includes("結果を確認しよう"),id);
 assert.equal(DV.inquiryStep(id,revealed,"predict",wrong).prediction,expected,id);
 const reset=DV.inquiryStep(id,revealed,"reset");assert.equal(reset.prediction,null);assert.equal(reset.revealed,false);
 assert(DV.demo(id,0).includes('id="mini-inquiry"'),id);
}
assert.equal(DV.inquiryState("unknown",null),null);
console.log("OK: all eight mini-inquiries, correct/incorrect/skip/reset, model-derived comparisons");


// A real per-topic image is accepted only with review metadata and a matching WebP binary.
const fixtureBookAsset={id:"battery",kind:"exterior",revision:1,path:"./assets/book/battery-exterior-r1.webp",width:1600,height:1200,bytes:125000,sha256:"a".repeat(64),review:"approved",creator:"GPT Images",alt:"乾電池の外観",scope:"単3形アルカリ乾電池の外観例",reference:"https://example.invalid/reference",reviewedAt:"2026-12-09"};
assert(DV.validBookAsset(fixtureBookAsset));
for(const patch of [{review:"draft"},{kind:"unknown"},{path:"https://example.invalid/image.webp"},{path:"./assets/book/../other.webp"},{width:400},{height:5000},{bytes:1500001},{sha256:"invalid"},{reference:"javascript:alert(1)"},{scope:""},{reviewedAt:"unknown"}])assert(!DV.validBookAsset({...fixtureBookAsset,...patch}),JSON.stringify(patch));
assert.equal(DV.bookAssetsFor("battery",[fixtureBookAsset,{...fixtureBookAsset,revision:2,path:"./assets/book/battery-exterior-r2.webp"}])[0].revision,2);
assert.equal(DV.bookAssetsFor("bulb",[fixtureBookAsset]).length,0);
assert(DV.bookImage(fixtureBookAsset).includes('data-book-image'));
assert(DV.bookGallery(EB.get("battery"),[fixtureBookAsset]).includes("画像を大きく見る"));
assert.equal(DV.bookGallery(EB.get("bulb"),[fixtureBookAsset]),"");
assert(!DV.bookImage({...fixtureBookAsset,review:"draft"}));
assert(DV.bookImage({...fixtureBookAsset,alt:'<script>alert(1)</script>'}).includes("&lt;script&gt;"));
for(const x of EB.items){
 const tags=EB.observationTags[x.id];assert(tags&&tags.length===x.parts.length,x.id+" observation tags");
 const h=EB.observationHTML(x);assert.equal((h.match(/<details class="eb-observation-card"/g)||[]).length,x.parts.length,x.id);
 for(const [name,description] of x.parts){assert(h.includes(name)&&h.includes(description),x.id+" observation content")}
 A.bookDetail(x.id);assert(fake.innerHTML.includes("eb-observation-card"),x.id+" observations in detail");
}
const bookPaths=DV.reviewedBookAssets.map(x=>x.path);
const precacheBookPaths=JSON.parse(sw.match(/const reviewedBookAssetFiles=(\[[\s\S]*?\]);/)[1]);
assert.deepEqual(Array.from(bookPaths).sort(),precacheBookPaths.sort(),"reviewed image cache parity");
assert.equal(new Set(bookPaths).size,bookPaths.length,"duplicate image paths");
assert.equal(new Set(DV.reviewedBookAssets.map(x=>x.id+":"+x.kind)).size,bookPaths.length,"one active reviewed image per topic and kind");
let totalBookBytes=0;
for(const a of DV.reviewedBookAssets){
 assert(DV.validBookAsset(a)&&(EB.get(a.id)||EB.getAppliance(a.id)),a.path);
 const topic=EB.get(a.id)||EB.getAppliance(a.id);assert((a.regions||[]).every(r=>r.part<topic.parts.length),a.path+" reviewed component region");
 const b=fs.readFileSync(path.join(__dirname,a.path));assert.equal(b.length,a.bytes,a.path+" byte size");
 assert.equal(require("node:crypto").createHash("sha256").update(b).digest("hex"),a.sha256,a.path+" content checksum");
 assert(b.length>=30&&b.toString("ascii",0,4)==="RIFF"&&b.toString("ascii",8,12)==="WEBP",a.path+" WebP format");
 totalBookBytes+=b.length;
}
assert(totalBookBytes<=20_000_000,"book image offline budget");
console.log("OK: all 27 observation cards, approved asset validation, local binary and cache parity");


// Supplementary appliance atlas: do not change existing 27 mastery IDs or storage.
assert.equal(EB.appliances.length,12);assert.equal(EB.items.length,27);
assert.equal(new Set(EB.appliances.map(x=>x.id)).size,12);
assert(EB.applianceList().includes("電化製品のしくみ図鑑"));
const applianceStoredBefore=JSON.stringify([...stored.entries()]);
A.action("appliance-open");
for(const x of EB.appliances){
 assert(!EB.get(x.id)&&EB.getAppliance(x.id)===x,x.id);
 assert(x.id.startsWith("appliance-")&&x.scope&&x.energy&&x.flow.length>=3&&x.parts.length===5,x.id);
 assert(x.topics.every(id=>EB.get(id))&&x.lessons.every(id=>D.lessons.some(l=>l.id===id)),x.id+" links");
 assert(x.source[1].startsWith("https://"),x.id+" source");
 assert.equal(x.q[1].length,3);assert(x.q[2]>=0&&x.q[2]<3);
 assert(EB.applianceList().includes('data-target="'+x.id+'"'));
 A.action("appliance-topic",x.id);
 assert(fake.innerHTML.includes('data-appliance-id="'+x.id+'"'));
 assert(fake.innerHTML.includes('id="appliance-quiz"')&&fake.innerHTML.includes('ea-flow'));
 assert.equal((fake.innerHTML.match(/class="eb-observation-card ea-part"/g)||[]).length,5);
 for(const id of x.topics)assert(fake.innerHTML.includes('data-action="book-topic" data-target="'+id+'"'),id);
 for(const id of x.lessons)assert(fake.innerHTML.includes('data-lesson="'+id+'"'),id);
 assert(EB.applianceQuiz(x.id,x.q[2]).includes("正解！"));
 assert(EB.applianceQuiz(x.id,(x.q[2]+1)%3).includes("もう一度"));
 assert(!EB.applianceQuiz(x.id,99).includes('id="appliance-feedback"'));
 A.action("appliance-open");
}
assert.equal(JSON.stringify([...stored.entries()]),applianceStoredBefore,"no appliance storage changes");
assert.equal(EB.getAppliance("unknown"),null);
assert.equal(EB.applianceDetail("unknown",()=>null),"");
console.log("OK: twelve appliance topics, sixty component cards, quiz, existing lesson links and no storage migration");


// Appliance flow navigation: all stages map to valid component cards.
for(const x of EB.appliances){
 assert.equal(EB.applianceFlowParts[x.id].length,x.flow.length,x.id);
 for(let i=0;i<x.flow.length;i++){
  const partIds=EB.applianceFlowParts[x.id][i];assert(partIds.length&&partIds.every(k=>Number.isInteger(k)&&k>=0&&k<x.parts.length),x.id+":"+i);
  const h=EB.applianceFlow(x.id,i);assert(h.includes('data-target="'+x.id+':'+i+'" aria-pressed="true"'));assert.equal((h.match(/aria-pressed="true"/g)||[]).length,1);
  for(const k of partIds)assert(h.includes('data-action="appliance-part-open" data-target="'+x.id+':'+k+'"'));
  assert.equal(EB.applianceFlowIndex(x.id,i),i);
 }
 assert.equal(EB.applianceFlowIndex(x.id,-1),0);assert.equal(EB.applianceFlowIndex(x.id,999),0);
 const h=EB.applianceDetail(x.id,k=>null,null,0);assert(h.includes('id="appliance-flow"'));assert.equal((h.match(/data-appliance-part="/g)||[]).length,x.parts.length);
}
assert.equal(EB.applianceFlow("unknown"),"");assert.equal(EB.applianceFlowIndex("unknown",0),null);
assert(EB.applianceFlow("appliance-fridge",4).includes("循環をもう一度"));
console.log("OK: all appliance flow stages, selected states and component references");


// Viewer metadata and controls: synthetic fixtures do not enter the production asset registry.
const zoomFixture={...fixtureBookAsset,kind:"cutaway",path:"./assets/book/battery-cutaway-r1.webp",regions:[{part:0,x:.75,y:.65,zoom:3}]};
assert(DV.validBookAsset(zoomFixture));assert(DV.validBookRegions(zoomFixture));
for(const regions of [null,{},[{part:0,x:-.1,y:.5,zoom:2}],[{part:0,x:.5,y:1.1,zoom:2}],[{part:0,x:.5,y:.5,zoom:4}],[{part:0,x:.5,y:.5,zoom:1}],[{part:0,x:.5,y:.5,zoom:2},{part:0,x:.1,y:.1,zoom:3}],[{part:0,x:"0.5",y:.5,zoom:2}],[{part:-1,x:.5,y:.5,zoom:2}]])assert(!DV.validBookAsset({...zoomFixture,regions}),JSON.stringify(regions));
assert(!DV.validBookAsset({...fixtureBookAsset,regions:zoomFixture.regions}));
for(const z of [1,1.5,2,3])assert.equal(DV.normalizeBookZoom(z),z);
for(const z of [0,4,"2",NaN,null,undefined])assert.equal(DV.normalizeBookZoom(z),1);
const zoomHTML=DV.bookGallery(EB.get("battery"),[zoomFixture]);
assert(zoomHTML.includes("data-book-viewer")&&zoomHTML.includes('data-zoom="1"'));
assert.equal((zoomHTML.match(/data-book-zoom="/g)||[]).length,4);
assert.equal((zoomHTML.match(/data-book-pan="/g)||[]).length,4);
assert(zoomHTML.includes('data-book-focus-x="0.75"')&&zoomHTML.includes('data-book-focus-zoom="3"'));
assert(!DV.bookGallery(EB.get("battery"),[{...zoomFixture,review:"draft"}]).includes("data-book-viewer"));
assert(!DV.bookViewer({...zoomFixture,regions:[{part:99,x:.5,y:.5,zoom:2}]},EB.get("battery")).includes("data-book-focus-x"));
console.log("OK: image zoom controls, approved regions, safe invalid values and no draft images");

// Local draft image packs must never become published assets.
const draftEntry={id:"appliance-dryer",review:"draft",kind:"cutaway",creator:"GPT Images",revision:1,width:1536,height:1024,bytes:30,sha256:"a".repeat(64),webp:"A".repeat(40),regions:[{part:1,x:.65,y:.35,zoom:2}]};
const draftPack={schemaVersion:1,kind:"denki-local-draft-preview",review:"draft",entries:[draftEntry]};
const draftLookup=id=>EB.getAppliance(id);
const checkedDraft=DV.parseDraftPack(draftPack,draftLookup);
assert.equal(checkedDraft.length,1);assert.equal(checkedDraft[0].review,"draft");assert.equal(checkedDraft[0].regions[0].part,1);
assert(!DV.validBookAsset(checkedDraft[0]));assert(!DV.bookGallery(EB.getAppliance(draftEntry.id),checkedDraft).includes("data-book-viewer"));
for(const patch of [{id:"unknown"},{review:"approved"},{creator:"other"},{kind:"exterior"},{revision:0},{width:99999},{bytes:1500001},{sha256:"invalid"},{webp:"data:image/svg+xml,<svg>"},{regions:[{part:9,x:.5,y:.5,zoom:2}]},{regions:[{part:1,x:-1,y:.5,zoom:2}]}])assert.throws(()=>DV.parseDraftPack({...draftPack,entries:[{...draftEntry,...patch}]},draftLookup));
for(const patch of [{review:"approved"},{schemaVersion:2},{entries:[]},{entries:[draftEntry,draftEntry]}])assert.throws(()=>DV.parseDraftPack({...draftPack,...patch},draftLookup));
assert(DV.draftPreviewPanel().includes("data-draft-file"));
console.log("OK: local draft package validation and isolation from published assets");

// Second-wave appliance topics, per-pack cap, and preservation of the first wave.
assert.deepEqual(Array.from(EB.appliances.slice(0,6),x=>x.id),["appliance-fan","appliance-dryer","appliance-vacuum","appliance-fridge","appliance-rice-cooker","appliance-washer"]);
const secondWaveIds=["appliance-microwave","appliance-aircon","appliance-tv","appliance-kettle","appliance-led-lamp","appliance-ev"];
assert.deepEqual(Array.from(EB.appliances.slice(6),x=>x.id),secondWaveIds);
const secondWaveDraft={...draftPack,entries:secondWaveIds.map(id=>({...draftEntry,id}))};
assert.equal(DV.parseDraftPack(secondWaveDraft,draftLookup).length,6);
assert.throws(()=>DV.parseDraftPack({...secondWaveDraft,entries:[...secondWaveDraft.entries,draftEntry]},draftLookup));
assert(EB.applianceList().includes("第2弾：熱・光・移動の技術"));
assert(EB.applianceFlow("appliance-aircon",3).includes("循環をもう一度"));
console.log("OK: second appliance series and six-image per-pack limit");

// Every appliance has a meaningful, reciprocal comparison and a valid route.
assert.equal(EB.applianceConnections.length,8);
const relationKeys=new Set();
for(const [a,b,title,common,difference] of EB.applianceConnections){
 assert(a!==b&&EB.getAppliance(a)&&EB.getAppliance(b)&&title&&common&&difference);
 const key=[a,b].sort().join(":");assert(!relationKeys.has(key));relationKeys.add(key);
}
for(const x of EB.appliances){
 const links=EB.applianceRelated(x.id);assert(links.length>0,x.id);
 for(const r of links){
  assert(EB.applianceRelated(r.id).some(y=>y.id===x.id&&y.title===r.title),x.id+" reciprocal");
  assert(EB.applianceRelatedHTML(x.id).includes('data-action="appliance-topic" data-target="'+r.id+'"'),r.id);
 }
 A.action("appliance-topic",x.id);assert(fake.innerHTML.includes("ea-related-grid"));
}
assert.equal(EB.applianceRelated("unknown").length,0);
assert.equal(EB.applianceRelatedHTML("unknown"),"");
console.log("OK: eight reciprocal appliance comparisons cover all twelve products");

// EV teaching model: kinetic energy scales with squared speed; no energy creation.
for(const v of [20,40,60])for(const r of [0,50,75]){
 const x=EB.evEnergy(v,r);
 assert(x.kinetic>0&&x.recovered>=0&&x.other>=0);
 assert(Math.abs(x.kinetic-(x.recovered+x.other))<1e-8);
 assert(Math.abs(x.recovered/x.kinetic-r/100)<1e-8);
 assert.equal(x.mass,1500);
 const html=EB.evLab(v,r);
 assert(html.includes('data-action="ev-speed" data-target="'+v+'" aria-pressed="true"'));
 assert(html.includes('data-action="ev-rate" data-target="'+r+'" aria-pressed="true"'));
 const numbers=Array.from(html.matchAll(/data-ev-(?:kinetic|recovered|other)>([0-9.]+) kJ/g),m=>Number(m[1]));
 assert.equal(numbers.length,3);assert(Math.abs(numbers[0]-numbers[1]-numbers[2])<1e-8);
}
assert(Math.abs(EB.evEnergy(40,50).kinetic/EB.evEnergy(20,50).kinetic-4)<1e-8);
assert.equal(EB.evEnergy(20,0).recovered,0);
for(const [v,r] of [[0,50],[100,50],[40,100],["40",50],[40,-1]])assert.equal(EB.evEnergy(v,r),null);
assert(EB.applianceDetail("appliance-ev",()=>null).includes('id="ea-ev-lab"'));
assert(!EB.applianceDetail("appliance-kettle",()=>null).includes('id="ea-ev-lab"'));
console.log("OK: EV kinetic energy, recovery balance, invalid controls and rounding");

// Heat pump: heat delivered = heat absorbed + energy supplied. Modes swap locations.
for(const mode of ["cool","heat"])for(const q of [2,3,4]){
 const x=EB.heatPumpEnergy(mode,q);assert.equal(x.absorbed,q);assert.equal(x.delivered,x.absorbed+x.input);
 assert.equal(x.from,mode==="cool"?"室内":"室外");assert.equal(x.to,mode==="cool"?"室外":"室内");
 assert.equal(x.useful,mode==="cool"?q:q+1);
 const html=EB.heatPumpLab(mode,q);
 assert(html.includes('data-action="hp-mode" data-target="'+mode+'" aria-pressed="true"'));
 assert(html.includes('data-action="hp-absorbed" data-target="'+q+'" aria-pressed="true"'));
}
for(const [mode,q] of [["invalid",3],["cool",0],["heat",5],["heat","3"]])assert.equal(EB.heatPumpEnergy(mode,q),null);
assert(EB.applianceDetail("appliance-aircon",()=>null).includes('id="ea-heat-pump"'));
assert(!EB.applianceDetail("appliance-fridge",()=>null).includes('id="ea-heat-pump"'));
console.log("OK: reversible heat pump locations, useful heat and energy balance");

// RGB additive color mixing: all 27 permitted combinations and eight presets.
for(const r of [0,128,255])for(const g of [0,128,255])for(const b of [0,128,255]){
 const x=EB.rgbModel(r,g,b);assert.equal(x.hex,"#"+[r,g,b].map(v=>v.toString(16).padStart(2,"0")).join("").toUpperCase());
 const html=EB.rgbLab(r,g,b);assert(html.includes(x.hex));assert(html.includes('data-target="r:'+r+'" aria-pressed="true"'));assert(html.includes('data-target="g:'+g+'" aria-pressed="true"'));assert(html.includes('data-target="b:'+b+'" aria-pressed="true"'));
}
for(const [id,hex] of [["black","#000000"],["red","#FF0000"],["green","#00FF00"],["blue","#0000FF"],["yellow","#FFFF00"],["cyan","#00FFFF"],["magenta","#FF00FF"],["white","#FFFFFF"]])assert.equal(EB.rgbPreset(id).hex,hex);
for(const bad of [-1,1,256,NaN,"255",null])assert.equal(EB.rgbModel(bad,0,0),null);
assert.equal(EB.rgbPreset("unknown"),null);
assert(EB.applianceDetail("appliance-tv",()=>null).includes('id="ea-rgb-lab"'));
assert(!EB.applianceDetail("appliance-led-lamp",()=>null).includes('id="ea-rgb-lab"'));
console.log("OK: RGB model 27 combinations, eight presets, invalid values and topic isolation");

 // Two disjoint six-image packs may be inspected together, but neither pack's limits are weakened.
 const firstWaveDraft={...draftPack,entries:EB.appliances.slice(0,6).map(x=>({...draftEntry,id:x.id}))};
 const bothWaves=DV.parseDraftPacks([firstWaveDraft,secondWaveDraft],draftLookup);
 assert.equal(bothWaves.length,12);assert.equal(new Set(bothWaves.map(x=>x.id)).size,12);
 assert(bothWaves.every(x=>x.review==="draft"&&!DV.validBookAsset(x)));
 assert.equal(DV.parseDraftPacks([firstWaveDraft],draftLookup).length,6);
 for(const packs of [[],[firstWaveDraft,firstWaveDraft],[firstWaveDraft,secondWaveDraft,draftPack],[firstWaveDraft,{...secondWaveDraft,entries:[...secondWaveDraft.entries,draftEntry]}],[firstWaveDraft,{...secondWaveDraft,review:"approved"}]])assert.throws(()=>DV.parseDraftPacks(packs,draftLookup));
 assert(DV.draftPreviewPanel().includes("multiple data-draft-file"));
 console.log("OK: two disjoint six-image draft packs, duplicate rejection and per-pack bounds");

// Known visual triage notes are bound to exact draft identity and never promote assets.
const visualDraftHashes={"appliance-fan":"93c95676ffa4c28d1f0f6bc112251138e07c60fe786812e5fc2dee155b964fb0","appliance-dryer":"d10ff57e8831f6810780fdd3a0412156db8482e6ec1ba59a5c81a4e09c335b6f","appliance-fridge":"aa396f9c72afb39e44de2775d45cb48372489d94925c973f38fa7c8205097d04","appliance-rice-cooker":"9dcc0121ef5bd4943af60e0f2ecc55ed63141b9d73c031a79ee63244f27fc08a","appliance-vacuum":"aac9e53aec5cd36a3aa11bee2ee697d12044f53720b8267a8cda5834be9953ea","appliance-washer":"dfd821efd62dfacc075944aa04c5275d4a74154687d12adb1272428fabc97adf","appliance-led-lamp":"3fddec4f4af9e481bacce1b9316256f97a5bc40b1b55dc9e73f8281bc383aa7c","appliance-kettle":"3c70e7b079faccb331ff1214e1fafef9b1ad3493e879bb0f4e46cb06d9f1cbd8","appliance-ev":"e857d42c52d3acdba7cdbac2edf83bf7419a01b3ee5ebd7ac4d288d6fe4f80a1","appliance-aircon":"a7157d9b84476b7ff153566e123537ec50f7625154c42cfb86ee691f88d3a689","appliance-tv":"d4c955f756575ca8cc51f3c01ca566d76522c42b154ec2787276b27eb610bf3e","appliance-microwave":"ba3dc0f4a699db95e650976310911331d4b7019af59f7e1671df5a4127f99ab2"};
for(const x of EB.appliances){
 const a={...draftEntry,id:x.id,sha256:visualDraftHashes[x.id],regions:[]};
 const note=DV.draftReviewNote(a);assert(note&&note.note&&Object.keys(note.labels).length>=3);
 assert(Object.keys(note.labels).every(k=>Number(k)>=0&&Number(k)<x.parts.length));
 assert(DV.draftReviewHTML(a,x).includes("位置候補を設定していない部品"));
 for(const patch of [{sha256:"0".repeat(64)},{revision:2},{review:"approved"},{kind:"exterior"},{id:"unknown"}])assert.equal(DV.draftReviewNote({...a,...patch}),null);
 assert(!DV.validBookAsset(a));
}
const reviewEV={...draftEntry,id:"appliance-ev",sha256:visualDraftHashes["appliance-ev"],regions:[{part:3,x:.45,y:.76,zoom:2}]};
assert(DV.draftRegionLabel(reviewEV,EB.getAppliance(reviewEV.id),3).includes("車輪のみ"));
assert(DV.draftRegionLabel({...reviewEV,revision:2},EB.getAppliance(reviewEV.id),3).includes("減速機・車輪"));
assert(DV.draftReviewHTML(reviewEV,EB.getAppliance(reviewEV.id)).includes("インバーター"));
assert(DV.draftReviewHTML({...reviewEV,sha256:"0".repeat(64)},EB.getAppliance(reviewEV.id)).includes("一致する個別の目視確認メモはありません"));
console.log("OK: twelve exact-image triage notes, qualified region labels, missing parts, stale metadata rejection");

// Kettle: all nine conditions, energy balance, quantity and power proportionality.
for(const ml of [250,500,1000])for(const w of [600,900,1200]){
 const x=EB.kettleModel(ml,w);assert(Math.abs(x.heatJ-ml/1000*4186*80)<1e-8);
 assert(Math.abs(x.inputJ*.8-x.heatJ)<1e-8);assert(Math.abs(x.seconds*w-x.inputJ)<1e-8);
 assert(Math.abs(x.kwh*3600000-x.inputJ)<1e-8);
 const h=EB.kettleLab(ml,w);assert(h.includes('data-action="kettle-water" data-target="'+ml+'" aria-pressed="true"'));assert(h.includes('data-action="kettle-power" data-target="'+w+'" aria-pressed="true"'));
}
assert.equal(EB.kettleModel(500,600).seconds/EB.kettleModel(500,1200).seconds,2);
assert.equal(EB.kettleModel(1000,600).heatJ/EB.kettleModel(500,600).heatJ,2);
assert.equal(EB.kettleModel(500,600).kwh,EB.kettleModel(500,1200).kwh);
assert.equal(EB.kettleTime(174.4167),"2分54秒");assert.equal(EB.kettleTime(59.6),"1分00秒");
for(const [ml,w] of [[0,600],[750,600],[500,0],[500,1500],["500",600],[500,NaN]])assert.equal(EB.kettleModel(ml,w),null);
// Lighting: all 27 conditions, difference and tariff independence of energy.
for(const h of [1,3,5])for(const n of [1,3,5])for(const r of [20,31,40]){
 const x=EB.lampEnergy(h,n,r);
 assert(Math.abs(x.ledKwh-7.3*h*n*30/1000)<1e-8);assert(Math.abs(x.bulbKwh-54*h*n*30/1000)<1e-8);
 assert(Math.abs(x.savingKwh-(x.bulbKwh-x.ledKwh))<1e-8);assert(Math.abs(x.savingCost-x.savingKwh*r)<1e-8);
 assert(Math.abs(x.savingCost-(x.bulbCost-x.ledCost))<1e-8);
 const html=EB.lampLab(h,n,r);
 for(const [action,value] of [["lamp-hours",h],["lamp-count",n],["lamp-rate",r]])assert(html.includes('data-action="'+action+'" data-target="'+value+'" aria-pressed="true"'));
}
assert.equal(EB.lampEnergy(3,1,20).ledKwh,EB.lampEnergy(3,1,40).ledKwh);
assert(Math.abs(EB.lampEnergy(3,1,31).ledKwh-.657)<1e-8);
for(const args of [[0,1,31],[3,0,31],[3,1,-1],["3",1,31],[3,1,NaN]])assert.equal(EB.lampEnergy(...args),null);
for(const x of EB.appliances){
 const h=EB.applianceDetail(x.id,()=>null);
 assert.equal(h.includes('id="ea-kettle-lab"'),x.id==="appliance-kettle");
 assert.equal(h.includes('id="ea-lamp-lab"'),x.id==="appliance-led-lamp");
}
console.log("OK: kettle nine conditions, lighting 27 conditions, energy and cost balance, model isolation");

// Home electricity model: six loads, every schedule (4^6) at three tariff assumptions.
const defaultHome=EB.homeEnergyDefault(),homeStart=EB.homeEnergy(defaultHome);
assert.equal(homeStart.rows.length,6);assert(Math.abs(homeStart.monthKwh-97.428)<1e-8);assert.equal(homeStart.deltaMonthKwh,0);
assert(Math.abs(homeStart.monthCost-3020.268)<1e-8);
const householdIDs=homeStart.rows.map(r=>r.id);
let homeCases=0;
function eachHomeSchedule(i,state){
 if(i<homeStart.rows.length){
  const row=homeStart.rows[i];
  for(const minutes of row.options)eachHomeSchedule(i+1,{...state,minutes:{...state.minutes,[row.id]:minutes}});
  return;
 }
 for(const rate of [20,31,40]){
  const x=EB.homeEnergy({...state,rate});assert(x);
  const expected=x.rows.reduce((sum,row)=>sum+row.watts*state.minutes[row.id]/1000/60*30,0);
  assert(Math.abs(x.monthKwh-expected)<1e-8);assert(Math.abs(x.dayKwh*30-x.monthKwh)<1e-8);
  assert(Math.abs(x.monthCost-x.monthKwh*rate)<1e-8);assert(Math.abs(x.deltaMonthKwh-(expected-homeStart.monthKwh))<1e-8);
  assert(Math.abs(x.rows.reduce((s,r)=>s+r.monthKwh,0)-x.monthKwh)<1e-8);
  assert(Math.abs(x.deltaMonthCost-x.deltaMonthKwh*rate)<1e-8);homeCases++;
 }
}
eachHomeSchedule(0,defaultHome);assert.equal(homeCases,12288);
const offHome={rate:31,minutes:Object.fromEntries(householdIDs.map(id=>[id,0]))};
assert.equal(EB.homeEnergy(offHome).monthKwh,0);assert.equal(EB.homeEnergy(offHome).monthCost,0);
assert.equal(EB.homeEnergy(offHome).maxMonthKwh,0);assert(!EB.homeEnergyLab(offHome).includes("NaN"));
const halfAC=EB.homeEnergyChoose(defaultHome,"home-energy-time","appliance-aircon:120");
assert.equal(defaultHome.minutes["appliance-aircon"],240);assert.equal(EB.homeEnergy(halfAC).deltaMonthKwh,-36);
const expensive=EB.homeEnergyChoose(halfAC,"home-energy-rate","40");
assert.equal(EB.homeEnergy(expensive).monthKwh,EB.homeEnergy(halfAC).monthKwh);
assert.equal(EB.homeEnergy(expensive).deltaMonthCost,-1440);
assert.equal(EB.homeEnergy(EB.homeEnergyChoose(expensive,"home-energy-reset")).monthKwh,homeStart.monthKwh);
for(const args of [[defaultHome,"home-energy-time","unknown:120"],[defaultHome,"home-energy-time","appliance-aircon:1"],[defaultHome,"home-energy-time","appliance-aircon:120:extra"],[defaultHome,"home-energy-rate","100"],[defaultHome,"unknown","20"]])assert.equal(EB.homeEnergyChoose(...args),null);
for(const state of [null,{...defaultHome,rate:"31"},{...defaultHome,minutes:{}},{...defaultHome,minutes:{...defaultHome.minutes,extra:0}},{...defaultHome,minutes:{...defaultHome.minutes,"appliance-aircon":-1}}])assert.equal(EB.homeEnergy(state),null);
assert(EB.applianceList().includes('data-action="home-energy-open"'));
const homeHTML=EB.homeEnergyLab(halfAC);assert(homeHTML.includes('data-target="appliance-aircon:120" aria-pressed="true"'));assert(homeHTML.includes('data-home-total>61.428 kWh'));
const homeStorageBefore=JSON.stringify([...stored.entries()]);
A.action("home-energy-open");assert(fake.innerHTML.includes('id="ea-home-energy"'));
assert.equal(JSON.stringify([...stored.entries()]),homeStorageBefore);
console.log("OK: home electricity 12288 model schedules, zero load, tariff independence, immutable choices and storage isolation");

 // Worksheets: blank learner records, model-derived answer data, valid links and no storage writes.
 const worksheetIDs=["kettle","lamp","ev","heat-pump","rgb","home"];
 const expectedWorksheetRows={
  kettle:[["349","174"],["0.0581","0.0581"]],
  lamp:[["4.860","0.657"],["151","20"]],
  ev:[["23.1","92.6"],["11.6","46.3"]],
  "heat-pump":[["室内","室外"],["室外","室内"],["4","4"]],
  rgb:[["赤","黄"],["#FF0000","#FFFF00"]],
  home:[["6.000","3.000"],["97.428","94.428"]]
 };
 assert.equal(EB.worksheetSpec("unknown"),null);assert.equal(EB.worksheetData("unknown"),null);assert.equal(EB.worksheetPage("unknown"),"");
 for(const id of worksheetIDs){
  const s=EB.worksheetData(id),student=EB.worksheetPage(id),teacher=EB.worksheetPage(id,true);
  assert(s&&s.steps.length===3&&s.fixed&&s.variable&&s.prompt&&s.answer);
  assert.deepEqual(Array.from(s.rows,r=>Array.from(r.slice(1))),expectedWorksheetRows[id]);
  assert(student.includes('data-worksheet-id="'+id+'"')&&student.includes('data-action="print"'));
  assert(!student.includes('id="ea-worksheet-key"')&&!student.includes(s.answer));
  assert.equal((student.match(/<td aria-label="紙に条件[AB]の結果を記録"><\/td>/g)||[]).length,s.rows.length*2);
  assert(teacher.includes('id="ea-worksheet-key"')&&teacher.includes(s.answer)&&teacher.includes('ea-sheet-screen-only'));
  const topic=s.topic;
  assert(EB.worksheetLink(topic).includes('data-target="'+id+'"'));
  assert(EB.worksheetList().includes('data-target="'+id+'"'));
  assert((topic?EB.applianceDetail(topic,()=>null):EB.homeEnergyLab()).includes('data-action="worksheet-open" data-target="'+id+'"'));
  if(topic)assert(teacher.includes('data-action="appliance-topic" data-target="'+topic+'"'));else assert(teacher.includes('data-action="home-energy-open"'));
 }
 assert(!EB.worksheetLink("appliance-fridge"));assert(EB.applianceList().includes('data-action="worksheet-list"'));
 const circuitSheetIDs=["switch","cell-count","cell-connection"];
 for(const id of circuitSheetIDs){
  const sid="circuit-"+id,s=EB.worksheetData(sid),student=EB.worksheetPage(sid),teacher=EB.worksheetPage(sid,true);
  assert.equal(s.compare,id);assert.equal(s.rows.length,2);
  assert.equal(s.rows[0][1],id==="switch"?"光らない":"光る");assert.equal(s.rows[0][2],"光る");
  assert.deepEqual(Array.from(s.rows[1].slice(1)),[0,1].map(i=>CL.measure(id,i).power.toFixed(3)));
  assert.equal((student.match(/<svg class="cl-diagram"/g)||[]).length,2);
  assert.equal((teacher.match(/<svg class="cl-diagram"/g)||[]).length,4);
  assert(!student.includes('data-sheet-visual="outputs"'));assert(!student.includes(s.answer));
  assert.equal((student.match(/<td aria-label="紙に条件[AB]の結果を記録"><\/td>/g)||[]).length,4);
  assert(!/<svg[\s\S]*?<ruby[\s\S]*?<\/svg>/.test(EB.worksheetInputVisual(s)));
  assert(teacher.includes('data-action="compare-open" data-target="'+id+'"'));
  assert(CL.render(CL.start(id)).includes('data-action="worksheet-open" data-target="'+sid+'"'));
  assert(EB.worksheetList().includes('data-target="'+sid+'"'));
 }
 const elementarySheetTests=[["lab-coil","5-1","coil",[{"n":40},{"n":120}]],["lab-coil-current","5-2","coilCurrent",[{"i":0.2},{"i":0.8}]],["lab-generator","6-1","generator",[{"rpm":60},{"rpm":120}]],["lab-solar","6-2","solar",[{"sun":25},{"sun":75}]],["lab-charge","6-3","charge",[{"t":2,"mode":0},{"t":6,"mode":0}]]];
 for(const [id,lesson,ex,states] of elementarySheetTests){
  const s=EB.worksheetData(id),student=EB.worksheetPage(id),teacher=EB.worksheetPage(id,true);
  assert.equal(s.lesson,lesson);assert.equal(s.rows.length,1);
  const expected=states.map(st=>Number(E[ex].calc(st).value.toFixed(4)).toString());
  assert.deepEqual(Array.from(s.rows[0].slice(1)),expected);
  assert(Number(expected[1])>Number(expected[0]));
  assert.equal((student.match(/class="ea-lab-setting"/g)||[]).length,2);
  assert(!student.includes('data-sheet-visual="outputs"'));assert(!student.includes(s.answer));
  assert(teacher.includes('data-action="worksheet-lab" data-target="'+lesson+'"'));
  assert(EB.worksheetLessonLink(lesson).includes('data-target="'+id+'"'));
  const widths=Array.from(EB.worksheetAnswerVisual(s).matchAll(/width:([0-9.]+)%/g),m=>Number(m[1]));
  assert.equal(widths.length,2);assert(Math.abs(widths[0]-Number(expected[0])/Number(expected[1])*100)<1e-8);assert.equal(widths[1],100);
 }
 const extraBoardSheetTests=[["board-material","3-4"],["board-motor","4-4"],["board-poles","5-3"]];
 for(const [id,lesson] of extraBoardSheetTests){
  const s=EB.worksheetData(id),student=EB.worksheetPage(id),teacher=EB.worksheetPage(id,true);
  assert(s.board&&s.lesson===lesson);assert.equal(s.rows.length,2);
  assert.equal((student.match(/class="ea-lab-setting"/g)||[]).length,2);
  assert(!student.includes('data-sheet-visual="outputs"'));assert(!student.includes(s.answer));
  const models=[0,1].map(i=>EB.worksheetBoardModel(id,i));
  assert(models.every(m=>!m.warning));assert(id==="board-material"?Math.abs(models[0].current)>.05:models[0].current>.05,id+" initial current");
  assert(id==="board-material"?Math.abs(models[1].current)<.003:models[1].current<-.05);
  assert.deepEqual(Array.from(s.rows[0].slice(1)),id==="board-material"?["光る","光らない"]:id==="board-motor"?["時計回り","反時計回り"]:["N極","S極"]);
  assert(teacher.includes('data-action="worksheet-lab" data-target="'+lesson+'"'));
  assert(EB.worksheetLessonLink(lesson).includes('data-target="'+id+'"'));
 }
 const energySheet=EB.worksheetData("lab-energy");
 assert.deepEqual(Array.from(energySheet.rows[0].slice(1)),["20","120"]);
 assert.equal(EB.worksheetBoardModel("missing",0),null);
 assert.equal(EB.worksheetBoardModel("board-motor",2),null);
 assert(EB.worksheetLessonLink("6-4").includes('data-target="lab-energy"'));
 const programSheetTests=[["program-light","p-1","light",{"op":"<","threshold":100},[99,100]],["program-temperature","p-2","temp",{"op":">","threshold":28},[28,29]],["program-sound","p-3","sound",{"op":">","threshold":100},[100,101]],["program-button","p-4","button",{"op":">","threshold":100},[0,1]],["program-blink","p-5","blink",{"enabled":true},[200,800]]];
 for(const [id,lesson,program,state,values] of programSheetTests){
  const s=EB.worksheetData(id),student=EB.worksheetPage(id),teacher=EB.worksheetPage(id,true);
  assert.equal(s.lesson,lesson);assert.equal(s.program,program);assert.equal(s.rows.length,2);
  assert.equal((student.match(/class="ea-lab-setting ea-program-setting"/g)||[]).length,2);
  assert(!student.includes('data-led-state=')&&!student.includes('data-cycle-ms=')&&!student.includes(s.answer));
  assert(teacher.includes('data-action="worksheet-lab" data-target="'+lesson+'"'));
  assert(EB.worksheetLessonLink(lesson).includes('data-target="'+id+'"'));
  if(program==="blink"){
   assert.deepEqual(Array.from(s.rows[1].slice(1)),["400","1600"]);
   for(const delay of values){const st={enabled:true,delay};assert(EB.programLEDOn(program,st,0,0));assert(EB.programLEDOn(program,st,0,delay-1));assert(!EB.programLEDOn(program,st,0,delay));assert(EB.programLEDOn(program,st,0,delay*2));assert(!EB.programLEDOn(program,{...st,enabled:false},0,0));}
   assert.equal(EB.programCycleMs(0),0);
   assert(teacher.includes('data-cycle-ms="400"')&&teacher.includes('data-cycle-ms="1600"'));
  }else{
   const expected=program==="light"?["点灯","消灯"]:["消灯","点灯"];
   assert.deepEqual(Array.from(s.rows[1].slice(1)),expected);
   for(const v of values){const expectedOn=program==="button"?v===1:state.op==="<"?v<state.threshold:v>state.threshold;assert.equal(EB.programLEDOn(program,state,v),expectedOn);}
   assert(teacher.includes('data-led-state="on"')&&teacher.includes('data-led-state="off"'));
  }
 }
 for(const program of ["light","temp","sound"])for(const op of ["<",">"])for(let value=0;value<=255;value++)assert.equal(EB.programLEDOn(program,{op,threshold:100},value),op==="<"?value<100:value>100);
 assert.equal(EB.programLEDOn("unknown",{},0),false);
 const sheetStorageBefore=JSON.stringify([...stored.entries()]);
 A.action("worksheet-list");assert(fake.innerHTML.includes("ea-sheet-list"));
 A.action("worksheet-open","kettle");assert(fake.innerHTML.includes('id="ea-worksheet"'));
 for(const id of circuitSheetIDs){A.action("worksheet-open","circuit-"+id);assert(fake.innerHTML.includes('data-sheet-kind="circuit"'));A.action("compare-open",id);assert(fake.innerHTML.includes('data-target="circuit-'+id+'"'));}
 for(const [id,lesson] of elementarySheetTests){A.action("worksheet-open",id);A.action("worksheet-lab",lesson);assert(fake.innerHTML.includes('id="lab-result"'));assert(fake.innerHTML.includes('data-target="'+id+'"'));}
 for(const [id,lesson] of extraBoardSheetTests){A.action("worksheet-open",id);A.action("worksheet-lab",lesson);assert(fake.innerHTML.includes('id="circuit"'));assert(fake.innerHTML.includes('data-target="'+id+'"'));}
 A.action("worksheet-open","lab-energy");A.action("worksheet-lab","6-4");assert(fake.innerHTML.includes('id="lab-result"'));
 for(const [id,lesson] of programSheetTests){A.action("worksheet-open",id);A.action("worksheet-lab",lesson);assert(fake.innerHTML.includes('id="microbit"'));assert(fake.innerHTML.includes('data-target="'+id+'"'));}
 A.action("worksheet-open","invalid");assert(fake.innerHTML.includes("ea-sheet-list"));
 assert.equal(JSON.stringify([...stored.entries()]),sheetStorageBefore);
 console.log("OK: six printable worksheets, learner blanks, teacher keys, model results and navigation isolation");

// Apparatus preview is a separate draft-only schema; appliance and approved formats remain isolated.
const apparatusLookup=id=>EB.get(id);
const bulbDraft={...draftEntry,id:"bulb",kind:"exterior",sha256:"a101605dee0c233aade1141d50dd049c9c098d107378cd0279fa24a8d55a46ba",regions:[{part:0,x:.64,y:.26,zoom:3},{part:2,x:.23,y:.89,zoom:2}]};
const batteryDraft={...draftEntry,id:"battery",kind:"exterior",sha256:"1bcb25bbabb1c426de9c834d7adac518a387dbf51092221ce849466900f1ed26",regions:[{part:0,x:.14,y:.66,zoom:2},{part:2,x:.64,y:.4,zoom:2}]};
const apparatusPack={schemaVersion:1,kind:"denki-local-apparatus-preview",review:"draft",entries:[bulbDraft,batteryDraft]};
const parsedApparatus=DV.parseDraftPack(apparatusPack,apparatusLookup,"apparatus");
assert.equal(parsedApparatus.length,2);assert.equal(parsedApparatus[0].kind,"exterior");assert(parsedApparatus[0].alt.includes("外観"));
assert(parsedApparatus.every(x=>!DV.validBookAsset(x)));
assert.equal(DV.draftReviewNote(parsedApparatus[0]).kind,"exterior");
assert(DV.draftRegionLabel(parsedApparatus[1],EB.get("battery"),0).includes("反対側端子の面は見えない"));
assert(DV.draftReviewHTML(parsedApparatus[1],EB.get("battery")).includes("電極と電解質"));
assert.equal(DV.draftReviewNote({...parsedApparatus[0],kind:"cutaway"}),null);
assert.equal(DV.draftReviewNote({...parsedApparatus[0],sha256:"0".repeat(64)}),null);
for(const kind of ["detail","cutaway"])assert.equal(DV.parseDraftPack({...apparatusPack,entries:[{...bulbDraft,kind}]},apparatusLookup,"apparatus")[0].kind,kind);
for(const patch of [{id:"appliance-dryer"},{id:"unknown"},{id:"constructor"},{review:"approved"},{kind:"invalid"},{regions:[{part:3,x:.5,y:.5,zoom:2}]},{regions:[{part:0,x:2,y:.5,zoom:2}]},{regions:[{part:0,x:.5,y:.5,zoom:2},{part:0,x:.6,y:.5,zoom:2}]}])assert.throws(()=>DV.parseDraftPack({...apparatusPack,entries:[{...bulbDraft,...patch}]},apparatusLookup,"apparatus"));
assert.throws(()=>DV.parseDraftPack(apparatusPack,draftLookup));
assert.throws(()=>DV.parseDraftPack(draftPack,apparatusLookup,"apparatus"));
assert.throws(()=>DV.parseDraftPack(apparatusPack,apparatusLookup,"invalid"));
assert.throws(()=>DV.parseDraftPacks([apparatusPack,apparatusPack],apparatusLookup,"apparatus"));
assert(DV.draftPreviewPanel("apparatus").includes('data-draft-preview="apparatus"'));
assert(!EB.list("all","all",EB.normalize(null),()=> "").includes("data-draft-preview"));
assert(!EB.applianceList().includes("data-draft-preview"));
assert.equal(EB.items.length,27);
console.log("OK: apparatus preview, exterior candidates, exact-image notes, separate schemas and unchanged encyclopedia");

// Motor draft matches exact image; comparison leaves all existing observation indices intact.
const motorDraft={...draftEntry,id:"motor",kind:"cutaway",sha256:"45f5a2ba1b3ddfa9b5d1e62a215c2db20a251c54571c9af0be9783ba9b557e81",regions:[{part:0,x:.54,y:.22,zoom:2},{part:1,x:.43,y:.48,zoom:3},{part:2,x:.14,y:.56,zoom:2}]};
const threeApparatus=DV.parseDraftPack({...apparatusPack,entries:[...apparatusPack.entries,motorDraft]},apparatusLookup,"apparatus");
assert.equal(threeApparatus.length,3);assert(DV.draftReviewNote(threeApparatus[2]).note.includes("整流子"));
assert(DV.draftRegionLabel(threeApparatus[2],EB.get("motor"),1).includes("巻線"));
assert.equal(DV.draftReviewNote({...motorDraft,sha256:"0".repeat(64)}),null);
assert.equal(DV.draftReviewNote({...motorDraft,revision:2}),null);assert(!DV.validBookAsset(threeApparatus[2]));
for(const [id,other] of [["motor","electromagnet"],["electromagnet","motor"]]){
 const html=EB.magnetBridge(id);assert(html.includes('data-action="book-topic" data-target="'+other+'"'));assert(html.includes("電流の向きだけ"));
 assert(html.includes("回転方向が逆")&&html.includes("N極・S極が入れ替わる"));assert.equal(EB.get(id).parts.length,3);
 const before=JSON.stringify([...stored.entries()]);A.action("book-topic",id);assert(fake.innerHTML.includes("ea-magnet-bridge"));assert.equal(JSON.stringify([...stored.entries()]),before);
}
assert.equal(EB.magnetBridge("battery"),"");assert.equal(EB.magnetBridge("unknown"),"");assert.equal(EB.items.length,27);
console.log("OK: motor cutaway draft and reciprocal magnetic principles without storage writes");

 // v2.7: learner figures show only input settings; model result graphics are teacher-only.
 for(const id of worksheetIDs){
  const s=EB.worksheetData(id),student=EB.worksheetPage(id),key=EB.worksheetPage(id,true);
  assert(student.includes('data-sheet-visual="inputs"'));assert(student.includes('ws-pic'));
  assert(!student.includes('data-sheet-visual="outputs"'));assert(!student.includes('data-action="worksheet-key-print"'));
  assert(key.includes('data-sheet-visual="outputs"')&&key.includes('data-action="worksheet-key-print"'));
  assert(EB.worksheetInputVisual(s).includes("結果は実験してから記録"));
  const visual=EB.worksheetAnswerVisual(s);
  if(["kettle","lamp","ev","home"].includes(id)){
   const shared=["ev","home"].includes(id),maxAll=Math.max(...s.rows.flatMap(row=>row.slice(1).map(Number)));
   const widths=Array.from(visual.matchAll(/width:([0-9.]+)%/g),m=>Number(m[1]));
   assert.equal(widths.length,4);
   assert(visual.includes(shared?"共通の目盛り":"項目別の目盛り"));
   for(let i=0;i<2;i++){
    const row=s.rows[i],max=shared?maxAll:Math.max(Number(row[1]),Number(row[2]));
    assert(visual.includes('data-sheet-metric="'+i+'"'));assert(visual.includes(row[0]));
    for(let j=0;j<2;j++)assert(Math.abs(widths[i*2+j]-Number(row[j+1])/max*100)<1e-8);
   }
   assert(!student.includes("data-sheet-metric"));
   if(id==="kettle")assert.equal(widths[2],widths[3]);
  }else{
   assert(!visual.includes("data-sheet-metric"));
   if(id==="heat-pump")assert.equal(s.rows[0][0],"熱を集める場所");
  }
 }
 console.log("OK: six visual worksheet pairs and correct answer-only chart proportions");

 // Worksheet-specific ruby: verified whole terms only; teacher keys remain plain and distinct.
 assert(EB.worksheetStudentRuby("室外・投入電気・小学校・分解・考察").includes("<rt>しつがい</rt>"));
 for(const [term,reading] of [["投入電気","とうにゅうでんき"],["小学校","しょうがっこう"],["分解","ぶんかい"],["考察","こうさつ"]])assert(EB.worksheetStudentRuby(term).includes("<rt>"+reading+"</rt>"));
 assert.equal(EB.worksheetStudentRuby("未登録熟語"),"未登録熟語");
 assert.equal(EB.worksheetStudentRuby('<span aria-label="室外">室外</span>').includes('aria-label="室外"'),true);
 for(const id of worksheetIDs){
  const h=EB.worksheetPage(id,true),key=h.slice(h.indexOf('id="ea-worksheet-key"'));
  assert(!key.includes("<ruby>"));assert(key.includes("つまずきのヒント"));
 }
 console.log("OK: worksheet checked full-term ruby, teacher explanations and input isolation");

 // Batch print: curriculum order, safe selection normalization, distinct DOM modes and no duplicate IDs.
 const packetOrder=["circuit-switch","board-material","circuit-cell-count","circuit-cell-connection","board-motor","lab-coil","lab-coil-current","board-poles","lab-generator","lab-solar","lab-charge","lab-energy","program-light","program-temperature","program-sound","program-button","program-blink","kettle","lamp","ev","heat-pump","rgb","home"];
 assert.deepEqual(Array.from(EB.worksheetBatchChange([],"all")),packetOrder);
 assert.deepEqual(Array.from(EB.worksheetBatchIds(["program-blink","kettle","board-material","kettle","unknown"])),["board-material","program-blink","kettle"]);
 assert.deepEqual(Array.from(EB.worksheetBatchChange([],"group","g4")),["circuit-cell-count","circuit-cell-connection","board-motor"]);
 assert.deepEqual(Array.from(EB.worksheetBatchChange(["board-material"],"group","g3")),["circuit-switch","board-material"]);
 assert.deepEqual(Array.from(EB.worksheetBatchChange(["circuit-switch","board-material","kettle"],"group","g3")),["kettle"]);
 assert.deepEqual(Array.from(EB.worksheetBatchChange(["board-material"],"item","board-material")),[]);
 assert.deepEqual(Array.from(EB.worksheetBatchChange(packetOrder,"clear")),[]);
 assert.deepEqual(Array.from(EB.worksheetBatchIds(null)),[]);
 assert.equal(EB.worksheetBatchPreview([],"student"),"");
 assert.equal(EB.worksheetBatchPreview(packetOrder,"unknown"),"");
 assert(EB.worksheetBatchSelect([]).includes('data-target="student" disabled'));
 assert(EB.worksheetList().includes('data-action="worksheet-batch-open"'));
 for(const mode of ["student","teacher"]){
  const preview=EB.worksheetBatchPreview(packetOrder,mode);
  assert.deepEqual(Array.from(preview.matchAll(/data-worksheet-id="([^"]+)"/g),m=>m[1]),packetOrder);
  assert.equal((preview.match(/class="eb-shell ea-worksheet ea-batch-sheet"/g)||[]).length,23);
  assert.equal((preview.match(/class="ea-sheet-paper"/g)||[]).length,mode==="student"?23:0);
  assert.equal((preview.match(/data-sheet-visual="outputs"/g)||[]).length,mode==="teacher"?23:0);
  assert(!preview.includes('id="ea-worksheet"')&&!preview.includes('id="ea-worksheet-key"'));
  if(mode==="student"){assert(!preview.includes("考察の例"));for(const id of packetOrder)assert(!preview.includes(EB.worksheetData(id).answer));}
 }
 const packetStorage=JSON.stringify([...stored.entries()]);
 A.action("worksheet-batch-open");assert(fake.innerHTML.includes('id="ea-batch-select"'));
 assert.equal(JSON.stringify([...stored.entries()]),packetStorage);
 console.log("OK: all 23 packet sheets, group selection, order, distinct print modes and no duplicate IDs");

 // Worksheet SVG fonts must never cascade to another worksheet in the packet.
 const boardProof=EB.worksheetPage("board-poles",true);
 assert(!boardProof.includes("<style>"));
 assert(boardProof.includes('font-size="13" font-weight="bold" fill="#263d48" stroke="none"'));
 assert(!EB.worksheetBatchPreview(packetOrder,"student").includes("<style>"));
 // Six lesson examples; their focus and all related sheets are in the selected curriculum group.
 const guideGroups=["g3","g4","g5","g6","code","advanced"];
 const guideStorage=JSON.stringify([...stored.entries()]);
 for(const group of guideGroups){
  const guide=EB.worksheetGuideData(group),html=EB.worksheetGuideHTML(group),ids=EB.worksheetBatchChange([],"add-group",group);
  assert(guide&&ids.includes(guide.focus));
  assert.equal((html.match(/class="ea-guide-stage"/g)||[]).length,5);
  assert(html.includes('data-guide-group="'+group+'"'));
  assert(html.includes('data-target="'+guide.focus+'"'));
  assert(html.includes("安全上の注意")&&html.includes("つまずきへの支援")&&html.includes("見取り・評価の観点"));
  assert(html.includes('class="secondary ea-guide-print" data-action="print"'));
  assert((html.match(/class="ea-guide-paper-only"/g)||[]).length===2);
  assert(html.includes("45分の授業例"));
  assert(ids.every(id=>html.includes('data-target="'+id+'"')));
  assert.deepEqual(Array.from(EB.worksheetBatchChange(ids,"add-group",group)),Array.from(ids));
  assert.deepEqual(Array.from(EB.worksheetBatchChange(["program-light"],"add-group",group)),Array.from(EB.worksheetBatchIds(["program-light",...ids])));
  A.action("worksheet-guide",group);assert(fake.innerHTML.includes('data-guide-group="'+group+'"'));
 }
 assert.equal(EB.worksheetGuideData("invalid"),null);
 assert.equal(JSON.stringify([...stored.entries()]),guideStorage);
 console.log("OK: isolated SVG font properties, six teacher guides, 45-minute examples and idempotent packet add");

 // All packet themes have an explicit real-world observation bridge, not an alternate calculation.
 const bridgeStorage=JSON.stringify([...stored.entries()]);
 for(const id of packetOrder){
  const card=EB.worksheetBridgeData(id),sheet=EB.worksheetSpec(id),html=EB.worksheetBridgeHTML(id);
  assert(card&&card.id===id&&card.title===sheet.title);
  assert(["preparation","digital","real","limit","assessment","safety"].every(k=>typeof card[k]==="string"&&card[k].length>10));
  assert.equal((html.match(/class="ea-bridge-stage"/g)||[]).length,3);
  assert(html.includes("学校の実験器具・説明書・指導計画を優先"));
  assert(html.includes('data-observation-id="'+id+'"'));
  assert(html.includes('data-action="worksheet-open" data-target="'+id+'"'));
  assert(html.includes('data-action="worksheet-guide" data-target="'+card.group+'"'));
  assert(EB.worksheetPage(id).includes('data-action="worksheet-bridge" data-target="'+id+'"'));
  assert(!EB.worksheetBatchPreview([id],"student").includes('data-action="worksheet-bridge"'));
  assert(!EB.worksheetBatchPreview([id],"teacher").includes('data-action="worksheet-bridge"'));
  if(card.group==="advanced")assert.equal(card.mode,"資料・表示の観察");
  A.action("worksheet-bridge",id);assert(fake.innerHTML.includes('data-observation-id="'+id+'"'));
 }
 assert.equal(EB.worksheetBridgeData("unknown"),null);assert.equal(EB.worksheetBridgeHTML("unknown"),"");
 A.action("worksheet-bridge","unknown");assert(fake.innerHTML.includes("ea-sheet-list"));
 assert.equal(JSON.stringify([...stored.entries()]),bridgeStorage);
 console.log("OK: 23 observation guides, model/real distinctions, teacher links and no storage writes");

 // Observation guides are teacher-only, and their individual and packet renderers share content.
 const obsPack=EB.worksheetBatchPreview(packetOrder,"observation");
 assert.equal((obsPack.match(/class="eb-shell ea-observation-guide ea-observation-batch-sheet"/g)||[]).length,23);
 assert.deepEqual(Array.from(obsPack.matchAll(/data-observation-id="([^"]+)"/g),m=>m[1]),packetOrder);
 assert(!obsPack.includes('id="ea-observation-guide"'));
 assert(!obsPack.includes('class="ea-sheet-paper"')&&!obsPack.includes('ea-batch-key'));
 assert(!obsPack.includes('data-action="worksheet-open"')&&!obsPack.includes('data-action="worksheet-lab"'));
 assert(EB.worksheetBatchSelect([]).includes('data-target="observation" disabled'));
 for(const id of packetOrder){
  const standalone=EB.worksheetBridgeHTML(id),batch=EB.worksheetBridgeHTML(id,true);
  assert(standalone.includes('class="secondary ea-bridge-print" data-action="print"'));
  assert(!batch.includes('class="secondary ea-bridge-print"'));
  assert(!batch.includes('class="ea-guide-tabs"')&&!batch.includes('class="ea-bridge-themes"'));
  assert(batch.includes(EB.worksheetBridgeData(id).safety));
  assert(!EB.worksheetBatchPreview([id],"student").includes('ea-observation-guide'));
  assert(!EB.worksheetBatchPreview([id],"teacher").includes('ea-observation-guide'));
 }
 assert.equal(EB.worksheetBatchPreview([],"observation"),"");
 console.log("OK: individual and batch teacher observation print modes, 23 cards, no mixed worksheet/answer HTML");

 // Teacher prep room: exactly one group in every quick packet and no mutation of a custom selection.
 const prepStorage=JSON.stringify([...stored.entries()]);
 const prepGroups={g3:2,g4:3,g5:3,g6:4,code:5,advanced:6};
 const prepSelection=["program-light","kettle"];
 for(const [group,count] of Object.entries(prepGroups)){
  const data=EB.worksheetPrepData(group),html=EB.worksheetPrepHTML(group,prepSelection);
  const expected=Array.from(EB.worksheetBatchChange([],"add-group",group));
  assert.equal(data.ids.length,count);
  assert.deepEqual(Array.from(data.ids),expected);
  assert(data.ids.includes(data.focus));
  assert.equal((html.match(/class="ea-prep-theme"/g)||[]).length,count);
  for(const id of expected){assert(html.includes('data-prep-id="'+id+'"'));assert(html.includes('data-action="worksheet-open" data-target="'+id+'"'));}
  for(const mode of ["student","teacher","observation"]){
   const packet=EB.worksheetPrepPreview(group,mode);
   const attr=mode==="observation"?/data-observation-id="([^"]+)"/g:/data-worksheet-id="([^"]+)"/g;
   assert.deepEqual(Array.from(packet.matchAll(attr),m=>m[1]),expected);
   assert(packet.includes('data-batch-mode="'+mode+'"'));
   assert(packet.includes('data-action="worksheet-prep" data-target="'+group+'"'));
   assert(!packet.includes("授業準備室 →"));
   if(mode==="student")assert(!packet.includes("ea-batch-key")&&!packet.includes("ea-observation-guide"));
   else assert(!packet.includes('class="ea-sheet-paper"'));
  }
  A.action("worksheet-prep",group);assert(fake.innerHTML.includes('data-prep-group="'+group+'"'));
 }
 assert.deepEqual(prepSelection,["program-light","kettle"]);
 assert.equal(EB.worksheetPrepData("unknown"),null);assert.equal(EB.worksheetPrepPreview("g3","invalid"),"");
 assert.equal(EB.worksheetPrepHTML("unknown"),"");
 A.action("worksheet-prep","unknown");assert(fake.innerHTML.includes("ea-sheet-list"));
 assert.equal(JSON.stringify([...stored.entries()]),prepStorage);
 console.log("OK: six teacher preparation rooms, 18 isolated quick packet variants, and no storage writes");

 // Apparatus coordinate editing is independent of the original pack and exact-image review notes.
 const editAsset=parsedApparatus[0],editItem=EB.get("bulb"),editOriginal=JSON.stringify(editAsset);
 const startRegions=DV.draftRegionEdit(editAsset,editItem,editAsset.regions,"read");
 assert.equal(startRegions.length,2);
 const replacedRegions=DV.draftRegionEdit(editAsset,editItem,startRegions,"set",0,.123456,.876543,3);
 assert.deepEqual(JSON.parse(JSON.stringify(replacedRegions[0])),{part:0,x:.1235,y:.8765,zoom:3});
 const removedRegions=DV.draftRegionEdit(editAsset,editItem,replacedRegions,"remove",2);
 assert.equal(removedRegions.length,1);
 const resetRegions=DV.draftRegionEdit(editAsset,editItem,removedRegions,"reset");
 assert.equal(JSON.stringify(resetRegions),JSON.stringify(startRegions));
 assert.equal(JSON.stringify(editAsset),editOriginal);
 for(const args of [[-1,.5,.5,2],[3,.5,.5,2],[0,-.1,.5,2],[0,.5,1.01,2],[0,NaN,.5,2],[0,.5,.5,1],[0,.5,.5,4]])assert.equal(DV.draftRegionCandidate(editItem,...args),null);
 const exportedRegions=DV.draftRegionExport(editAsset,editItem,removedRegions);
 assert.equal(exportedRegions.review,"draft");assert.equal(exportedRegions.entry.sha256,editAsset.sha256);
 assert.equal(exportedRegions.entry.id,"bulb");assert.equal(exportedRegions.entry.kind,"exterior");assert.equal(exportedRegions.entry.revision,1);
 assert(!JSON.stringify(exportedRegions).includes("webp"));assert(!DV.validBookAsset(exportedRegions.entry));
 assert.equal(DV.draftRegionExport({...editAsset,review:"approved"},editItem,removedRegions),null);
 assert.equal(DV.draftRegionExport(editAsset,editItem,[removedRegions[0],removedRegions[0]]),null);
 assert.equal(DV.draftRegionExport(editAsset,EB.get("battery"),removedRegions),null);
 console.log("OK: apparatus-only region coordinates, nonmutating edits, exact revision/hash and draft-only export");

 // Electromagnet exterior r1: exact image only; do not infer magnetic poles from an unpowered exterior.
 const electromagnetDraft={...draftEntry,id:"electromagnet",kind:"exterior",revision:1,sha256:"fbe91a5e7c40ef307bc81eb1d325329d62c107f5640ee201eded5ab55e8802d3",regions:[{part:0,x:.55,y:.40,zoom:2},{part:1,x:.20,y:.48,zoom:2}]};
 const electromagnetReview=DV.draftReviewNote(electromagnetDraft);
 assert(electromagnetReview&&electromagnetReview.kind==="exterior");
 assert.equal(Object.keys(electromagnetReview.labels).length,2);
 assert(electromagnetReview.note.includes("N極・S極の位置候補は設定しない"));
 assert(DV.draftRegionLabel(electromagnetDraft,EB.get("electromagnet"),0).includes("コイル巻線"));
 assert(DV.draftReviewHTML(electromagnetDraft,EB.get("electromagnet")).includes("極"));
 for(const patch of [{sha256:"0".repeat(64)},{revision:2},{review:"approved"},{kind:"cutaway"}])assert.equal(DV.draftReviewNote({...electromagnetDraft,...patch}),null);
 assert(!DV.validBookAsset(electromagnetDraft));
 console.log("OK: electromagnet exterior exact-image draft triage; magnetic poles not identified");

 // Generator transparent-case detail: observed features only, no exact machine or wiring claims.
 const generatorDraft={...draftEntry,id:"generator",kind:"detail",revision:1,sha256:"2e26bdd2d9c0f080eafd2bdec5fc0079ad8aa918debff27ce18eb7ca898fdd4a",regions:[{part:0,x:.85,y:.73,zoom:2},{part:1,x:.28,y:.51,zoom:3},{part:2,x:.10,y:.68,zoom:3}]};
 const generatorReview=DV.draftReviewNote(generatorDraft);
 assert(generatorReview&&generatorReview.kind==="detail");
 assert.equal(Object.keys(generatorReview.labels).length,3);
 assert(generatorReview.note.includes("増速比")&&generatorReview.note.includes("未確認"));
 assert(DV.draftRegionLabel(generatorDraft,EB.get("generator"),0).includes("ハンドル"));
 assert(DV.draftRegionLabel(generatorDraft,EB.get("generator"),2).includes("外形"));
 assert.equal(DV.draftRegionExport(generatorDraft,EB.get("generator"),generatorDraft.regions).entry.regions.length,3);
 for(const patch of [{sha256:"0".repeat(64)},{revision:2},{review:"approved"},{kind:"cutaway"},{kind:"exterior"}])assert.equal(DV.draftReviewNote({...generatorDraft,...patch}),null);
 assert(!DV.validBookAsset(generatorDraft));
 console.log("OK: generator transparent-case exact-image draft triage and three region candidates");

 // Capacitor: exact-image triage must not label separator paper as dielectric.
 const capacitorDraft={...draftEntry,id:"capacitor",kind:"cutaway",revision:1,sha256:"cb2d9d459e4d50bd3e2b8c995bc6b9d7b2343bb0503248f7d1c307e4e1ef52ae",regions:[{part:0,x:.43,y:.33,zoom:3},{part:2,x:.81,y:.66,zoom:2}]};
 const capacitorReview=DV.draftReviewNote(capacitorDraft);
 assert(capacitorReview&&capacitorReview.kind==="cutaway");
 assert.equal(Object.keys(capacitorReview.labels).length,2);
 assert(!Object.prototype.hasOwnProperty.call(capacitorReview.labels,"1"));
 assert(capacitorReview.note.includes("酸化皮膜")&&capacitorReview.note.includes("紙の層とは異なる"));
 assert(DV.draftRegionLabel(capacitorDraft,EB.get("capacitor"),0).includes("アルミ箔"));
 assert(DV.draftReviewHTML(capacitorDraft,EB.get("capacitor")).includes("絶縁体（誘電体）"));
 for(const patch of [{sha256:"0".repeat(64)},{revision:2},{review:"approved"},{kind:"detail"},{kind:"exterior"}])assert.equal(DV.draftReviewNote({...capacitorDraft,...patch}),null);
 assert(!DV.validBookAsset(capacitorDraft));
 const capBefore=JSON.stringify([...stored.entries()]);
 A.action("book-topic","capacitor");
 const capPlain=fake.innerHTML.replace(/<rt>[\s\S]*?<\/rt>|<rp>[\s\S]*?<\/rp>/g,"").replace(/<[^>]*>/g,"");
 assert(capPlain.includes("電解紙と誘電体の酸化皮膜は別のもの"));
 assert(fake.innerHTML.includes("https://www.chemi-con.co.jp/faq/detail.php?id=alStructure"));
 assert.equal(JSON.stringify([...stored.entries()]),capBefore);
 A.action("book-topic","battery");assert(!fake.innerHTML.includes('aria-label="コンデンサーの種類と構造"'));
 console.log("OK: capacitor draft, dielectric caution and source-based structure explanation");

 // LED transparent package: exact image regions and caution about polarity.
 const ledDraft={...draftEntry,id:"led",kind:"detail",revision:1,sha256:"a64013e7facb73826f56e13f94b5b905592ccd1a1aee2072f2340f65cf803d21",regions:[{part:0,x:.24,y:.32,zoom:3},{part:1,x:.75,y:.74,zoom:2},{part:2,x:.15,y:.16,zoom:2}]};
 const ledReview=DV.draftReviewNote(ledDraft);
 assert(ledReview&&ledReview.kind==="detail");
 assert.equal(Object.keys(ledReview.labels).length,3);
 assert(ledReview.note.includes("極性を断定しない"));
 assert(DV.draftRegionLabel(ledDraft,EB.get("led"),0).includes("発光チップ"));
 assert(DV.draftRegionLabel(ledDraft,EB.get("led"),1).includes("極性は未確認"));
 assert.equal(DV.draftRegionExport(ledDraft,EB.get("led"),ledDraft.regions).entry.regions.length,3);
 for(const patch of [{sha256:"0".repeat(64)},{revision:2},{review:"approved"},{kind:"exterior"},{kind:"cutaway"}])assert.equal(DV.draftReviewNote({...ledDraft,...patch}),null);
 assert(!DV.validBookAsset(ledDraft));
 const ledBefore=JSON.stringify([...stored.entries()]);
 A.action("book-topic","led");
 assert(fake.innerHTML.includes('aria-label="LEDの種類と構造"'));
 const ledPlain=fake.innerHTML.replace(/<rt>[\s\S]*?<\/rt>|<rp>[\s\S]*?<\/rp>/g,"").replace(/<[^>]*>/g,"");
 assert(ledPlain.includes("接続ワイヤが光るのではなく"));
 assert(ledPlain.includes("端子の長さや生成画像の見た目だけで極性を決めない"));
 assert(fake.innerHTML.includes("https://www.tlt.co.jp/tlt/lighting_design/proposal/led_basics/led_types.htm"));
 assert.equal(JSON.stringify([...stored.entries()]),ledBefore);
 A.action("book-topic","battery");
 assert(!fake.innerHTML.includes('aria-label="LEDの種類と構造"'));
 console.log("OK: LED transparent detail draft, package explanation, polarity caution and unchanged storage");

 // Single-pole knife switch exterior: exact-image review and model-derived contact comparison.
 const switchDraft={...draftEntry,id:"switch",kind:"exterior",revision:1,sha256:"e52bf97514a46bbb4b0388afe3d926581d4444b3cb67471b46e773b6fb592357",regions:[{part:0,x:.657,y:.465,zoom:3},{part:1,x:.729,y:.136,zoom:2},{part:2,x:.48,y:.84,zoom:2}]};
 const switchReview=DV.draftReviewNote(switchDraft);
 assert(switchReview&&switchReview.kind==="exterior");
 assert.equal(Object.keys(switchReview.labels).length,3);
 assert(switchReview.note.includes("固定の極性を示すものではない"));
 assert(DV.draftRegionLabel(switchDraft,EB.get("switch"),0).includes("固定接点"));
 assert.equal(DV.draftRegionExport(switchDraft,EB.get("switch"),switchDraft.regions).entry.regions.length,3);
 for(const patch of [{sha256:"0".repeat(64)},{revision:2},{review:"approved"},{kind:"detail"},{kind:"cutaway"}])assert.equal(DV.draftReviewNote({...switchDraft,...patch}),null);
 assert(!DV.validBookAsset(switchDraft));
 const switchBefore=JSON.stringify([...stored.entries()]);
 A.action("book-topic","switch");
 assert(fake.innerHTML.includes('aria-label="スイッチの接点と回路"'));
 assert(fake.innerHTML.includes('data-switch-state="open"')&&fake.innerHTML.includes('data-switch-state="closed"'));
 const switchPlain=fake.innerHTML.replace(/<rt>[\s\S]*?<\/rt>|<rp>[\s\S]*?<\/rp>/g,"").replace(/<[^>]*>/g,"");
 assert(switchPlain.includes("閉じたスイッチと閉じた回路は同じではない"));
 assert(switchPlain.includes("豆電球が光らない")&&switchPlain.includes("豆電球が光る"));
 assert(fake.innerHTML.includes('data-action="worksheet-open" data-target="circuit-switch"'));
 assert(fake.innerHTML.includes("https://ac-blog.panasonic.co.jp/ja/control/switch/switch/general/nyumon_switch"));
 assert.equal(JSON.stringify([...stored.entries()]),switchBefore);
 A.action("book-topic","battery");assert(!fake.innerHTML.includes('aria-label="スイッチの接点と回路"'));
 console.log("OK: switch exterior draft, model-derived open/closed diagrams, worksheet link and unchanged storage");

 // Solar exterior: visible electrodes versus unobservable semiconductor junction.
 const solarDraft={...draftEntry,id:"solar",kind:"exterior",revision:1,sha256:"68c8af2626bbe7760c59b3583e3b247e7ee59ab4b4b343ad6523c83246a1d20b",regions:[{part:0,x:.39,y:.46,zoom:2},{part:2,x:.565,y:.45,zoom:3}]};
 const solarReview=DV.draftReviewNote(solarDraft);
 assert(solarReview&&solarReview.kind==="exterior");
 assert.equal(Object.keys(solarReview.labels).length,2);
 assert(!Object.prototype.hasOwnProperty.call(solarReview.labels,"1"));
 assert(solarReview.note.includes("半導体内部の位置候補は設定しない"));
 assert(DV.draftRegionLabel(solarDraft,EB.get("solar"),2).includes("集電線"));
 assert.equal(DV.draftRegionExport(solarDraft,EB.get("solar"),solarDraft.regions).entry.regions.length,2);
 for(const patch of [{sha256:"0".repeat(64)},{revision:2},{review:"approved"},{kind:"detail"},{kind:"cutaway"}])assert.equal(DV.draftReviewNote({...solarDraft,...patch}),null);
 assert(!DV.validBookAsset(solarDraft));
 const solarBefore=JSON.stringify([...stored.entries()]);
 A.action("book-topic","solar");
 assert(fake.innerHTML.includes('aria-label="光電池の原理と構造"'));
 const solarPlain=fake.innerHTML.replace(/<rt>[\s\S]*?<\/rt>|<rp>[\s\S]*?<\/rp>/g,"").replace(/<[^>]*>/g,"");
 assert(solarPlain.includes("微細な接合部は外観から見分けられない"));
 assert(solarPlain.includes("100%で1 Wと仮定したモデル"));
 for(const sun of [25,75]){
  const power=E.solar.calc({sun}).value;
  assert(fake.innerHTML.includes('data-solar-strength="'+sun+'"'));
  assert(fake.innerHTML.includes('width:'+power*100+'%'));
  assert(solarPlain.includes(power.toFixed(2)+" W"));
 }
 assert(fake.innerHTML.includes('data-action="worksheet-open" data-target="lab-solar"'));
 assert(fake.innerHTML.includes("https://unit.aist.go.jp/rp-envene2022/PV/ja/about_pv/principle/principle_3.html"));
 assert.equal(JSON.stringify([...stored.entries()]),solarBefore);
 A.action("book-topic","battery");assert(!fake.innerHTML.includes('aria-label="光電池の原理と構造"'));
 console.log("OK: solar exterior draft, junction distinction, model-derived comparison and worksheet link");

 // Ammeter exterior draft: visible apparatus only, exact mathematical scale separately.
 const ammeterDraft={...draftEntry,id:"ammeter",kind:"exterior",revision:1,sha256:"3963191766e7db967156121df7ab80c74fff0050c954c092e1dafaceea9ea9c5",regions:[{part:0,x:.573,y:.694,zoom:2},{part:2,x:.48,y:.35,zoom:2}]};
 const ammeterReview=DV.draftReviewNote(ammeterDraft);
 assert(ammeterReview&&ammeterReview.kind==="exterior");assert.equal(Object.keys(ammeterReview.labels).length,2);
 assert(!Object.prototype.hasOwnProperty.call(ammeterReview.labels,"1"));
 assert(ammeterReview.note.includes("画像から数値を読み取らない"));
 assert.equal(DV.draftRegionExport(ammeterDraft,EB.get("ammeter"),ammeterDraft.regions).entry.regions.length,2);
 for(const patch of [{sha256:"0".repeat(64)},{revision:2},{review:"approved"},{kind:"detail"},{kind:"cutaway"}])assert.equal(DV.draftReviewNote({...ammeterDraft,...patch}),null);
 assert(!DV.validBookAsset(ammeterDraft));
 for(let i=0;i<=10;i++){
  assert.equal(EB.ammeterReading(i),i*50);
  const svg=EB.ammeterScale(i);assert.equal((svg.match(/data-meter-division=/g)||[]).length,11);
  assert.equal((svg.match(/data-meter-needle=/g)||[]).length,1);
  assert(svg.includes('data-meter-index="'+i+'"'));
 }
 for(const n of [-1,11,.5,NaN,Infinity,"3",null]){assert.equal(EB.ammeterReading(n),null);assert.equal(EB.ammeterScale(n),"");}
 const ampBefore=JSON.stringify([...stored.entries()]);
 A.action("book-topic","ammeter");
 assert(fake.innerHTML.includes('aria-label="電流計のしくみと目盛り"'));
 const ampPlain=fake.innerHTML.replace(/<rt>[\s\S]*?<\/rt>|<rp>[\s\S]*?<\/rp>/g,"").replace(/<[^>]*>/g,"");
 assert(ampPlain.includes("150 mA")&&ampPlain.includes("350 mA"));
 assert(ampPlain.includes("回路への影響")&&ampPlain.includes("家庭用電源は測定しない"));
 assert(fake.innerHTML.includes('data-target="voltmeter"'));
 assert(fake.innerHTML.includes("https://r7-kagaku.gakuto-plus.jp/2-3/2-2/2p248/"));
 assert.equal(JSON.stringify([...stored.entries()]),ampBefore);
 A.action("book-topic","battery");assert(!fake.innerHTML.includes('aria-label="電流計のしくみと目盛り"'));
 console.log("OK: ammeter draft, precise scale across eleven values, answers, safety, links and storage isolation");

 // Voltmeter: exact-image review, 16 ticks on a 15-division scale and reciprocal meter models.
 const voltmeterDraft={...draftEntry,id:"voltmeter",kind:"exterior",revision:1,sha256:"c3697f4a28b5a2e88fde6f24197d92eb40a8fb2117f55c451672edb30df948b5",regions:[{part:0,x:.55,y:.71,zoom:2},{part:2,x:.48,y:.34,zoom:2}]};
 const voltmeterReview=DV.draftReviewNote(voltmeterDraft);
 assert(voltmeterReview&&voltmeterReview.kind==="exterior");assert.equal(Object.keys(voltmeterReview.labels).length,2);
 assert(!Object.prototype.hasOwnProperty.call(voltmeterReview.labels,"1"));
 assert(voltmeterReview.note.includes("外観だけでは電流計と区別できず"));
 assert.equal(DV.draftRegionExport(voltmeterDraft,EB.get("voltmeter"),voltmeterDraft.regions).entry.regions.length,2);
 for(const patch of [{sha256:"0".repeat(64)},{revision:2},{review:"approved"},{kind:"detail"},{kind:"cutaway"}])assert.equal(DV.draftReviewNote({...voltmeterDraft,...patch}),null);
 assert(!DV.validBookAsset(voltmeterDraft));
 for(let i=0;i<=15;i++){
  assert.equal(EB.voltmeterReading(i),i/5);
  const svg=EB.voltmeterScale(i);assert.equal((svg.match(/data-meter-division=/g)||[]).length,16);assert.equal((svg.match(/data-meter-needle=/g)||[]).length,1);
  assert(svg.includes('data-meter-index="'+i+'"'));
 }
 for(const n of [-1,16,.5,NaN,Infinity,"6",null]){assert.equal(EB.voltmeterReading(n),null);assert.equal(EB.voltmeterScale(n),"");}
 const metA=EB.meterComparisonModel("ammeter"),metV=EB.meterComparisonModel("voltmeter");
 assert.equal(EB.meterComparisonModel("invalid"),null);
 assert(!metA.warning&&!metV.warning);
 assert(near(metA.reading,metA.loadCurrent));assert(near(metV.reading,metV.loadVoltage));assert(metV.meterCurrent<1e-6);
 assert(Math.abs(metA.reading-3/(20+.15+.01))<1e-6);
 assert(Math.abs(metV.reading-3*20/(20+.15))<1e-5);
 const metBefore=JSON.stringify([...stored.entries()]);
 A.action("book-topic","voltmeter");
 assert(fake.innerHTML.includes('aria-label="電圧計のしくみと目盛り"'));
 const voltPlain=fake.innerHTML.replace(/<rt>[\s\S]*?<\/rt>|<rp>[\s\S]*?<\/rp>/g,"").replace(/<[^>]*>/g,"");
 assert(voltPlain.includes("1.2 V")&&voltPlain.includes("2.4 V"));
 assert(voltPlain.includes("内部抵抗は大きく")&&voltPlain.includes("家庭用電源は測定しない"));
 assert(fake.innerHTML.includes('data-target="ammeter"')&&fake.innerHTML.includes("https://r7-kagaku.gakuto-plus.jp/2-3/1-1/2p249/"));
 for(const id of ["ammeter","voltmeter"]){A.action("book-topic",id);assert.equal((fake.innerHTML.match(/data-meter-comparison=/g)||[]).length,2);}
 assert.equal(JSON.stringify([...stored.entries()]),metBefore);
 A.action("book-topic","battery");assert(!fake.innerHTML.includes('aria-label="電流計と電圧計の比較"'));
 console.log("OK: voltmeter draft, 16 ticks, exact model comparison, reciprocal links and storage isolation");

 // Galvanometer: exact-image note and signed current from a motor-loaded safe model.
 const galvDraft={...draftEntry,id:"galvanometer",kind:"exterior",revision:1,sha256:"5c69fcb26be47d43f1a4f895701b7c0af73dd9a2f6cb6d1140df055308cff6e0",regions:[{part:0,x:.59,y:.72,zoom:2},{part:2,x:.51,y:.34,zoom:2}]};
 const galvReview=DV.draftReviewNote(galvDraft);assert(galvReview&&galvReview.kind==="exterior");
 assert.equal(Object.keys(galvReview.labels).length,2);assert(!Object.prototype.hasOwnProperty.call(galvReview.labels,"1"));
 assert(galvReview.note.includes("内部検出部は位置候補を設定しない"));
 assert.equal(DV.draftRegionExport(galvDraft,EB.get("galvanometer"),galvDraft.regions).entry.regions.length,2);
 for(const patch of [{sha256:"0".repeat(64)},{revision:2},{review:"approved"},{kind:"detail"},{kind:"cutaway"}])assert.equal(DV.draftReviewNote({...galvDraft,...patch}),null);
 assert(!DV.validBookAsset(galvDraft));
 const galvStates=["off","forward","reverse"],galvModels=galvStates.map(EB.galvanometerModel);
 assert(galvModels.every(z=>!z.warning));assert(Math.abs(galvModels[0].current)<1e-6);
 assert(galvModels[1].current>.05&&galvModels[2].current<-.05);assert(Math.abs(galvModels[1].current+galvModels[2].current)<1e-6);
 for(const [i,state] of galvStates.entries()){
  const svg=EB.galvanometerScale(state),z=galvModels[i];
  assert.equal(z.direction,["center","right","left"][i]);assert.equal((svg.match(/data-galv-division=/g)||[]).length,11);
  assert(svg.includes('data-galv-direction="'+z.direction+'"'));
  const tip=Number(svg.match(/x1="150" y1="126" x2="([^"]+)"/)[1]);assert(i===0?tip===150:i===1?tip>150:tip<150);
 }
 assert.equal(EB.galvanometerModel("invalid"),null);assert.equal(EB.galvanometerScale("invalid"),"");
 const galvBefore=JSON.stringify([...stored.entries()]);
 A.action("book-topic","galvanometer");assert(fake.innerHTML.includes('aria-label="検流計と電流の向き"'));
 assert.equal((fake.innerHTML.match(/data-galv-case=/g)||[]).length,3);
 assert(fake.innerHTML.includes('data-target="board-motor"'));assert(fake.innerHTML.includes("https://www.rika.com/web-app/picco-web-detail"));
 assert.equal(JSON.stringify([...stored.entries()]),galvBefore);
 A.action("book-topic","battery");assert(!fake.innerHTML.includes('aria-label="検流計と電流の向き"'));
 console.log("OK: galvanometer exact-image draft, signed current, relative center-zero scale and storage isolation");

 // Compass: exact-image note and horizontal field superposition rather than forced 180-degree reversal.
 const compassDraft={...draftEntry,id:"compass",kind:"exterior",revision:1,sha256:"b54aaf32931919d8b30de9411ab43deeb872138ca52eafc8b93a9195132caac4",regions:[{part:0,x:.59,y:.36,zoom:2},{part:1,x:.495,y:.455,zoom:3},{part:2,x:.71,y:.5,zoom:2}]};
 const compassReview=DV.draftReviewNote(compassDraft);assert(compassReview&&compassReview.kind==="exterior");
 assert.equal(Object.keys(compassReview.labels).length,3);assert(compassReview.note.includes("色だけで実物のN極を特定しない"));
 assert(DV.draftRegionLabel(compassDraft,EB.get("compass"),1).includes("内部は未確認"));
 assert.equal(DV.draftRegionExport(compassDraft,EB.get("compass"),compassDraft.regions).entry.regions.length,3);
 for(const patch of [{sha256:"0".repeat(64)},{revision:2},{review:"approved"},{kind:"detail"},{kind:"cutaway"}])assert.equal(DV.draftReviewNote({...compassDraft,...patch}),null);
 assert(!DV.validBookAsset(compassDraft));
 for(const ratio of [0,.25,1,2,3]){
  const z0=EB.compassField("off",ratio),z1=EB.compassField("forward",ratio),z2=EB.compassField("reverse",ratio);
  assert.equal(z0.angle,0);assert.equal(z0.magnitude,1);assert.equal(z1.earthNorth,1);assert.equal(z2.earthNorth,1);
  assert(Math.abs(z1.angle-Math.atan(ratio)*180/Math.PI)<1e-10);assert(Math.abs(z1.angle+z2.angle)<1e-10);
  assert(Math.abs(z1.magnitude-Math.hypot(1,ratio))<1e-10);assert.equal(z1.magnitude,z2.magnitude);
 }
 assert.equal(EB.compassField("forward").angle,45);assert.equal(EB.compassField("reverse").angle,-45);
 for(const state of ["off","forward","reverse"]){const svg=EB.compassFieldDiagram(state);assert(svg.includes('data-compass-state="'+state+'"'));assert(svg.includes('data-compass-angle="'+EB.compassField(state).angle+'"'));assert.equal((svg.match(/data-compass-needle=/g)||[]).length,1);}
 for(const x of [-1,4,Infinity,NaN,"1",null]){assert.equal(EB.compassField("forward",x),null);assert.equal(EB.compassFieldDiagram("forward",x),"");}
 assert.equal(EB.compassField("invalid"),null);
 const compassBefore=JSON.stringify([...stored.entries()]);
 A.action("book-topic","compass");assert(fake.innerHTML.includes('aria-label="方位磁針と合成磁界"'));
 assert.equal((fake.innerHTML.match(/data-compass-case=/g)||[]).length,3);
 const compassPlain=fake.innerHTML.replace(/<rt>[\s\S]*?<\/rt>|<rp>[\s\S]*?<\/rp>/g,"").replace(/<[^>]*>/g,"");
 assert(compassPlain.includes("磁針が必ず180度反転するとは限らない"));
 assert(fake.innerHTML.includes('data-target="board-poles"')&&fake.innerHTML.includes("https://r7-kagaku.gakuto-plus.jp/2-r/"));
 assert.equal(JSON.stringify([...stored.entries()]),compassBefore);
 A.action("book-topic","battery");assert(!fake.innerHTML.includes('aria-label="方位磁針と合成磁界"'));
 console.log("OK: compass exterior, field superposition, three direction predictions and storage isolation");

 // Air-core coil exact-image review and one-variable-at-a-time comparisons.
 const coilDraft={...draftEntry,id:"coil",kind:"exterior",revision:1,sha256:"66ca62b2c552728481fad46f82aaf878065f24048c7fca58c22b01b0cadac5e5",regions:[{part:0,x:.56,y:.39,zoom:3},{part:1,x:.25,y:.48,zoom:2},{part:2,x:.934,y:.725,zoom:3}]};
 const coilReview=DV.draftReviewNote(coilDraft);assert(coilReview&&coilReview.kind==="exterior");assert.equal(Object.keys(coilReview.labels).length,3);
 assert(coilReview.note.includes("巻数・導線の連続性・絶縁皮膜"));
 assert(DV.draftRegionLabel(coilDraft,EB.get("coil"),1).includes("空洞"));
 assert.equal(DV.draftRegionExport(coilDraft,EB.get("coil"),coilDraft.regions).entry.regions.length,3);
 for(const patch of [{sha256:"0".repeat(64)},{revision:2},{review:"approved"},{kind:"detail"},{kind:"cutaway"}])assert.equal(DV.draftReviewNote({...coilDraft,...patch}),null);
 assert(!DV.validBookAsset(coilDraft));
 const turnCmp=EB.coilComparison("turns"),currentCmp=EB.coilComparison("current");
 assert.deepEqual(Array.from(turnCmp.cases,c=>c.value),[20,60]);assert.deepEqual(Array.from(currentCmp.cases,c=>c.value),[20,80]);
 assert(turnCmp.cases.every(c=>c.current===.5));assert(currentCmp.cases.every(c=>c.turns===100));
 for(const m of [turnCmp,currentCmp])for(const c of m.cases){assert.equal(c.width,c.value/m.max*100);assert(c.width>=0&&c.width<=100);}
 assert.equal(EB.coilComparison("invalid"),null);
 const coilBefore=JSON.stringify([...stored.entries()]);
 for(const id of ["coil","electromagnet"]){
  A.action("book-topic",id);assert(fake.innerHTML.includes('aria-label="コイルと電磁石の条件比較"'));
  assert.equal((fake.innerHTML.match(/data-coil-comparison=/g)||[]).length,2);
  assert(fake.innerHTML.includes('data-target="lab-coil"')&&fake.innerHTML.includes('data-target="lab-coil-current"'));
  assert(fake.innerHTML.includes("https://www.nier.go.jp/edsc/edp/data/zenkokugakuryoku/kyoka_archive/surveys/2025/elementary/science/major-questions/2/questions/3/"));
 }
 assert.equal(JSON.stringify([...stored.entries()]),coilBefore);
 A.action("book-topic","battery");assert(!fake.innerHTML.includes('aria-label="コイルと電磁石の条件比較"'));
 console.log("OK: coil draft, controlled comparisons with existing experiments, relative scales and no storage writes");

 // Resistor: exact-image exterior note and numerical four-band teaching diagrams.
 const resistorDraft={...draftEntry,id:"resistor",kind:"exterior",revision:1,sha256:"62b0afc23f447359067ad48d0ac2d378b07fda5774b0148c6f7bb8ed6534e863",regions:[{part:1,x:.17,y:.56,zoom:2},{part:2,x:.45,y:.48,zoom:2}]};
 const resistorReview=DV.draftReviewNote(resistorDraft);assert(resistorReview&&resistorReview.kind==="exterior");assert.equal(Object.keys(resistorReview.labels).length,2);
 assert(!Object.prototype.hasOwnProperty.call(resistorReview.labels,"0"));assert(resistorReview.note.includes("内部抵抗体の位置候補は設定しない"));
 assert(DV.draftRegionLabel(resistorDraft,EB.get("resistor"),2).includes("茶・黒・赤・金"));
 assert.equal(DV.draftRegionExport(resistorDraft,EB.get("resistor"),resistorDraft.regions).entry.regions.length,2);
 for(const patch of [{sha256:"0".repeat(64)},{revision:2},{review:"approved"},{kind:"detail"},{kind:"cutaway"}])assert.equal(DV.draftReviewNote({...resistorDraft,...patch}),null);
 assert(!DV.validBookAsset(resistorDraft));
 for(const [bands,ohms,tolerance,min,max] of [
  [["茶","黒","赤","金"],1000,5,950,1050],
  [["赤","赤","茶","金"],220,5,209,231],
  [["黄","紫","赤","金"],4700,5,4465,4935],
  [["茶","黒","金","銀"],1,10,.9,1.1],
  [["茶","黒","銀","茶"],.1,1,.099,.101],
  [["茶","黒","黒","赤"],10,2,9.8,10.2]
 ]){
  const z=EB.resistorCode(bands);assert.equal(z.ohms,ohms);assert.equal(z.tolerance,tolerance);assert.equal(z.min,min);assert.equal(z.max,max);
  const svg=EB.resistorCodeDiagram(bands);assert.equal((svg.match(/data-resistor-band=/g)||[]).length,4);assert(svg.includes(bands.join("・")));
 }
 for(const bad of [null,[],["黒","茶","赤","金"],["茶","金","赤","金"],["茶","黒","灰","金"],["茶","黒","赤","青"],["茶","黒","赤","金","銀"],["茶","黒",0,"金"],["茶","黒","偽色","金"]]){assert.equal(EB.resistorCode(bad),null);assert.equal(EB.resistorCodeDiagram(bad),"");}
 const rCmp=EB.resistorCurrentComparison();assert.equal(rCmp.voltage,3);assert.deepEqual(Array.from(rCmp.cases,c=>c.milliamp),[3,1.5]);assert.deepEqual(Array.from(rCmp.cases,c=>c.width),[100,50]);
 const resistorBefore=JSON.stringify([...stored.entries()]);
 A.action("book-topic","resistor");assert(fake.innerHTML.includes('aria-label="抵抗器の色帯と電流"'));assert.equal((fake.innerHTML.match(/data-resistor-question=/g)||[]).length,3);
 assert(fake.innerHTML.includes('data-target="resistance"')&&fake.innerHTML.includes('data-target="ohm"'));assert(fake.innerHTML.includes("https://www.koaglobal.com/product/library/resistor/marking"));
 assert.equal(JSON.stringify([...stored.entries()]),resistorBefore);
 A.action("book-topic","battery");assert(!fake.innerHTML.includes('aria-label="抵抗器の色帯と電流"'));
 console.log("OK: resistor exterior draft, four-band values, tolerance, fixed terminal voltage and storage isolation");

 // Wire: exact image candidates and the same binary conductor model for contact comparison.
 const wireDraft={...draftEntry,id:"wire",kind:"detail",revision:1,sha256:"e01f917de3cb5855b740edd75c65be804697c85a863451655ed6b40879ac228c",regions:[{part:0,x:.8,y:.77,zoom:3},{part:1,x:.45,y:.62,zoom:2},{part:2,x:.925,y:.82,zoom:3}]};
 const wireReview=DV.draftReviewNote(wireDraft);assert(wireReview&&wireReview.kind==="detail");assert.equal(Object.keys(wireReview.labels).length,3);
 assert(wireReview.note.includes("赤色は極性や定格を保証しない"));
 assert.equal(DV.draftRegionExport(wireDraft,EB.get("wire"),wireDraft.regions).entry.regions.length,3);
 for(const patch of [{sha256:"0".repeat(64)},{revision:2},{review:"approved"},{kind:"exterior"},{kind:"cutaway"}])assert.equal(DV.draftReviewNote({...wireDraft,...patch}),null);
 assert(!DV.validBookAsset(wireDraft));
 const wireMetal=EB.wireContactModel("metal"),wireCover=EB.wireContactModel("cover");
 assert(!wireMetal.warning&&!wireCover.warning);assert(wireMetal.lit&&!wireCover.lit);
 assert(wireMetal.current>.05&&wireCover.current===0);
 assert.deepEqual(JSON.parse(JSON.stringify(wireMetal.parts.slice(0,2))),JSON.parse(JSON.stringify(wireCover.parts.slice(0,2))));
 assert.deepEqual(JSON.parse(JSON.stringify(wireMetal.wires)),JSON.parse(JSON.stringify(wireCover.wires)));
 assert(EB.wireContactDiagram("metal").includes('data-wire-lit="true"'));assert(EB.wireContactDiagram("cover").includes('data-wire-lit="false"'));
 assert.equal(EB.wireContactModel("invalid"),null);assert.equal(EB.wireContactDiagram("invalid"),"");
 const wireBefore=JSON.stringify([...stored.entries()]);
 for(const id of ["wire","materials"]){
  A.action("book-topic",id);assert(fake.innerHTML.includes('aria-label="導線の芯と絶縁被覆"'));
  assert.equal((fake.innerHTML.match(/data-wire-case=/g)||[]).length,2);
  assert(fake.innerHTML.includes('data-target="board-material"')&&fake.innerHTML.includes("https://www.ele-system.co.jp/tech_wire_basic.html"));
 }
 assert.equal(JSON.stringify([...stored.entries()]),wireBefore);
 A.action("book-topic","battery");assert(!fake.innerHTML.includes('aria-label="導線の芯と絶縁被覆"'));
 console.log("OK: wire detail draft, conductor contact comparison, reciprocal links and storage isolation");

 // Three cell configurations: independent closed-form verification of the existing solver.
 const cellCases=EB.cellWiringModel();assert.deepEqual(Array.from(cellCases,c=>c.id),["single","series","parallel"]);
 const cellExpected=[[1.5,.15],[3,.30],[1.5,.075]];
 for(let i=0;i<3;i++){
  const c=cellCases[i],[emf,internal]=cellExpected[i],current=emf/(10+internal);
  assert(!c.warning);assert.equal(c.emf,emf);assert(near(c.current,current));assert(near(c.voltage,current*10));assert(near(c.power,current*current*10));
  const build=CL.build(c.scene,c.choice);assert.equal(build.parts.filter(p=>p.type==="battery").length,i===0?1:2);assert.equal(build.parts.find(p=>p.type==="bulb").value,10);
  assert(near(c.width,100*c.power/cellCases[1].power));assert(c.width>=0&&c.width<=100);
 }
 assert(cellCases[1].power>cellCases[2].power&&cellCases[2].power>cellCases[0].power);
 const cellsBefore=JSON.stringify([...stored.entries()]);
 for(const id of ["battery","cell-wiring"]){
  A.action("book-topic",id);assert(fake.innerHTML.includes('aria-label="乾電池の数とつなぎ方の比較"'));
  assert.equal((fake.innerHTML.match(/data-cell-case=/g)||[]).length,3);assert.equal((fake.innerHTML.match(/data-cell-result=/g)||[]).length,3);
  assert(fake.innerHTML.includes('<details class="ea-magnet-prompt" data-cell-reveal>'));
  assert(fake.innerHTML.includes('data-target="circuit-cell-connection"'));
 }
 A.action("book-topic","bulb");assert(!fake.innerHTML.includes('aria-label="乾電池の数とつなぎ方の比較"'));
 assert.equal(JSON.stringify([...stored.entries()]),cellsBefore);
 console.log("OK: three battery configurations, independent circuit values, common bar scale and storage isolation");

 // Motor direction inquiry: same circuit and signed current as the existing worksheet.
 const motorInquiryCases=["forward","reverse","off"].map(s=>EB.motorInquiryModel(s));
 assert.deepEqual(Array.from(motorInquiryCases,c=>c.direction),["clockwise","counterclockwise","stop"]);
 assert(motorInquiryCases.every(c=>!c.warning));
 assert(near(motorInquiryCases[0].current,1.5/(8+.15)));
 assert(near(motorInquiryCases[1].current,-motorInquiryCases[0].current));
 assert(near(motorInquiryCases[2].current,0));
 assert.equal(JSON.stringify(motorInquiryCases[0].parts),JSON.stringify(motorInquiryCases[1].parts));
 assert.equal(JSON.stringify(motorInquiryCases[0].wires),JSON.stringify(EB.worksheetBoardModel("board-motor",0).wires));
 assert.equal(JSON.stringify(motorInquiryCases[1].wires),JSON.stringify(EB.worksheetBoardModel("board-motor",1).wires));
 assert.equal(motorInquiryCases[2].wires.length,1);
 for(const c of motorInquiryCases)assert(EB.motorInquiryDiagram(c.state).includes('data-motor-direction="'+c.direction+'"'));
 assert.equal(EB.motorInquiryModel("bad"),null);assert.equal(EB.motorInquiryDiagram("bad"),"");
 const motorInquiryBefore=JSON.stringify([...stored.entries()]);
 A.action("book-topic","motor");assert(fake.innerHTML.includes('aria-label="モーターと電流の向きの比較"'));
 assert.equal((fake.innerHTML.match(/data-motor-case=/g)||[]).length,3);
 assert(fake.innerHTML.includes('data-lesson="4-4"')&&fake.innerHTML.includes('data-target="board-motor"')&&fake.innerHTML.includes('data-target="galvanometer"'));
 A.action("book-topic","battery");assert(!fake.innerHTML.includes('aria-label="モーターと電流の向きの比較"'));
 assert.equal(JSON.stringify([...stored.entries()]),motorInquiryBefore);
 console.log("OK: signed motor current, direction and stop, worksheet parity, links and storage isolation");

 // Electromagnet: same sign convention as 5-3 and worksheet; three condition-control pair checks.
 const poleInquiryCases=["forward","reverse","off"].map(s=>EB.poleInquiryModel(s));
 assert(poleInquiryCases.every(c=>!c.warning));assert(near(poleInquiryCases[0].current,-poleInquiryCases[1].current));assert(poleInquiryCases[0].current>.05);assert(near(poleInquiryCases[2].current,0));
 assert.deepEqual(Array.from(poleInquiryCases,c=>c.left),["N","S",null]);assert.deepEqual(Array.from(poleInquiryCases,c=>c.right),["S","N",null]);
 assert.equal(JSON.stringify(poleInquiryCases[0].wires),JSON.stringify(EB.worksheetBoardModel("board-poles",0).wires));
 assert.equal(JSON.stringify(poleInquiryCases[1].wires),JSON.stringify(EB.worksheetBoardModel("board-poles",1).wires));
 assert.equal(JSON.stringify(poleInquiryCases[2].wires),JSON.stringify(poleInquiryCases[0].wires));
 assert(!poleInquiryCases[2].parts.find(p=>p.id==="s").closed);
 for(const c of poleInquiryCases){const svg=EB.poleInquiryDiagram(c.state);assert(svg.includes('data-pole-left="'+(c.left||"none")+'"'));assert(svg.includes('data-pole-right="'+(c.right||"none")+'"'));}
 assert.equal(EB.poleInquiryModel("bad"),null);assert.equal(EB.poleInquiryDiagram("bad"),"");
 for(const [kind,expected] of [["turns","AB"],["current","AC"]]){
  const m=EB.coilFairTest(kind);assert.deepEqual(Array.from(m.pairs.filter(p=>p.valid),p=>p.pair.join("")),[expected]);
  const both=m.pairs.find(p=>p.pair.join("")==="BC");assert.equal(both.changes.length,2);assert(!both.valid);
 }
 assert.equal(EB.coilFairTest("bad"),null);
 const poleInquiryBefore=JSON.stringify([...stored.entries()]);
 for(const id of ["electromagnet","coil"]){
  A.action("book-topic",id);assert(fake.innerHTML.includes('aria-label="電磁石の条件制御チャレンジ"'));
  assert.equal((fake.innerHTML.match(/data-coil-fair=/g)||[]).length,2);assert.equal((fake.innerHTML.match(/data-fair-valid="true"/g)||[]).length,2);
  assert.equal((fake.innerHTML.match(/data-pole-case=/g)||[]).length,id==="electromagnet"?3:0);
 }
 A.action("book-topic","electromagnet");assert(fake.innerHTML.includes('data-target="board-poles"')&&fake.innerHTML.includes('data-target="compass"')&&fake.innerHTML.includes('data-lesson="5-3"'));
 A.action("book-topic","battery");assert(!fake.innerHTML.includes('aria-label="電磁石の条件制御チャレンジ"'));assert.equal(JSON.stringify([...stored.entries()]),poleInquiryBefore);
 console.log("OK: electromagnet poles, signed current, switch off, fair test pairs, links and storage isolation");

 // Grade 6 independent numeric checks and cross-topic navigation.
 const grade6Gen=EB.grade6EnergyModel("generator");assert.deepEqual(Array.from(grade6Gen,c=>c.value),[0,1,2]);assert(grade6Gen.every(c=>c.max===3));
 const grade6Charge=EB.grade6EnergyModel("charge");for(const c of grade6Charge){assert(near(c.charge,3*(1-Math.exp(-c.t/2))));assert(near(c.discharge,3*Math.exp(-c.t/2)));assert(near(c.charge+c.discharge,3));}
 assert.equal(grade6Charge[0].charge,0);assert.equal(grade6Charge[0].discharge,3);
 const chargeSVG=EB.chargeComparisonDiagram();assert(chargeSVG.includes('data-energy-curve="charge"')&&chargeSVG.includes('data-energy-curve="discharge"')&&chargeSVG.includes('stroke-dasharray="6 4"'));
 const grade6Use=EB.grade6EnergyModel("energy");assert.equal(grade6Use.energy,6);assert.deepEqual(Array.from(grade6Use.items,c=>c.seconds),[120,20]);assert(near(grade6Use.items[0].power,.05)&&near(grade6Use.items[1].power,.3));
 assert.equal(EB.grade6EnergyModel("bad"),null);
 const grade6Before=JSON.stringify([...stored.entries()]);
 for(const [id,label,lesson,sheet] of [["generator","手回し発電の速さと電圧","6-1","lab-generator"],["capacitor","コンデンサーの充電と放電","6-3","lab-charge"],["led","同じエネルギーで点灯時間を比較","6-4","lab-energy"],["bulb","同じエネルギーで点灯時間を比較","6-4","lab-energy"]]){
  A.action("book-topic",id);assert(fake.innerHTML.includes('aria-label="電気をつくる・ためる・使う"'));assert(fake.innerHTML.includes('aria-label="'+label+'"'));assert(fake.innerHTML.includes('data-lesson="'+lesson+'"')&&fake.innerHTML.includes('data-target="'+sheet+'"'));
 }
 A.action("book-topic","solar");assert(fake.innerHTML.includes('aria-label="電気をつくる・ためる・使う"')&&fake.innerHTML.includes('data-target="lab-solar"'));
 A.action("book-topic","battery");assert(!fake.innerHTML.includes('aria-label="電気をつくる・ためる・使う"'));assert.equal(JSON.stringify([...stored.entries()]),grade6Before);
 console.log("OK: grade-6 generator, charge/discharge, LED duration and storage isolation");

 // Middle school: ideal fixed-terminal-voltage comparison versus actual DC circuit solver.
 const ohmCompare=EB.ohmComparisonModel();assert.deepEqual(Array.from(ohmCompare,r=>r.resistance),[10,20]);for(const r of ohmCompare)for(const p of r.points)assert(near(p.current,p.voltage/r.resistance));
 assert(EB.ohmComparisonDiagram().includes('data-ohm-line="10"')&&EB.ohmComparisonDiagram().includes('data-ohm-line="20"'));
 for(const [kind,expected] of [["series",30],["parallel",20/3]]){
  const z=EB.resistorNetworkModel(kind),r=z.load;assert(!z.warning);assert(near(z.equivalent,expected));assert(near(z.totalCurrent,6/(expected+.15)));assert(near(z.terminalVoltage,z.totalCurrent*expected));
  assert(r.every(p=>near(p.current,p.voltage/p.resistance)));
  if(kind==="series"){assert(near(r[0].current,r[1].current));assert(near(r[0].voltage+r[1].voltage,z.terminalVoltage));}else{assert(near(r[0].voltage,r[1].voltage));assert(near(r[0].current+r[1].current,z.totalCurrent));}
  assert(EB.resistorNetworkDiagram(kind).includes('data-network-diagram="'+kind+'"'));
 }
 assert.equal(EB.resistorNetworkModel("bad"),null);assert.equal(EB.resistorNetworkDiagram("bad"),"");
 const middleBefore=JSON.stringify([...stored.entries()]);
 for(const id of ["ohm","resistor"]){A.action("book-topic",id);assert(fake.innerHTML.includes('aria-label="オームの法則のグラフ比較"'));assert(fake.innerHTML.includes('aria-label="抵抗器の直列と並列の比較"'));assert.equal((fake.innerHTML.match(/data-network-case=/g)||[]).length,2);assert(fake.innerHTML.includes('data-lesson="m-4"')&&fake.innerHTML.includes('data-lesson="m-5"'));}
 A.action("book-topic","battery");assert(!fake.innerHTML.includes('aria-label="抵抗器の直列と並列の比較"'));assert.equal(JSON.stringify([...stored.entries()]),middleBefore);
 console.log("OK: Ohm graph, series/parallel KCL KVL, source internal resistance, storage isolation");

 // Middle school: power/energy units, signed induction, waveform and distance comparisons.
 const midPower=EB.middleEnergyModel("power");
 assert.deepEqual(Array.from(midPower,c=>c.power),[1.5,3,1.5]);assert.deepEqual(Array.from(midPower,c=>c.joules),[900,1800,1800]);assert.deepEqual(Array.from(midPower,c=>c.wh),[.25,.5,.5]);
 for(const c of midPower){assert(near(c.power,c.v*c.i));assert(near(c.joules,c.wh*3600));}
 const midInd=EB.middleEnergyModel("induction");assert.deepEqual(Array.from(midInd,c=>c.voltage),[-1,0,1,2]);
 for(const c of midInd)assert(EB.inductionInquiryDiagram(c.speed).includes('data-induction-voltage="'+c.voltage+'"'));
 assert.equal(EB.inductionInquiryDiagram(9),"");
 const midAC=EB.middleEnergyModel("ac");
 for(const c of midAC){assert(near(c.rms,c.f?5/Math.sqrt(2):5));assert.equal(c.period,c.f?1/c.f:null);assert(c.points.every(([t,v])=>near(v,c.f?5*Math.sin(2*Math.PI*c.f*t):5)));assert(EB.acInquiryDiagram(c.f).includes('data-ac-wave="'+c.f+'"'));}
 assert.equal(EB.acInquiryDiagram(2),"");
 const midField=EB.middleEnergyModel("magnet");assert.deepEqual(Array.from(midField,c=>c.field),[10,20,5]);for(const c of midField)assert(near(c.field,20*c.i/c.d));
 assert.equal(EB.middleEnergyModel("bad"),null);
 const midEnergyBefore=JSON.stringify([...stored.entries()]);
 for(const [id,label,lesson] of [["power","電力と電力量の条件比較","m-6"],["induction","電磁誘導の速さと向き","m-8"],["ac","直流と交流の波形比較","m-9"],["compass","直線電流と距離の磁界比較","m-7"]]){
  A.action("book-topic",id);assert(fake.innerHTML.includes('aria-label="'+label+'"'));assert(fake.innerHTML.includes('data-lesson="'+lesson+'"'));
 }
 A.action("book-topic","battery");assert(!fake.innerHTML.includes('aria-label="電力と電力量の条件比較"'));assert.equal(JSON.stringify([...stored.entries()]),midEnergyBefore);
 console.log("OK: middle-school power and energy, signed induction, AC waveforms and straight-wire field");

 // Touch-first controls: every preset is valid, step-aligned, and present in all lab missions.
 for(const l of D.lessons.filter(l=>l.kind==="lab")){
  A.begin(l);const ex=E[l.experiment];assert(/class="experiment lab-touch-experiment(?:\s|")/.test(fake.innerHTML));
  for(const c of ex.controls){
   const choices=A.labPresets(l.experiment,c);assert(choices.length>=2&&choices.length<=5);
   assert.equal(new Set(choices).size,choices.length);
   for(const v of choices){assert(v>=c.min&&v<=c.max);assert(near((v-c.min)/c.step,Math.round((v-c.min)/c.step)));assert(fake.innerHTML.includes('data-target="'+c.key+':'+v+'"'));}
   assert.equal(A.labSnap(c,c.min-c.step),c.min);assert.equal(A.labSnap(c,c.max+c.step),c.max);assert.equal(A.labSnap(c,NaN),null);
  }
 }
 console.log("OK: touch-first controls, valid presets and aligned steps on all lab missions");

 // Shared terminal mutation prevents duplicate or invalid wires, with ordinary tap and drag both supported.
 A.begin(D.lessons.find(l=>l.id==="3-1"));const directWireState=A.getBoard();
 assert.equal(A.connectBoardTerminals("b:a","b:a"),false);assert.equal(A.connectBoardTerminals("invalid:a","l:a"),false);assert.equal(A.connectBoardTerminals("b:x","l:a"),false);
 assert.equal(A.connectBoardTerminals("b:a","l:a"),true);assert.equal(A.connectBoardTerminals("l:a","b:a"),false);assert.equal(directWireState.wires.length,1);assert(!A.boardGoal());
 assert.equal(A.connectBoardTerminals("b:b","l:b"),true);assert(A.boardGoal());
 A.begin(D.lessons.find(l=>l.id==="3-3"));assert(!A.boardGoal());A.selectBoardPart("s",true);assert(A.boardGoal());A.action("board-switch","s");assert(!A.boardGoal());
 assert(fake.innerHTML.includes('id="terminal-drag-layer"')&&fake.innerHTML.includes('data-action="board-switch"'));
 console.log("OK: shared terminal validation, duplicate rejection, direct switch and existing board goals");

 // Direct apparatus model: angle wrap, speed conversion and boundary snapping.
 assert(near(A.angleDelta(Math.PI-.1,-Math.PI+.1),.2));
 assert.equal(A.apparatusValue("generator",Math.PI,500),60);
 assert.equal(A.apparatusValue("generator",-Math.PI,500),60);
 assert.equal(A.apparatusValue("generator",Math.PI,20),180);
 assert.equal(A.apparatusValue("induction",10,100),5);
 assert.equal(A.apparatusValue("induction",-10,100),-5);
 assert.equal(A.apparatusValue("induction",100,20),10);
 assert.equal(A.apparatusValue("induction",0,100),0);
 assert.equal(A.apparatusValue("generator",1,0),null);
 assert.equal(A.apparatusSolar(40),0);assert.equal(A.apparatusSolar(160),50);assert.equal(A.apparatusSolar(280),100);
 for(const [id,kind] of [["6-1","generator"],["6-2","solar"],["m-8","induction"]]){
  A.begin(D.lessons.find(l=>l.id===id));assert(fake.innerHTML.includes('data-apparatus="'+kind+'"'));assert(fake.innerHTML.includes('id="lab-apparatus-result"'));assert(fake.innerHTML.includes("data-apparatus-drag"));
 }
 A.begin(D.lessons.find(l=>l.id==="5-1"));assert(!fake.innerHTML.includes('id="lab-apparatus"'));
 console.log("OK: direct apparatus gesture conversion, range snapping, rendering and model limits");

 // Timed playback uses the original range and crane only collects at the tray.
 assert.equal(A.chargeElapsed(0,499),0);assert.equal(A.chargeElapsed(0,500),.5);assert.equal(A.chargeElapsed(2,1200),3);assert.equal(A.chargeElapsed(8,9000),10);
 let crane=A.craneNext({y:55,attached:0},90,3);assert.equal(crane.attached,0);
 crane=A.craneNext(crane,113,3);assert.equal(crane.attached,3);crane=A.craneNext(crane,55,3);assert.equal(crane.attached,3);
 crane=A.craneNext(crane,55,1);assert.equal(crane.attached,1);crane=A.craneNext(crane,55,4);assert.equal(crane.attached,1);
 crane=A.craneNext(crane,113,4);assert.equal(crane.attached,4);assert.equal(A.craneNext(crane,200,4).y,113);
 for(const id of ["5-1","5-2"]){A.begin(D.lessons.find(l=>l.id===id));assert(fake.innerHTML.includes('id="lab-crane-panel"'));assert(fake.innerHTML.includes('id="lab-crane-magnet"'));}
 A.begin(D.lessons.find(l=>l.id==="6-3"));assert(fake.innerHTML.includes('id="lab-charge-panel"'));assert(fake.innerHTML.includes('data-target="discharge"'));
 console.log("OK: charge timeline limits, crane pickup, lift, release and separate conditions");

 // Lamp comparison uses the same E/P durations with independent energy budgets.
 const lampStart=A.lampComparison(6,0);assert.deepEqual(Array.from(lampStart,x=>x.duration),[120,20]);assert(lampStart.every(x=>x.on&&x.remaining===6));
 const lampHalf=A.lampComparison(6,20);assert(lampHalf[0].on&&!lampHalf[1].on);assert(near(lampHalf[0].remaining,5));assert.equal(lampHalf[1].remaining,0);
 assert(A.lampComparison(6,120).every(x=>!x.on&&x.remaining===0));assert(A.lampComparison(6,0,false).every(x=>!x.on&&x.remaining===6));
 assert.equal(A.lampElapsed(1,500,10,120),6);assert.equal(A.lampElapsed(119,1000,10,120),120);
 A.begin(D.lessons.find(l=>l.id==="6-4"));assert(fake.innerHTML.includes('id="lab-lamp-panel"'));assert.equal((fake.innerHTML.match(/data-lamp-card=/g)||[]).length,2);
 console.log("OK: lamp durations, independent remaining energy, exact off thresholds and playback speed");

 // Palette drop validates the real board, no overlap on drag or tap fallback.
 A.begin(D.lessons.find(l=>l.id==="3-1"));
 const placementBefore=A.getBoard();assert.equal(A.placementCandidate("switch",{x:90,y:85}).valid,false);
 assert.equal(A.placementCandidate("switch",{x:220,y:220}).valid,true);assert.equal(A.placementCandidate("missing",{x:220,y:220}),null);
 assert.equal(A.placementCandidate("bulb",{x:0,y:0},[],[]).y,55);assert.equal(A.placementCandidate("coil",{x:999,y:999},[],[]).x,432);
 assert.equal(A.addBoardPart("switch",{x:90,y:85}),false);assert.equal(placementBefore.parts.length,2);assert.equal(A.addBoardPart("motor",{x:220,y:220}),false);
 assert.equal(A.addBoardPart("switch",{x:220,y:220}),true);assert.equal(A.getBoard().parts.length,3);assert.equal(A.getBoard().wires.length,0);assert.equal(A.getBoard().parts[2].closed,false);
 A.action("undo");assert.equal(A.getBoard().parts.length,2);
 const auto=A.findPlacement("switch");assert(auto&&auto.valid);assert.equal(A.addBoardPart("switch"),true);assert.equal(A.getBoard().parts.length,3);
 const packed=[];for(let y=55;y<=245;y+=5)for(let x=50;x<=430;x+=5)packed.push({id:"x"+x+":"+y,type:"switch",x,y});assert.equal(A.findPlacement("switch",packed,[]),null);
 A.begin(D.lessons.find(l=>l.id==="5-3"));assert.equal(A.placementCandidate("battery",{x:390,y:218}).valid,false);
 console.log("OK: palette placement boundaries, fixed obstacles, overlap rejection, tap fallback and undo");

 // Compact labs keep direct controls and results, deferring only supporting art.
 for(const l of D.lessons.filter(l=>l.kind==="lab")){A.begin(l);assert(fake.innerHTML.includes('id="lab-record-count"'));assert(fake.innerHTML.includes('data-action="clear-record" disabled'));assert(fake.innerHTML.includes('id="observations"></div>'));assert(fake.innerHTML.includes('class="lab-disclosure reflection-memo"'));}
 console.log("OK: compact direct stage, deferred supporting art and record affordances");

 // Every current mission has an explicit action label and an existing packaged raster crop.
 for(const l of D.lessons){const v=A.missionVisual(l.id);assert(v&&v.action.length>0&&Object.hasOwn(DV.crops,v.art),l.id+" visual choice");}
 assert.equal(A.missionVisual("bad-id"),null);
 A.home();assert(fake.innerHTML.includes('class="home-quick-grid"'));assert.equal((fake.innerHTML.match(/class="home-quick-card"/g)||[]).length,4);
 for(const c of N.order){A.coursePage(c);assert.equal((fake.innerHTML.match(/mission-card mission-visual-card/g)||[]).length,n.ids(c).length);assert(fake.innerHTML.indexOf('class="mission-list"')<fake.innerHTML.indexOf('id="visual-demo"'));}
 console.log("OK: all 39 visual mission choices, quick launches and mission-first course order");

 // All mission thumbnails have explicit cues and accessible two-step previews.
 for(const l of D.lessons){
  const s=A.missionPreviewSpec(l.id);assert(s&&s.cue&&s.from&&s.to&&s.first&&s.second,l.id+" preview specification");
  const h=A.missionPreviewMarkup(l.id);assert(h.includes('id="mission-preview-title"'));assert(h.includes('data-lesson="'+l.id+'"'));assert.equal((h.match(/class="mp-step /g)||[]).length,2);assert(h.includes("操作のイメージ・模式図"));
 }
 assert.equal(A.missionPreviewSpec("unknown"),null);assert.equal(A.missionPreviewMarkup("unknown"),"");
 for(const c of N.order){A.coursePage(c);assert.equal((fake.innerHTML.match(/data-mission-cue=/g)||[]).length,n.ids(c).length);assert.equal((fake.innerHTML.match(/data-action="mission-preview-open"/g)||[]).length,n.ids(c).length);assert(fake.innerHTML.includes('id="mission-preview-dialog"'));}
 console.log("OK: 39 distinct operation cues, preview links and valid lesson IDs");

 // The live goal and the explicit completion predicate are identical, and the status never writes records.
 for(const l of D.lessons){
  A.begin(l);const before=JSON.stringify([...stored.entries()]);
  assert(fake.innerHTML.includes('id="mission-live"'),l.id+" status");
  if(l.kind==="board"){A.setBoard(...solutions[l.id](l));assert.equal(A.missionGoalState(),"ready",l.id);}
  if(l.kind==="lab"){
   const ex=E[l.experiment],initial=Object.fromEntries(ex.controls.map(c=>[c.key,c.start]));
   assert.equal(A.missionGoalState(),ex.goal(initial)?"ready":"try");
   const max=Object.fromEntries(ex.controls.map(c=>[c.key,c.max]));A.setLab(max);assert.equal(A.missionGoalState(),ex.goal(max)?"ready":"try");
  }
  if(l.kind==="program"){A.setProg({sensor:0,threshold:l.program==="temp"?28:100,op:l.program==="light"?"<":">",delay:600,enabled:true});assert.equal(A.missionGoalState(),"ready",l.id);}
  assert.equal(JSON.stringify([...stored.entries()]),before,l.id+" status no write");
 }
 A.begin(D.lessons.find(l=>l.id==="3-1"));A.setBoard([p("b","battery",1.5),p("l","bulb",10)],[["b:a","b:b"]]);assert.equal(A.missionGoalState(),"warning");
 for(const mode of [0,1])for(const t of [0,2,10]){const s={t,mode},z=E.charge.calc(s),v=A.labGraphView("charge",s,z);assert.equal(v.yMin,0);assert.equal(v.yMax,3);assert.equal(v.marker.x,t);assert(near(v.marker.y,mode?3*Math.exp(-t/2):3*(1-Math.exp(-t/2))));}
 const rcState={r:5,cap:1000},rcZ=E.rc.calc(rcState),rcView=A.labGraphView("rc",rcState,rcZ);assert.equal(rcView.marker.x,5);assert(near(rcView.marker.y,5*(1-Math.exp(-1))));
 for(const f of [10,50,200]){const s={f,r:5},z=E.rlc.calc(s),v=A.labGraphView("rlc",s,z);assert.equal(v.marker.x,f);assert(near(v.marker.y,5/Math.hypot(5,2*Math.PI*f*.1-1/(2*Math.PI*f*.0001))));assert.equal(v.yMax,1);}
 assert.equal(A.labGraphView("ac",{},{}).yMin,-10);assert.equal(A.labGraphView("ac",{},{}).yMax,10);
 console.log("OK: all 39 live goal predicates, warning precedence, no progress writes and graph markers");

 // The execution trace uses the same condition model, including strict equality and loop phases.
 for(const p of ["light","temp","sound"])for(const op of ["<",">"])for(const sensor of [0,99,100,101,255]){
  const st={sensor,threshold:100,op},z=A.programTrace(p,st);assert.equal(z.on,EB.programLEDOn(p,st,sensor));assert.equal(z.relation,sensor<100?"<":sensor>100?">":"=");assert.equal(z.branch,z.on?"on":"off");
 }
 for(const op of ["<",">"])for(const sensor of [0,1]){const st={sensor,op};assert.equal(A.programTrace("button",st).on,EB.programLEDOn("button",st,sensor));}
 for(const elapsed of [0,199,200,399,400]){const z=A.programTrace("blink",{enabled:true,delay:200},elapsed);assert.equal(z.cycle,400);assert.equal(z.on,elapsed%400<200);}
 assert.equal(A.programTrace("blink",{enabled:false,delay:200},0).branch,"stopped");
 for(const l of D.lessons.filter(l=>l.kind==="program")){A.begin(l);assert(fake.innerHTML.includes('id="program-trace"'));assert(fake.innerHTML.includes('data-program-output="on"'));assert(fake.innerHTML.includes('data-action="program-value"'));}
 A.begin(D.lessons.find(l=>l.id==="p-1"));assert(A.setProgramValue("sensor",300));assert.equal(A.getProg().sensor,255);assert(A.setProgramValue("threshold",50));assert.equal(A.getProg().threshold,50);assert(!A.setProgramValue("delay",500));
 A.begin(D.lessons.find(l=>l.id==="p-5"));assert(A.setProgramValue("delay",555));assert.equal(A.getProg().delay,600);assert(!A.setProgramValue("sensor",1));
 console.log("OK: five program controls, strict boundary trace, delay phases and code model");

 // Invention workbench: independent trial state and per-rule trace use the existing condition model.
 for(const t of IL.tasks){
  let state=IL.start(t.id);state={...state,design:IL.normalizeDesign(t.id,expectedDesigns[t.id]),tested:true};
  const savedDesign=JSON.stringify(state.design),fixed=JSON.stringify(IL.report(t.id,state.design));
  for(const s of t.tests){const trace=IL.conditionTrace(t.id,state.design,s.inputs);assert.equal(trace.on,s.expected,t.id+" trace");assert.equal(trace.checks.length,t.sensorIds.length);}
  state=IL.selectTrial(state);assert(state.trial);assert.equal(state.dirty,false);
  const sid=t.sensorIds[0],sensor=IL.sensors[sid];state=IL.changeTrial(state,sid,sensor.max+100);assert.equal(state.trial[sid],sensor.max);assert.equal(state.tested,true);
  assert.equal(JSON.stringify(state.design),savedDesign);assert.equal(JSON.stringify(IL.report(t.id,state.design)),fixed);
  assert(IL.preview(state).includes("全場面テストとは別"));assert(IL.render(state).includes('data-action="invent-trial-value"'));
  assert.equal(IL.selectCase(state,0).trial,null);
  const saved=IL.saveRecord(null,t.id,state.design,"2026-12-12T00:00:00.000Z");assert.equal(Object.hasOwn(saved.designs[t.id],"trial"),false);
 }
 const traceEco=IL.conditionTrace("eco-light",expectedDesigns["eco-light"],{light:10,button:0});
 assert.equal(traceEco.on,false);assert.deepEqual(Array.from(traceEco.checks,c=>c.ok),[true,false]);
 assert.equal(IL.conditionTrace("eco-light",{...expectedDesigns["eco-light"],join:"or"},{light:10,button:0}).on,true);
 assert.equal(IL.conditionTrace("eco-light",expectedDesigns["eco-light"],{light:10}).on,false);
 A.inventOpen("eco-light");const invBefore=stored.get("denki-v1:inventions");A.action("invent-trial","free");A.action("invent-trial-value","light:81");assert.equal(A.getInvent().inventState.trial.light,81);assert.equal(stored.get("denki-v1:inventions"),invBefore);A.action("invent-case","0");assert.equal(A.getInvent().inventState.trial,null);
 console.log("OK: ten invention workbenches, condition trace, free inputs, fixed test isolation and storage safety");

 // Exhaustive representable input domains for the five new designs, not only the fixed lesson cases.
 const extraLogic={
  "manual-assist":v=>v.light<=80||v.button===1,
  "dual-signal":v=>v.sound>=150||v.button===1,
  "warm-use":v=>v.temp>=30&&v.button===1,
  "quiet-reading":v=>v.light<=80&&v.sound<=70,
  "study-light":v=>v.light<=80&&v.sound<=70&&v.button===1
 };
 for(const [id,expected] of Object.entries(extraLogic)){
  const task=IL.get(id),design=expectedDesigns[id],wrong={...design,join:design.join==="and"?"or":"and"};
  assert(IL.report(id,design).passed);assert(!IL.report(id,wrong).passed);
  assert(task.tests.every(s=>s.expected===expected(s.inputs)));
  const visit=(i,values)=>{if(i===task.sensorIds.length){assert.equal(IL.evaluate(id,design,values),expected(values),id);return}const sid=task.sensorIds[i],s=IL.sensors[sid];for(let v=s.min;v<=s.max;v++)visit(i+1,{...values,[sid]:v})};
  visit(0,{});
 }
 const three=IL.start("study-light");
 assert.equal(IL.change(three,"join","or").design.join,"or");
 assert.equal(IL.normalizeDesign("study-light",{...expectedDesigns["study-light"],join:"or"}).join,"or");
 assert(IL.code("study-light",expectedDesigns["study-light"]).split(" && ").length===3);
 assert(IL.code("study-light",{...expectedDesigns["study-light"],join:"or"}).split(" || ").length===3);
 // Old five-task records remain byte-for-byte equivalent after normalization, new IDs are backup-compatible.
 const legacyIds=["streetlight","temperature","sound-indicator","button-signal","eco-light"];
 let legacyInventionStore={schemaVersion:1,designs:{}};
 for(const id of legacyIds)legacyInventionStore=IL.saveRecord(legacyInventionStore,id,expectedDesigns[id],"2026-12-11T00:00:00.000Z");
 assert.equal(JSON.stringify(IL.normalizeStore(legacyInventionStore)),JSON.stringify(legacyInventionStore));
 const extended=IL.saveRecord(legacyInventionStore,"study-light",expectedDesigns["study-light"],"2026-12-12T00:00:00.000Z");
 assert.equal(Object.keys(extended.designs).length,6);
 const extraBackup={appId:"denki-no-hoshi",schemaVersion:1,createdAt:"2026-12-12",records:{inventions:extended}};
 assert.equal(BK.parse(JSON.stringify(extraBackup)).records.inventions.designs["study-light"].design.rules.sound.value,70);
 assert(IL.list(legacyInventionStore).includes('data-iv-level="3"'));
 console.log("OK: five new inventions, complete discrete input domains, three-rule AND/OR, legacyInventionStore records and backup");

 // Free invention remains separate from the ten fixed challenges; all inputs and pixels are validated.
 {
 const id=IL.freeId;let state=IL.start(id);assert.equal(id,"free-invention");assert.deepEqual(Array.from(IL.activeSensors(id,state.design)),["light"]);
 assert.equal(IL.toggleFreeSensor(state,"light"),state);
 for(const sid of ["temp","sound","button"])state=IL.toggleFreeSensor(state,sid);
 assert.equal(Object.keys(state.design.rules).length,4);assert.equal(Object.keys(state.trial).length,4);
 state=IL.change(state,"light:op","lte");state=IL.change(state,"light:value",80);state=IL.change(state,"temp:op","gte");state=IL.change(state,"temp:value",30);state=IL.change(state,"sound:op","lte");state=IL.change(state,"sound:value",70);state=IL.change(state,"button:value",1);
 state=IL.change(state,"name","<my invention>");state=IL.editFreePixel(state,0);state=IL.editFreePixel(state,12);state=IL.editFreePixel(state,24);
 assert.equal(state.design.pixels.split("#").length-1,3);assert.equal(state.design.pattern,"custom");assert.equal(IL.patternRows(state.design).join(""),state.design.pixels);
 assert.equal(IL.editFreePixel(state,25),state);assert.equal(IL.editFreePixel(state,-1),state);
 for(const l of [80,81])for(const t of [29,30])for(const s of [70,71])for(const b of [0,1]){
 const values={light:l,temp:t,sound:s,button:b};
 for(const join of ["and","or"]){const design={...state.design,join};const expected=join==="and"?l<=80&&t>=30&&s<=70&&b===1:l<=80||t>=30||s<=70||b===1;
 assert.equal(IL.evaluate(id,design,values),expected);
 let output="";new Function("input","basic","Button",IL.code(id,design))({lightLevel:()=>l,temperature:()=>t,soundLevel:()=>s,buttonIsPressed:()=>!!b},{forever:fn=>fn(),showLeds:x=>output=x.trim().split(/\s+/).join(""),clearScreen:()=>output="",pause(){}},{A:0});
 assert.equal(output,expected?state.design.pixels:"");
 }}
 assert.equal(IL.report(id,state.design),null);assert(IL.render(state).includes("&lt;my invention&gt;"));assert.equal((IL.render(state).match(/data-action="invent-free-pixel"/g)||[]).length,25);assert(!IL.render(state).includes('data-action="invent-test"'));
 const old=IL.normalizeStore(JSON.parse(stored.get("denki-v1:inventions"))),newStore=IL.saveRecord(old,id,state.design,"2026-12-12T00:00:00.000Z");
 assert.equal(Object.keys(newStore.designs).length,11);for(const t of IL.tasks)assert.equal(JSON.stringify(newStore.designs[t.id]),JSON.stringify(old.designs[t.id]));
 const packet={appId:"denki-no-hoshi",schemaVersion:1,createdAt:"2026-12-12",records:{inventions:newStore}};
 assert.equal(BK.parse(JSON.stringify(packet)).records.inventions.designs[id].design.pixels,state.design.pixels);
 const restored=IL.start(id,newStore.designs[id]);assert.equal(restored.design.name,"<my invention>");assert.equal(restored.design.pixels,state.design.pixels);
 const malformed=JSON.parse(JSON.stringify(packet));malformed.records.inventions.designs[id].design.pixels="bad";assert.throws(()=>BK.parse(JSON.stringify(malformed)));
 assert.equal(IL.clearFreePixels(state).design.pixels,".".repeat(25));const removed=IL.toggleFreeSensor(state,"temp");assert(!Object.hasOwn(removed.design.rules,"temp"));assert(!Object.hasOwn(removed.trial,"temp"));
 }
 console.log("OK: free invention sensor selection, custom LED pattern, mocked code, strict backup and unchanged legacy records");


 // Every combination uses an actual in-range input, independent of fixed grading scenes.
 {
 const id=IL.freeId;
 let state=IL.start(id);
 for(const sid of ["temp","sound","button"])state=IL.toggleFreeSensor(state,sid);
 for(const [sid,op,v] of [["light","lte",80],["temp","gte",30],["sound","lt",70],["button","eq",1]]){
  if(sid!=="button")state=IL.change(state,sid+":op",op);
  state=IL.change(state,sid+":value",v);
 }
 const initial=JSON.stringify(state);
 for(const join of ["and","or"]){
  const next=IL.change(state,"join",join),rows=IL.conditionScenes(id,next.design);
  assert.equal(rows.length,16);assert.equal(new Set(rows.map(r=>r.key)).size,16);
  assert.equal(rows.filter(r=>r.on).length,join==="and"?1:15);
  for(const row of rows){
   const v=row.inputs, bits=[v.light<=80,v.temp>=30,v.sound<70,v.button===1];
   assert.equal(row.key,bits.map(Number).join(""));
   assert.equal(row.on,join==="and"?bits.every(Boolean):bits.some(Boolean));
   assert.equal(row.on,IL.evaluate(id,next.design,v));
   assert.equal(v.light,bits[0]?80:81);assert.equal(v.temp,bits[1]?30:29);
   assert.equal(v.sound,bits[2]?69:70);assert.equal(v.button,bits[3]?1:0);
   const selected=IL.selectConditionScene(next,row.key);
   assert.equal(JSON.stringify(selected.trial),JSON.stringify(v));
   for(const key of ["design","dirty","tested","message","caseIndex"])assert.equal(JSON.stringify(selected[key]),JSON.stringify(next[key]));
  }
 }
 assert.equal(JSON.stringify(state),initial);assert.equal(IL.selectConditionScene(state,"2222"),state);
 assert.equal(IL.selectConditionScene(state,1111),state);assert.equal(IL.conditionScenes("unknown",{}).length,0);
 // Independently enumerate each sensor's full integer domain across every legal threshold.
 let checked=0;
 for(const sid of Object.keys(IL.sensors)){
  const s=IL.sensors[sid],ops=sid==="button"?["eq"]:["lt","lte","gt","gte"];
  for(const op of ops)for(let threshold=s.min;threshold<=s.max;threshold++){
   const design=IL.normalizeDesign(id,{rules:{[sid]:{op,value:threshold}}});
   const rows=IL.conditionScenes(id,design),match=v=>op==="lt"?v<threshold:op==="lte"?v<=threshold:op==="gt"?v>threshold:op==="gte"?v>=threshold:v===threshold;
   const domain=Array.from({length:s.max-s.min+1},(_,i)=>i+s.min);
   for(const ok of [false,true]){
    const eligible=domain.filter(v=>match(v)===ok),row=rows.find(r=>r.key===String(Number(ok)));
    assert.equal(!!row,eligible.length>0);
    if(row){const v=row.inputs[sid];assert(eligible.includes(v));assert.equal(Math.abs(v-threshold),Math.min(...eligible.map(x=>Math.abs(x-threshold))));assert.equal(row.on,ok)}
    checked++;
   }
  }
 }
 assert.equal(checked,4508);
 const fixed={...IL.start("eco-light"),tested:true,message:"keep"};
 const selected=IL.selectConditionScene(fixed,IL.conditionScenes(fixed.id,fixed.design)[0].key);
 assert.equal(selected.tested,true);assert.equal(selected.dirty,false);assert.equal(selected.message,"keep");
 assert.equal(JSON.stringify(IL.report(fixed.id,selected.design)),JSON.stringify(IL.report(fixed.id,fixed.design)));
 assert(IL.conditionMap(state).includes('data-target="1111"'));
 assert(IL.conditionMap(IL.clearFreePixels(state)).includes("模様が空"));
 console.log("OK: condition map, 4508 sensor truth-value checks, 16 combinations for AND/OR, no design or grading mutation");
 }
