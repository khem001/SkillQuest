
/* Original Dream Café scene. Real WebGL geometry; no borrowed game assets. */
(function(){
"use strict";
const host=document.getElementById("cafe3d"), T=window.THREE;
if(!host||!T){if(host)host.dataset.error="renderer unavailable";return}
try{
const renderer=new T.WebGLRenderer({antialias:true,alpha:false,powerPreference:"high-performance"});
renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.6));renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.10;
const scene=new T.Scene();scene.background=new T.Color("#e9dfed");scene.fog=new T.Fog("#e9dfed",27,55);
const camera=new T.OrthographicCamera(-8,8,6,-6,.1,80);let angle=.68,zoom=1,target=new T.Vector3(0,1.36,.15);
const mats={};function mat(c,r=.8,m=0){let key=c+"-"+r+"-"+m;return mats[key]||(mats[key]=new T.MeshStandardMaterial({color:c,roughness:r,metalness:m}))}
const root=new T.Group();scene.add(root);
const palette={wood:"#bc8258",woodLight:"#e7ba86",cream:"#fff0d6",lav:"#b6a0d9",sage:"#8eac83",dark:"#624a49",pink:"#e5a19a",metal:"#cbc8d8"};
// Canvas-authored material maps, tiled on original meshes.
function texture(kind){const c=document.createElement("canvas");c.width=c.height=256;const q=c.getContext("2d");let seed=937;const rand=()=>{seed=(1664525*seed+1013904223)>>>0;return seed/4294967296};
q.fillStyle="#ffffff";q.fillRect(0,0,256,256);
if(kind==="wood"){for(let i=0;i<430;i++){const y=rand()*256,x=rand()*256; q.strokeStyle="rgba(108,76,52,"+(.018+rand()*.07)+")";q.lineWidth=.4+rand()*1.8;q.beginPath();q.moveTo(x,y);q.bezierCurveTo(x+40,y+rand()*5-2,x+85,y+rand()*4,x+180,y);q.stroke()}for(let j=0;j<3;j++){const x=rand()*256,y=rand()*256;for(let k=0;k<4;k++){q.strokeStyle="rgba(124,88,55,.04)";q.beginPath();q.ellipse(x,y,12+k*5,2+k*2,0,0,Math.PI*2);q.stroke()}}}
else if(kind==="linen"){for(let i=0;i<256;i+=3){q.fillStyle="rgba(98,66,83,.035)";q.fillRect(i,0,1,256);q.fillRect(0,i,256,1)}}
else if(kind==="shadow"){q.clearRect(0,0,256,256);const g=q.createRadialGradient(128,128,12,128,128,125);g.addColorStop(0,"rgba(65,37,40,.35)");g.addColorStop(.45,"rgba(65,37,40,.18)");g.addColorStop(1,"rgba(65,37,40,0)");q.fillStyle=g;q.fillRect(0,0,256,256)}
const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());return t}
const woodTex=texture("wood"),linenTex=texture("linen"),shadowTex=texture("shadow");
function tinted(c,kind="wood"){const key=c+kind;return mats[key]||(mats[key]=new T.MeshStandardMaterial({color:c,roughness:.8,map:kind==="wood"?woodTex:linenTex}))}
const geoCache=new Map();function cached(key,fn){if(!geoCache.has(key))geoCache.set(key,fn());return geoCache.get(key)}
function mesh(g,m,x,y,z,p=root){const o=new T.Mesh(g,typeof m==="string"?mat(m):m&&m.isColor?mat("#"+m.getHexString()):m);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;p.add(o);return o}
function box(w,h,d,c,x,y,z,p=root){return mesh(cached("b"+[w,h,d],()=>new T.BoxGeometry(w,h,d)),c,x,y,z,p)}
function rounded(w,h,d,r,c,x,y,z,p=root){r=Math.min(r,w*.48,h*.48,d*.48);const key="r"+[w,h,d,r];const g=cached(key,()=>{const s=new T.Shape(),a=w/2-r,b=h/2-r,rr=r*.55; s.moveTo(-a+rr,-b);s.lineTo(a-rr,-b);s.quadraticCurveTo(a,-b,a,-b+rr);s.lineTo(a,b-rr);s.quadraticCurveTo(a,b,a-rr,b);s.lineTo(-a+rr,b);s.quadraticCurveTo(-a,b,-a,b-rr);s.lineTo(-a,-b+rr);s.quadraticCurveTo(-a,-b,-a+rr,-b);const g=new T.ExtrudeGeometry(s,{depth:Math.max(.004,d-2*r),bevelEnabled:true,bevelThickness:r,bevelSize:r,bevelSegments:3,steps:1,curveSegments:4});g.center();return g});return mesh(g,c,x,y,z,p)}
function ball(rx,ry,rz,c,x,y,z,p=root){const o=mesh(cached("sphere",()=>new T.SphereGeometry(1,20,14)),c,x,y,z,p);o.scale.set(rx,ry,rz);return o}
function cyl(rt,rb,h,c,x,y,z,p=root,n=24){return mesh(cached("c"+[rt,rb,h,n],()=>new T.CylinderGeometry(rt,rb,h,n)),c,x,y,z,p)}
function tor(r,t,c,x,y,z,p=root){return mesh(cached("t"+[r,t],()=>new T.TorusGeometry(r,t,8,24)),c,x,y,z,p)}
function contact(x,z,rx,rz,p=root,y=.18){const o=mesh(cached("contact",()=>new T.PlaneGeometry(1,1)),new T.MeshBasicMaterial({map:shadowTex,transparent:true,depthWrite:false,opacity:.72}),x,y,z,p);o.rotation.x=-Math.PI/2;o.scale.set(rx,rz,1);o.castShadow=false;o.receiveShadow=false;return o}
function group(x,y,z,p=root){const g=new T.Group();g.position.set(x,y,z);p.add(g);return g}
function line(points,c,r,p=root){const curve=new T.CatmullRomCurve3(points.map(v=>new T.Vector3(...v)));return mesh(new T.TubeGeometry(curve,16,r,7,false),c,0,0,0,p)}
function textPlane(text,w,h,fg,bg,x,y,z,p=root){const c=document.createElement("canvas");c.width=768;c.height=256;const q=c.getContext("2d");q.fillStyle=bg;q.fillRect(0,0,768,256);q.fillStyle=fg;q.textAlign="center";q.textBaseline="middle";q.font="bold 74px Georgia";q.fillText(text,384,125,700);const tx=new T.CanvasTexture(c);tx.colorSpace=T.SRGBColorSpace;const o=mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tx}),x,y,z,p);o.castShadow=false;return o}
scene.add(new T.HemisphereLight("#fff5e6","#9b809f",1.65));const sun=new T.DirectionalLight("#ffe0ae",2.6);sun.position.set(-4,10,6);sun.castShadow=true;sun.shadow.mapSize.set(innerWidth<650?768:1536,innerWidth<650?768:1536);Object.assign(sun.shadow.camera,{left:-10,right:10,top:10,bottom:-10,near:.5,far:28});sun.shadow.normalBias=.025;sun.shadow.bias=-.00015;sun.shadow.radius=3;scene.add(sun);
const fill=new T.DirectionalLight("#d5c9ff",.85);fill.position.set(7,5,-5);scene.add(fill);
const base=rounded(11.5,.48,9.5,.2,"#b69fba",0,-.3,0);rounded(11.25,.22,9.25,.09,"#f1d5aa",0,-.02,0);
for(let row=0;row<18;row++){const z=-4.42+row*.52;for(let i=0;i<5;i++){const x=-4.48+i*2.24;box(2.21,.045,.494,tinted(["#d8a26d","#dfad78","#d9a671","#e5b985","#d29d69"][(i*3+row*7)%5]),x,.115,z)}}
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
rounded(5.1,1.12,1.48,.12,tinted("#b17a51"),0,.72,0,counter);rounded(5.28,.18,1.65,.08,tinted("#f3dfbe"),0,1.34,0,counter);
for(let i=0;i<17;i++)rounded(.105,.88,.055,.02,tinted("#d1a071"),-2.34+i*.292,.73,.76,counter);
rounded(4.85,.11,.1,.03,"#92654c",0,.25,.79,counter);
textPlane("DREAM CAFÉ",2.45,.48,"#fff0d3","#79553f",.1,.87,.812,counter);
const machine=group(.4,1.43,-.03,counter);
rounded(1.4,.78,.86,.12,"#ab92d1",0,.4,0,machine);rounded(1.5,.15,.99,.065,"#e1cbe8",0,.83,0,machine);rounded(1.36,.14,.86,.055,"#737278",0,.09,.13,machine);
rounded(1.16,.43,.055,.035,"#4a4248",0,.4,.46,machine);rounded(.7,.12,.13,.025,"#c9c7d0",0,.25,.51,machine);
for(const x of [-.34,.34]){cyl(.085,.085,.14,"#c3bfc7",x,.4,.5,machine);box(.3,.065,.07,"#725454",x+.16,.35,.57,machine);cyl(.06,.055,.2,"#c0bdc5",x,.21,.48,machine)}
for(const x of [-.45,-.15,.15,.45]){ball(.053,.053,.025,"#d5bde3",x,.65,.47,machine);ball(.025,.025,.012,"#fff0bd",x,.65,.491,machine)}
for(const x of [-.62,.62]){rounded(.07,.54,.05,.018,"#e4d1e9",x,.42,.44,machine);cyl(.11,.11,.08,"#7b607e",x,.015,.26,machine)}
for(let k=0;k<7;k++)box(.018,.025,.29,"#b5a5ba",-.3+k*.1,.175,.53,machine);
const gauge=tor(.085,.013,"#e0cfb4",0,.56,.503,machine);ball(.075,.075,.011,"#f9eddb",0,.56,.498,machine);line([[0,.55,.515],[.034,.59,.515]],"#695a66",.008,machine);
function cup(x,y,z,p=root,color="#fff1d8",drink="#95633f"){const g=group(x,y,z,p);cyl(.19,.18,.034,"#f3dec4",0,.018,0,g);const rim=tor(.157,.015,color,0,.034,0,g);rim.rotation.x=Math.PI/2;const profile=[[.00,.045],[.075,.045],[.10,.058],[.117,.10],[.13,.18],[.13,.208],[.116,.21],[.112,.17],[.08,.066],[0,.066]].map(a=>new T.Vector2(...a));mesh(cached("cup-profile",()=>new T.LatheGeometry(profile,28)),color,0,0,0,g);cyl(.113,.113,.009,drink,0,.202,0,g);const handle=tor(.069,.019,color,.145,.125,0,g);handle.rotation.y=0;for(let j=0;j<3;j++){const leaf=ball(.029-j*.004,.004,.048-j*.005,"#f4e2bb",0,.209,.034-j*.028,g);leaf.rotation.y=(j%2?1:-1)*.25}line([[0,.211,-.057],[0,.211,.06]],"#f4e2bb",.006,g);return g}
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
function chair(x,z,rot,c,p=root){contact(x,z,1.0,1.0,p);const g=group(x,.12,z,p);g.rotation.y=rot;for(const a of [-1,1])for(const b of [-1,1]){const leg=cyl(.043,.06,.39,"#a97a57",a*.23,.21,b*.22,g);leg.rotation.z=a*.08}rounded(.75,.19,.72,.085,tinted(c,"linen"),0,.48,0,g);rounded(.76,.62,.2,.095,tinted(c,"linen"),0,.82,-.29,g);rounded(.58,.4,.08,.035,tinted("#d9c5e9","linen"),0,.85,-.18,g);for(const a of [-1,1]){rounded(.10,.28,.55,.048,tinted(c,"linen"),a*.34,.61,0,g);ball(.035,.035,.016,"#b39ac6",a*.14,.84,-.133,g)}return g}
function table(x,z,p=root){contact(x,z,1.65,1.55,p);const g=group(x,.14,z,p);cyl(.13,.18,.74,"#a67b59",0,.39,0,g);cyl(.42,.46,.09,"#b88d63",0,.07,0,g);cyl(.75,.74,.13,"#e6b67f",0,.82,0,g,40);cyl(.73,.73,.025,tinted("#edbb82"),0,.895,0,g,40);flower(.23,.92,-.14,g);cup(-.23,.92,.14,g);return g}
const rug=cyl(2.35,2.35,.028,tinted("#ceb4d6","linen"),-2.3,.151,1.45,root,64);rug.castShadow=false;
const rugRing=tor(2.12,.027,"#f3e4dc",-2.3,.173,1.45);rugRing.rotation.x=-Math.PI/2;
table(-2.8,1.65);chair(-3.88,1.65,Math.PI/2,"#bda6d8");chair(-1.72,1.65,-Math.PI/2,"#bda6d8");
table(2.65,2.48);chair(1.55,2.48,Math.PI/2,"#d3acbe");chair(3.75,2.48,-Math.PI/2,"#d3acbe");
const extra=group(-2.7,0,-1.05);table(0,0,extra);chair(-1.03,0,Math.PI/2,"#a7bd9d",extra);chair(1.03,0,-Math.PI/2,"#a7bd9d",extra);
const bench=group(-4.67,0,-2.28);rounded(.93,.41,2.1,.13,"#c4a9d8",0,.4,0,bench);rounded(.25,.8,2.1,.1,"#aa90c9",-.43,.73,0,bench);for(const z of [-.6,.6])rounded(.76,.16,.96,.07,"#d5c0e6",.04,.65,z,bench);
rounded(.23,.36,.38,.09,"#e9d19b",-.18,.94,.55,bench);
function lamp(x,z){const g=group(x,3.56,z);cyl(.035,.035,.5,"#775c4b",0,.32,0,g);cyl(.18,.41,.32,"#dfac65",0,-.08,0,g);const glow=ball(.29,.07,.29,new T.MeshStandardMaterial({color:"#fff2bf",emissive:"#ffd59a",emissiveIntensity:1.6}),0,-.23,0,g);glow.castShadow=false;return g}
lamp(.6,-2);lamp(3.8,-2);lamp(-2.7,1.65);
// Architectural and display details, intentionally arranged around the walkable aisle.
const shelfDisplay=group(-4.79,0,.65);rounded(.65,1.5,1.05,.07,tinted("#b58863"),0,.9,0,shelfDisplay);for(const y of [.43,.84,1.25])rounded(.75,.065,1.12,.024,tinted("#e0b080"),0,y,0,shelfDisplay);for(let i=0;i<5;i++){const z=-.37+i*.17;rounded(.22,.23,.13,.02,["#be9ed0","#d39b8e","#a5b58c","#e7c596","#8e9da9"][i],.25,.58,z,shelfDisplay)}plant(0,1.66,0,.67,shelfDisplay);cup(.2,.89,-.23,shelfDisplay);cup(.2,.89,.2,shelfDisplay,"#d2b8dd");
function picture(x,y,z,rot,label,col){const g=group(x,y,z);g.rotation.y=rot;rounded(.64,.78,.075,.04,tinted("#a97b59"),0,0,0,g);textPlane(label,.53,.66,"#80615b",col,0,0,.052,g)}
picture(-5.30,2.57,-2.65,Math.PI/2,"CAFÉ","#f3dcb7");picture(-.01,2.49,-4.28,0,"COZY","#d6b6db");
const vine=group(0,0,0);for(let k=0;k<3;k++){const x=-4.3+k*.36,z=-4.07;line([[x,3.88,z],[x+.14,3.55,z+.08],[x-.08,3.24,z+.10],[x+.09,3.02,z+.08]],"#6d8a63",.025,vine);for(let i=0;i<5;i++){const side=i%2?1:-1;const l=ball(.10,.17,.035,["#789a64","#8baa77","#5d865e"][i%3],x+side*.11,3.78-i*.15,z+.12,vine);l.rotation.z=side*.65}}
const cat=group(-4.47,.78,-2.81);ball(.22,.15,.27,"#efd7bd",0,.14,0,cat);ball(.16,.145,.16,"#f2dcc5",0,.18,.19,cat);for(const a of [-1,1]){const ear=mesh(cached("cat-ear",()=>new T.ConeGeometry(.065,.14,4)),"#e4bca5",a*.105,.31,.17,cat);ear.rotation.z=a*-.2;line([[a*.055-.028,.18,.334],[a*.055,.167,.34],[a*.055+.028,.18,.334]],"#9b7770",.007,cat)}ball(.022,.014,.016,"#b9817f",0,.145,.345,cat);line([[.16,.13,-.14],[.3,.16,-.04],[.23,.14,.19]],"#e6c7a8",.052,cat);
const coaster=group(0,.15,0);for(let i=0;i<3;i++){const x=.4+i*.28;box(.23,.012,.12,"#c99471",x,.01,3.95,coaster)}
contact(2.4,-2.05,5.6,2.1);contact(-4.6,-2.25,1.4,2.4);

const decor=group(0,0,0);const sign=textPlane("OPEN",1.02,.38,"#fff2dc","#658c72",-4.0,1.85,-3.98,decor);
const fairy=group(0,0,0);line([[-5.1,3.56,-4.05],[-2.6,3.15,-4.03],[0,3.48,-4.03],[2.6,3.15,-4.03],[5.1,3.56,-4.03]],"#896b63",.022,fairy);for(let i=0;i<13;i++){const x=-5+i*.83,yy=3.5-.34*Math.abs(Math.sin(x*Math.PI/5));ball(.075,.095,.075,new T.MeshStandardMaterial({color:"#fff0ad",emissive:"#ffe09b",emissiveIntensity:1.4}),x,yy,-3.99,fairy)}
// Chibi figures: sculpted rounded body, layered hair, apron straps, ears, nose, smile and cheek blush.
// Sculpted chibi parts. Variable-radius curved hair, custom cap surface, layered face details and articulated clothes.
function shade(c,k){const v=new T.Color(c);v.multiplyScalar(k);return v}
function sweep(points,radii,c,p,elliptic=1){const curve=new T.CatmullRomCurve3(points.map(v=>new T.Vector3(...v)));const steps=22,n=12,frames=curve.computeFrenetFrames(steps,false);const pos=[],idx=[];
for(let i=0;i<=steps;i++){const t=i/steps,center=curve.getPointAt(t);const nrm=frames.normals[i],bin=frames.binormals[i];const u=t*(radii.length-1),a=Math.min(radii.length-2,Math.floor(u)),r=T.MathUtils.lerp(radii[a],radii[a+1],u-a);for(let j=0;j<n;j++){const phi=j*Math.PI*2/n;const v=center.clone().addScaledVector(nrm,Math.cos(phi)*r).addScaledVector(bin,Math.sin(phi)*r*elliptic);pos.push(v.x,v.y,v.z);if(i<steps){const k=i*n+j,l=i*n+(j+1)%n;idx.push(k,l,k+n,l,l+n,k+n)}}}
const geo=new T.BufferGeometry();geo.setAttribute("position",new T.Float32BufferAttribute(pos,3));geo.setIndex(idx);geo.computeVertexNormals();return mesh(geo,c,0,0,0,p)}
function hairCap(hair,p){const pos=[],idx=[],nx=48,ny=20;for(let i=0;i<=ny;i++)for(let j=0;j<=nx;j++){const a=j/nx*Math.PI*2;const front=(1+Math.cos(a))/2;const end=2.08-.83*Math.pow(front,1.8)+.035*Math.cos(a*7);const theta=.008+i/ny*end;pos.push(.438*Math.sin(theta)*Math.sin(a),.14+.425*Math.cos(theta),-.028+.391*Math.sin(theta)*Math.cos(a));if(i<ny&&j<nx){const k=i*(nx+1)+j;idx.push(k,k+nx+1,k+1,k+1,k+nx+1,k+nx+2)}}const geo=new T.BufferGeometry();geo.setAttribute("position",new T.Float32BufferAttribute(pos,3));geo.setIndex(idx);geo.computeVertexNormals();return mesh(geo,new T.MeshStandardMaterial({color:hair,roughness:.68,side:T.DoubleSide}),0,0,0,p)}
function person(x,z,rot,style){const g=group(x,.15,z);g.rotation.y=rot;g.scale.setScalar(style.scale||1.15);const skin=style.skin||"#efbd9d",hair=style.hair||"#7d533c",shirt=style.shirt||"#b6a1d8",hairM=mat(hair,.65),hairLight=new T.MeshStandardMaterial({color:shade(hair,1.24),roughness:.68}),hairDark=new T.MeshStandardMaterial({color:shade(hair,.82),roughness:.78});const feet=[];
for(const a of [-1,1]){const leg=group(a*.135,.10,0,g);ball(.103,.17,.102,style.apron?"#79564d":"#9c88aa",0,.19,0,leg);rounded(.24,.15,.34,.068,"#6a4850",0,.055,.065,leg);rounded(.24,.037,.34,.016,"#a37f74",0,-.013,.064,leg);rounded(.13,.033,.05,.012,"#f0d7c8",0,.123,.157,leg);feet.push(leg)}
const body=group(0,.43,0,g);ball(.288,.33,.20,tinted(shirt,"linen"),0,.31,0,body);ball(.25,.15,.18,tinted(shirt,"linen"),0,.48,0,body);
if(style.apron){rounded(.43,.44,.13,.065,tinted("#91644b","linen"),0,.235,.167,body);for(const a of [-1,1]){const strap=rounded(.065,.34,.06,.023,"#a5795b",a*.125,.48,.169,body);strap.rotation.z=a*.1;ball(.024,.024,.012,"#edc995",a*.126,.44,.209,body)}rounded(.22,.14,.045,.025,"#ba906d",0,.125,.242,body);line([[-.09,.17,.267],[.09,.17,.267]],"#d9b391",.008,body);const logo=tor(.045,.008,"#e8c9a2",0,.30,.24,body);line([[-.045,.25,.25],[.045,.25,.25]],"#e8c9a2",.008,body)}
for(const a of [-1,1]){const collar=rounded(.13,.09,.06,.025,"#fff1d6",a*.068,.60,.16,body);collar.rotation.z=a*.45}
const arms=[];for(const a of [-1,1]){const arm=group(a*.25,.5,0,body);ball(.12,.145,.115,tinted(shirt,"linen"),0,-.075,0,arm);ball(.087,.165,.09,skin,0,-.23,.035,arm);ball(.103,.097,.09,skin,0,-.365,.06,arm);ball(.039,.055,.048,skin,-a*.071,-.332,.10,arm);arm.rotation.z=a*.27;arms.push(arm)}
cyl(.086,.095,.14,skin,0,.69,0,body);
const head=group(0,.99,0,g);head.scale.setScalar(1.06);
// Round cheeks, narrower chin and a larger forehead without flat facial decals.
const hGeo=new T.SphereGeometry(1,40,28);const hp=hGeo.attributes.position;for(let k=0;k<hp.count;k++){let x=hp.getX(k),y=hp.getY(k),z=hp.getZ(k);const cheek=1+.045*Math.exp(-Math.pow((y+.16)*4,2));const chin=y<-.45?1-(Math.abs(y)-.45)*.18:1;hp.setXYZ(k,x*.405*cheek*chin,y*.37+.13,z*.355*(1+.025*Math.cos(y*3)))}hGeo.computeVertexNormals();mesh(hGeo,new T.MeshStandardMaterial({color:skin,roughness:.72}),0,0,0,head);
for(const a of [-1,1]){ball(.09,.105,.075,skin,a*.383,.13,0,head);ball(.048,.055,.019,"#e2a18c",a*.39,.13,.058,head)}
hairCap(hair,head);
const part=style.bun?-.15:.08;
for(let k=0;k<6;k++){const x=-.29+k*.116,side=x<part?-1:1;const h=.33-Math.abs(x)*.29;const endX=x+side*.035;sweep([[part*.7,.51,-.02],[x*.55,.46,.215],[x,.32,.33],[endX,h-.055,.34]],[.10,.116,.093,.008],k%2?hairM:hairLight,head,.70)}
for(const a of [-1,1]){sweep([[a*.14,.45,-.06],[a*.34,.34,.07],[a*.39,.17,.11],[a*.34,.03,.15]],[.075,.095,.091,.008],hairM,head,.76);sweep([[a*.1,.49,-.10],[a*.31,.38,-.19],[a*.38,.16,-.17],[a*.26,-.035,-.22]],[.05,.08,.09,.018],hairDark,head,.8)}
for(let k=0;k<5;k++){let x=-.25+k*.125;sweep([[x*.35,.55,-.04],[x*.8,.49,-.15],[x,.36,-.29],[x*.8,.16,-.36]],[.005,.014,.013,.002],hairLight,head,.75)}
for(const a of [-1,1]){
const eye=group(a*.132,.105,.337,head);eye.rotation.y=a*.19;ball(.062,.078,.025,"#fff1e7",0,0,0,eye);ball(.044,.061,.025,style.eye||"#714b3f",.006,-.003,.017,eye);ball(.025,.042,.018,"#352b35",.009,-.003,.034,eye);ball(.016,.019,.009,"#fff9f4",-.008,.024,.049,eye);ball(.006,.008,.005,"#ffe7cd",.024,-.022,.048,eye);line([[-.06,.012,.011],[-.038,.069,.02],[.008,.082,.023],[.056,.028,.015]],"#58413e",.011,eye);
line([[a*.078,.222,.337],[a*.134,.237,.328],[a*.189,.22,.31]],hair,.014,head);ball(.056,.028,.018,"#e59a97",a*.219,.024,.296,head);
for(let k=0;k<3;k++)ball(.005,.006,.003,"#efb6a4",a*(.19+k*.018),.032+(k%2)*.008,.316-k*.003,head)}
ball(.037,.033,.041,skin,0,.033,.357,head);
line([[-.057,-.035,.33],[0,-.058,.347],[.057,-.035,.33]],"#995c5a",.012,head);ball(.026,.008,.008,"#e8a398",0,-.067,.342,head);
if(style.bun){ball(.24,.21,.22,hair,0,.54,-.18,head);for(let k=0;k<5;k++){const a=k*1.25;sweep([[Math.cos(a)*.08,.65,-.17],[Math.cos(a)*.20,.57,-.18+Math.sin(a)*.11],[Math.cos(a)*.16,.43,-.18+Math.sin(a)*.10]],[.012,.022,.004],hairLight,head,.8)}const bow=group(0,.48,.015,head);for(const a of [-1,1]){const l=ball(.13,.072,.06,"#e7bc6e",a*.105,0,0,bow);l.rotation.z=a*.33;const tail=rounded(.077,.13,.033,.012,"#dca95f",a*.07,-.087,0,bow);tail.rotation.z=a*.28}ball(.045,.052,.044,"#f3d390",0,0,.035,bow)}
if(style.hat){ball(.438,.14,.385,style.hat,0,.48,-.018,head);ball(.35,.065,.33,shade(style.hat,.88),0,.40,.008,head);const visor=ball(.29,.055,.21,style.hat,0,.39,.25,head);visor.rotation.x=.10;ball(.043,.04,.042,shade(style.hat,1.1),0,.60,-.04,head)}
if(style.glasses){for(const a of [-1,1]){const r=tor(.091,.013,"#684b53",a*.132,.102,.382,head);r.scale.y=1.05;line([[a*.218,.11,.38],[a*.344,.115,.17]],"#684b53",.01,head)}box(.08,.014,.022,"#684b53",0,.11,.39,head)}
if(style.sitting){for(const leg of feet){leg.rotation.x=-1.2;leg.position.y=.22;leg.position.z=.12}body.position.y=.37;head.position.y=.91}
return {g,body,head,arms,feet}}
const owner=person(-.65,2.4,.68,{hair:"#79503a",shirt:"#f3e3cc",apron:true,bun:true,scale:1.30});
const barista=person(3.85,-3.16,.63,{hair:"#594039",shirt:"#e9dccb",apron:true,hat:"#b297d2",scale:1.26});barista.g.position.y=.31;
const guest=person(.4,-.65,.58,{hair:"#8b639b",shirt:"#d3acdf",hat:"#f3dbb5",scale:1.18});
const guest2=person(-3.85,1.65,.95,{hair:"#75523f",shirt:"#94ac8b",glasses:true,sitting:true,scale:1.12});
const guest3=person(3.72,2.48,.30,{hair:"#ac7756",shirt:"#e4b5a2",bun:true,sitting:true,scale:1.12});
guest2.g.position.y=.45;guest3.g.position.y=.45;contact(-.65,2.4,1.0,.8);contact(.4,-.65,1.0,.8);
const steam=[];for(let i=0;i<5;i++){const puff=ball(.045,.065,.045,new T.MeshBasicMaterial({color:"#fff8eb",transparent:true,opacity:.35,depthWrite:false}),2.1,2.1,-1.6);puff.castShadow=false;steam.push(puff)}
// Merge static geometry by material within each rigid group, preserving all interactive parts.
function batch(parent, exclusions=new Set()){
  parent.updateWorldMatrix(true,true);const inv=new T.Matrix4().copy(parent.matrixWorld).invert();const buckets=new Map();
  function walk(o){if(exclusions.has(o))return;if(o.isMesh&&o.material&&!Array.isArray(o.material)&&!o.material.transparent){const key=[o.material.uuid,o.castShadow?1:0,o.receiveShadow?1:0].join(":");if(!buckets.has(key))buckets.set(key,[]);buckets.get(key).push(o)}for(const c of o.children.slice())walk(c)}
  for(const c of parent.children.slice())walk(c);
  const pt=new T.Vector3(),nm=new T.Vector3();
  let saved=0;
  for(const list of buckets.values()){if(list.length<2)continue;
    let nv=0,ni=0;for(const o of list){nv+=o.geometry.attributes.position.count;ni+=o.geometry.index?o.geometry.index.count:o.geometry.attributes.position.count}
    const pos=new Float32Array(nv*3),norm=new Float32Array(nv*3),uv=new Float32Array(nv*2),idx=new Uint32Array(ni);let v=0,ind=0;
    for(const o of list){const geo=o.geometry,pa=geo.attributes.position,na=geo.attributes.normal,ua=geo.attributes.uv;const m=new T.Matrix4().multiplyMatrices(inv,o.matrixWorld),nmat=new T.Matrix3().getNormalMatrix(m);
      for(let k=0;k<pa.count;k++){pt.fromBufferAttribute(pa,k).applyMatrix4(m);pos[(v+k)*3]=pt.x;pos[(v+k)*3+1]=pt.y;pos[(v+k)*3+2]=pt.z;if(na){nm.fromBufferAttribute(na,k).applyMatrix3(nmat).normalize();norm[(v+k)*3]=nm.x;norm[(v+k)*3+1]=nm.y;norm[(v+k)*3+2]=nm.z}if(ua){uv[(v+k)*2]=ua.getX(k);uv[(v+k)*2+1]=ua.getY(k)}}
      if(geo.index){for(let k=0;k<geo.index.count;k++)idx[ind++]=v+geo.index.getX(k)}else{for(let k=0;k<pa.count;k++)idx[ind++]=v+k}v+=pa.count;
    }
    const geometry=new T.BufferGeometry();geometry.setAttribute("position",new T.BufferAttribute(pos,3));geometry.setAttribute("normal",new T.BufferAttribute(norm,3));geometry.setAttribute("uv",new T.BufferAttribute(uv,2));geometry.setIndex(new T.BufferAttribute(idx,1));geometry.computeBoundingSphere();
    const merged=new T.Mesh(geometry,list[0].material);merged.castShadow=list[0].castShadow;merged.receiveShadow=list[0].receiveShadow;parent.add(merged);for(const o of list)o.removeFromParent();saved+=list.length-1;
  }return saved
}
let batchSaved=0;
for(const person of [owner,barista,guest,guest2,guest3]){batchSaved+=batch(person.head);batchSaved+=batch(person.body,new Set(person.arms));for(const arm of person.arms)batchSaved+=batch(arm);for(const foot of person.feet)batchSaved+=batch(foot)}
batchSaved+=batch(extra);batchSaved+=batch(decor);batchSaved+=batch(fairy);batchSaved+=batch(pastry);
batchSaved+=batch(root,new Set([extra,decor,fairy,pastry,machine,owner.g,barista.g,guest.g,guest2.g,guest3.g,...steam]));
host.dataset.batched=String(batchSaved);renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=true;
const changes={extra,decor,fairy,barista:barista.g,pastry};let progress={owned:[],served:0,level:1},servingUntil=0,reduce=matchMedia("(prefers-reduced-motion: reduce)").matches;
function sync(s){renderer.shadowMap.needsUpdate=true;progress=s||progress;const own=new Set(progress.owned||[]);extra.visible=own.has("table");decor.visible=own.has("sign");fairy.visible=own.has("lights");barista.g.visible=true;pastry.scale.setScalar(own.has("menu")?1.05:.94);machine.children[0].material=mat(own.has("machine")?"#8f78be":"#ab92d1");guest3.g.visible=true;guest2.g.visible=true}
function served(){servingUntil=performance.now()+950;renderer.shadowMap.needsUpdate=true}
function size(){const w=host.clientWidth||640,h=host.clientHeight||470;renderer.setSize(w,h,false);const aspect=w/h;const half=Math.max(5.30,7.25/aspect)/zoom;camera.left=-half*aspect;camera.right=half*aspect;camera.top=half;camera.bottom=-half;camera.updateProjectionMatrix();camera.position.set(Math.sin(angle)*16,9.0,Math.cos(angle)*16);camera.lookAt(target)}
renderer.domElement.setAttribute("aria-label","ร้าน Dream Café สามมิติ");host.appendChild(renderer.domElement);
new ResizeObserver(size).observe(host);size();
document.getElementById("cameraLeft").onclick=()=>{angle=Math.max(.32,angle-.16);size()};
document.getElementById("cameraRight").onclick=()=>{angle=Math.min(1.15,angle+.16);size()};
document.getElementById("cameraZoom").onclick=()=>{zoom=zoom===1?1.23:1;size()};
let last=0,frameCount=0;function draw(now){requestAnimationFrame(draw);if(document.hidden||now-last<33)return;last=now;const t=now*.001;const active=now<servingUntil;
if(!reduce){owner.head.rotation.z=Math.sin(t*1.5)*.04;owner.arms[1].rotation.x=active?-.95:Math.sin(t*1.7)*.08;owner.body.position.y=.43+Math.sin(t*2)*.018;barista.arms[0].rotation.x=-.38+Math.sin(t*2.2)*.22;guest.head.rotation.y=Math.sin(t*.8)*.12;guest.body.position.y=.43+Math.sin(t*2.7)*.015;guest.g.position.x=.4+Math.sin(t*.8)*.04;guest.arms[0].rotation.x=active?-.7:0;guest2.head.rotation.z=Math.sin(t*.8)*.04;guest3.head.rotation.z=-Math.sin(t*.9)*.04;for(let i=0;i<steam.length;i++){const f=(t*.6+i*.2)%1;steam[i].position.set(2.8+Math.sin(f*3+i)*.05,2.05+f*.55,-1.7);steam[i].material.opacity=.3*(1-f)}}
if(active&&frameCount%12===0)renderer.shadowMap.needsUpdate=true;renderer.render(scene,camera);if(frameCount%90===0){host.dataset.drawCalls=String(renderer.info.render.calls);host.dataset.triangles=String(renderer.info.render.triangles)}if(frameCount++===0){host.dataset.ready="true";host.closest(".scene").classList.add("webgl-ready");document.getElementById("visualStatus").textContent="3D · Dream Café";window.cafeVisual={sync,served};if(window.cafeVisualState)sync(window.cafeVisualState)}}
sync(progress);requestAnimationFrame(draw);
renderer.domElement.addEventListener("webglcontextlost",e=>{e.preventDefault();host.closest(".scene").classList.remove("webgl-ready");host.dataset.ready="false";document.getElementById("visualStatus").textContent="2D · โหมดสำรอง"});
}catch(e){host.dataset.error=String(e);console.warn("Cafe 3D fallback",e)}
})();
