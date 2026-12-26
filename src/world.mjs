// Modular office layout: meshes and collision share coordinates.
export const meshes=[],boxes=[];
export const stations=[
{id:'reception',name:'Lobby · Reception',x:0,z:1.75,color:'#ffd166',text:'ยินดีต้อนรับสู่ SkillQuest! ลองเดินสำรวจสำนักงานและโต้ตอบกับจุดต่าง ๆ เพื่อรับ XP'},
{id:'ai',name:'AI Lab',x:-5.3,z:-3.5,color:'#66ddfa',text:'จุดทดลอง AI: ฉันชื่อ Byte ผู้ดูแลหุ่นยนต์ของสำนักงาน ช่วยจัดลำดับคำสั่งเพื่อส่งเอกสารให้ถูกห้อง'},
{id:'data',name:'Data Room',x:0,z:-5.1,color:'#a99bff',text:'ฉันชื่อ Nori ผู้ดูแลข้อมูล: ช่วยตรวจข้อมูลผิดปกติก่อนทำรายงานยอดขาย'},
{id:'design',name:'Design Studio',x:-5.6,z:4.4,color:'#ffae86',text:'ฉันชื่อ Pim นักออกแบบ: ช่วยออกแบบหน้าเว็บไซต์และตรวจความชัดเจนของข้อความ'},
{id:'meeting',name:'Meeting Room',x:5.4,z:-3.7,color:'#75e6bd',text:'ฉันชื่อ Alex ผู้ประสานงาน: รับรายงานจาก Data Room และฝึกนำการประชุมให้ทีมทำงานทันเวลา'},
{id:'reward',name:'Reward Room',x:5.5,z:4.4,color:'#ffe285',text:'ฉันชื่อ Sol ผู้ดูแลรางวัล: นำ Coins ที่สะสมจากภารกิจมาแลกของตกแต่งตัวละครและดูถ้วยรางวัล'}];
const B=(x,y,z,w,h,d,c,solid=false,a=0)=>{meshes.push([x,y,z,w,h,d,c,a]);if(solid)boxes.push({x,z,w,d});};
const floor=(x,z,w,d,c)=>B(x,-.065,z,w,.13,d,c);
const wall=(x,z,w,d,c=0x58617c)=>{B(x,.65,z,w,1.3,d,c,true);const main=meshes.at(-1);main[8]='wall';B(x,1.33,z,w+.025,.09,d+.025,0xa1aac4);const trim=meshes.at(-1);trim[8]='trim';trim[9]=main;};
const table=(x,z,w,d,c=0xa66c4b)=>{B(x,.77,z,w,.16,d,c,true);for(const a of [-1,1])for(const b of [-1,1])B(x+a*(w/2-.15),.34,z+b*(d/2-.15),.13,.68,.13,0x303d54);};
const monitor=(x,z,c)=>{B(x,.98,z,.13,.25,.13,0x323b52);B(x,1.25,z,.66,.43,.12,0x253049);B(x,1.25,z+.069,.56,.33,.025,c);};
const plant=(x,z)=>{B(x,.23,z,.43,.46,.43,0xe7cfc0,true);B(x,.65,z,.12,.6,.12,0x587052);for(let i=0;i<4;i++){const a=i*Math.PI/2;B(x+Math.sin(a)*.18,.85,z+Math.cos(a)*.18,.29,.37,.24,i%2?0x62a96f:0x87c977,false,a);}};
const sofa=(x,z)=>{const start=meshes.length;B(x,.32,z,1.8,.54,.83,0xd69a44,true);B(x,.66,z-.32,1.8,.67,.23,0xe8ad53);B(x-.81,.56,z,.2,.45,.83,0xe9ad55);B(x+.81,.56,z,.2,.45,.83,0xe9ad55);for(let i=start;i<meshes.length;i++)meshes[i][8]='rounded';};
// Floor, low perimeter, corridor and color-coded rooms.
floor(0,0,16,14,0x929bb3);for(let i=-7;i<=7;i++)for(let j=-6;j<=6;j++)B(i,-.005,j,.976,.013,.976,(i+j)%2?0xa6afc5:0xa0a9be);
for(const [x,z,c] of [[-5.3,-4.4,0x537f9d],[0,-5.2,0x7773aa],[5.3,-4.4,0x6b9e93],[-5.3,4.4,0xbd8f83],[5.3,4.4,0xbfa064]]){B(x,.008,z,4.6,.02,3.4,c);B(x,.025,z+1.65,4.6,.018,.055,0xe0d5c5);}
wall(0,-7,16,.2);wall(-8,0,.2,14);wall(8,0,.2,14);wall(0,7,16,.2);wall(-2.75,-5.4,.13,3.1);wall(2.75,-5.4,.13,3.1);wall(-6.6,-2.6,2.5,.13);wall(6.6,-2.6,2.5,.13);wall(-6.5,2.6,2.7,.13);wall(6.5,2.6,2.7,.13);
// Thin decorative floor borders and desk details never alter colliders.
for(const [x,z,c] of [[-5.3,-4.4,0x75c6de],[0,-5.2,0xa8a4e3],[5.3,-4.4,0x9ad6bb],[-5.3,4.4,0xf0b6a2],[5.3,4.4,0xf3d38a]]){B(x-2.24,.024,z,.045,.016,3.3,c);B(x+2.24,.024,z,.045,.016,3.3,c);}
for(let i=0;i<3;i++){B(-.7+i*.18,1.14,.19,.13,.03,.22,0x90a3bc);}
B(0, .81,5.4,.45,.08,.3,0xbac8de);
 // Reception furniture, sofas, coffee tables, and greenery.
B(0,.52,0,2.9,1.04,.78,0xe4d7c8,true);B(0,.53,.4,1.85,.43,.035,0x7356b2);B(0,1.07,0,3.05,.1,.88,0xf9eee0);monitor(-.55,-.03,0x70c8ed);B(.75,1.23,0,.25,.23,.25,0x91c98b);sofa(-2.0,4.7);sofa(1.9,4.7);table(0,5.4,1.3,.72,0xf5e1cf);plant(-3.1,.1);plant(3.1,.1);plant(-7.4,6.35);plant(7.4,6.35);
// AI lab and data racks.
table(-5.3,-5.3,2.5,.8,0x456581);monitor(-5.85,-5.25,0x60e2f8);monitor(-4.9,-5.25,0x71b2ff);B(-6.7,.47,-4.2,.58,.94,.57,0xe6edf7,true);B(-6.7,1.12,-4.2,.72,.48,.63,0x334665);B(-6.7,1.16,-3.88,.5,.2,.025,0x67e6fb);
for(let i=0;i<3;i++){let x=-1.65+i*1.65;B(x,1,-6.4,1.12,2,.65,0x303b55,true);for(let k=0;k<5;k++){B(x,.28+k*.34,-6.056,.86,.19,.035,0x4f6181);B(x+.3,.28+k*.34,-6.03,.09,.06,.03,k%2?0x71e0bd:0x89baff);}}
// Meeting room.
table(5.4,-5.15,2.6,1.15,0xc18e65);for(const x of [4.55,5.4,6.25]){B(x,.35,-6.0,.46,.46,.43,0x4c6879,true);B(x,.65,-6.17,.46,.51,.13,0x4c6879);}B(5.4,1.52,-6.8,2.4,1.1,.09,0xeff4f1);for(let i=0;i<4;i++)B(4.75+i*.4,1.25+i*.07,-6.74,.22,.25+i*.14,.03,0x62b9a4);
// Design studio.
table(-5.65,5.65,2.9,.8,0xe1b58d);monitor(-5.65,5.6,0xfab7ce);for(let i=0;i<4;i++)B(-6.6+i*.15,.92,5.65,.1,.14,.2,[0x9e83cf,0xffb75d,0x68bed4,0x7cc78a][i]);B(-7.25,.8,4.45,.45,1.6,1.1,0xe5ccaf,true);for(let i=0;i<3;i++)B(-7,.35+i*.45,4.45,.1,.06,1,0x926a60);
// Reward display.
B(5.5,.47,5.75,2.2,.94,1,0x80684d,true);B(5.5,1.09,5.75,.6,.3,.6,0xffd066);B(5.5,1.38,5.75,.35,.35,.35,0xe4a533);B(5.5,1.71,5.75,.78,.4,.65,0xffda71);B(4.7,1.1,5.75,.43,.32,.43,0x9b84df);B(6.3,1.1,5.75,.45,.32,.45,0x9dcfe5);
for(const s of stations){B(s.x,.04,s.z,.88,.05,.88,parseInt(s.color.slice(1),16));B(s.x,.07,s.z,.58,.025,.58,0x47556e);}
// Additional modular props and interactive gate (its collider is dynamic).
export const door={id:'door-ai',name:'AI Lab · ประตู',x:-4.08,z:-2.6,open:false,progress:0,collider:{x:-4.08,z:-2.6,w:2.2,d:.16}};
B(-5.22,.95,-2.6,.14,1.9,.22,0x495d78,true);B(-2.94,.95,-2.6,.14,1.9,.22,0x495d78,true);B(-4.08,1.91,-2.6,2.42,.14,.24,0x8498b4);
for(const [x,z] of [[-7.3,-5.9],[7.3,-5.9],[-3.3,5.8],[3.3,5.8]])plant(x,z);
// Glass-like blue decorative wall panels and screens, all offline geometry.
for(let x=-6;x<=6;x+=2){B(x,1.7,-6.9,1.75,.68,.08,0x799fc0);B(x,2.09,-6.85,1.8,.07,.12,0xc1d9ea);}
for(const [x,z,c] of [[-5.3,-3.5,0x66ddfa],[0,-5.1,0xa99bff],[-5.6,4.4,0xffae86],[5.4,-3.7,0x75e6bd],[5.5,4.4,0xffe285]]){B(x,.034,z,1.3,.025,1.3,c);B(x,.049,z,1.15,.024,1.15,0x52627d);}
for(let i=0;i<4;i++){B(-6.85+i*.3,1.6,6.72,.23,.45,.07,[0xc8a8f0,0xf3b56f,0x70b7c8,0x89d0a2][i]);}
export const npcs=[{x:.98,z:-.63,angle:0,color:0x3e9f9c,name:'Mira',station:'reception'},{x:-6.7,z:-3.35,angle:.8,color:0x3f91bc,name:'Byte',station:'ai'},{x:1.35,z:-4.85,angle:-.8,color:0x8674bc,name:'Nori',station:'data'},{x:-6.55,z:4.1,angle:1,color:0xc77757,name:'Pim',station:'design'},{x:6.75,z:-3.5,angle:-1,color:0x5e9d79,name:'Alex',station:'meeting'},{x:6.75,z:4.1,angle:-1,color:0xc19348,name:'Sol',station:'reward'}];
for(const n of npcs){if(!boxes.some(b=>Math.abs(b.x-n.x)<b.w/2+.28&&Math.abs(b.z-n.z)<b.d/2+.28))boxes.push({x:n.x,z:n.z,w:.42,d:.42});}
export function drawDoor(r,d){const w=2.14*(1-d.progress);if(w>.03){r.box(d.x-(2.14-w)/2,.81,d.z,w,1.58,.12,0x75b8d4);r.box(d.x-(2.14-w)/2,.18,d.z,w,.14,.15,0x39516a);r.box(d.x-(2.14-w)/2,1.55,d.z,w,.12,.15,0x39516a);}}
export function drawPlayer(r,p,angle,m,time,color=0x7669c9,npc=false,appearance={}){
 const {x,z}=p,c=Math.cos(angle),s=Math.sin(angle),wave=Math.sin(m.phase),stride=wave*.23*m.blend*(1+m.run*.35),bob=(1-Math.cos(m.phase*2))*.035*m.blend+.012*Math.sin(time*2)*(1-m.blend);
 const part=(lx,y,lz,w,h,d,col)=>{const draw=r.rounded&&Math.min(w,h,d)>=.11?r.rounded:r.box;draw(x+lx*c+lz*s,y+bob,z-lx*s+lz*c,w,h,d,col,angle);};
 (r.sphere||r.box)(x,.057,z,.72,.018,.68,0x68778f,angle);
 for(const side of [-1,1]){const f=stride*side,lift=Math.max(0,f)*.25;part(side*.15,.26+lift,f,.22,.46,.24,0x34435b);part(side*.15,.11+lift,f+.075,.25,.15,.36,0xf1f0e9);part(side*.15,.045+lift,f+.075,.26,.045,.37,0x9cacc6);}
 part(0,.68,0,.53,.52,.36,color);part(0,.91,0,.59,.21,.38,color);part(0,.95,.197,.2,.17,.035,0xece8db);part(0,.53,.19,.49,.09,.025,0x35445c);
 for(const side of [-1,1]){const f=-stride*side*.75;part(side*.36,.82,f,.19,.29,.23,color);part(side*.36,.60,f,.16,.22,.19,0xeec4a4);}
 part(0,1.09,0,.25,.17,.25,0xeec4a4);part(0,1.34,0,.60,.47,.53,0xeec4a4);part(-.31,1.32,0,.09,.15,.13,0xeec4a4);part(.31,1.32,0,.09,.15,.13,0xeec4a4);part(0,1.57,-.025,.62,.16,.56,0x473443);part(-.12,1.64,-.04,.30,.09,.40,0x594652);part(0,1.65,-.04,.48,.08,.45,0x473443);part(0,1.33,-.24,.59,.39,.11,0x473443);part(-.25,1.44,.10,.11,.26,.34,0x473443);part(.21,1.51,.24,.26,.13,.09,0x473443);
 for(const side of [-1,1]){part(side*.132,1.36,.273,.072,.073,.026,0x30374b);part(side*.132-.012,1.375,.289,.023,.023,.013,0xffffff);part(side*.20,1.25,.267,.08,.035,.016,0xe9a895);}
 part(0,1.25,.276,.09,.027,.02,0x9b6267);part(0,1.29,.285,.055,.035,.035,0xe2a989);if(!npc){part(0,.78,-.25,.42,.45,.23,appearance.pack??0xe9b44e);if(appearance.badge!=null)part(.16,.88,.205,.115,.115,.04,appearance.badge);part(0,.73,-.38,.28,.19,.04,0xf9d36a);for(const side of [-1,1])part(side*.18,.8,.185,.055,.35,.04,0xd9a54a);}else{part(.13,.83,.20,.12,.14,.035,0xf3dfaa);}
}
