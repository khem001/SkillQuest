// A deterministic route through clear corridors; no dependency on physics or renderer.
export const ROUTE=Object.freeze([[-5.3,-3.5],[-2.2,-3.5],[-2.2,-1.6],[4.7,-1.6],[4.7,-3.7],[5.4,-3.7]].map(([x,z])=>Object.freeze({x,z})));
export function newDelivery(){return {...ROUTE[0],segment:1,done:false};}
export function stepDelivery(p,distance){if(!Number.isFinite(distance)||distance<0)return p;while(!p.done&&distance>0){const q=ROUTE[p.segment],dx=q.x-p.x,dz=q.z-p.z,n=Math.hypot(dx,dz);if(n<=distance){p.x=q.x;p.z=q.z;distance-=n;p.segment++;p.done=p.segment>=ROUTE.length;}else{p.x+=dx/n*distance;p.z+=dz/n*distance;distance=0;}}return p;}
export function drawDelivery(r,p,time){const y=.07*Math.sin(time*4);r.box(p.x,.35+y,p.z,.46,.46,.42,0xe5effb);r.box(p.x,.67+y,p.z,.55,.3,.49,0x3a5375);r.box(p.x,.69+y,p.z+.25,.4,.12,.035,0x67e6fb);r.box(p.x,.91+y,p.z,.38,.08,.3,0xffe3a0);r.box(p.x,.12+y,p.z,.5,.12,.45,0x526c90);}
