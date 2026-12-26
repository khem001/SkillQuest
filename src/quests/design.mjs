import {createQuestEngine} from './engine.mjs';
export const DESIGN_REWARD=Object.freeze({xp:150,coins:70,designSkillXp:50});
export const BLOCKS=Object.freeze([{id:'headline',label:'หัวข้อหลัก',text:'เรียนรู้ทักษะใหม่'},{id:'summary',label:'คำอธิบาย',text:'ฝึกทักษะเพื่อการทำงาน'},{id:'action',label:'ปุ่มหลัก',text:'เริ่มเรียน'},{id:'details',label:'รายละเอียด',text:'สิ่งที่จะได้เรียนรู้'}]);
export const PALETTES=Object.freeze([{id:'mist',name:'Mist',bg:'#f5f7fb',fg:'#24304a',accent:'#4c3c9b',button:'#ffffff'},{id:'sand',name:'Sand',bg:'#fff4dc',fg:'#3d3125',accent:'#70402e',button:'#ffffff'},{id:'pale',name:'Pale',bg:'#f7f7fa',fg:'#bfc4cd',accent:'#ded9ef',button:'#ffffff'}]);
export function placeBlock(layout,id,index){
 if(!BLOCKS.some(b=>b.id===id)||!Number.isInteger(index)||index<0||index>=4)return layout;
 const next=layout.slice(),old=next.indexOf(id);if(old===index)return layout;
 if(old>=0)next[old]=next[index];next[index]=id;return next;
}
export function evaluateLayout(input){
 if(!Array.isArray(input)||input.length!==4||new Set(input).size!==4||input.some(id=>!BLOCKS.some(b=>b.id===id)))return {ok:false,reason:'invalid',hint:'วางองค์ประกอบทั้งสี่ให้ครบ'};
 const ok=input[0]==='headline'&&input[1]==='summary'&&input[2]==='action'&&input[3]==='details';
 return {ok,reason:ok?'correct':'order',hint:ok?'ลำดับตรงตามโจทย์':'โจทย์นี้ต้องการหัวข้อ ตามด้วยคำอธิบาย ปุ่มเริ่มเรียน และรายละเอียดเพิ่มเติม'};
}
export function luminance(hex){const v=hex.replace('#','').match(/../g).map(x=>parseInt(x,16)/255).map(x=>x<=.04045?x/12.92:((x+.055)/1.055)**2.4);return .2126*v[0]+.7152*v[1]+.0722*v[2];}
export function contrast(a,b){const x=luminance(a),y=luminance(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05);}
export function evaluatePalette(id){const p=PALETTES.find(p=>p.id===id);if(!p)return {ok:false,reason:'invalid',hint:'เลือกชุดสี'};
 const ok=contrast(p.bg,p.fg)>=4.5&&contrast(p.accent,p.button)>=4.5;
 return {ok,reason:ok?'correct':'contrast',hint:ok?'ข้อความและปุ่มมี contrast เพียงพอ':'เลือกชุดสีที่ข้อความและปุ่มอ่านได้ชัดเจน (อย่างน้อย 4.5:1 สำหรับข้อความปกติ)'};
}
export const designEngine=createQuestEngine({stages:[{evaluate:evaluateLayout},{evaluate:evaluatePalette}],reward:DESIGN_REWARD});
