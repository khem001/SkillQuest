import {TRACKS,MAX_CATALOG_BYTES,importCatalog,recommendations} from './courses.mjs';
export function createCoursesUI({context}){
 const panel=document.getElementById('courses-panel');let courses=[],track='ai',message='ยังไม่มีแคตตาล็อก · เลือกไฟล์ CSV ที่ได้รับอนุญาตให้ใช้งาน',generation=0;
 const el=(tag,text,cls)=>{const e=document.createElement(tag);e.textContent=text;if(cls)e.className=cls;return e;};
 function render(){if(panel.hidden)return;panel.replaceChildren();panel.append(el('h3','เรียนรู้ต่อจากภารกิจ'));panel.append(el('p','ไม่จำเป็นต้องซื้อคอร์สเพื่อเล่นเกม ข้อมูลนำเข้าอยู่ในหน่วยความจำของเบราว์เซอร์เท่านั้น','quest-explain'));
 const input=el('input','');input.type='file';input.accept='.csv,text/csv';input.id='course-file';input.setAttribute('aria-label','นำเข้าแคตตาล็อกคอร์ส CSV');
 input.onchange=async()=>{const file=input.files?.[0];if(!file)return;const version=++generation;try{if(file.size>MAX_CATALOG_BYTES)throw Error('ไฟล์ใหญ่เกิน 4 MB');const text=await file.text();if(version!==generation)return;const next=importCatalog(text);courses=next;message='นำเข้าคอร์สที่ผ่านตัวกรอง '+courses.length+' รายการ';}catch(error){if(version!==generation)return;message='นำเข้าไม่สำเร็จ: '+error.message;}render();};panel.append(input);
 const clear=el('button','ล้างแคตตาล็อก');clear.type='button';clear.id='clear-courses';clear.onclick=()=>{generation++;courses=[];message='ล้างแคตตาล็อกแล้ว';render();};panel.append(clear);
 const status=el('p',message);status.id='course-status';status.setAttribute('role','status');panel.append(status);
 const tabs=el('div','','course-tabs');for(const t of TRACKS){const b=el('button',t.label);b.type='button';b.dataset.courseTrack=t.id;b.setAttribute('aria-pressed',String(track===t.id));b.onclick=()=>{track=t.id;render();};tabs.append(b);}panel.append(tabs);
 const t=TRACKS.find(t=>t.id===track),xp=context().rewards[t.key]||0;
 panel.append(el('p',t.label+' · '+xp+' Skill XP · '+(xp>=40?'แนะนำระดับกลาง':'แนะนำระดับพื้นฐาน'),'quest-explain'));
 const list=el('div','','course-list');for(const c of recommendations(courses,track,xp)){const card=el('div','','course-card'),link=el('a',c.title);link.href=c.url;link.target='_blank';link.rel='noopener noreferrer';card.append(link,el('small',c.level||'ไม่ระบุระดับ'));list.append(card);}if(!list.children.length)list.append(el('p',courses.length?'ไม่พบคอร์สตรงทักษะในไฟล์':'นำเข้าไฟล์เพื่อดูคอร์สที่ตรงทักษะ'));panel.append(list);
 }
 return {show(v){panel.hidden=!v;render();},render};
}
