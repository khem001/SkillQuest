import {COMMANDS,QUEST_REWARD,newQuest,acceptQuest,submitCommands,finishDelivery,claimReward,restoreQuest} from './ai-lab.mjs';
import {newDelivery,stepDelivery,drawDelivery} from './delivery.mjs';
export const QUEST_SAVE='skillquest.ai-lab.v1';
export function createQuestUI({storage,refresh,close}){
 const $=id=>document.getElementById(id);
 let state;try{state=restoreQuest(JSON.parse(storage?.getItem(QUEST_SAVE)||'null'));}catch{state=newQuest();}
 let sequence=[],delivery=newDelivery(),hint='';
 const save=()=>{try{storage?.setItem(QUEST_SAVE,JSON.stringify(state));}catch{}};
 const change=s=>{state=s;save();refresh();};
 function button(label,handler,id){const b=document.createElement('button');b.type='button';b.textContent=label;if(id)b.dataset.command=id;b.onclick=handler;return b;}
 function render(){
 const panel=$('ai-quest-panel');panel.replaceChildren();const desc=document.createElement('p');desc.className='quest-explain';
 desc.textContent=state.phase==='available'?'Byte: หุ่นยนต์ส่งเอกสารผิดห้อง ช่วยฉันจัดลำดับคำสั่งใหม่ให้ไปถึง Meeting Room ได้ไหม':state.phase==='active'?'แตะคำสั่งตามลำดับที่หุ่นยนต์ควรทำงาน สามารถย้อนกลับและลองใหม่ได้':state.phase==='verified'?'หุ่นยนต์กำลังเดินทางไปส่งเอกสาร ปิดหน้าต่างเพื่อดูการทำงาน':state.claimed?'รับรางวัลแล้ว! หลักการสำคัญคือระบุเป้าหมาย ตรวจสอบ และยืนยันผล':'ส่งเอกสารสำเร็จ! กลับมารับรางวัลกับ Byte';
 panel.append(desc);
 if(state.phase==='available')panel.append(button('รับภารกิจ',()=>{change(acceptQuest(state));render();},'accept'));
 if(state.phase==='active'){
 const selected=document.createElement('ol');selected.id='command-order';for(const id of sequence){const li=document.createElement('li');li.textContent=COMMANDS.find(c=>c.id===id).label;selected.append(li);}panel.append(selected);
 const choices=document.createElement('div');choices.className='command-choices';
 for(const index of [3,1,4,0,2]){const c=COMMANDS[index],b=button(c.label,()=>{sequence.push(c.id);hint='';render();},c.id);b.disabled=sequence.includes(c.id);choices.append(b);}panel.append(choices);
 const status=document.createElement('p');status.id='command-hint';status.setAttribute('role','status');status.textContent=hint;panel.append(status);
 const actions=document.createElement('div');actions.className='quest-actions';const undo=button('ย้อนกลับ',()=>{sequence.pop();hint='';render();},'undo');undo.disabled=!sequence.length;const clear=button('ล้างลำดับ',()=>{sequence=[];hint='';render();},'clear');clear.disabled=!sequence.length;const submit=button('ทดสอบคำสั่ง',()=>{const result=submitCommands(state,sequence);hint=result.result.hint||'';if(result.result.ok){delivery=newDelivery();change(result.state);close();}else{change(result.state);render();}},'submit');submit.disabled=sequence.length!==COMMANDS.length;actions.append(undo,clear,submit);panel.append(actions);
 }
 if(state.phase==='completed'&&!state.claimed)panel.append(button('รับรางวัล +100 XP / 50 Coins',()=>{const result=claimReward(state);change(result.state);render();},'claim'));
 }
 return {show(isAI){$('ai-quest-panel').hidden=!isAI;if(isAI)render();},reset(){state=newQuest();sequence=[];hint='';delivery=newDelivery();save();},
 tick(dt,r,time){if(state.phase==='verified'){stepDelivery(delivery,dt*5);drawDelivery(r,delivery,time);if(delivery.done)change(finishDelivery(state));}else if(state.phase==='completed'){drawDelivery(r,delivery.done?delivery:{x:5.4,z:-3.7},time);}},
 get phase(){return state.phase;},get claimed(){return state.claimed;},get reward(){return state.claimed?QUEST_REWARD:{xp:0,coins:0,aiSkillXp:0};},
 get label(){return {available:'AI Lab: รับภารกิจ',active:'AI Lab: จัดลำดับคำสั่ง',verified:'AI Lab: กำลังส่งเอกสาร',completed:state.claimed?'AI Lab: สำเร็จแล้ว':'AI Lab: กลับไปรับรางวัล'}[state.phase];}};
}
