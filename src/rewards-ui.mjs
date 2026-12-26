import {SHOP,shopSnapshot,purchase,equip,appearance,readShop,saveShop} from './rewards.mjs';
export function createShopUI({storage,context,refresh}){
 const panel=document.getElementById('shop-panel');let raw=readShop(storage),look=appearance({equipped:{}});
 const snapshot=()=>shopSnapshot(raw,context());
 function el(tag,text,cls){const e=document.createElement(tag);e.textContent=text;if(cls)e.className=cls;return e;}
 function render(){if(panel.hidden)return;const c=context(),s=snapshot();panel.replaceChildren();panel.append(el('h3','Reward Shop'));panel.append(el('p','คงเหลือ '+s.balance+' Coins · ใช้ไป '+s.spent+' Coins','quest-explain'));
 for(const i of SHOP){const row=el('div','','shop-row'),swatch=el('span','','shop-swatch');swatch.style.background='#'+i.color.toString(16).padStart(6,'0');row.append(swatch,el('strong',i.name),el('small','Lv '+i.level+' · '+i.price+' Coins'));const owned=s.owned.includes(i.id),worn=s.equipped[i.slot]===i.id;
 const b=el('button',owned?worn?'ถอด':'สวมใส่':c.level<i.level?'ระดับยังไม่ถึง':s.balance<i.price?'Coins ไม่พอ':'ซื้อ');b.type='button';b.dataset.shopItem=i.id;b.dataset.owned=String(owned);b.dataset.equipped=String(worn);b.disabled=!owned&&(c.level<i.level||s.balance<i.price);b.onclick=()=>{raw=owned?equip(raw,i.id,context()):purchase(raw,i.id,context());saveShop(storage,raw);refresh();render();};row.append(b);panel.append(row);}
 panel.append(el('h3','ถ้วยรางวัล'));for(const a of c.achievements)panel.append(el('span',(a.earned?'✓ ':'○ ')+a.name,a.earned?'shop-earned':'shop-locked'));
 }
 return {show(v){panel.hidden=!v;render();},render,reset(){raw=null;saveShop(storage,{owned:[],equipped:{}});panel.hidden=true;look=appearance({equipped:{}});},get snapshot(){const s=snapshot();look=appearance(s);return s;},get appearance(){return look;}};
}
