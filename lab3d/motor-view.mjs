import * as T from "./vendor/three.module.min.js";
export function createMotorView(host,onLoss){
 const renderer=new T.WebGLRenderer({antialias:false,powerPreference:"low-power"}),canvas=renderer.domElement;
 canvas.setAttribute("aria-hidden","true");canvas.style.touchAction="pan-y";host.append(canvas);
 const scene=new T.Scene();scene.background=new T.Color(0xf1f7fa);scene.add(new T.HemisphereLight(0xffffff,0x6b7d87,2.7));
 const light=new T.DirectionalLight(0xffffff,2);light.position.set(3,5,4);scene.add(light);
 const camera=new T.PerspectiveCamera(43,1,.1,50),root=new T.Group(),rotating=new T.Group();scene.add(root);root.add(rotating);
 const groups={};let state={level:0},angle=0,yaw=.8,pitch=.3,zoom=1,dead=false;
 function group(id,parent=root){const g=new T.Group();parent.add(g);groups[id]=g;return g}
 const shell=group("case"),magnet=group("magnet"),coil=group("rotor",rotating),shaft=group("shaft",rotating),comm=group("commutator",rotating),brush=group("brush");
 function mat(color,opts={}){return new T.MeshStandardMaterial({color,metalness:.16,roughness:.47,...opts})}
 function add(g,geometry,material,x=0,y=0,z=0){const m=new T.Mesh(geometry,material);m.position.set(x,y,z);g.add(m);return m}
 const casing=add(shell,new T.CylinderGeometry(1.24,1.24,2.1,40,1,true),mat(0x7f99aa,{transparent:true,opacity:.19,depthWrite:false,side:T.DoubleSide}));
 for(const y of [-1.05,1.05])add(shell,new T.TorusGeometry(1.24,.065,8,40),mat(0x718997),0,y,0).rotation.x=Math.PI/2;
 add(magnet,new T.BoxGeometry(.33,1.56,.72),mat(0xc04e36),-.88,0,0);add(magnet,new T.BoxGeometry(.33,1.56,.72),mat(0x347f9f),.88,0,0);
 add(coil,new T.CylinderGeometry(.34,.34,1.3,24),mat(0x889ba6,{metalness:.55}));
 const points=[[-.52,-.77,.02],[-.52,.77,.02],[.52,.77,.02],[.52,-.77,.02],[-.52,-.77,.02]].map(p=>new T.Vector3(...p));
 for(let i=0;i<4;i++){const a=points[i],b=points[i+1],d=b.clone().sub(a);const m=add(coil,new T.CylinderGeometry(.035,.035,d.length(),10),mat(0xbc6221,{metalness:.5}));m.position.copy(a.clone().add(b).multiplyScalar(.5));m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize())}
 add(shaft,new T.CylinderGeometry(.085,.085,3.6,20),mat(0xbfcbd0,{metalness:.8}));
 for(const start of [.10,Math.PI+.10])add(comm,new T.CylinderGeometry(.20,.20,.28,24,1,false,start,Math.PI-.20),mat(0xc67b32,{metalness:.45,side:T.DoubleSide}),0,-1.20,0);
 for(const x of [-.31,.31])add(brush,new T.BoxGeometry(.24,.25,.26),mat(0x3e4650),x,-1.20,0);
 const exploded={case:[0,2.5,0],magnet:[0,0,-1.8],rotor:[0,0,0],shaft:[-1.55,0,0],commutator:[0,-.75,0],brush:[0,-.75,1.5]};
 function draw(){if(dead)return;const r=(state.level===2?8.6:state.level===1?7.3:5.5)/zoom;camera.position.set(r*Math.cos(pitch)*Math.sin(yaw),r*Math.sin(pitch),r*Math.cos(pitch)*Math.cos(yaw));camera.lookAt(0,state.level?.4:0,0);rotating.rotation.y=angle;renderer.render(scene,camera)}
 function resize(){if(dead)return;const w=Math.max(1,host.clientWidth),h=Math.max(1,host.clientHeight);renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.5));renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();draw()}
 function update(s){state=s;angle=s.angle;for(const [id,g] of Object.entries(groups)){g.position.set(...(s.level===2?exploded[id]:[0,0,0]));if(s.level===1&&id==="case")g.position.y=2.5;g.traverse(o=>{if(o.material)o.material.emissive.setHex(s.selected===id?0x644209:0x000000)})}casing.material.opacity=s.level===0?.19:.36;draw()}
 function setAngle(a){angle=a;draw()}
 function move(action){if(action==="left")yaw-=.35;else if(action==="right")yaw+=.35;else if(action==="up")pitch=Math.min(1.45,pitch+.28);else if(action==="down")pitch=Math.max(-1.45,pitch-.28);else if(action==="end"){pitch=1.52;yaw=0}else if(action==="side"){pitch=0;yaw=Math.PI/2}else if(action==="in")zoom=Math.min(1.5,zoom*1.12);else if(action==="out")zoom=Math.max(.65,zoom/1.12);else{yaw=.8;pitch=.3;zoom=1}draw()}
 let pointer=null;canvas.addEventListener("pointerdown",e=>{if(!e.isPrimary||e.button!==0)return;pointer={id:e.pointerId,x:e.clientX};canvas.setPointerCapture?.(e.pointerId)});
 canvas.addEventListener("pointermove",e=>{if(pointer?.id!==e.pointerId)return;yaw+=(e.clientX-pointer.x)*.009;pointer.x=e.clientX;draw()});
 const release=e=>{if(pointer?.id===e.pointerId)pointer=null};for(const e of ["pointerup","pointercancel","lostpointercapture"])canvas.addEventListener(e,release);
 const loss=e=>{e.preventDefault();onLoss()};canvas.addEventListener("webglcontextlost",loss);
 const ro=new ResizeObserver(resize);ro.observe(host);resize();
 return {update,setAngle,move,dispose(){if(dead)return;dead=true;ro.disconnect();canvas.removeEventListener("webglcontextlost",loss);root.traverse(o=>{o.geometry?.dispose();o.material?.dispose()});renderer.dispose();renderer.forceContextLoss();canvas.remove()}};
}
