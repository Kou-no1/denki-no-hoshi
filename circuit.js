/* でんきのほし — educational DC nodal solver. Internal battery resistance 0.15 Ω. */
const Circuit = (function makeCircuit(){
 const specs={
 battery:{name:"かん電池",symbol:"電池",value:1.5,min:0.5,max:12,unit:"V",r:.15},
 bulb:{name:"豆電球",symbol:"電球",value:10,min:1,max:100,unit:"Ω"},
 motor:{name:"モーター",symbol:"モーター",value:8,min:2,max:100,unit:"Ω"},
 switch:{name:"スイッチ",symbol:"スイッチ",value:0},
 resistor:{name:"抵抗器",symbol:"抵抗器",value:20,min:1,max:1000,unit:"Ω"},
 led:{name:"LED",symbol:"LED",value:1.8,min:1,max:3.3,unit:"V"},
 ammeter:{name:"電流計",symbol:"電流計",value:0},
 voltmeter:{name:"電圧計",symbol:"電圧計",value:0},
 conductor:{name:"調べるもの",symbol:"試料",value:1},
 coil:{name:"コイル",symbol:"コイル",value:8,min:2,max:100,unit:"Ω"}
 };
 function solve(parts,wires){
  const parent={}; for(const p of parts){parent[p.id+":a"]=p.id+":a";parent[p.id+":b"]=p.id+":b";}
  const root=k=>{while(parent[k]!==k){parent[k]=parent[parent[k]];k=parent[k]}return k};
  for(const [a,b] of wires){if(a in parent&&b in parent)parent[root(a)]=root(b);}
  const keys=[...new Set(Object.keys(parent).map(root))], idx=Object.fromEntries(keys.map((k,i)=>[k,i])), n=keys.length;
  const ix=(p,t)=>idx[root(p.id+":"+t)];
  const num=(v,d)=>Number.isFinite(Number(v))?Number(v):d;
  function branch(p,active){
   const v=num(p.value,specs[p.type]?.value??1);
   switch(p.type){
    case "battery":return {r:.15,e:Math.max(.01,v)};
    case "switch":return p.closed?{r:.02,e:0}:null;
    case "conductor":return v?{r:.05,e:0}:null;
    case "ammeter":return {r:.01,e:0};
    case "voltmeter":return {r:1e7,e:0};
    case "led":return active?{r:30,e:v}:{r:1e8,e:0};
    default:return {r:Math.max(.01,v),e:0};
   }
  }
  function linear(active){
   const A=Array.from({length:n},(_,i)=>Array.from({length:n+1},(_,j)=>i===j?1e-10:0));
   for(const p of parts){
    const b=branch(p,active[p.id]);if(!b)continue;
    const i=ix(p,"a"),j=ix(p,"b"),g=1/b.r;
    if(i===j)continue;
    A[i][i]+=g;A[j][j]+=g;A[i][j]-=g;A[j][i]-=g;A[i][n]+=b.e*g;A[j][n]-=b.e*g;
   }
   for(let i=0;i<n;i++){
    let pivot=i;for(let j=i+1;j<n;j++)if(Math.abs(A[j][i])>Math.abs(A[pivot][i]))pivot=j;
    [A[i],A[pivot]]=[A[pivot],A[i]];
    const f=A[i][i];if(Math.abs(f)<1e-14)continue;
    for(let k=i;k<=n;k++)A[i][k]/=f;
    for(let j=0;j<n;j++){if(j===i)continue;const f=A[j][i];if(!f)continue;for(let k=i;k<=n;k++)A[j][k]-=f*A[i][k];}
   }
   return A.map(row=>row[n]);
  }
  let active={},pot=[],converged=false;
  for(let k=0;k<30;k++){
   pot=linear(active);let changed=false;const next={...active};
   for(const p of parts.filter(p=>p.type==="led")){
    const on=pot[ix(p,"a")]-pot[ix(p,"b")]>num(p.value,1.8)+1e-7;
    if(on!==Boolean(active[p.id]))changed=true;next[p.id]=on;
   }
   if(!changed){converged=true;break;}active=next;
  }
  pot=linear(active);
  const results={};
  for(const p of parts){
   const voltage=pot[ix(p,"a")]-pot[ix(p,"b")],b=branch(p,active[p.id]);
   let current=b?(voltage-b.e)/b.r:0;
   if(p.type==="led")current=active[p.id]?Math.max(0,current):0;
   if(Math.abs(current)<1e-7)current=0;
   results[p.id]={voltage,current,power:p.type==="battery"?-voltage*current:voltage*current};
  }
  const warning=parts.some(p=>p.type==="battery"&&Math.abs(results[p.id].current)>2)?"大きな電流！ ショートや過負荷を確認しよう。実物では絶対に試さないでね。":!converged?"LEDの計算が安定しません。回路を見直してください。":"";
  return {results,warning,nodes:n};
 }
 return {specs,solve};
})();
if(typeof module!=='undefined')module.exports=Circuit;
