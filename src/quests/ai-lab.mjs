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
export function newQuest(){return {phase:'available',attempts:0,claimed:false};}
export function acceptQuest(state){return state.phase==='available'?{...state,phase:'active'}:state;}
export function evaluateCommands(sequence){
 if(!Array.isArray(sequence)||sequence.length!==order.length||new Set(sequence).size!==order.length||sequence.some(id=>!order.includes(id)))return {ok:false,reason:'invalid',hint:'เลือกคำสั่งทั้งห้าข้อให้ครบโดยไม่ซ้ำ'};
 const i=order.findIndex((id,index)=>id!==sequence[index]);
 if(i<0)return {ok:true,reason:'correct',hint:'ลำดับคำสั่งถูกต้อง'};
 return {ok:false,reason:'order',hint:i===0?'ระบุเป้าหมายให้ชัดก่อนเริ่มงาน':i===1?'หยิบเอกสารก่อนตรวจสอบ':i===2?'ตรวจสอบเอกสารและผู้รับก่อนส่ง':i===3?'ส่งเอกสารก่อนยืนยันผล':'ยืนยันเมื่อส่งเสร็จแล้ว'};
}
export function submitCommands(state,sequence){
 if(state.phase!=='active')return {state,result:{ok:false,reason:'inactive'}};
 const result=evaluateCommands(sequence);
 if(result.reason==='invalid')return {state,result};
 return {state:{...state,attempts:state.attempts+1,phase:result.ok?'verified':'active'},result};
}
// In-game robot delivery must finish before the player can claim the reward.
export function finishDelivery(state){return state.phase==='verified'?{...state,phase:'completed'}:state;}
export function claimReward(state){
 if(state.phase!=='completed'||state.claimed)return {state,reward:null};
 return {state:{...state,claimed:true},reward:{...QUEST_REWARD}};
}
export function restoreQuest(raw){
 if(!raw||!['available','active','verified','completed'].includes(raw.phase))return newQuest();
 const attempts=Number.isSafeInteger(raw.attempts)?Math.max(0,Math.min(raw.attempts,1000000)):0;
 // A verified state resumes delivery rather than awarding a reward on reload.
 return {phase:raw.phase,attempts,claimed:raw.phase==='completed'&&raw.claimed===true};
}
