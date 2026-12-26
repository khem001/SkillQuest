import {createQuestEngine} from './engine.mjs';
export const DATA_REWARD=Object.freeze({xp:120,coins:60,dataSkillXp:40});
export const DATA_ROWS=Object.freeze([
 {id:'r1',order:'A101',product:'Notebook',quantity:3,amount:450},
 {id:'r2',order:'A102',product:'Pen',quantity:2,amount:60},
 {id:'r3',order:'A102',product:'Pen',quantity:2,amount:60},
 {id:'r4',order:'A103',product:'Folder',quantity:null,amount:80},
 {id:'r5',order:'A104',product:'Mouse',quantity:-2,amount:500},
 {id:'r6',order:'A105',product:'Cable',quantity:1,amount:150}
].map(Object.freeze));
export const ACTIONS=Object.freeze([{id:'duplicate',label:'ตัดรายการซ้ำโดยเก็บต้นฉบับ'},{id:'missing',label:'ตรวจสอบจำนวนที่หายกับต้นทาง'},{id:'negative',label:'ตรวจสอบจำนวนติดลบกับต้นทาง'},{id:'guess',label:'เดาจำนวนที่หายเป็น 0'},{id:'delete',label:'ลบรายการยอดขายทั้งหมด'}].map(Object.freeze));
function evaluate(input,allowed,correct,hint){
 if(!Array.isArray(input)||!input.length||new Set(input).size!==input.length||input.some(x=>!allowed.includes(x)))return {ok:false,reason:'invalid',hint:'เลือกข้อมูลจากตัวเลือกที่กำหนด'};
 const ok=input.length===correct.length&&correct.every(x=>input.includes(x));
 return {ok,reason:ok?'correct':'selection',hint:ok?'ถูกต้อง':hint};
}
export const evaluateRows=input=>evaluate(input,DATA_ROWS.map(r=>r.id),['r3','r4','r5'],'ตรวจเลขออเดอร์ซ้ำ จำนวนที่เว้นว่าง และจำนวนติดลบ โดยเก็บรายการต้นฉบับไว้');
export const evaluateActions=input=>evaluate(input,ACTIONS.map(a=>a.id),['duplicate','missing','negative'],'อย่าเดาหรือทิ้งข้อมูลทั้งหมด ควรตรวจสอบกับแหล่งข้อมูลจริงก่อนแก้');
export const dataEngine=createQuestEngine({stages:[{evaluate:evaluateRows},{evaluate:evaluateActions}],reward:DATA_REWARD});
