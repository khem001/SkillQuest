import {createNavigation,segmentClear,NPC_RADIUS} from './navigation.mjs';
import {animateMotion,turn} from './animation.mjs';
export const PATROLS=Object.freeze([
 {id:'staff-kai',name:'Kai',color:0x588cba,speed:1.05,points:[{x:4,z:0},{x:6,z:1.5},{x:4,z:1.5}],activities:['ตรวจพื้นที่สำนักงาน','เดินตรวจทางเดิน','พักก่อนเริ่มงาน']},
 {id:'staff-lin',name:'Lin',color:0xbd779c,speed:.95,points:[{x:4,z:3.5},{x:6,z:3.5},{x:4,z:5}],activities:['จัดเตรียมของรางวัล','ตรวจความเรียบร้อย','กลับไปยังจุดพัก']}
]);
export function createPatrols(boxes,door,definitions=PATROLS){
 const obstacles=[...boxes,door.collider],nav=createNavigation(obstacles);
 const agents=definitions.map(d=>({...d,...d.points[0],angle:0,index:0,wait:.25,path:[],motion:{blend:0,run:0,phase:0},mode:'idle',travel:0}));
 function reset(){for(const a of agents)Object.assign(a,{...a.points[0],angle:0,index:0,wait:.25,path:[],motion:{blend:0,run:0,phase:0},mode:'idle',travel:0});}
 function tick(dt,player,paused=false){
 if(paused||!Number.isFinite(dt)||dt<=0)return;
 dt=Math.min(.2,dt);
 for(const a of agents){let speed=0;const pd=Math.hypot(a.x-player.x,a.z-player.z);
 if(pd<1.4){a.mode='greet';a.angle=turn(a.angle,Math.atan2(player.x-a.x,player.z-a.z),12,dt);}
 else if(a.wait>0){a.wait=Math.max(0,a.wait-dt);a.mode='idle';}
 else{
 if(!a.path.length){const next=(a.index+1)%a.points.length;const route=nav.find(a,a.points[next]);if(!route?.length){a.wait=1;a.mode='waiting';animateMotion(a.motion,0,dt);continue;}a.index=next;a.path=route;}
 const q=a.path[0],dx=q.x-a.x,dz=q.z-a.z,d=Math.hypot(dx,dz),move=Math.min(d,a.speed*dt);
 const p=d>1e-9?{x:a.x+dx/d*move,z:a.z+dz/d*move}:{x:a.x,z:a.z};
 const separation=Math.hypot(p.x-player.x,p.z-player.z)>=NPC_RADIUS+.32+.06&&agents.every(b=>b===a||Math.hypot(p.x-b.x,p.z-b.z)>=2*NPC_RADIUS+.05);
 if(separation&&segmentClear(a,p,obstacles)){a.x=p.x;a.z=p.z;a.travel+=move;speed=move/dt;a.mode='walk';if(d>1e-9)a.angle=turn(a.angle,Math.atan2(dx,dz),10,dt);if(d<=move+1e-8){a.path.shift();if(!a.path.length){a.wait=1.5;a.mode='idle';}}}else a.mode='waiting';
 }
 animateMotion(a.motion,speed,dt);
 }}
 return {agents,tick,reset};
}
export function npcDialogue(actor,topic){
 const activity=actor.activities?.[actor.index]||'ดูแลพื้นที่สำนักงาน';
 if(topic==='work')return actor.name+': ตอนนี้กำลัง'+activity+' หากเข้ามาใกล้ ฉันจะหยุดเพื่อพูดคุย';
 if(topic==='help')return 'ลองไปที่ AI Lab เพื่อรับภารกิจจาก Byte หรือเดินสำรวจห้องต่าง ๆ ตามสัญลักษณ์บนแผนที่';
 return actor.name+': สวัสดี! วันนี้ฉันกำลัง'+activity;
}
