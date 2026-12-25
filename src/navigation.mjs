import {blocked} from './logic.mjs';
export const NPC_RADIUS=.30;
export function segmentClear(a,b,obstacles,r=NPC_RADIUS){
 const n=Math.max(1,Math.ceil(Math.hypot(b.x-a.x,b.z-a.z)/.08));
 for(let i=0;i<=n;i++)if(blocked(a.x+(b.x-a.x)*i/n,a.z+(b.z-a.z)*i/n,obstacles,r))return false;
 return true;
}
// Four-neighbor A* avoids diagonal corner clipping. The office grid is small (31 x 27).
export function createNavigation(obstacles,{step=.5,minX=-7.5,maxX=7.5,minZ=-6.5,maxZ=6.5,radius=NPC_RADIUS}={}){
 const cols=Math.round((maxX-minX)/step)+1,rows=Math.round((maxZ-minZ)/step)+1,n=cols*rows;
 const point=i=>({x:minX+(i%cols)*step,z:minZ+Math.floor(i/cols)*step});
 const open=new Uint8Array(n);for(let i=0;i<n;i++){const p=point(i);open[i]=!blocked(p.x,p.z,obstacles,radius);}
 const nearest=p=>{let best=-1,d=Infinity;for(let i=0;i<n;i++){if(!open[i])continue;const q=point(i),dist=Math.hypot(q.x-p.x,q.z-p.z);if(dist<d&&segmentClear(p,q,obstacles,radius)){best=i;d=dist;}}return best;};
 function find(start,goal){
 if(![start.x,start.z,goal.x,goal.z].every(Number.isFinite)||blocked(start.x,start.z,obstacles,radius)||blocked(goal.x,goal.z,obstacles,radius))return null;
 if([start,goal].some(p=>p.x<minX||p.x>maxX||p.z<minZ||p.z>maxZ))return null;
 if(segmentClear(start,goal,obstacles,radius))return [{...goal}];
 const a=nearest(start),b=nearest(goal);if(a<0||b<0)return null;
 const g=new Float64Array(n).fill(Infinity),prev=new Int32Array(n).fill(-1),closed=new Uint8Array(n);
 const target=point(b),heur=i=>{const p=point(i);return Math.abs(p.x-target.x)+Math.abs(p.z-target.z);};
 const pending=new Set([a]);g[a]=0;
 while(pending.size){let cur=-1,best=Infinity;for(const i of pending){const f=g[i]+heur(i);if(f<best){best=f;cur=i;}}
 if(cur===b){const raw=[{...goal}];for(let i=b;i>=0;i=prev[i])raw.push(point(i));raw.reverse();const result=[];let anchor=start,i=0;
 while(i<raw.length){let j=raw.length-1;while(j>i&&!segmentClear(anchor,raw[j],obstacles,radius))j--;if(!segmentClear(anchor,raw[j],obstacles,radius))return null;const next=raw[j];if(Math.hypot(next.x-anchor.x,next.z-anchor.z)>1e-8)result.push(next);anchor=next;i=j+1;}return result;}
 pending.delete(cur);closed[cur]=1;const x=cur%cols,z=Math.floor(cur/cols);
 for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]]){const xx=x+dx,zz=z+dz;if(xx<0||zz<0||xx>=cols||zz>=rows)continue;const next=zz*cols+xx;if(!open[next]||closed[next]||!segmentClear(point(cur),point(next),obstacles,radius))continue;const cost=g[cur]+step;if(cost<g[next]){g[next]=cost;prev[next]=cur;pending.add(next);}}
 }return null;
 }return {find};
}
