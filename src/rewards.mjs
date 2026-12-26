export const SHOP_KEY='skillquest.shop.v1';
export const SHOP=Object.freeze([
 {id:'teal-shirt',name:'เสื้อ Ocean',slot:'shirt',color:0x349e9d,price:40,level:2},
 {id:'rose-shirt',name:'เสื้อ Rose',slot:'shirt',color:0xd6759b,price:70,level:3},
 {id:'blue-pack',name:'กระเป๋า Sky',slot:'pack',color:0x61a9e5,price:55,level:2},
 {id:'gold-badge',name:'เข็มกลัด Star',slot:'badge',color:0xffd66a,price:90,level:4},
 {id:'master-shirt',name:'เสื้อ Master',slot:'shirt',color:0x334b68,price:150,level:6}
].map(Object.freeze));
const slots=['shirt','pack','badge'],item=id=>SHOP.find(x=>x.id===id);
const funds=c=>Number.isFinite(c?.coins)?Math.max(0,Math.floor(c.coins)):0;
export function restoreShop(raw,context){
 const owned=[],equipped={shirt:null,pack:null,badge:null};let spent=0;
 for(const id of new Set(Array.isArray(raw?.owned)?raw.owned:[])){const i=item(id);if(i&&context.level>=i.level&&spent+i.price<=funds(context)){owned.push(id);spent+=i.price;}}
 for(const slot of slots){const id=raw?.equipped?.[slot];if(owned.includes(id)&&item(id).slot===slot)equipped[slot]=id;}
 return {owned,equipped};
}
export function shopSnapshot(raw,c){const state=restoreShop(raw,c),spent=state.owned.reduce((s,id)=>s+item(id).price,0);return {...state,spent,balance:funds(c)-spent};}
export function purchase(raw,id,c){const s=shopSnapshot(raw,c),i=item(id);if(!i||s.owned.includes(id)||c.level<i.level||s.balance<i.price)return restoreShop(raw,c);return {owned:[...s.owned,id],equipped:s.equipped};}
export function equip(raw,id,c){const s=restoreShop(raw,c),i=item(id);if(!i||!s.owned.includes(id))return s;return {...s,equipped:{...s.equipped,[i.slot]:s.equipped[i.slot]===id?null:id}};}
export function appearance(state){return {shirt:item(state.equipped.shirt)?.color??0x7669c9,pack:item(state.equipped.pack)?.color??0xe9b44e,badge:item(state.equipped.badge)?.color??null};}
export function readShop(storage){try{return JSON.parse(storage?.getItem(SHOP_KEY)||'null');}catch{return null;}}
export function saveShop(storage,state){try{if(!storage)return false;storage.setItem(SHOP_KEY,JSON.stringify(state));return true;}catch{return false;}}
