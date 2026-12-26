import {createQuestEngine} from './engine.mjs';
export const HANDOFF_REWARD=Object.freeze({xp:80,coins:35,communicationSkillXp:20});
export const REPORT=Object.freeze({id:'verified-sales-report',name:'รายงานยอดขายที่ตรวจสอบแล้ว',kind:'quest',quantity:1});
const action=(room,verb)=>input=>{const ok=input?.room===room&&input?.verb===verb;return {ok,reason:ok?'correct':'invalid',hint:ok?'สำเร็จ':'ต้องไปยังห้องที่กำหนด'};};
export const handoffEngine=createQuestEngine({stages:[{evaluate:action('data','pickup')},{evaluate:action('meeting','deliver')}],reward:HANDOFF_REWARD,unlock:c=>c?.dataClaimed===true});
// Quest item is derived from the same persisted stage as the quest, never stored twice.
export function questInventory(state){return state.phase==='active'&&state.stage===1?[REPORT]:[];}
export function handoffTarget(state,unlocked){if(!unlocked||state.claimed)return null;if(state.phase==='available'||(state.phase==='active'&&state.stage===0))return 'data';return 'meeting';}
export function handoffAction(state,room,verb,unlocked){
 if(!unlocked)return state;
 if(verb==='accept'&&room==='data')return handoffEngine.accept(state,{dataClaimed:true});
 if(verb==='claim'&&room==='meeting')return handoffEngine.claim(state).state;
 return handoffEngine.submit(state,{room,verb}).state;
}
export function handoffLabel(state,unlocked){if(!unlocked)return 'ส่งรายงาน: ทำ Data Room ให้สำเร็จก่อน';if(state.claimed)return 'ส่งรายงาน: สำเร็จแล้ว';if(state.phase==='completed')return 'ส่งรายงาน: รับรางวัลกับ Alex';if(questInventory(state).length)return 'ส่งรายงาน: ไป Meeting Room';return 'ส่งรายงาน: รับเอกสารที่ Data Room';}
