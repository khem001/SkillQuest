import {createQuestEngine} from './engine.mjs';
// Pure quest state; no renderer, storage or network dependency.
export const QUEST_ID='ai-lab-delivery-v1';
export const COMMANDS=Object.freeze([
 {id:'destination',label:'ระบุห้องปลายทางและผู้รับ'},
 {id:'collect',label:'หยิบเอกสารจากจุดรับ'},
 {id:'verify',label:'ตรวจชื่อผู้รับและเอกสาร'},
 {id:'deliver',label:'นำเอกสารไปยังห้องที่กำหนด'},
 {id:'confirm',label:'ยืนยันการส่งสำเร็จ'}
].map(Object.freeze));
export const QUEST_REWARD=Object.freeze({xp:100,aiSkillXp:30,coins:50});
const order=COMMANDS.map(c=>c.id);

export function evaluateCommands(sequence){
 if(!Array.isArray(sequence)||sequence.length!==order.length||new Set(sequence).size!==order.length||sequence.some(id=>!order.includes(id)))return {ok:false,reason:'invalid',hint:'เลือกคำสั่งทั้งห้าข้อให้ครบโดยไม่ซ้ำ'};
 const i=order.findIndex((id,index)=>id!==sequence[index]);
 if(i<0)return {ok:true,reason:'correct',hint:'ลำดับคำสั่งถูกต้อง'};
 return {ok:false,reason:'order',hint:i===0?'ระบุเป้าหมายให้ชัดก่อนเริ่มงาน':i===1?'หยิบเอกสารก่อนตรวจสอบ':i===2?'ตรวจสอบเอกสารและผู้รับก่อนส่ง':i===3?'ส่งเอกสารก่อนยืนยันผล':'ยืนยันเมื่อส่งเสร็จแล้ว'};
}
const engine=createQuestEngine({stages:[{evaluate:evaluateCommands}],reward:QUEST_REWARD,requiresWorldAction:true,legacy:true});
export const newQuest=engine.initial,acceptQuest=engine.accept,submitCommands=engine.submit,finishDelivery=engine.finish,claimReward=engine.claim,restoreQuest=engine.restore;
