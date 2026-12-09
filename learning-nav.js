/* Stable curriculum/mission IDs. No diagnosis or personal data. */
const LearningNav=(()=>{
 const e="https://www.mext.go.jp/content/20211020-mxt_kyoiku02-100002607_05.pdf",m="https://www.mext.go.jp/a_menu/shotou/new-cs/1387016.htm";
 const groups={
 g3:{grade:"小3",unit:"電気の通り道",source:e,goal:"豆電球が光るつなぎ方と、電気を通す物を見つけよう。",themes:[["g3-circuit","豆電球を光らせる",["3-1","3-2","3-3"]],["g3-material","電気を通す物を調べる",["3-4","3-5"]]]},
 g4:{grade:"小4",unit:"電流の働き",source:e,goal:"乾電池のつなぎ方、電流の向きと働きをくらべよう。",themes:[["g4-cell","乾電池のつなぎ方をくらべる",["4-1","4-2"]],["g4-motor","モーターを回す",["4-3","4-4"]],["g4-meter","電流を測る（発展）",["4-5"]]]},
 g5:{grade:"小5",unit:"電流がつくる磁力",source:e,goal:"巻き数・電流・電流の向きと電磁石の働きを調べよう。",themes:[["g5-strength","電磁石の強さをくらべる",["5-1","5-2"]],["g5-poles","電磁石の極を調べる",["5-3"]]]},
 g6:{grade:"小6",unit:"電気の利用",source:e,goal:"電気をつくる・ためる・使うしくみを調べよう。",themes:[["g6-generate","電気をつくる",["6-1","6-2"]],["g6-store","電気をためて使う",["6-3","6-4"]]]},
 code:{grade:"小6〜・発展",unit:"プログラミング体験",goal:"センサーやボタン、時間に応じてLEDを動かそう。",themes:[["code-sensor","センサーで自動点灯する",["p-1","p-2","p-3"]],["code-input","ボタンとくり返しを使う",["p-4","p-5"]]]},
 mid:{grade:"中学（主に中2）",unit:"電流とその利用",source:m,goal:"電流・電圧・抵抗、電力と磁界の規則性を調べよう。",themes:[["mid-meter","電流・電圧を測る",["m-1","m-2","m-3"]],["mid-circuit","直列・並列回路をくらべる",["m-4","m-5"]],["mid-power","電力と電力量を調べる",["m-6"]],["mid-field","磁界・電磁誘導を調べる",["m-7","m-8","m-9"]]]},
 high:{grade:"高校・物理",unit:"電磁気（発展を含む）",goal:"電気と磁気の現象を式やグラフで考えよう。",themes:[["high-static","電荷・電場を調べる",["h-1","h-2"]],["high-cap","コンデンサーを調べる",["h-3","h-4"]],["high-ac","交流・変圧器を調べる",["h-5","h-6"]],["high-magnetic","磁気力と分岐電流を調べる",["h-7","h-8"]]]}
 };
 const order=Object.keys(groups);
 function create(lessons){
  const byId=new Map(lessons.map(l=>[l.id,l]));
  const ids=course=>(groups[course]?.themes||[]).flatMap(u=>u[2]).filter(id=>byId.has(id));
  const normalize=value=>{const v=value&&typeof value==="object"?value:{};return {schemaVersion:1,course:order.includes(v.course)?v.course:null,last:byId.has(v.last)?v.last:null}};
  const recommend=(course,completed={})=>ids(course).find(id=>!completed?.[id])||null;
  const after=(id,completed={})=>{const l=byId.get(id);if(!l)return null;const a=ids(l.course);return a.slice(a.indexOf(id)+1).find(k=>!completed?.[k])||recommend(l.course,completed)};
  return {normalize,recommend,after,ids,lesson:id=>byId.get(id)};
 }
 function compare(controls,a,b){if(!a||!b)return {kind:"missing",changed:[]};const changed=controls.filter(c=>a.state[c.key]!==b.state[c.key]);return {kind:changed.length===1?"controlled":changed.length===0?"same":"multiple",changed}}
 return {groups,order,create,compare,checkedAt:"2026-12-09"};
})();
if(typeof module!=="undefined")module.exports=LearningNav;
