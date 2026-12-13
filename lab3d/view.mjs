import * as T from "./vendor/three.module.min.js";
export function createView(host,onLoss,tangent){
 const renderer=new T.WebGLRenderer({antialias:false,alpha:false,powerPreference:"low-power"});
 const canvas=renderer.domElement;canvas.setAttribute("aria-hidden","true");canvas.style.touchAction="pan-y";
 const scene=new T.Scene();scene.background=new T.Color(0xf1f7fa);
 const camera=new T.PerspectiveCamera(42,1,.1,50);scene.add(new T.HemisphereLight(0xffffff,0x657b86,2.6));
 const lamp=new T.DirectionalLight(0xffffff,2.2);lamp.position.set(3,6,5);scene.add(lamp);
 let group=new T.Group(),dead=false,yaw=.75,pitch=.45,zoom=1;
 scene.add(group);host.append(canvas);
 function disposeGroup(){group.traverse(o=>{o.geometry?.dispose();if(Array.isArray(o.material))o.material.forEach(m=>m.dispose());else o.material?.dispose()});scene.remove(group);group=new T.Group();scene.add(group)}
 function mesh(g,color,metal=0){const o=new T.Mesh(g,new T.MeshStandardMaterial({color,metalness:metal,roughness:.38}));group.add(o);return o}
 function line(points,color){const o=new T.Line(new T.BufferGeometry().setFromPoints(points),new T.LineBasicMaterial({color}));group.add(o);return o}
 function frame(){if(dead)return;const r=5.5/zoom;camera.position.set(r*Math.cos(pitch)*Math.sin(yaw),r*Math.sin(pitch),r*Math.cos(pitch)*Math.cos(yaw));camera.lookAt(0,0,0);renderer.render(scene,camera)}
 function resize(){if(dead)return;const w=Math.max(1,Math.min(900,host.clientWidth)),h=Math.max(1,Math.min(520,host.clientHeight));renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.5));renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();frame()}
 function setScene(s){if(dead)return;disposeGroup();if(s.kind==="wire"){
  mesh(new T.CylinderGeometry(.065,.065,3.4,24),0xb86b35,.55);
  const rad=s.distance*.17;
  const points=Array.from({length:97},(_,j)=>{const a=j*Math.PI/48;return new T.Vector3(rad*Math.cos(a),0,rad*Math.sin(a))});
  line(points,0x086985);
  for(const a of [0,Math.PI/2,Math.PI,3*Math.PI/2]){const t=tangent(a,s.direction),p=new T.Vector3(rad*Math.cos(a),0,rad*Math.sin(a));const arrow=new T.ArrowHelper(new T.Vector3(t.x,t.y,t.z),p,.18,0x086985,.09,.05);group.add(arrow)}
  const dir=new T.Vector3(0,s.direction,0);group.add(new T.ArrowHelper(dir,new T.Vector3(.15,-s.direction*.65,0),1.3,0xa84220,.2,.11));
  line([new T.Vector3(0,0,0),new T.Vector3(rad,0,0)],0x405567);
 }else{
  mesh(new T.CylinderGeometry(.36,.36,3.05,32),0x8c9da6,.55);
  const steps=s.n*12;const pts=Array.from({length:steps+1},(_,j)=>{const a=j/steps*s.n*Math.PI*2;return new T.Vector3(.445*Math.cos(a),-1.23+2.46*j/steps,.445*Math.sin(a))});
  // continuous winding; exact turn count, schematic wire diameter (not a manufacturing model)
  line(pts,0xa64b15); const p=pts[0],q=pts[pts.length-1];line([p,new T.Vector3(.8,p.y,.7)],0xa64b15);line([q,new T.Vector3(.8,q.y,.7)],0xa64b15);
 }frame()}
 function move(action){if(action==="left")yaw-=.35;else if(action==="right")yaw+=.35;else if(action==="up")pitch=Math.min(1.45,pitch+.3);else if(action==="down")pitch=Math.max(-1.45,pitch-.3);else if(action==="end"){pitch=1.50;yaw=0}else if(action==="side"){pitch=0;yaw=Math.PI/2}else if(action==="in")zoom=Math.min(1.7,zoom*1.15);else if(action==="out")zoom=Math.max(.7,zoom/1.15);else{yaw=.75;pitch=.45;zoom=1}frame()}
 let last=null;
 const start=e=>{if(e.button!==0)return;last=e.clientX;canvas.setPointerCapture?.(e.pointerId)};
 const drag=e=>{if(last===null)return;yaw+=(e.clientX-last)*.009;last=e.clientX;frame()};
 const end=()=>{last=null};
 const loss=e=>{e.preventDefault();onLoss()};
 canvas.addEventListener("pointerdown",start);canvas.addEventListener("pointermove",drag);canvas.addEventListener("pointerup",end);canvas.addEventListener("pointercancel",end);canvas.addEventListener("lostpointercapture",end);canvas.addEventListener("webglcontextlost",loss);
 const ro=new ResizeObserver(resize);ro.observe(host);resize();
 return {setScene,move,dispose(){if(dead)return;dead=true;ro.disconnect();canvas.removeEventListener("webglcontextlost",loss);disposeGroup();renderer.dispose();renderer.forceContextLoss();canvas.remove()}};
}
