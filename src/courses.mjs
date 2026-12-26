// Local-only catalog: no telemetry, no baked-in catalog, no remote fetch.
export const MAX_CATALOG_BYTES=4*1024*1024;
export const TRACKS=Object.freeze([
 {id:'ai',label:'AI',key:'aiSkillXp',pattern:/\bai\b|chatgpt|prompt|gemini|automation|ปัญญาประดิษฐ์|เอไอ/i},
 {id:'data',label:'Data',key:'dataSkillXp',pattern:/\bdata\b|excel|power bi|sql|spreadsheet|ข้อมูล|สเปรดชีต/i},
 {id:'design',label:'Design',key:'designSkillXp',pattern:/design|figma|ux\b|ui\b|canva|ออกแบบ|กราฟิก/i},
 {id:'communication',label:'Communication',key:'communicationSkillXp',pattern:/communication|meeting|presentation|leadership|soft skills|สื่อสาร|ประชุม|นำเสนอ|ทำงานเป็นทีม/i}
]);
export function parseCSV(text){
 if(typeof text!=='string'||text.length>MAX_CATALOG_BYTES)throw Error('ไฟล์ใหญ่เกินกำหนด');
 text=text.replace(/^\uFEFF/,'');const rows=[];let row=[],field='',quoted=false,closed=false;
 const push=()=>{row.push(field);field='';closed=false;};
 for(let i=0;i<text.length;i++){const c=text[i];
 if(quoted){if(c==='"'){if(text[i+1]==='"'){field+='"';i++;}else{quoted=false;closed=true;}}else field+=c;continue;}
 if(c===','||c==='\n'||c==='\r'){push();if(c!==','){if(c==='\r'&&text[i+1]==='\n')i++;rows.push(row);row=[];if(rows.length>10001)throw Error('จำนวนแถวเกินกำหนด');}continue;}
 if(closed)throw Error('รูปแบบ CSV ไม่ถูกต้อง');
 if(c==='"'){if(field)throw Error('รูปแบบ CSV ไม่ถูกต้อง');quoted=true;}else field+=c;
 }if(quoted)throw Error('เครื่องหมายคำพูดใน CSV ไม่ครบ');if(field||row.length||closed){push();rows.push(row);}return rows;
}
export function safeCourseURL(value){
 try{const u=new URL(value);if(u.protocol!=='https:'||u.hostname!=='futureskill.co'||u.port||u.username||u.password||!/^\/course\/detail\/\d+\/?$/.test(u.pathname))return null;return u.origin+u.pathname.replace(/\/$/,'');}catch{return null;}
}
export function importCatalog(text){
 const [header,...rows]=parseCSV(text);const fields=['course_title','course_url','url_status','publication_status','platform','recommendation_ready','level','topic','subtopic','category'];
 if(!header||new Set(header).size!==header.length||fields.some(k=>!header.includes(k)))throw Error('หัวตารางไม่ตรงกับ course catalog');
 const index=Object.fromEntries(header.map((k,i)=>[k,i])),courses=[],seen=new Set();
 for(const r of rows){if(r.length!==header.length)continue;const get=k=>(r[index[k]]||'').trim();
 if(get('recommendation_ready').toLowerCase()!=='yes'||get('url_status')!=='standard_detail'||get('publication_status')!=='Published'||!get('platform').split(',').map(s=>s.trim()).includes('B2C'))continue;
 const url=safeCourseURL(get('course_url')),title=get('course_title');if(!url||!title||seen.has(url))continue;
 const tags=TRACKS.filter(t=>t.pattern.test([title,get('topic'),get('subtopic'),get('category')].join(' '))).map(t=>t.id);
 seen.add(url);courses.push({title:title.slice(0,300),url,level:get('level').slice(0,40),tags});
 }return courses;
}
export function recommendations(courses,track,skillXp=0,limit=3){
 if(!TRACKS.some(t=>t.id===track))return [];
 const preferred=skillXp>=40?'Intermediate':'Beginner';
 return courses.filter(c=>c.tags.includes(track)&&safeCourseURL(c.url)).map((c,i)=>({c,i,score:(c.level===preferred?3:c.level==='Beginner'?2:0)})).sort((a,b)=>b.score-a.score||a.i-b.i).slice(0,Math.max(0,Math.min(10,limit))).map(x=>x.c);
}
