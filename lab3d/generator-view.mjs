import * as T from "./vendor/three.module.min.js";
export function createGeneratorView(host,onLoss){
 const renderer=new T.WebGLRenderer({antialias:false,powerPreference:"low-power"}),canvas=renderer.domElement;canvas.setAttribute("aria-hidden","true");canvas.style.touchAction="pan-y";host.append(canvas);
 const scene=new T.Scene();scene.background=new T.Color(0xf1f7fa);scene.add(new T.HemisphereLight(0xffffff,0x607582,2.5));const light=new T.DirectionalLight(0xffffff,2.1);light.position.set(3,5,6);scene.add(light);
 const camera=new T.PerspectiveCamera(42,1,.1,50),root=new T.Group();scene.add(root);let dead=false,yaw=.55,pitch=.32,zoom=1;
 const groups={};function group(id,parent=root){const g=new T.Group();parent.add(g);if(id)groups[id]=g;return g}
 function mat(color,opts={}){return new T.MeshStandardMaterial({color,roughness:.44,metalness:.13,...opts})}
 function add(g,geo,m,x=0,y=0,z=0){const o=new T.Mesh(geo,m);o.position.set(x,y,z);g.add(o);return o}
 const shell=group("case");add(shell,new T.BoxGeometry(3.5,2.25,1.35),mat(0x8fb5c4,{transparent:true,opacity:.12,depthWrite:false,side:T.DoubleSide}),0,0,-.12);
 const drive=group(null);drive.position.x=-.65;const driven=group(null);driven.position.x=.55;
 const input=group("input",drive),output=group("output",driven),handle=group("handle",drive),gen=group("generator"),term=group("terminals");
 // 40 and 20 external teeth, common pitch 0.04 per tooth-count radius; simplified non-involute teeth.
 function wheel(teeth,r,color,g){const sh=new T.Shape();for(let k=0;k<teeth;k++){for(const [f,rad] of [[0,r-.055],[.20,r+.035],[.60,r+.035],[.80,r-.055]]){const a=(k+f)*2*Math.PI/teeth;const x=rad*Math.cos(a),y=rad*Math.sin(a);if(k===0&&f===0)sh.moveTo(x,y);else sh.lineTo(x,y)}}sh.closePath();const geo=new T.ExtrudeGeometry(sh,{depth:.18,bevelEnabled:false,curveSegments:1,steps:1});geo.translate(0,0,-.09);add(g,geo,mat(color));const hub=add(g,new T.CylinderGeometry(.13,.13,.30,16),mat(0xa8b8c1,{metalness:.55}));hub.rotation.x=Math.PI/2;add(g,new T.BoxGeometry(r*.66,.065,.045),mat(0x304956),r*.43,0,.12)}
 wheel(40,.8,0xe0ad36,input);wheel(20,.4,0x62a7bc,output);
 const shaft=add(handle,new T.CylinderGeometry(.08,.08,.68,16),mat(0x9eafb7,{metalness:.55}),0,0,.43);shaft.rotation.x=Math.PI/2;
 add(handle,new T.BoxGeometry(.13,.62,.12),mat(0x426778),0,.28,.78);
 const grip=add(handle,new T.CylinderGeometry(.10,.10,.30,18),mat(0x284b5d),0,.58,.95);grip.rotation.x=Math.PI/2;
 const housing=add(gen,new T.CylinderGeometry(.40,.40,.72,28),mat(0x98abb4,{metalness:.55}),.55,0,-.55);housing.rotation.x=Math.PI/2;
 const outputShaft=add(output,new T.CylinderGeometry(.075,.075,.32,16),mat(0xadbfc7,{metalness:.55}),0,0,-.2);outputShaft.rotation.x=Math.PI/2;
 for(const [x,col] of [[-.22,0xb74230],[.18,0x283e4d]]){const jack=add(term,new T.CylinderGeometry(.12,.12,.19,16),mat(col),x,-.92,.60);jack.rotation.x=Math.PI/2}
 function draw(){if(dead)return;const fit=Math.max(1,1.15/Math.max(.2,camera.aspect));const r=5.8*fit/zoom;camera.position.set(r*Math.cos(pitch)*Math.sin(yaw),r*Math.sin(pitch),r*Math.cos(pitch)*Math.cos(yaw));camera.lookAt(0,0,0);renderer.render(scene,camera)}
 function resize(){if(dead)return;const w=Math.max(1,host.clientWidth),h=Math.max(1,host.clientHeight);renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.5));renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();draw()}
 function setAngles(a){drive.rotation.z=a.input;driven.rotation.z=a.output+Math.PI/20;draw()}
 function update(s,a){shell.visible=s.caseVisible;for(const [id,g] of Object.entries(groups))g.traverse(o=>{if(o.material?.emissive)o.material.emissive.setHex(s.selected===id?0x5a340c:0x000000)});setAngles(a)}
 function move(a){if(a==="left")yaw-=.35;else if(a==="right")yaw+=.35;else if(a==="up")pitch=Math.min(1.35,pitch+.25);else if(a==="down")pitch=Math.max(-1.35,pitch-.25);else if(a==="front"){yaw=0;pitch=0}else if(a==="side"){yaw=Math.PI/2;pitch=0}else if(a==="in")zoom=Math.min(1.55,zoom*1.12);else if(a==="out")zoom=Math.max(.65,zoom/1.12);else{yaw=.55;pitch=.32;zoom=1}draw()}
 let pointer=null;canvas.addEventListener("pointerdown",e=>{if(!e.isPrimary||e.button!==0)return;pointer={id:e.pointerId,x:e.clientX};canvas.setPointerCapture?.(e.pointerId)});canvas.addEventListener("pointermove",e=>{if(pointer?.id!==e.pointerId)return;yaw+=(e.clientX-pointer.x)*.009;pointer.x=e.clientX;draw()});const release=e=>{if(pointer?.id===e.pointerId)pointer=null};for(const e of ["pointerup","pointercancel","lostpointercapture"])canvas.addEventListener(e,release);
 const loss=e=>{e.preventDefault();onLoss()};canvas.addEventListener("webglcontextlost",loss);const ro=new ResizeObserver(resize);ro.observe(host);resize();
 return {update,setAngles,move,dispose(){if(dead)return;dead=true;ro.disconnect();canvas.removeEventListener("webglcontextlost",loss);root.traverse(o=>{o.geometry?.dispose();o.material?.dispose()});renderer.dispose();renderer.forceContextLoss();canvas.remove()}};
}
