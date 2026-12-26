import {SKILLS,profile,skillStatus,unlockSkill,readSkills,saveSkills} from './progression.mjs';
export function createProfileUI({storage,context,refresh,onCourses}){
 const panel=document.getElementById('profile-panel');let unlocked=readSkills(storage);
 function element(tag,text,cls){const el=document.createElement(tag);el.textContent=text;if(cls)el.className=cls;return el;}
 const reasons={level:'ระดับยังไม่ถึง','skill-xp':'Skill XP ยังไม่พอ',prerequisite:'ต้องปลดล็อกทักษะก่อนหน้า',points:'Skill Point ไม่พอ'};
 function render(){if(panel.hidden)return;const c=context(),p=profile(c,unlocked);panel.replaceChildren();
 panel.append(element('p','Level '+p.level+' · '+p.points+' Skill Point · XP '+p.xp,'profile-overview'));
 const courses=element('button','เรียนรู้ต่อ · Learning Path');courses.type='button';courses.id='profile-courses';courses.onclick=onCourses;panel.append(courses);
 panel.append(element('h3','Skill Tree'));
 for(const track of ['AI','Data','Communication','Design']){const section=element('section','','skill-track');section.append(element('h4',track));
 for(const n of SKILLS.filter(x=>x.track===track)){const row=element('div','','skill-node'),owned=p.unlocked.includes(n.id),status=skillStatus(n.id,p.unlocked,c);
 row.append(element('strong',n.name));row.append(element('small','Lv '+n.minLevel+' · '+n.minXp+' Skill XP · '+n.cost+' Point'));
 if(owned){row.append(element('span','ปลดล็อกแล้ว','skill-owned'));row.append(element('p',n.guide,'skill-guide'));}
 else{const b=element('button',status.ok?'ปลดล็อก · 1 Point':reasons[status.reason]||'ยังไม่พร้อม');b.type='button';b.dataset.skill=n.id;b.disabled=!status.ok;b.onclick=()=>{unlocked=unlockSkill(n.id,unlocked,context());saveSkills(storage,unlocked);refresh();render();};row.append(b);}section.append(row);}panel.append(section);}
 panel.append(element('h3','Achievements'));
 const grid=element('div','','achievement-grid');for(const a of p.achievements){const badge=element('span',(a.earned?'✓ ':'○ ')+a.name,a.earned?'earned':'locked');badge.dataset.achievement=a.id;badge.dataset.earned=String(a.earned);grid.append(badge);}panel.append(grid);
 }
 return {show(visible){panel.hidden=!visible;render();},render,reset(){unlocked=[];saveSkills(storage,unlocked);panel.hidden=true;},get snapshot(){return profile(context(),unlocked);}};
}
