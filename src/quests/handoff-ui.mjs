import {handoffEngine,questInventory,handoffTarget,handoffAction,handoffLabel} from './handoff.mjs';
import {readQuest,writeQuest} from './engine.mjs';
export const HANDOFF_SAVE='skillquest.handoff.v1';
export function createHandoffUI({storage,refresh,isUnlocked}){
 const panel=document.getElementById('handoff-panel');
 let state=readQuest(storage,HANDOFF_SAVE,handoffEngine),room=null;
 function render(){
  panel.hidden=!['data','meeting'].includes(room);if(panel.hidden)return;
  panel.replaceChildren();const title=document.createElement('strong');title.textContent='ภารกิจ: ส่งรายงานให้ Alex';panel.append(title);
  const desc=document.createElement('p');desc.className='quest-explain';desc.textContent=handoffLabel(state,isUnlocked());panel.append(desc);
  function button(label,verb){const b=document.createElement('button');b.type='button';b.textContent=label;b.dataset.handoffAction=verb;b.onclick=()=>{const next=handoffAction(state,room,verb,isUnlocked());if(next!==state){state=next;writeQuest(storage,HANDOFF_SAVE,state);refresh();}render();};panel.append(b);}
  if(!isUnlocked()||state.claimed)return;
  if(room==='data'&&state.phase==='available')button('รับภารกิจส่งรายงาน','accept');
  else if(room==='data'&&state.phase==='active'&&state.stage===0)button('เก็บรายงานลงกระเป๋า','pickup');
  else if(room==='meeting'&&questInventory(state).length)button('ส่งมอบรายงานให้ Alex','deliver');
  else if(room==='meeting'&&state.phase==='completed')button('รับรางวัล +80 XP / 35 Coins','claim');
 }
 return {show(value){room=value;render();},render,reset(){state=handoffEngine.initial();room=null;writeQuest(storage,HANDOFF_SAVE,state);render();},get phase(){return state.phase;},get stage(){return state.stage;},get claimed(){return state.claimed;},get items(){return isUnlocked()?questInventory(state):[];},get reward(){return isUnlocked()?handoffEngine.rewardFor(state):handoffEngine.rewardFor(handoffEngine.initial());},get target(){return handoffTarget(state,isUnlocked());},get label(){return handoffLabel(state,isUnlocked());}};
}
