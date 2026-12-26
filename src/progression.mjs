// XP and achievements are derived from existing exploration and quest saves.
export const PROGRESSION_KEY='skillquest.progression.v1';
export const LEVELS=Object.freeze([0,100,250,450,700,1000,1400,1900,2500,3200]);
export const SKILLS=Object.freeze([
 {id:'ai-foundation',track:'AI',name:'AI Workflow',xpKey:'aiSkillXp',minXp:30,minLevel:2,cost:1,requires:[],guide:'กำหนดเป้าหมาย ข้อจำกัด และวิธีตรวจผลก่อนมอบหมายงานให้ AI'},
 {id:'data-foundation',track:'Data',name:'Data Quality',xpKey:'dataSkillXp',minXp:40,minLevel:2,cost:1,requires:[],guide:'ตรวจความครบถ้วน ความซ้ำ และความถูกต้องของข้อมูลก่อนนำไปใช้'},
 {id:'communication-foundation',track:'Communication',name:'Clear Handoff',xpKey:'communicationSkillXp',minXp:20,minLevel:2,cost:1,requires:[],guide:'ระบุผู้รับ สิ่งที่ส่งมอบ และยืนยันความเข้าใจร่วมกัน'},
 {id:'design-foundation',track:'Design',name:'Visual Hierarchy',xpKey:'designSkillXp',minXp:50,minLevel:2,cost:1,requires:[],guide:'จัดลำดับข้อมูลให้ตรงเป้าหมายและตรวจ contrast ของข้อความ'},
 {id:'design-advanced',track:'Design',name:'Accessible Layout',xpKey:'designSkillXp',minXp:100,minLevel:4,cost:1,requires:['design-foundation'],guide:'ตรวจการใช้งานด้วยคีย์บอร์ด การอ่าน และการจัดวางบนหลายขนาดหน้าจอ'},
 {id:'ai-advanced',track:'AI',name:'AI Review',xpKey:'aiSkillXp',minXp:60,minLevel:4,cost:1,requires:['ai-foundation'],guide:'ทดสอบผลลัพธ์หลายกรณีและตรวจสอบข้อผิดพลาดก่อนใช้งานจริง'},
 {id:'data-advanced',track:'Data',name:'Data Validation',xpKey:'dataSkillXp',minXp:80,minLevel:4,cost:1,requires:['data-foundation'],guide:'กำหนดกฎตรวจสอบข้อมูลและเก็บประวัติการแก้ไขเพื่อให้ตรวจย้อนกลับได้'},
 {id:'communication-advanced',track:'Communication',name:'Team Alignment',xpKey:'communicationSkillXp',minXp:40,minLevel:4,cost:1,requires:['communication-foundation'],guide:'สรุปผู้รับผิดชอบ กำหนดเวลา และสิ่งที่ต้องยืนยันหลังการประชุม'}
].map(s=>Object.freeze({...s,requires:Object.freeze(s.requires)})));
const safe=v=>Number.isFinite(v)?Math.max(0,Math.floor(v)):0;
export function levelInfo(xp){xp=safe(xp);let level=1;while(level<LEVELS.length&&xp>=LEVELS[level])level++;const base=LEVELS[level-1],next=LEVELS[level]??null;return {level,xp,earned:level-1,within:xp-base,needed:next===null?0:next-base,remaining:next===null?0:next-xp,percent:next===null?100:Math.min(100,(xp-base)/(next-base)*100)};}
export function skillStatus(id,unlocked,context){
 const node=SKILLS.find(s=>s.id===id);if(!node)return {ok:false,reason:'unknown'};
 if(unlocked.includes(id))return {ok:false,reason:'owned'};
 if(levelInfo(context.xp).level<node.minLevel)return {ok:false,reason:'level'};
 if(safe(context.rewards?.[node.xpKey])<node.minXp)return {ok:false,reason:'skill-xp'};
 if(!node.requires.every(x=>unlocked.includes(x)))return {ok:false,reason:'prerequisite'};
 const spent=SKILLS.filter(s=>unlocked.includes(s.id)).reduce((n,s)=>n+s.cost,0);
 if(levelInfo(context.xp).earned-spent<node.cost)return {ok:false,reason:'points'};
 return {ok:true,reason:'available'};
}
export function restoreSkills(raw,context){
 const wanted=Array.isArray(raw?.unlocked)?new Set(raw.unlocked):new Set(),unlocked=[];
 // Preserve acquisition order on valid saves, while requiring every prerequisite.
 for(const id of wanted)if(skillStatus(id,unlocked,context).ok)unlocked.push(id);
 return unlocked;
}
export function unlockSkill(id,unlocked,context){const clean=restoreSkills({unlocked},context);return skillStatus(id,clean,context).ok?[...clean,id]:clean;}
export function achievements(context){const c=context.claims||{},visited=new Set(context.visited||[]);return [
 {id:'first-contact',name:'เริ่มต้นการเดินทาง',earned:visited.size>0},
 {id:'explorer',name:'นักสำรวจสำนักงาน',earned:visited.size>=6},
 {id:'ai-operator',name:'AI Operator',earned:c.ai===true},
 {id:'data-detective',name:'Data Detective',earned:c.data===true},
 {id:'team-player',name:'Team Player',earned:c.handoff===true},
 {id:'design-builder',name:'Design Builder',earned:c.design===true},
 {id:'meeting-lead',name:'Meeting Lead',earned:c.meeting===true},
 {id:'level-three',name:'Level 3',earned:levelInfo(context.xp).level>=3}
 ];}
export function profile(context,unlocked){const info=levelInfo(context.xp),clean=restoreSkills({unlocked},context);return {...info,unlocked:clean,points:info.earned-SKILLS.filter(s=>clean.includes(s.id)).reduce((n,s)=>n+s.cost,0),achievements:achievements(context)};}
export function readSkills(storage){try{const raw=JSON.parse(storage?.getItem(PROGRESSION_KEY)||'null');return Array.isArray(raw?.unlocked)?raw.unlocked:[];}catch{return [];}}
export function saveSkills(storage,unlocked){try{if(!storage)return false;storage.setItem(PROGRESSION_KEY,JSON.stringify({version:1,unlocked}));return true;}catch{return false;}}
