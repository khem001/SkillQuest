// Graphics choices are independent from physics and quest progress.
export const GRAPHICS_KEY='skillquest.graphics.v1';
export const PRESETS=Object.freeze({
 low:Object.freeze({pixelRatio:.85,shadowSize:0,rounded:false}),
 medium:Object.freeze({pixelRatio:1.25,shadowSize:512,rounded:true}),
 high:Object.freeze({pixelRatio:1.75,shadowSize:1024,rounded:true})
});
export function normalizePreset(value){return Object.hasOwn(PRESETS,value)?value:'medium';}
export function loadGraphics(storage){try{return normalizePreset(storage?.getItem(GRAPHICS_KEY));}catch{return 'medium';}}
export function saveGraphics(storage,value){try{storage?.setItem(GRAPHICS_KEY,normalizePreset(value));}catch{}return normalizePreset(value);}
export function pixelRatioFor(preset,dpr){return Math.min(Number.isFinite(dpr)&&dpr>0?dpr:1,PRESETS[normalizePreset(preset)].pixelRatio);}
// Test the camera-facing ray from the player's torso against a wall's world-space AABB.
// Returns true only for a wall between the character and the camera, not behind them.
export function wallOccludes(mesh,p,yaw){
 const [x,y,z,w,h,d]=mesh;
 if(![x,y,z,w,h,d,p.x,p.z,yaw].every(Number.isFinite))return false;
 const origin=[p.x,.8,p.z],direction=[Math.sin(yaw),19/21.213,Math.cos(yaw)];
 const center=[x,y,z],half=[w/2,h/2,d/2];let enter=0,exit=21.213;
 for(let i=0;i<3;i++){const lo=center[i]-half[i],hi=center[i]+half[i],v=direction[i],o=origin[i];
 if(Math.abs(v)<1e-8){if(o<lo||o>hi)return false;continue;}
 let a=(lo-o)/v,b=(hi-o)/v;if(a>b)[a,b]=[b,a];enter=Math.max(enter,a);exit=Math.min(exit,b);if(enter>exit)return false;}
 return exit>0;
}
export function wallHeight(mesh,hidden){if(!hidden)return mesh;const copy=mesh.slice();copy[1]=.075;copy[4]=.15;return copy;}
