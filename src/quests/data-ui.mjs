import {dataEngine,DATA_ROWS,ACTIONS} from './data-room.mjs';
import {readQuest,writeQuest} from './engine.mjs';
export const DATA_SAVE='skillquest.data-room.v1';
export function createDataUI({storage,refresh}){
 const panel=document.getElementById('data-quest-panel');let state=readQuest(storage,DATA_SAVE,dataEngine),selected=new Set(),hint='';
 const change=s=>{state=s;writeQuest(storage,DATA_SAVE,s);refresh();};
 function button(label,id,handler){const b=document.createElement('button');b.type='button';b.textContent=label;b.dataset.dataAction=id;b.onclick=handler;return b;}
 function render(){
 panel.replaceChildren();const intro=document.createElement('p');intro.className='quest-explain';
 intro.textContent=state.phase==='available'?'Nori: ช่วยตรวจรายการขายจำลองก่อนนำไปทำรายงานได้ไหม':state.phase==='active'?(state.stage===0?'ขั้น 1/2: เลือกแถวที่ต้องตรวจสอบ เก็บรายการแรกไว้เมื่อพบออเดอร์ซ้ำ':'ขั้น 2/2: เลือกวิธีจัดการข้อมูลทั้งสามปัญหาอย่างเหมาะสม'):state.claimed?'รับรางวัลแล้ว: ตรวจสอบต้นทางก่อนแก้ข้อมูล และไม่ลบข้อมูลที่ยังไม่ยืนยัน':'ตรวจข้อมูลเสร็จแล้ว กลับมารับรางวัลกับ Nori';
 panel.append(intro);
 if(state.phase==='available')panel.append(button('รับภารกิจ','accept',()=>{change(dataEngine.accept(state));render();}));
 if(state.phase==='active'){
 const stage=state.stage,items=stage===0?DATA_ROWS:ACTIONS;const choices=document.createElement('div');choices.className='data-choices';
 if(stage===0){const header=document.createElement('p');header.className='data-header';header.textContent='ออเดอร์ | สินค้า | จำนวน | ยอด (บาท)';choices.append(header);}
 for(const item of items){const label=stage===0?[item.order,item.product,item.quantity??'—',item.amount].join(' | '):item.label;
 const b=button(label,item.id,()=>{if(selected.has(item.id))selected.delete(item.id);else selected.add(item.id);hint='';render();});b.setAttribute('aria-pressed',String(selected.has(item.id)));choices.append(b);}panel.append(choices);
 const status=document.createElement('p');status.id='data-hint';status.setAttribute('role','status');status.textContent=hint;panel.append(status);
 const submit=button('ตรวจคำตอบ','submit',()=>{const result=dataEngine.submit(state,[...selected]);hint=result.result.hint||'';if(result.result.ok)selected.clear();change(result.state);render();});submit.disabled=!selected.size;panel.append(submit);
 }
 if(state.phase==='completed'&&!state.claimed)panel.append(button('รับรางวัล +120 XP / 60 Coins','claim',()=>{change(dataEngine.claim(state).state);render();}));
 }
 return {show(visible){panel.hidden=!visible;if(visible)render();},reset(){state=dataEngine.initial();selected.clear();hint='';writeQuest(storage,DATA_SAVE,state);},get phase(){return state.phase;},get stage(){return state.stage;},get claimed(){return state.claimed;},get reward(){return dataEngine.rewardFor(state);},get label(){return state.claimed?'Data Room: สำเร็จแล้ว':state.phase==='completed'?'Data Room: รับรางวัล':state.phase==='active'?'Data Room: ขั้น '+(state.stage+1)+'/2':'Data Room: รับภารกิจ';}};
}
