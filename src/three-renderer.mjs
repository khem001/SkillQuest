import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {createRenderer as legacyRenderer} from './renderer.mjs';
import {PRESETS,normalizePreset,renderRatio} from './graphics.mjs';
export function createGameRenderer(canvas,legacy=false){
 if(legacy)return legacyRenderer(canvas);
 const context=canvas.getContext('webgl2',{antialias:true,alpha:false,powerPreference:'high-performance'});
 if(!context)return legacyRenderer(canvas);
 const renderer=new THREE.WebGLRenderer({canvas,context,antialias:true});
 renderer.setClearColor(0x202a40);renderer.outputColorSpace=THREE.SRGBColorSpace;
 renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.04;
 renderer.shadowMap.type=THREE.PCFSoftShadowMap;
 const scene=new THREE.Scene(),camera=new THREE.OrthographicCamera(-10,10,10,-10,.1,100);
 scene.add(new THREE.HemisphereLight(0xe5efff,0xb09985,1.75));
 const sun=new THREE.DirectionalLight(0xffe8d5,2.35);sun.position.set(-12,22,9);sun.castShadow=true;
 Object.assign(sun.shadow.camera,{left:-14,right:14,top:14,bottom:-14,near:.1,far:60});
 sun.shadow.bias=-.0005;sun.shadow.normalBias=.025;sun.shadow.camera.updateProjectionMatrix();scene.add(sun,sun.target);
 const capacity=2048,material=new THREE.MeshStandardMaterial({roughness:.82,metalness:0});
 function batch(geometry){const mesh=new THREE.InstancedMesh(geometry,material,capacity);mesh.count=0;mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);mesh.castShadow=true;mesh.receiveShadow=true;mesh.frustumCulled=false;scene.add(mesh);return {mesh,count:0};}
 const cube=batch(new THREE.BoxGeometry(1,1,1)),round=batch(new RoundedBoxGeometry(1,1,1,1,.13)),sphere=batch(new THREE.SphereGeometry(.5,12,8));
 const batches=[cube,round,sphere];
 const dummy=new THREE.Object3D(),color=new THREE.Color(),point=new THREE.Vector3();let width=0,height=0,ratio=0,preset='medium',scale=1;
 function setQuality(value){preset=normalizePreset(value);const q=PRESETS[preset];renderer.shadowMap.enabled=q.shadowSize>0;sun.castShadow=q.shadowSize>0;if(q.shadowSize&&sun.shadow.mapSize.x!==q.shadowSize){sun.shadow.map?.dispose();sun.shadow.map=null;sun.shadow.mapSize.set(q.shadowSize,q.shadowSize);}renderer.shadowMap.needsUpdate=true;}
 setQuality(preset);
 function add(batch,x,y,z,w,h,d,c,a=0){if(batch.count>=capacity)throw Error('Instance budget exceeded');dummy.position.set(x,y,z);dummy.scale.set(w,h,d);dummy.rotation.set(0,a,0);dummy.updateMatrix();batch.mesh.setMatrixAt(batch.count,dummy.matrix);batch.mesh.setColorAt(batch.count,color.setHex(c));batch.count++;}
 return {backend:'three',setQuality,setScale(v){scale=v;},get stats(){return {ratio,instances:batches.reduce((n,b)=>n+b.count,0),drawCalls:renderer.info.render.calls,triangles:renderer.info.render.triangles};},begin(target,zoom,yaw){
 for(const b of batches)b.count=0;const w=Math.max(1,canvas.clientWidth),h=Math.max(1,canvas.clientHeight),dpr=renderRatio(preset,devicePixelRatio||1,scale);
 if(w!==width||h!==height||dpr!==ratio){width=w;height=h;ratio=dpr;renderer.setPixelRatio(dpr);renderer.setSize(w,h,false);}
 const aspect=w/h,hh=zoom*Math.max(1,1/aspect);camera.left=-hh*aspect;camera.right=hh*aspect;camera.top=hh;camera.bottom=-hh;
 camera.position.set(target.x+Math.sin(yaw)*21.213,19,target.z+Math.cos(yaw)*21.213);camera.lookAt(target.x,0,target.z);camera.updateProjectionMatrix();camera.updateMatrixWorld();
 },box(x,y,z,w,h,d,c,a=0){add(cube,x,y,z,w,h,d,c,a);},rounded(x,y,z,w,h,d,c,a=0){add(PRESETS[preset].rounded?round:cube,x,y,z,w,h,d,c,a);},
 sphere(x,y,z,w,h,d,c,a=0){add(PRESETS[preset].rounded?sphere:cube,x,y,z,w,h,d,c,a);},
 end(){for(const b of batches){b.mesh.count=b.count;b.mesh.instanceMatrix.needsUpdate=true;if(b.mesh.instanceColor)b.mesh.instanceColor.needsUpdate=true;}renderer.render(scene,camera);},project(x,y,z){point.set(x,y,z).project(camera);return {x:(point.x+1)*width/2,y:(1-point.y)*height/2,visible:Math.abs(point.x)<1.08&&Math.abs(point.y)<1.08};}};
}
