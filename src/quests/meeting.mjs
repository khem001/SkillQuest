import {createQuestEngine} from './engine.mjs';
export const MEETING_REWARD=Object.freeze({xp:140,coins:65,communicationSkillXp:30});
export const SCENARIOS=Object.freeze([
 {title:'1. เปิดการประชุม',brief:'ทีมต้องส่งรายงานให้ลูกค้าพรุ่งนี้ แต่ยังไม่ทราบว่าข้อมูลครบหรือไม่ คุณมีเวลาประชุม 15 นาที',choices:[
 {id:'guess',text:'รับปากลูกค้าทันทีโดยไม่ตรวจสอบ',score:0,feedback:'อาจสร้างความคาดหวังที่ทีมทำไม่ได้'},
 {id:'clarify',text:'ยืนยันเป้าหมาย กำหนดส่ง และข้อมูลที่ยังขาด',score:100,feedback:'ทีมเข้าใจเป้าหมายและความเสี่ยงตรงกัน'},
 {id:'agenda',text:'ให้ทุกคนรายงานสถานะสั้น ๆ แล้วสรุปสิ่งที่ต้องตัดสินใจ',score:85,feedback:'ได้ข้อมูลจากทีมและสามารถจัดวาระได้'}]},
 {title:'2. จัดลำดับงาน',brief:'Nori พบข้อมูลยอดขายไม่ครบ ส่วน Pim กำลังปรับสีสไลด์ เหลือเวลาอีกหนึ่งชั่วโมงก่อนส่งงาน',choices:[
 {id:'polish',text:'ให้ทุกคนปรับสีสไลด์ก่อน',score:20,feedback:'งานตกแต่งไม่แก้ความเสี่ยงของข้อมูล'},
 {id:'parallel',text:'ให้ Nori ตรวจข้อมูลและ Pim เตรียมสไลด์ส่วนที่ยืนยันแล้ว',score:100,feedback:'จัดงานคู่ขนานโดยไม่ใช้ข้อมูลที่ยังไม่ยืนยัน'},
 {id:'verify',text:'ตรวจข้อมูลที่จำเป็นต่อการตัดสินใจก่อน แล้วค่อยปรับสไลด์',score:90,feedback:'ให้ความสำคัญกับความถูกต้องก่อนความสวยงาม'}]},
 {title:'3. ปิดการประชุม',brief:'ทีมตกลงแนวทางแล้ว แต่ต้องยืนยันผู้รับผิดชอบและเวลาส่งงาน',choices:[
 {id:'leave',text:'จบประชุมทันทีโดยไม่สรุป',score:0,feedback:'ทีมอาจเข้าใจหน้าที่และเวลาส่งไม่ตรงกัน'},
 {id:'recap',text:'สรุปผู้รับผิดชอบ งาน กำหนดเวลา และให้ทีมยืนยัน',score:100,feedback:'มีข้อตกลงที่ชัดเจนและติดตามได้'},
 {id:'written',text:'ส่งบันทึกการตัดสินใจพร้อมผู้รับผิดชอบและขอให้ยืนยัน',score:90,feedback:'มีหลักฐานและช่องทางตรวจสอบความเข้าใจ'}]}
].map(s=>Object.freeze({...s,choices:Object.freeze(s.choices.map(Object.freeze))})));
export function evaluateMeeting(stage,id){
 const choice=SCENARIOS[stage]?.choices.find(c=>c.id===id);
 if(!choice)return {ok:false,reason:'invalid',hint:'เลือกคำตอบในสถานการณ์นี้',score:0};
 return {ok:choice.score>=80,reason:choice.score>=80?'correct':'decision',hint:choice.feedback,score:choice.score};
}
export const meetingEngine=createQuestEngine({stages:SCENARIOS.map((_,i)=>({evaluate:id=>evaluateMeeting(i,id)})),reward:MEETING_REWARD,unlock:c=>c?.handoffClaimed===true});
