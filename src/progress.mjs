export const SAVE_KEY='skillquest.office.v1';
export function validateProgress(raw,stations){const ids=new Set(stations.map(s=>s.id)),visited=Array.isArray(raw?.visited)?[...new Set(raw.visited.filter(id=>ids.has(id)))]:[];return {visited,xp:visited.reduce((n,id)=>n+(id==='reception'?20:10),0)};}
export function loadProgress(storage,stations){try{return validateProgress(JSON.parse(storage?.getItem(SAVE_KEY)||'null'),stations);}catch{return validateProgress(null,stations);}}
export function saveProgress(storage,state,stations){try{if(!storage)return false;storage.setItem(SAVE_KEY,JSON.stringify({version:1,...validateProgress(state,stations)}));return true;}catch{return false;}}
export function getStorage(){try{return globalThis.localStorage;}catch{return null;}}
