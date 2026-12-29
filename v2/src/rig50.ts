import {Quaternion,Bone,BufferAttribute,BufferGeometry,Group,MeshLambertMaterial,Skeleton,SkinnedMesh} from 'three'
import {group,Carver,tau} from './carve'
import {cast,source,need} from './forms'

const fitted=new Map<string,BufferGeometry>()
const joints:Record<string,number[]>={
 knight:[.365,.101,.19,.267,.18,.465,.31,.43],
 mage:[.448,.117,.209,.301,.207,.546,.382,.514],
 healer:[.49,.105,.203,.277,.236,.568,.421,.552],
 boy:[.677,.132,.292,.436,.344,.747,.542,.748],
 girl:[.608,.139,.292,.403,.32,.719,.46,.659],
 elder:[.554,.135,.304,.45,.292,.667,.403,.59]
}
function smooth(x:number,a:number,b:number){
 const p=Math.max(0,Math.min(1,(x-a)/(b-a)))
 return p*p*(3-2*p)
}
function skin(k:string){
 if(fitted.has(k))return fitted.get(k)!
 const geometry=source(k)!.geo.clone(),pos=geometry.attributes.position
 const [,ax,elbow,,hip,neck,low,high]=joints[k]
 const idx=new Uint16Array(pos.count*4),weights=new Float32Array(pos.count*4)
 for(let j=0;j<pos.count;j++){
  const x=pos.getX(j),y=pos.getY(j),u=Math.abs(x),side=x<0?0:1
  const long=k==='boy'||k==='girl'||k==='elder'
  // Hands lie above the shoulders on the wide-sleeved figures. Exclude hair and hat from the arm weights.
  const end=long?smooth(u,.17,.226):smooth(u,.223,.254)
  const upper=high+end*(long?.165:.039)
  const arm=smooth(u,ax-.017,ax+.037)*smooth(y,low-.028,low+.013)*(1-smooth(y,upper-.005,upper+.018))
  const bend=smooth(u,elbow-.047,elbow+.039)
  const head=smooth(y,neck-.055,neck+.022)
  const leg=(1-smooth(y,hip-.052,hip+.024))*smooth(u,.002,.04)
  idx.set([0,head>0?1:2+side,4+side*2,5+side*2],4*j)
  const mix=head||leg
  weights.set([(1-arm)*(1-mix),(1-arm)*mix,arm*(1-bend),arm*bend],4*j)
 }
 geometry.setAttribute('skinIndex',new BufferAttribute(idx,4))
 geometry.setAttribute('skinWeight',new BufferAttribute(weights,4))
 fitted.set(k,geometry);return geometry
}
function tool(grip:Group,mat:MeshLambertMaterial,job:number,gear:number[],i:number){
 const a=new Carver(),gold='#ffc042',jade='#5cf6e0'
 const id=gear[i===1?1:0]||0
 const gem=['#74e4ff','#fb5777','#6aef8d','#ce8aff','#ffac48','#ff87cd',jade][Math.max(0,id)%7]
 const l=1+Math.min(.28,Math.max(0,id)*.0025+(gear[6]||0)*.032)
 if(i>0){
  if(job)return
  a.ball('#603660',3,0,5,12,14,4,1);a.ball('#367bba',3,0,6,11,13,4,1)
  a.ring(gold,3,0,8,10,1.5);a.ball(gem,3,0,10,5,6,2)
 }else{
  a.cone('#824034',0,job?5:0,0,1.55,1.45,job?44:17)
  a.ball(gold,0,job?-17:-9,0,2.45)
  if(job===0){
   a.box(gold,0,6,0,17,3.4,4,true);a.ball(gem,0,6,2,3)
   a.box('#ddffff',0,19,0,5.3,24,2.1,true)
   a.cone('#bafaff',0,34,0,3.3,.12,9,4)
   a.box(gem,0,18,1.1,1.4,21,.3)
  }else if(job===1){
   a.ring(gold,0,31,0,8,1.8);a.ball(gem,0,31,0,5,6,5,1)
   a.ball('#fffde2',-2,33,3,1.6)
  }else{
   for(let n=0;n<6;n++)a.ball('#fffbea',6*Math.sin(n*tau/6),31+6*Math.cos(n*tau/6),0,4.3,4.3,2.5,1)
   a.ball(gold,0,31,1,5,5,4.7,1);a.ball(jade,4,20,0,5,2,3)
  }
 }
 const m=a.finish(grip,mat);m.scale.setScalar(.0096*l)
}
export type Motion={strike?:number,jump?:number,guard?:number,roll?:number,low?:boolean,swim?:boolean}
export function fittedPerson(parent:Group,mat:MeshLambertMaterial,job:number,n:number,gear:number[]){
 const npc=n>=0,k=npc?['boy','girl','elder'][[2,5,6,8,14,18,21,25,28,32,36].includes(n)?2:[1,3,10,13,15,17,19,22,26,30,33,34,38].includes(n)?1:0]:cast[job]
 need(k)
 const shape=source(k)
 if(!shape)return
 const body=group(parent),scale=group(body),m=shape.mat.clone()
 if(npc){
  // Shift the dye of each resident's clothes while leaving skin, eyes and hair intact.
  m.customProgramCacheKey=()=>'village-dye'
  m.onBeforeCompile=shader=>{
   shader.uniforms.dyeAngle={value:(n*2.4)%6.283}
   shader.vertexShader='varying float clothY;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nclothY=position.y;')
   shader.fragmentShader='uniform float dyeAngle; varying float clothY;\n'+shader.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
    vec3 axis=normalize(vec3(1.));
    vec3 initial=diffuseColor.rgb;
    vec3 dyed=initial*cos(dyeAngle)+cross(axis,initial)*sin(dyeAngle)+axis*dot(axis,initial)*(1.-cos(dyeAngle));
    float dye=(1.-smoothstep(.30,.48,clothY))*smoothstep(.10,.17,clothY);
    diffuseColor.rgb=mix(initial,max(vec3(.012),dyed),dye*.69);`)
  }
 }
 const mesh=new SkinnedMesh(skin(k),m);mesh.userData.sharedShape=true
 mesh.frustumCulled=false
 function bone(parent:Bone|SkinnedMesh,x=0,y=0,z=0){
  const b=new Bone();b.position.set(x,y,z);parent.add(b);return b
 }
 const [h,x,e,w,hip,neck]=joints[k],base=bone(mesh),head=bone(base,0,neck)
 const legs=[-1,1].map(i=>bone(base,i*.065,hip))
 const arms=[-1,1].map(i=>{
  const upper=bone(base,i*x,h),fore=bone(upper,i*(e-x)),hand=group(fore,i*(w-e),0,.045)
  if(!npc||n===7)tool(hand,mat,job,gear,i)
  return {upper,fore,hand,i}
 })
 mesh.bind(new Skeleton([base,head,...legs,...arms.flatMap(a=>[a.upper,a.fore])]))
 scale.add(mesh);scale.scale.setScalar(npc?72+(n%5)*2:96)
 const counter=new Quaternion()
 const cape=group(base,0,h-.023,-.088),a=new Carver()
 if(!npc){
  const color=['','#43b49a','#e86694','#e89d38'][gear[5]]||['#2555ac','#7a2c9f','#1b926a'][job]
  for(const i of [-1,1]){
   a.tri(color,[0,0,0],[.116*i,0,0],[.17*i,-.271,-.035])
   a.tri(color,[0,0,0],[0,-.29,-.06],[.17*i,-.271,-.035])
   a.post('#ffbe42',0,-.29,-.06,.17*i,-.271,-.035,.009)
  }
  a.finish(cape,mat)
  const dyes=['#7ae4ff','#b1f66c','#ff97aa','#ffd466','#ac86ff','#98ffee']
  const metal=(slot:number)=>dyes[Math.max(0,gear[slot]||0)%dyes.length]
  if(gear[1]>=0){
   a.post(metal(1),-.087,h-.099,.106,.087,h-.099,.106,.011)
   a.ball('#ffcd4a',0,h-.098,.127,.03,.027,.021,1)
  }
  if(gear[2]>=0){
   for(const i of [-1,1])a.ball(metal(2),.091*i,h-.023,.085,.02,.02,.02,1)
  }
  a.finish(base,mat)
  if(gear[3]>=0||gear[4]>=0){
   const charm=group(base,0,h-.083,.127)
   a.ring('#ffcf50',0,0,0,.033,.006);a.ball(metal(gear[4]>=0?4:3),0,0,.01,.027,.031,.017)
   a.finish(charm,mat)
  }
 }else{
  const charm=['#ffc155','#f16c67','#73f7db','#96baff','#f991cc'][n%5]
  if(n===3||n===30||n===9||n===23||n===11){
   a.box('#713d37',0,h-.02,-.17,.35,.265,.17,true);a.box(charm,0,h+.035,-.258,.33,.12,.025,true)
   for(const i of [-1,1])a.post('#c17a37',.09*i,h+.018,.111,.103*i,h-.226,.108,.011)
  }
  if([1,13,15,19,33,38].includes(n)){
   for(let j=0;j<5;j++)a.ball(charm,.128+Math.sin(j*tau/5)*.033,.205+Math.cos(j*tau/5)*.033,.117,.026,.027,.021,1)
   a.finish(head,mat)
  }
  a.ring('#ffc94e',0,h-.085,.129,.032,.009)
  a.ball(charm,0,h-.085,.129,.03,.04,.028,1);a.finish(base,mat)
 }
 let yaw=0,walk=0,start=true,px=0,pz=0
 return {body,update(X:number,Z:number,angle:number,t:number,phase:number,moving:boolean,dt:number,wave=false,motion:Motion={}){
  if(npc&&!start&&Math.hypot(X-px,Z-pz)>.02)angle=Math.atan2(X-px,Z-pz)
  px=X;pz=Z
  const turn=Math.atan2(Math.sin(angle-yaw),Math.cos(angle-yaw))
  yaw+=start||!t?turn:turn*(1-Math.exp(-dt*(motion.strike?38:19)))
  walk+=((moving?1:0)-walk)*(start?1:1-Math.exp(-dt*23));start=false
  const step=Math.sin(tau*phase)*walk,bob=Math.abs(step),lift=motion.jump||0,hit=motion.strike||0
  const crouch=motion.low?.075:0,block=motion.guard||0
  body.position.set(X,1,Z);body.rotation.y=yaw
  base.position.y=.018*bob+Math.sin(3*t)*.004-crouch-.023*block
  base.rotation.set(.09*walk+crouch*3+.11*hit+(motion.swim?.35:0),-.38*hit,step*.035+(motion.roll||0))
  head.rotation.set(-.32-.085*walk+.024*Math.sin(2*t),.09*Math.sin(t*1.74)*(1-walk),-.03*step)
  cape.rotation.x=.34+walk*.4+lift*.23+.08*Math.sin(5*t)
  legs.forEach((leg,j)=>{
   const i=j?1:-1
   leg.rotation.x=-step*i*.53+lift*i*.56+crouch*4
   leg.position.y=hip+Math.max(0,i*Math.cos(tau*phase))*.036*walk
  })
  for(const {upper,fore,hand,i} of arms){
   const greet=wave&&i<0,swipe=i<0?hit:block
   const spread=greet?.49+.21*Math.sin(t*7):(k==='elder'?-1.36:k==='girl'?-1.29:-1.14)+.12*bob+.47*lift+.5*swipe
   upper.rotation.set(.4*step*i-.17-1.09*swipe,-.09*i,spread*i)
   fore.rotation.y=-i*(.37+swipe*.36+.06*Math.sin(t*3))
   hand.rotation.set(.09+1.44*swipe+.14*step*i,0,i<0?.37-.44*swipe:-.1)
   counter.multiplyQuaternions(upper.quaternion,fore.quaternion).invert()
   hand.quaternion.premultiply(counter)
  }
 }}
}
