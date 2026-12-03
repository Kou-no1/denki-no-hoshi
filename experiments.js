const Experiments = (function labs(){
 const control=(key,label,min,max,step,start,unit)=>({key,label,min,max,step,start,unit});
 const c=control;
 const scalar=(label,value,unit,ratio)=>({label,value,unit,ratio});
 const curve=(label,points,x,y)=>({label,points,x,y});
 const range=(n,fn)=>Array.from({length:n+1},(_,i)=>fn(i/n));
 const fmt=(x,d=2)=>Number(x.toPrecision(4)).toLocaleString("ja-JP",{maximumFractionDigits:d});
 const L={
 coil:{controls:[c("n","コイルの巻き数",10,200,10,40,"回")],model:"電流0.5 A固定。磁力の目安を巻き数×電流で表す。実物では鉄心・距離などにも依存する。",kind:"coil",calc:({n})=>scalar("磁力の目安",n*.5,"相対値",n/200),goal:s=>s.n>=120},
 coilCurrent:{controls:[c("i","電流",.1,1,.1,.2,"A")],model:"巻き数100回固定。磁力の目安＝巻き数×電流。",kind:"coil",calc:({i})=>scalar("磁力の目安",100*i,"相対値",i),goal:s=>s.i>=.7},
 polarity:{controls:[c("i","電流の向き",-1,1,2,1,"")],model:"同じ巻き方のコイルで電流の向きを逆にすると極も反転する。",kind:"coil",calc:({i})=>scalar("電流の向き",i>0?"左がN・右がS":"左がS・右がN","",1),goal:s=>s.i<0},
 generator:{controls:[c("rpm","回す速さ",0,180,10,20,"回/分")],model:"同じ発電機の無負荷電圧が回転数に比例する簡易モデル。60回/分で1Vと仮定。",kind:"generator",calc:({rpm})=>scalar("発生する電圧",rpm/60,"V",rpm/180),goal:s=>s.rpm>=120},
 solar:{controls:[c("sun","光の強さ",0,100,5,20,"%")],model:"負荷と温度を一定とした発電電力の近似。100%で1Wと仮定。",kind:"solar",calc:({sun})=>scalar("発電電力",sun/100,"W",sun/100),goal:s=>s.sun>=80},
 charge:{controls:[c("t","充電時間",0,10,.5,0,"秒"),c("mode","充電 / 放電",0,1,1,0,"")],model:"充電はV=3(1−e⁻ᵗ/²)、放電は満充電の3VからV=3e⁻ᵗ/²（時定数2秒）。別々の実験として比較する。",kind:"capacitor",calc:({t,mode})=>({...scalar("コンデンサーの電圧",3*(mode?Math.exp(-t/2):1-Math.exp(-t/2)),"V",mode?Math.exp(-t/2):1-Math.exp(-t/2)),graph:curve("電圧の時間変化",range(100,z=>[z*10,3*(mode?Math.exp(-z*5):1-Math.exp(-z*5))]),"時間 (s)","電圧 (V)")}),goal:s=>s.t>=4},
 energy:{controls:[c("energy","蓄えた電気エネルギー",1,10,1,2,"J")],model:"同じ明るさを仮定した例。LED 0.05W、豆電球0.3W。点灯時間＝エネルギー÷電力。実物の効率や電圧変化は省略。",kind:"energy",calc:({energy})=>({...scalar("LEDの点灯時間",energy/.05,"秒",.9),extra:"豆電球："+fmt(energy/.3)+" 秒",bars:[["LED",energy/.05],["豆電球",energy/.3]]}),goal:s=>s.energy>=5},
 power:{controls:[c("v","電圧",1,12,1,3,"V"),c("i","電流",.1,2,.1,.5,"A"),c("t","使用時間",1,60,1,10,"分")],model:"電力P=VI。電力量E=Pt。",kind:"energy",calc:({v,i,t})=>({...scalar("電力",v*i,"W",v*i/24),extra:"電力量："+fmt(v*i*t/60)+" Wh（"+fmt(v*i*t*60)+" J）"}),goal:s=>s.v*s.i>=6},
 magnet:{controls:[c("i","電流",.1,5,.1,1,"A"),c("d","導線からの距離",1,10,1,5,"cm")],model:"十分長い直線電流の周囲の磁束密度 B=μ₀I/(2πr)。空気中の近似。",kind:"magnet",calc:({i,d})=>scalar("磁束密度",20*i/d,"μT",Math.min(1,i/d)),goal:s=>s.i/s.d>=1},
 induction:{controls:[c("speed","磁石を動かす速さ",-10,10,1,0,"相対値")],model:"同じ位置・コイルで磁束の変化率を速さに比例とした近似。向きを変えると起電力の符号も変わる。",kind:"coil",calc:({speed})=>scalar("誘導起電力",speed*.2,"V",Math.abs(speed)/10),goal:s=>Math.abs(s.speed)>=5},
 ac:{controls:[c("f","周波数",0,10,1,1,"Hz"),c("v","最大電圧",1,10,1,5,"V")],model:"1秒間の正弦波。0Hzでは比較用の一定電圧（直流）を表示する。",kind:"graph",calc:({f,v})=>({...scalar("実効値",f?v/Math.sqrt(2):v,"V",v/10),graph:curve("電圧波形",range(250,z=>[z,f?v*Math.sin(2*Math.PI*f*z):v]),"時間 (s)","電圧 (V)")}),goal:s=>s.f>=3},
 coulomb:{controls:[c("q1","電荷1",-5,5,1,1,"μC"),c("q2","電荷2",-5,5,1,1,"μC"),c("d","距離",5,50,5,20,"cm")],model:"点電荷・真空中。F=k|q₁q₂|/r²。異符号なら引力、同符号なら斥力。",kind:"charges",calc:({q1,q2,d})=>({...scalar("静電気力",8.98755e9*Math.abs(q1*q2)*1e-12/(d/100)**2,"N",Math.min(1,Math.abs(q1*q2)/d)),extra:q1*q2===0?"力なし":q1*q2>0?"斥力":"引力"}),goal:s=>s.q1*s.q2<0},
 field:{controls:[c("v","電位差",1,100,1,20,"V"),c("d","極板間距離",1,10,1,5,"cm")],model:"平行板の間の一様電場。E=V/d。",kind:"field",calc:({v,d})=>scalar("電場の強さ",v/(d/100),"V/m",Math.min(1,v/d/20)),goal:s=>s.v/s.d>=10},
 capacitor:{controls:[c("s","極板面積",10,100,10,30,"cm²"),c("d","極板間隔",1,10,1,5,"mm")],model:"真空中の平行板。C=ε₀S/d、ε₀≈8.854×10⁻¹² F/m。端効果は無視。",kind:"field",calc:({s,d})=>scalar("静電容量",8.854*s*.1/d,"pF",Math.min(1,s/d/40)),goal:s=>s.s/s.d>=30},
 rc:{controls:[c("r","抵抗",1,10,1,2,"kΩ"),c("cap","静電容量",100,1000,100,200,"μF")],model:"理想電源5V。τ=RC、V(t)=5(1−e⁻ᵗ/τ)。",kind:"graph",calc:({r,cap})=>{const tau=r*cap/1000;return {...scalar("時定数 τ",tau,"s",tau/10),extra:"約5τ＝"+fmt(5*tau)+" s",graph:curve("充電曲線",range(200,z=>[z*20,5*(1-Math.exp(-z*20/tau))]),"時間 (s)","電圧 (V)")}},goal:s=>s.r*s.cap>=2000},
 rlc:{controls:[c("f","周波数",10,200,1,30,"Hz"),c("r","抵抗",5,50,5,10,"Ω")],model:"直列RLC・実効電圧5V、L=0.1H、C=100μF。Z=√(R²+(2πfL−1/(2πfC))²)、I=V/Z。共振は約50.3Hz。",kind:"graph",calc:({f,r})=>{const Z=x=>Math.hypot(r,2*Math.PI*x*.1-1/(2*Math.PI*x*.0001));return {...scalar("電流（実効値）",5/Z(f),"A",5/Z(f)),extra:"インピーダンス："+fmt(Z(f))+" Ω",graph:curve("周波数と電流",range(190,z=>[10+z*190,5/Z(10+z*190)]),"周波数 (Hz)","電流 (A)")}},goal:s=>Math.abs(s.f-50)<=2},
 transformer:{controls:[c("n1","一次巻き数",100,500,50,200,"回"),c("n2","二次巻き数",100,1000,50,100,"回")],model:"損失を無視した理想変圧器。一次交流電圧6V（実効値）。",kind:"transformer",calc:({n1,n2})=>scalar("二次電圧（実効値）",6*n2/n1,"V",Math.min(1,n2/n1/3)),goal:s=>s.n2/s.n1>=2},
 lorentz:{controls:[c("v","粒子の速さ",1,10,1,2,"×10⁵ m/s"),c("b","磁束密度",.1,2,.1,.5,"T"),c("angle","速度と磁場の角度",0,90,15,90,"°")],model:"電荷の大きさは素電荷。F=|q|vB sinθ。",kind:"magnet",calc:({v,b,angle})=>scalar("磁気力",1.602176634*v*b*Math.sin(angle*Math.PI/180),"×10⁻¹⁴ N",Math.min(1,v*b*Math.sin(angle*Math.PI/180)/10)),goal:s=>s.angle===0}
 };
 return L;
})();
