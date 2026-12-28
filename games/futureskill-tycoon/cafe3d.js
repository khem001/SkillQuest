
/* Original Dream Café scene. Real WebGL geometry; no borrowed game assets. */
(function(){
"use strict";
const host=document.getElementById("cafe3d"), T=window.THREE;
if(!host||!T){if(host)host.dataset.error="renderer unavailable";return}
try{
const renderer=new T.WebGLRenderer({antialias:true,alpha:false,powerPreference:"high-performance"});
renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.6));renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.28;
const scene=new T.Scene();scene.background=new T.Color("#e9dfed");scene.fog=new T.Fog("#e9dfed",27,55);
const camera=new T.OrthographicCamera(-8,8,6,-6,.1,80);let angle=.74,zoom=1,target=new T.Vector3(0,1.15,0);
const mats={};function mat(c,r=.8,m=0){let key=c+"-"+r+"-"+m;return mats[key]||(mats[key]=new T.MeshStandardMaterial({color:c,roughness:r,metalness:m}))}
const root=new T.Group();scene.add(root);
const palette={wood:"#bc8258",woodLight:"#e7ba86",cream:"#fff0d6",lav:"#b6a0d9",sage:"#8eac83",dark:"#624a49",pink:"#e5a19a",metal:"#cbc8d8"};
const geoCache=new Map();function cached(key,fn){if(!geoCache.has(key))geoCache.set(key,fn());return geoCache.get(key)}
function mesh(g,m,x,y,z,p=root){const o=new T.Mesh(g,typeof m==="string"?mat(m):m);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;p.add(o);return o}
function box(w,h,d,c,x,y,z,p=root){return mesh(cached("b"+[w,h,d],()=>new T.BoxGeometry(w,h,d)),c,x,y,z,p)}
function rounded(w,h,d,r,c,x,y,z,p=root){r=Math.min(r,w*.48,h*.48,d*.48);const key="r"+[w,h,d,r];const g=cached(key,()=>{const s=new T.Shape(),a=w/2-r,b=h/2-r,rr=r*.55; s.moveTo(-a+rr,-b);s.lineTo(a-rr,-b);s.quadraticCurveTo(a,-b,a,-b+rr);s.lineTo(a,b-rr);s.quadraticCurveTo(a,b,a-rr,b);s.lineTo(-a+rr,b);s.quadraticCurveTo(-a,b,-a,b-rr);s.lineTo(-a,-b+rr);s.quadraticCurveTo(-a,-b,-a+rr,-b);const g=new T.ExtrudeGeometry(s,{depth:Math.max(.004,d-2*r),bevelEnabled:true,bevelThickness:r,bevelSize:r,bevelSegments:3,steps:1,curveSegments:4});g.center();return g});return mesh(g,c,x,y,z,p)}
function ball(rx,ry,rz,c,x,y,z,p=root){const o=mesh(cached("sphere",()=>new T.SphereGeometry(1,20,14)),c,x,y,z,p);o.scale.set(rx,ry,rz);return o}
function cyl(rt,rb,h,c,x,y,z,p=root,n=24){return mesh(cached("c"+[rt,rb,h,n],()=>new T.CylinderGeometry(rt,rb,h,n)),c,x,y,z,p)}
function tor(r,t,c,x,y,z,p=root){return mesh(cached("t"+[r,t],()=>new T.TorusGeometry(r,t,8,24)),c,x,y,z,p)}
function group(x,y,z,p=root){const g=new T.Group();g.position.set(x,y,z);p.add(g);return g}
function line(points,c,r,p=root){const curve=new T.CatmullRomCurve3(points.map(v=>new T.Vector3(...v)));return mesh(new T.TubeGeometry(curve,16,r,7,false),c,0,0,0,p)}
function textPlane(text,w,h,fg,bg,x,y,z,p=root){const c=document.createElement("canvas");c.width=768;c.height=256;const q=c.getContext("2d");q.fillStyle=bg;q.fillRect(0,0,768,256);q.fillStyle=fg;q.textAlign="center";q.textBaseline="middle";q.font="bold 74px Georgia";q.fillText(text,384,125,700);const tx=new T.CanvasTexture(c);tx.colorSpace=T.SRGBColorSpace;const o=mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tx}),x,y,z,p);o.castShadow=false;return o}
scene.add(new T.HemisphereLight("#fff5e3","#b6a2cb",2.1));const sun=new T.DirectionalLight("#ffe2ad",3.0);sun.position.set(-4,10,6);sun.castShadow=true;sun.shadow.mapSize.set(1536,1536);Object.assign(sun.shadow.camera,{left:-10,right:10,top:10,bottom:-10,near:.5,far:28});sun.shadow.normalBias=.025;sun.shadow.bias=-.00015;sun.shadow.radius=3;scene.add(sun);
const fill=new T.DirectionalLight("#d5c9ff",1.15);fill.position.set(7,5,-5);scene.add(fill);
const base=rounded(11.5,.48,9.5,.2,"#b69fba",0,-.3,0);rounded(11.25,.22,9.25,.09,"#f1d5aa",0,-.02,0);
for(let row=0;row<18;row++){const z=-4.42+row*.52;for(let i=0;i<5;i++){const x=-4.48+i*2.24;box(2.21,.045,.494,["#e6b77e","#edc48f","#eac08a","#f1ca99","#e3b17c"][(i*3+row*7)%5],x,.115,z)}}
const floorShadow=mesh(new T.PlaneGeometry(100,100),new T.ShadowMaterial({opacity:.16}),0,-.55,0,scene);floorShadow.rotation.x=-Math.PI/2;floorShadow.castShadow=false;
// Back wall with arch-like feature, panels and awning.
rounded(11.25,3.9,.24,.09,"#f6dfbe",0,2,-4.48);rounded(.23,3.9,9.05,.07,"#f1e6da",-5.48,2,0);
for(let i=0;i<11;i++)box(.035,.96,.028,"#caa386",-5+i, .61,-4.326);
box(11.1,.17,.14,"#b98159",0,1.12,-4.28);box(11.1,.18,.16,"#b98159",0,.22,-4.28);
for(let i=0;i<9;i++)box(.035,.95,.035,"#d6bba4",-5.32,.60,-4+i);
box(.12,.17,8.9,"#c29a83",-5.29,1.12,0);
function archWindow(x,z,rot){const g=group(x,2.3,z);g.rotation.y=rot;
const shape=new T.Shape();shape.moveTo(-.94,-1.03);shape.lineTo(.94,-1.03);shape.lineTo(.94,.2);shape.absarc(0,.2,.94,0,Math.PI,false);shape.lineTo(-.94,-1.03);
const pane=mesh(new T.ShapeGeometry(shape,24),new T.MeshStandardMaterial({color:"#b9d7c9",roughness:.4,emissive:"#b8e5c8",emissiveIntensity:.32}),0,0,.05,g);pane.castShadow=false;
const framePts=[[-.98,-1.06,.12],[-.98,.2,.12],[-.87,.65,.12],[-.52,1.02,.12],[0,1.18,.12],[.52,1.02,.12],[.87,.65,.12],[.98,.2,.12],[.98,-1.06,.12]];line(framePts,"#956548",.07,g);box(2.02,.12,.19,"#956548",0,-1.04,.12,g);box(.085,2.15,.12,"#a77853",0,.02,.13,g);box(1.92,.085,.13,"#a77853",0,-.15,.13,g);rounded(2.17,.12,.38,.045,"#cb9c71",0,-1.12,.19,g);
for(let j=0;j<6;j++){const xx=-.75+j*.28;ball(.12,.19,.03,["#a2c395","#8ab295","#c6d9a0"][j%3],xx,-.72+(j%2)*.13,.09,g)}
}
archWindow(-3.7,-4.31,0);archWindow(-1.25,-4.31,0);archWindow(-5.31,-.3,Math.PI/2);archWindow(-5.31,2.4,Math.PI/2);
// Main counter and inset detailing.
const counter=group(2.4,0,-2.05);
rounded(5.1,1.12,1.48,.12,"#b48260",0,.72,0,counter);rounded(5.28,.18,1.65,.08,"#f9e9ce",0,1.34,0,counter);
for(let i=0;i<17;i++)rounded(.105,.88,.055,.02,"#d6a679",-2.34+i*.292,.73,.76,counter);
rounded(4.85,.11,.1,.03,"#92654c",0,.25,.79,counter);
textPlane("DREAM CAFÉ",2.45,.48,"#fff0d3","#79553f",.1,.87,.812,counter);
const machine=group(.4,1.43,-.03,counter);
rounded(1.4,.78,.86,.12,"#ab92d1",0,.4,0,machine);rounded(1.5,.15,.99,.065,"#e1cbe8",0,.83,0,machine);rounded(1.36,.14,.86,.055,"#737278",0,.09,.13,machine);
rounded(1.16,.43,.055,.035,"#4a4248",0,.4,.46,machine);rounded(.7,.12,.13,.025,"#c9c7d0",0,.25,.51,machine);
for(const x of [-.34,.34]){cyl(.085,.085,.14,"#c3bfc7",x,.4,.5,machine);box(.3,.065,.07,"#725454",x+.16,.35,.57,machine);cyl(.06,.055,.2,"#c0bdc5",x,.21,.48,machine)}
for(const x of [-.45,-.15,.15,.45])ball(.045,.045,.02,"#ffe7b3",x,.65,.47,machine);
function cup(x,y,z,p=root,color="#fff1d8",drink="#95633f"){const g=group(x,y,z,p);cyl(.19,.19,.035,"#f6e5ce",0,.018,0,g);cyl(.125,.095,.18,color,0,.12,0,g);cyl(.108,.108,.012,drink,0,.218,0,g);const h=tor(.067,.022,color,.139,.13,0,g);h.rotation.y=0;ball(.044,.005,.057,"#f8e3b7",0,.227,0,g);return g}
cup(-.29,.91,0,machine);cup(.29,.91,0,machine);
const grinder=group(1.5,1.45,-.09,counter);rounded(.42,.52,.4,.08,"#68736e",0,.28,0,grinder);cyl(.16,.2,.35,"#a27e66",0,.72,0,grinder);cyl(.18,.18,.05,"#70534d",0,.91,0,grinder);cup(.17,0,.32,grinder);
// Pastry showcase: transparent case, layered cakes and croissants.
const pastry=group(-1.52,1.44,.03,counter);rounded(1.48,.12,.94,.045,"#ad8b78",0,.05,0,pastry);
const glass=new T.MeshPhysicalMaterial({color:"#e4f4ff",transparent:true,opacity:.17,roughness:.1,depthWrite:false,side:T.DoubleSide});
const glassBox=rounded(1.45,.85,.9,.09,glass,0,.48,0,pastry);glassBox.castShadow=false;
for(const y of [.13,.49]){box(1.39,.035,.83,"#e7d7bf",0,y,0,pastry);for(let i=0;i<3;i++){const x=-.43+i*.43;if((i+(y>.2?1:0))%2===0){rounded(.32,.14,.29,.04,"#e3a25a",x,y+.09,.08,pastry);for(let k=0;k<3;k++)ball(.065,.083,.1,"#f4be73",x-.1+k*.1,y+.14,.08,pastry)}else{box(.27,.06,.28,"#d7a375",x,y+.05,.05,pastry);box(.27,.075,.28,"#f5e2c9",x,y+.12,.05,pastry);box(.27,.05,.28,"#e8a4a7",x,y+.18,.05,pastry);ball(.05,.065,.05,"#c8646b",x,y+.25,.05,pastry)}}}
const register=group(2.07,1.44,.1,counter);rounded(.62,.12,.5,.045,"#8a796d",0,.08,0,register);const screen=rounded(.52,.38,.09,.045,"#594d62",0,.39,-.03,register);screen.rotation.x=-.18;const panel=box(.4,.26,.014,"#a7c3b1",0,.4,.025,register);panel.rotation.x=-.18;
// Shelves and menu board.
rounded(3.9,1.45,.12,.07,"#9a6a4b",2.6,2.94,-4.25);rounded(3.65,1.22,.07,.04,"#4a5550",2.6,2.94,-4.16);textPlane("DREAM CAFÉ",2.9,.48,"#f6e6c2","#4a5550",2.6,3.28,-4.105);
for(let i=0;i<4;i++){box(1.5-i*.12,.027,.012,"#efe3c6",2.13,2.96-i*.17,-4.105);box(.48,.027,.012,"#efe3c6",3.75,2.96-i*.17,-4.105)}
for(const y of [1.83,2.27]){rounded(3.5,.11,.5,.045,"#bb8d63",2.6,y,-3.99);for(let j=0;j<7;j++){const x=1.18+j*.46;if(j%3===0){cyl(.13,.12,.29,"#d8b897",x,y+.21,-3.98);cyl(.14,.14,.045,"#8d694c",x,y+.38,-3.98)}else{cyl(.105,.08,.18,["#f9e5cc","#c9b2df","#a7bca0"][j%3],x,y+.16,-3.98)}}}
function plant(x,y,z,scale=1,p=root){const g=group(x,y,z,p);g.scale.setScalar(scale);cyl(.25,.19,.35,"#e7c4ae",0,.19,0,g);cyl(.235,.235,.045,"#a68c71",0,.38,0,g);for(let i=0;i<7;i++){const a=i*2.399,ex=Math.cos(a)*(.2+(i%3)*.09),ez=Math.sin(a)*(.2+(i%3)*.09),ey=.65+(i%4)*.09;line([[0,.35,0],[ex*.4,.57,ez*.4],[ex,ey,ez]],"#638461",.022,g);const l=ball(.13,.22,.055,["#71986d","#9ab684","#658e71"][i%3],ex,ey,ez,g);l.rotation.z=-Math.cos(a)*.7;l.rotation.y=a;}return g}
plant(-4.78,.15,-3.7,1.15);plant(4.68,.15,-3.62,1.2);plant(-4.8,.15,3.65,1.35);plant(4.65,.15,3.77,.95);plant(4.1,2.32,-3.98,.6);
function flower(x,y,z,p){const g=group(x,y,z,p);cyl(.09,.07,.2,"#e9d6ed",0,.1,0,g);for(let i=0;i<3;i++){const a=i*2.1,xx=Math.cos(a)*.09,zz=Math.sin(a)*.09;line([[0,.18,0],[xx,.32+i*.035,zz]],"#77916c",.012,g);for(let j=0;j<5;j++)ball(.043,.03,.04,["#dfa6b3","#c4a8dd","#f5d38f"][i],xx+Math.cos(j*1.26)*.05,.35+i*.035,zz+Math.sin(j*1.26)*.05,g);ball(.035,.035,.035,"#f9e1a9",xx,.36+i*.035,zz,g)}}
function chair(x,z,rot,c,p=root){const g=group(x,.12,z,p);g.rotation.y=rot;for(const a of [-1,1])for(const b of [-1,1]){const leg=cyl(.043,.06,.39,"#a97a57",a*.23,.21,b*.22,g);leg.rotation.z=a*.08}rounded(.72,.19,.7,.085,c,0,.48,0,g);rounded(.73,.62,.19,.09,c,0,.82,-.29,g);rounded(.56,.4,.065,.03,"#d9c5e9",0,.85,-.18,g);return g}
function table(x,z,p=root){const g=group(x,.14,z,p);cyl(.13,.18,.74,"#a67b59",0,.39,0,g);cyl(.42,.46,.09,"#b88d63",0,.07,0,g);cyl(.75,.74,.13,"#e6b67f",0,.82,0,g,40);cyl(.73,.73,.025,"#f1c994",0,.895,0,g,40);flower(.23,.92,-.14,g);cup(-.23,.92,.14,g);return g}
const rug=cyl(2.35,2.35,.028,"#d4b9d9",-2.3,.151,1.45,root,64);rug.castShadow=false;
const rugRing=tor(2.12,.027,"#f3e4dc",-2.3,.173,1.45);rugRing.rotation.x=-Math.PI/2;
table(-2.8,1.65);chair(-3.88,1.65,Math.PI/2,"#bda6d8");chair(-1.72,1.65,-Math.PI/2,"#bda6d8");
table(2.65,2.48);chair(1.55,2.48,Math.PI/2,"#d3acbe");chair(3.75,2.48,-Math.PI/2,"#d3acbe");
const extra=group(-2.7,0,-1.05);table(0,0,extra);chair(-1.03,0,Math.PI/2,"#a7bd9d",extra);chair(1.03,0,-Math.PI/2,"#a7bd9d",extra);
const bench=group(-4.67,0,-2.28);rounded(.93,.41,2.1,.13,"#c4a9d8",0,.4,0,bench);rounded(.25,.8,2.1,.1,"#aa90c9",-.43,.73,0,bench);for(const z of [-.6,.6])rounded(.76,.16,.96,.07,"#d5c0e6",.04,.65,z,bench);
rounded(.23,.36,.38,.09,"#e9d19b",-.18,.94,.55,bench);
function lamp(x,z){const g=group(x,3.56,z);cyl(.035,.035,.5,"#775c4b",0,.32,0,g);cyl(.18,.41,.32,"#dfac65",0,-.08,0,g);const glow=ball(.29,.07,.29,new T.MeshStandardMaterial({color:"#fff2bf",emissive:"#ffd59a",emissiveIntensity:1.6}),0,-.23,0,g);glow.castShadow=false;return g}
lamp(.6,-2);lamp(3.8,-2);lamp(-2.7,1.65);
const decor=group(0,0,0);const sign=textPlane("OPEN",1.02,.38,"#fff2dc","#658c72",-4.0,1.85,-3.98,decor);
const fairy=group(0,0,0);line([[-5.1,3.56,-4.05],[-2.6,3.15,-4.03],[0,3.48,-4.03],[2.6,3.15,-4.03],[5.1,3.56,-4.03]],"#896b63",.022,fairy);for(let i=0;i<13;i++){const x=-5+i*.83,yy=3.5-.34*Math.abs(Math.sin(x*Math.PI/5));ball(.075,.095,.075,new T.MeshStandardMaterial({color:"#fff0ad",emissive:"#ffe09b",emissiveIntensity:1.4}),x,yy,-3.99,fairy)}
// Chibi figures: sculpted rounded body, layered hair, apron straps, ears, nose, smile and cheek blush.
function person(x,z,rot,style){const g=group(x,.15,z);g.rotation.y=rot;const skin=style.skin||"#f0c4a5",hair=style.hair||"#76503f",shirt=style.shirt||"#b6a1d8";const feet=[];for(const a of [-1,1]){const leg=group(a*.13,.12,0,g);ball(.095,.18,.09,skin,0,.18,0,leg);rounded(.22,.15,.33,.07,"#6f5050",0,.04,.055,leg);feet.push(leg)}
const body=group(0,.43,0,g);ball(.28,.34,.20,shirt,0,.31,0,body);
if(style.apron){rounded(.4,.43,.12,.06,"#9a7058",0,.24,.16,body);for(const a of [-1,1])rounded(.065,.34,.055,.02,"#9a7058",a*.125,.49,.165,body);rounded(.20,.13,.045,.02,"#b28b6e",0,.13,.239,body)}
const arms=[];for(const a of [-1,1]){const arm=group(a*.25,.5,0,body);ball(.105,.16,.10,shirt,0,-.06,0,arm);ball(.083,.17,.085,skin,0,-.24,.035,arm);ball(.10,.105,.09,skin,0,-.37,.055,arm);arm.rotation.z=a*.25;arms.push(arm)}
cyl(.085,.095,.12,skin,0,.69,0,body);
const head=group(0,.99,0,g);ball(.36,.34,.32,skin,0,.13,0,head);for(const a of [-1,1]){ball(.09,.11,.075,skin,a*.33,.13,0,head);ball(.047,.06,.02,"#e8a995",a*.34,.13,.06,head)}
ball(.376,.30,.329,hair,0,.25,-.035,head);ball(.326,.26,.302,skin,0,.10,.057,head);
for(let i=0;i<5;i++){const a=-.95+i*.42;const b=ball(.13,.18,.17,hair,Math.sin(a)*.27,.29+Math.cos(a)*.09,.17,head);b.rotation.z=-a*.68}
for(const a of [-1,1]){const b=ball(.09,.17,.14,hair,a*.29,.14,.09,head);b.rotation.z=-a*.17;ball(.035,.053,.021,"#48343c",a*.105,.12,.338,head);ball(.009,.012,.009,"#fff8ee",a*.105-.01,.137,.356,head);ball(.046,.022,.012,"#df9897",a*.19,.051,.311,head)}
ball(.037,.038,.029,"#e4ab8c",0,.074,.359,head);line([[-.053,.018,.341],[0,.002,.352],[.053,.018,.341]],"#92575b",.011,head);
if(style.bun){ball(.205,.19,.195,hair,.02,.47,-.14,head);ball(.13,.07,.09,"#e8c47d",-.10,.43,-.005,head);ball(.13,.07,.09,"#e8c47d",.12,.43,-.005,head)}
if(style.hat){ball(.38,.15,.34,style.hat,0,.40,-.015,head);ball(.25,.045,.17,style.hat,0,.36,.22,head)}
if(style.glasses){for(const a of [-1,1]){tor(.087,.012,"#654b54",a*.115,.12,.35,head)}box(.065,.014,.02,"#654b54",0,.12,.35,head)}
return {g,body,head,arms,feet}}
const owner=person(-.25,.38,.62,{hair:"#80563d",shirt:"#f3e3cc",apron:true,bun:true});
const barista=person(1.84,-3.26,.15,{hair:"#594743",shirt:"#e3d5c8",apron:true,hat:"#ad92d0"});
const guest=person(.2,1.25,2.92,{hair:"#8b6a9b",shirt:"#d3acdf",hat:"#f3dbb5"});
const guest2=person(-3.85,1.65,Math.PI/2,{hair:"#75523f",shirt:"#94ac8b",glasses:true});
const guest3=person(3.72,2.48,-Math.PI/2,{hair:"#b08163",shirt:"#e4b5a2",bun:true});
guest2.g.position.y=.43;guest3.g.position.y=.43;
const steam=[];for(let i=0;i<5;i++){const puff=ball(.045,.065,.045,new T.MeshBasicMaterial({color:"#fff8eb",transparent:true,opacity:.35,depthWrite:false}),2.1,2.1,-1.6);puff.castShadow=false;steam.push(puff)}
const changes={extra,decor,fairy,barista:barista.g,pastry};let progress={owned:[],served:0,level:1},servingUntil=0,reduce=matchMedia("(prefers-reduced-motion: reduce)").matches;
function sync(s){progress=s||progress;const own=new Set(progress.owned||[]);extra.visible=own.has("table");decor.visible=own.has("sign");fairy.visible=own.has("lights");barista.g.visible=true;pastry.scale.setScalar(own.has("menu")?1.05:.94);machine.children[0].material=mat(own.has("machine")?"#8f78be":"#ab92d1");guest3.g.visible=(progress.level||1)>=2;guest2.g.visible=true}
function served(){servingUntil=performance.now()+950}
function size(){const w=host.clientWidth||640,h=host.clientHeight||470;renderer.setSize(w,h,false);const aspect=w/h;const half=Math.max(5.8,7.6/aspect)/zoom;camera.left=-half*aspect;camera.right=half*aspect;camera.top=half;camera.bottom=-half;camera.updateProjectionMatrix();camera.position.set(Math.sin(angle)*16,11,Math.cos(angle)*16);camera.lookAt(target)}
renderer.domElement.setAttribute("aria-label","ร้าน Dream Café สามมิติ");host.appendChild(renderer.domElement);
new ResizeObserver(size).observe(host);size();
document.getElementById("cameraLeft").onclick=()=>{angle=Math.max(.32,angle-.16);size()};
document.getElementById("cameraRight").onclick=()=>{angle=Math.min(1.15,angle+.16);size()};
document.getElementById("cameraZoom").onclick=()=>{zoom=zoom===1?1.23:1;size()};
let last=0,frameCount=0;function draw(now){requestAnimationFrame(draw);if(document.hidden||now-last<25)return;last=now;const t=now*.001;const active=now<servingUntil;
if(!reduce){owner.head.rotation.z=Math.sin(t*1.5)*.04;owner.arms[1].rotation.x=active?-.95:Math.sin(t*1.7)*.08;owner.body.position.y=.43+Math.sin(t*2)*.018;barista.arms[0].rotation.x=-.38+Math.sin(t*2.2)*.22;guest.head.rotation.y=Math.sin(t*.8)*.12;guest.body.position.y=.43+Math.sin(t*2.7)*.015;guest.g.position.x=.22+Math.sin(t*.8)*.05;guest.arms[0].rotation.x=active?-.7:0;guest2.head.rotation.z=Math.sin(t*.8)*.04;guest3.head.rotation.z=-Math.sin(t*.9)*.04;for(let i=0;i<steam.length;i++){const f=(t*.6+i*.2)%1;steam[i].position.set(2.8+Math.sin(f*3+i)*.05,2.05+f*.55,-1.7);steam[i].material.opacity=.3*(1-f)}}
renderer.render(scene,camera);if(frameCount++===0){host.dataset.ready="true";host.closest(".scene").classList.add("webgl-ready");document.getElementById("visualStatus").textContent="3D · Dream Café";window.cafeVisual={sync,served};if(window.cafeVisualState)sync(window.cafeVisualState)}}
sync(progress);requestAnimationFrame(draw);
renderer.domElement.addEventListener("webglcontextlost",e=>{e.preventDefault();host.closest(".scene").classList.remove("webgl-ready");host.dataset.ready="false";document.getElementById("visualStatus").textContent="2D · โหมดสำรอง"});
}catch(e){host.dataset.error=String(e);console.warn("Cafe 3D fallback",e)}
})();
