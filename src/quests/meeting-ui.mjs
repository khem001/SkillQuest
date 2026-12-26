import {SCENARIOS,meetingEngine} from './meeting.mjs';
import {readQuest,writeQuest} from './engine.mjs';
const KEY='skillquest.meeting.v1';
export function createMeetingUI({storage,refresh,isUnlocked}){
 const panel=document.getElementById('meeting-panel');let state=readQuest(storage,KEY,meetingEngine),feedback='',score=null;
 const change=s=>{state=s;writeQuest(storage,KEY,s);refresh();};
 const el=(tag,text,cls)=>{const e=document.createElement(tag);e.textContent=text;if(cls)e.className=cls;return e;};
 function button(label,id,handler){const b=el('button',label);b.type='button';b.dataset.meetingAction=id;b.onclick=handler;return b;}
 function render(){if(panel.hidden)return;panel.replaceChildren();panel.append(el('h3','ภารกิจ: ประชุมให้ได้ข้อสรุป'));
 if(!isUnlocked()){panel.append(el('p','ส่งรายงานให้ Alex และรับรางวัลก่อนเปิดภารกิจประชุม','quest-explain'));return;}
 if(state.phase==='available'){panel.append(el('p','Alex: ช่วยนำการประชุมให้ทีมส่งงานได้ตรงเวลา','quest-explain'));panel.append(button('เริ่มประชุม','accept',()=>{change(meetingEngine.accept(state,{handoffClaimed:true}));render();}));}
 if(state.phase==='active'){const s=SCENARIOS[state.stage];panel.append(el('strong',s.title));panel.append(el('p',s.brief,'quest-explain'));for(const c of s.choices)panel.append(button(c.text,c.id,()=>{const r=meetingEngine.submit(state,c.id);feedback=r.result.hint;score=r.result.score;change(r.state);render();}));}
 if(feedback){const p=el('p','คะแนนการตัดสินใจล่าสุด '+score+'/100 · '+feedback,'meeting-feedback');p.id='meeting-feedback';p.setAttribute('role','status');panel.append(p);}
 if(state.phase==='completed')panel.append(el('p',state.claimed?'รับรางวัลแล้ว · ใช้หลักเป้าหมาย ความสำคัญ และการยืนยันผลในงานจริง':'ประชุมสำเร็จ ครบทั้งสามขั้นตอน','quest-explain'));
 if(state.phase==='completed'&&!state.claimed)panel.append(button('รับรางวัล +140 XP / 65 Coins','claim',()=>{change(meetingEngine.claim(state).state);render();}));
 }
 return {show(v){panel.hidden=!v;render();},render,reset(){state=meetingEngine.initial();feedback='';score=null;writeQuest(storage,KEY,state);panel.hidden=true;},get phase(){return state.phase;},get stage(){return state.stage;},get claimed(){return state.claimed;},get reward(){return isUnlocked()?meetingEngine.rewardFor(state):meetingEngine.rewardFor(meetingEngine.initial());},get label(){return !isUnlocked()?'Meeting: ส่งรายงานก่อน':state.claimed?'Meeting: สำเร็จแล้ว':state.phase==='completed'?'Meeting: รับรางวัล':state.phase==='active'?'Meeting: ขั้น '+(state.stage+1)+'/3':'Meeting: เริ่มประชุม';}};
}
