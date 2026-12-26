import {BLOCKS,PALETTES,placeBlock,designEngine,contrast} from './design.mjs';
import {readQuest,writeQuest} from './engine.mjs';
const KEY='skillquest.design.v1';
export function createDesignUI({storage,refresh}){
 const panel=document.getElementById('design-panel');let state=readQuest(storage,KEY,designEngine),layout=[null,null,null,null],selected=null,palette='mist',hint='';
 const change=s=>{state=s;writeQuest(storage,KEY,s);refresh();};
 const el=(tag,text,cls)=>{const e=document.createElement(tag);e.textContent=text;if(cls)e.className=cls;return e;};
 function button(text,id,fn){const b=el('button',text);b.type='button';b.dataset.designAction=id;b.onclick=fn;return b;}
 function render(){if(panel.hidden)return;panel.replaceChildren();
 panel.append(el('p',state.phase==='available'?'Pim: ออกแบบหน้าแนะนำบทเรียนสำหรับคนทำงาน':state.phase==='active'?state.stage===0?'ขั้น 1/2: จัดหัวข้อ คำอธิบาย ปุ่มเริ่มเรียน และรายละเอียดตามลำดับ':'ขั้น 2/2: เลือกชุดสีที่อ่านข้อความและปุ่มได้ชัดเจน':state.claimed?'รับรางวัลแล้ว · การจัดลำดับและ contrast ช่วยให้ใช้งานง่ายขึ้น':'ออกแบบเสร็จแล้ว รับรางวัลกับ Pim','quest-explain'));
 if(state.phase==='available')panel.append(button('รับภารกิจ','accept',()=>{change(designEngine.accept(state));render();}));
 if(state.phase==='active'){
 if(state.stage===0){const tray=el('div','','design-tray');for(const block of BLOCKS){const b=button(block.label,block.id,()=>{selected=block.id;render();});b.draggable=true;b.setAttribute('aria-pressed',String(selected===block.id));b.ondragstart=e=>e.dataTransfer.setData('text/plain',block.id);tray.append(b);}panel.append(tray);}
 if(state.stage===1){const list=el('div','','design-tray');for(const p of PALETTES){const b=button(p.name,p.id,()=>{palette=p.id;hint='';render();});b.setAttribute('aria-pressed',String(palette===p.id));list.append(b);}panel.append(list);}
 const p=PALETTES.find(p=>p.id===palette),preview=el('div','','design-preview');preview.style.background=p.bg;preview.style.color=p.fg;
 const values=state.stage===0?layout:BLOCKS.map(b=>b.id);
 for(let i=0;i<4;i++){const block=BLOCKS.find(b=>b.id===values[i]);const slot=button(block?.text||'ช่อง '+(i+1),'slot-'+i,()=>{if(state.stage===0&&selected){layout=placeBlock(layout,selected,i);selected=null;hint='';render();}});slot.className='design-slot '+(block?.id||'empty');slot.style.color=p.fg;
 if(block?.id==='action'){slot.style.background=p.accent;slot.style.color=p.button;}else slot.style.background='transparent';
 if(state.stage===0){slot.ondragover=e=>e.preventDefault();slot.ondrop=e=>{e.preventDefault();layout=placeBlock(layout,e.dataTransfer.getData('text/plain'),i);selected=null;hint='';render();};}
 else slot.disabled=true;preview.append(slot);}panel.append(preview);
 if(state.stage===1)panel.append(el('small','Contrast: ข้อความ '+contrast(p.bg,p.fg).toFixed(2)+':1 · ปุ่ม '+contrast(p.accent,p.button).toFixed(2)+':1'));
 const h=el('p',hint);h.id='design-hint';h.setAttribute('role','status');panel.append(h);
 if(state.stage===0)panel.append(button('ล้าง Layout','clear',()=>{layout=[null,null,null,null];selected=null;hint='';render();}));
 const submit=button('ตรวจงาน','submit',()=>{const result=designEngine.submit(state,state.stage===0?layout:palette);hint=result.result.hint||'';change(result.state);render();});submit.disabled=state.stage===0&&layout.includes(null);panel.append(submit);}
 if(state.phase==='completed'&&!state.claimed)panel.append(button('รับรางวัล +150 XP / 70 Coins','claim',()=>{change(designEngine.claim(state).state);render();}));
 }
 return {show(v){panel.hidden=!v;render();},reset(){state=designEngine.initial();layout=[null,null,null,null];selected=null;palette='mist';hint='';writeQuest(storage,KEY,state);panel.hidden=true;},get phase(){return state.phase;},get stage(){return state.stage;},get claimed(){return state.claimed;},get reward(){return designEngine.rewardFor(state);},get label(){return state.claimed?'Design: สำเร็จแล้ว':state.phase==='completed'?'Design: รับรางวัล':state.phase==='active'?'Design: ขั้น '+(state.stage+1)+'/2':'Design: รับภารกิจ';}};
}
