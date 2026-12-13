import * as T from "./vendor/three.module.min.js";
export function createInductionView(host,onLoss,G){
 const renderer=new T.WebGLRenderer({antialias:false,powerPreference:"low-power"}),canvas=renderer.domElement;canvas.setAttribute("aria-hidden","true");canvas.style.touchAction="pan-y";host.append(canvas);
 const scene=new T.Scene();scene.background=new T.Color(0xf1f7fa);scene.add(new T.HemisphereLight(0xffffff,0x6b7d87,2.6));const light=new T.DirectionalLight(0xffffff,2.1);light.position.set(3,5,5);scene.add(light);
 const camera=new T.PerspectiveCamera(43,1,.1,50),root=new T.Group();scene.add(root);let dead=false,yaw=.4,pitch=.25,zoom=1;
 const groups={};function group(id){const g=new T.Group();root.add(g);groups[id]=g;return g}
 function mat(color,opts={}){return new T.MeshStandardMaterial({color,roughness:.42,metalness:.18,...opts})}
 function mesh(group,geo,m,x=0,y=0,z=0){const o=new T.Mesh(geo,m);o.position.set(x,y,z);group.add(o);return o}
 const magnet=group("magnet"),coil=group("coil"),term=group("terminals"),reference=group("reference");
 const h=G.magnetLength/2;mesh(magnet,new T.BoxGeometry(h,.46,.46),mat(0xb64d35),h/2,0,0);mesh(magnet,new T.BoxGeometry(h,.46,.46),mat(0x347d9d),-h/2,0,0);
 const bobbin=mesh(coil,new T.CylinderGeometry(.53,.53,G.coilLength,32,1,true),mat(0x91b0bf,{transparent:true,opacity:.15,depthWrite:false,side:T.DoubleSide}),G.coilCenter,0,0);bobbin.rotation.z=Math.PI/2;
 const points=Array.from({length:G.turns*16+1},(_,j)=>{const f=j/(G.turns*16),a=f*G.turns*2*Math.PI;return new T.Vector3(G.coilCenter-G.coilLength/2+G.coilLength*f,.59*Math.cos(a),.59*Math.sin(a))});
 const path=new T.CatmullRomCurve3(points);mesh(coil,new T.TubeGeometry(path,G.turns*16,.024,6,false),mat(0xb86221,{metalness:.46}));
 function wire(p,q){const delta=q.clone().sub(p);const o=mesh(term,new T.CylinderGeometry(.025,.025,delta.length(),8),mat(0x9e602f));o.position.copy(p.clone().add(q).multiplyScalar(.5));o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),delta.normalize())}
 for(const [p,x,c] of [[points[0],G.coilCenter-.35,0xb64d35],[points[points.length-1],G.coilCenter+.35,0x304957]]){const end=new T.Vector3(x,-.95,.35);wire(p,new T.Vector3(p.x,-.75,.35));wire(new T.Vector3(p.x,-.75,.35),end);mesh(term,new T.CylinderGeometry(.09,.09,.16,16),mat(c),end.x,end.y,end.z)}
 const mark=mesh(reference,new T.TorusGeometry(.79,.018,6,48),mat(0x547c8c),G.reference,0,0);mark.rotation.y=Math.PI/2;
 function draw(){if(dead)return;const fit=Math.max(1,1.25/Math.max(.3,camera.aspect)),r=6.6*fit/zoom;camera.position.set(-.7+r*Math.cos(pitch)*Math.sin(yaw),r*Math.sin(pitch),r*Math.cos(pitch)*Math.cos(yaw));camera.lookAt(-.7,0,0);renderer.render(scene,camera)}
 function resize(){if(dead)return;const w=Math.max(1,host.clientWidth),h=Math.max(1,host.clientHeight);renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.5));renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();draw()}
 function setPosition(x){magnet.position.x=x;draw()}
 function update(s,x){for(const [id,g] of Object.entries(groups))g.traverse(o=>{if(o.material?.emissive)o.material.emissive.setHex(s.selected===id?0x503309:0x000000)});setPosition(x)}
 function move(a){if(a==="left")yaw-=.35;else if(a==="right")yaw+=.35;else if(a==="up")pitch=Math.min(1.35,pitch+.25);else if(a==="down")pitch=Math.max(-1.35,pitch-.25);else if(a==="front"){yaw=0;pitch=0}else if(a==="end"){yaw=Math.PI/2;pitch=0}else if(a==="in")zoom=Math.min(1.55,zoom*1.12);else if(a==="out")zoom=Math.max(.65,zoom/1.12);else{yaw=.4;pitch=.25;zoom=1}draw()}
 let pointer=null;canvas.addEventListener("pointerdown",e=>{if(!e.isPrimary||e.button!==0)return;pointer={id:e.pointerId,x:e.clientX};canvas.setPointerCapture?.(e.pointerId)});canvas.addEventListener("pointermove",e=>{if(pointer?.id!==e.pointerId)return;yaw+=(e.clientX-pointer.x)*.009;pointer.x=e.clientX;draw()});const release=e=>{if(pointer?.id===e.pointerId)pointer=null};for(const e of ["pointerup","pointercancel","lostpointercapture"])canvas.addEventListener(e,release);
 const loss=e=>{e.preventDefault();onLoss()};canvas.addEventListener("webglcontextlost",loss);const ro=new ResizeObserver(resize);ro.observe(host);resize();
 return {update,setPosition,move,dispose(){if(dead)return;dead=true;ro.disconnect();canvas.removeEventListener("webglcontextlost",loss);root.traverse(o=>{o.geometry?.dispose();o.material?.dispose()});renderer.dispose();renderer.forceContextLoss();canvas.remove()}};
}
