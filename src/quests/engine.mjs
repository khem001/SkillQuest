// Shared quest lifecycle; evaluators are content-specific and reward totals are derived.
export function createQuestEngine({stages,reward,requiresWorldAction=false,legacy=false,unlock=()=>true}){
 if(!Array.isArray(stages)||!stages.length||stages.some(s=>typeof s.evaluate!=='function'))throw Error('Quest needs evaluators');
 const initial=()=>({phase:'available',attempts:0,claimed:false,...(legacy?{}:{stage:0})});
 const accept=(s,context)=>s.phase==='available'&&unlock(context)?{...s,phase:'active'}:s;
 function submit(s,input){
  if(s.phase!=='active')return {state:s,result:{ok:false,reason:'inactive'}};
  const i=legacy?0:s.stage;if(!Number.isInteger(i)||!stages[i])return {state:s,result:{ok:false,reason:'invalid'}};
  const result=stages[i].evaluate(input);
  if(result.reason==='invalid')return {state:s,result};
  let next={...s,attempts:Math.min(1000000,s.attempts+1)};
  if(result.ok){if(i+1<stages.length)next.stage=i+1;else next.phase=requiresWorldAction?'verified':'completed';}
  return {state:next,result};
 }
 const finish=s=>requiresWorldAction&&s.phase==='verified'?{...s,phase:'completed'}:s;
 const claim=s=>s.phase==='completed'&&!s.claimed?{state:{...s,claimed:true},reward:{...reward}}:{state:s,reward:null};
 function restore(raw){
  const allowed=['available','active','completed',...(requiresWorldAction?['verified']:[])];
  if(!raw||!allowed.includes(raw.phase))return initial();
  const stage=raw.phase==='available'?0:raw.phase==='active'?raw.stage:stages.length-1;
  if(!legacy&&(!Number.isInteger(stage)||stage<0||stage>=stages.length))return initial();
  const attempts=Number.isSafeInteger(raw.attempts)?Math.max(0,Math.min(raw.attempts,1000000)):0;
  return {phase:raw.phase,attempts,claimed:raw.phase==='completed'&&raw.claimed===true,...(legacy?{}:{stage})};
 }
 return {initial,accept,submit,finish,claim,restore,rewardFor:s=>s.phase==='completed'&&s.claimed?{...reward}:Object.fromEntries(Object.keys(reward).map(k=>[k,0]))};
}
export function readQuest(storage,key,engine){try{return engine.restore(JSON.parse(storage?.getItem(key)||'null'));}catch{return engine.initial();}}
export function writeQuest(storage,key,state){try{if(!storage)return false;storage.setItem(key,JSON.stringify(state));return true;}catch{return false;}}
export function sumRewards(...rewards){const total={};for(const r of rewards)for(const [k,v] of Object.entries(r))total[k]=(total[k]||0)+v;return total;}
