import {fittedPerson,type Motion} from './rig50'
import {beast} from './beast50'
import {Group,MeshLambertMaterial} from 'three'
import {Carver,group,tau} from './carve'

const skin='#ffcb99',ink='#351e38',ivory='#fff8d2',gold='#ffbd32'
function flower(a:Carver,x:number,y:number,z:number,r:number){
 for(let i=0;i<5;i++){
  const t=i*tau/5
  a.ball(ivory,x+Math.sin(t)*r*.55,y+Math.cos(t)*r*.55,z,r*.45,r*.45,r*.22,1)
 }
 a.ball('#f69924',x,y,z+1,r*.35,r*.35,r*.26,1)
}
// Socket pivots: hips above ankles, arms hinged at shoulders, grips parented to wrists.
export function person(parent:Group,mat:MeshLambertMaterial,job:number,neighbor=-1,gear:number[]=[]){
 const fitted=fittedPerson(parent,mat,job,neighbor,gear)
 if(fitted)return fitted
 const body=group(parent),torso=group(body,0,17),head=group(torso,0,33,0),a=new Carver()
 const npc=neighbor>=0,knight=!npc&&!job,mage=!npc&&job===1
 const coat=npc?['#79a9de','#318f83','#f9a63e','#d64a60','#9471ce','#b4d942','#e46086','#68cee0'][neighbor%8]:['#3574bf','#8744ba','#32ac81'][job]
 const dark=npc?'#614067':['#284679','#503179','#20756f'][job]
 const hair=npc?['#45303d','#854428','#362c41','#b78d75'][neighbor%4]:['#763920','#533174','#1d5061'][job]
 const gem=['#78e9fa','#fc5271','#94ef88','#cb93ff','#ffc04e','#ff94db','#71f5d4'][Math.max(0,gear[0]||0)%7]
 const cloak=['','#57c69e','#de5f96','#eea535'][gear[5]]||dark
 const cape=group(torso,0,14,-5)
 a.cone(cloak,0,-7,-4,14,7,17,10);a.cone(gold,0,-15,-4,14.4,14,1.55);a.finish(cape,mat)
 a.cone(coat,0,5,0,13,9,20,14)
 a.cone(ivory,0,-3,0,13.5,13.1,2,14)
 a.cone(dark,0,4,0,11.9,11.8,3)
 a.box(gold,0,4,11.7,6,4,1.6,true)
 a.ball(knight?'#e34938':ivory,0,14,0,13,4,12,1)
 a.ball(gold,0,13,12,3.3,3.3,1.8,1)
 a.ball(gem,0,13,13.5,1.9,1.9,1,1)
 a.finish(torso,mat)
 a.ball(hair,0,1,-2,20.7,19,19,2)
 a.ball(skin,0,-1.6,3.7,18.8,16.6,16.9,2)
 for(const i of [-1,1]){
  a.ball(skin,18.4*i,-4,6,2.8,3.2,2.3,1)
  a.ball(hair,15.3*i,6.7,10.8,5.1,8,4.8,1)
  if(mage||npc&&neighbor%3===0)a.ball(hair,16*i,-9,-4,5.6,11,5,1)
  a.ball('#f98872',10.8*i,-6.2,16.35,2.65,1.26,1.38,1)
  a.post(ink,i*5,1.9,20,i*8.7,2.3,18.4,.65)
  a.post(ink,0,-8,19.4,i*1.93,-7,19.7,.58)
 }
 for(let i=-2;i<=2;i++)a.ball(hair,i*6.17,11+Math.abs(i)*.53+(i%2)*1.7,15.3-i*i*.82,5.53,5.98,4.4,1)
 if(knight){
  a.ball('#d22b3c',0,21,-7,5,8,12,1)
  a.ball('#b7ddf1',0,10,-1,22,14.8,21,2);a.cone('#f6c04e',0,9,-.1,22.2,22,3.6,22)
  for(let i=-2;i<=2;i++)a.post(dark,i*4,13,19.86-i*i*.48,i*4,16,18.8-i*i*.47,.8)
  a.ball(gold,0,11,21,4,4,1.5,1)
 }else if(mage){
  a.ball(dark,0,12,-1,27.6,3.3,26,2)
  a.cone(coat,0,22,-.6,21,7,18,18)
  a.cone(gold,0,16,-.6,19.6,17.8,2.6,18)
  a.post(coat,0,29,0,-14,28,-4,8,1)
  flower(a,12,17,14,5.4)
 }else if(!npc||neighbor%2){
  a.ball('#86d94b',-12,16,9,5,8,4,1)
  a.ball('#6cc845',-16,14,8,6,4,3,1)
  a.ball('#93d740',13,16,9,5,7,4,1)
  flower(a,12,12.7,15,7.1)
 }else{
  a.ball(coat,0,13,-1,21,9,20,1);a.cone(ivory,0,10,0,21.5,21,3,18)
  a.ball(ivory,0,21,0,4,4,4,1)
 }
 a.finish(head,mat)
 const eyes=group(head,0,-2.8,19.3)
 for(const i of [-1,1]){
  a.ball(ink,7*i,0,0,3.16,4.35,1.8,2)
  a.ball('#ffffff',7*i-.71,1.47,1.55,1.2,1.36,.7,1)
  a.ball('#ffdc9a',7*i+.55,-2.34,1.36,.65,.65,.5,1)
 }
 a.finish(eyes,mat)
 const joints=[-1,1].map(i=>{
  const arm=group(torso,11*i,12,0),elbow=group(arm,0,-7,0),foot=group(body,5.66*i,16,0)
  a.ball(coat,0,-3,0,4.7,6.5,4.7,1)
  a.cone(gold,0,-6.35,0,4.31,4.4,1.6)
  a.finish(arm,mat)
  a.post(dark,0,0,0,0,-5,0,3.72,3.2)
  a.cone(ivory,0,-4.15,0,3.97,3.97,2)
  a.ball(knight?'#a7cce0':skin,0,-7.21,.5,3.9,4.28,4,1)
  a.ball(knight?'#c6e0e9':skin,-i*3,-6.37,1.6,1.62,2,1.7,1)
  a.finish(elbow,mat)
  if(i===1&&!npc){
   const staff=group(elbow,0,-7.1,0)
   staff.rotation.z=-.46;staff.rotation.x=.87
   a.post('#955131',0,-6,0,0,knight?9:25,0,1.48)
   if(knight){
    a.box(gold,0,6,0,14,3.1,4,true);a.box('#dbf8fe',0,17,0,6,20,1.8)
    a.cone('#c1e7ff',0,30,0,3,0,6,4)
   }else{
    a.ring(gold,0,25,0,6.2,1.52);a.ball(gem,0,25,0,5.4,5.4,4.72,1)
    if(!mage){flower(a,0,25,4,5.72);a.ball('#9ee438',2.8,17.2,0,4,1.93,1.6,1)}
   }
   a.ball(gold,0,-5.83,0,2.26,2.27,2.25,1);a.finish(staff,mat)
  }else if(knight){
   a.ball(gold,-2,-7,4,9,11,3.1,1);a.ball('#d64246',-2,-7,5.44,7.3,9.4,2.8,1)
   a.box(ivory,-2,-7,8.2,2.95,10,1);a.box(ivory,-2,-6,8.3,9,2.65,1);a.finish(elbow,mat)
  }
  a.post(dark,0,0,0,0,-11,0,3.55)
  a.box('#713831',0,-11.5,1.37,8.97,8,11.67,true)
  a.box('#3d2a39',0,-14.67,1.37,9,2.32,11.69,true)
  a.cone(gold,0,-8,0,4.88,4.88,1.7);a.finish(foot,mat)
  return {arm,elbow,foot,i}
 })
 const zoom=npc?.84:1.22
 body.scale.setScalar(zoom)
 let yaw=0,walk=0,first=true,lastX=0,lastZ=0
 return {body,update(x:number,z:number,dir:number,time:number,phase:number,active:boolean,dt:number,wave=false,_motion?:Motion){
  if(npc&&Math.hypot(x-lastX,z-lastZ)>.025&&!first)dir=Math.atan2(x-lastX,z-lastZ)
  lastX=x;lastZ=z
  const turn=Math.atan2(Math.sin(dir-yaw),Math.cos(dir-yaw))
  yaw+=first||!time?turn:turn*(1-Math.exp(-dt*19));first=false
  walk+=((active?1:0)-walk)*(1-Math.exp(-dt*23))
  body.position.set(x,1,z);body.rotation.y=yaw
  const p=phase*tau,step=Math.sin(p)*walk
  torso.position.y=17+Math.abs(step)*2.2+Math.sin(time*3)*.39
  torso.rotation.x=walk*.12;torso.rotation.z=step*.042
  head.rotation.x=-.31-walk*.098+Math.sin(time*2.6)*.025
  head.rotation.y=.08*Math.sin(time*1.65)*(1-walk)
  eyes.scale.y=(time+job*.71+neighbor*.31)%4.1>3.976?.12:1
  cape.rotation.x=.23+walk*.36+.06*Math.sin(time*5)
  for(const {arm,elbow,foot,i} of joints){
   foot.rotation.x=-step*i*.52;foot.position.y=16+Math.max(0,i*Math.cos(p))*3.3*walk
   arm.rotation.z=i*(.21+Math.abs(step)*.08);arm.rotation.x=.42*step*i
   elbow.rotation.x=-.64+step*i*.08
   if(wave&&i<0){arm.rotation.z=-2.04+.2*Math.sin(time*7);elbow.rotation.x=-.42}
  }
 }}
}

export function companion(parent:Group,mat:MeshLambertMaterial,kind:string){
 const fresh=beast(parent,kind,kind==='cat'?40:36)
 if(fresh){
  const {root,tick}=fresh
  return {root,move(x:number,z:number,angle:number,t:number,travel:number,dt:number){tick(x,z,angle,t,travel,dt)}}
 }
 const root=group(parent),body=group(root,0,11),head=group(body,0,8,7),tail=group(body,0,1,-8)
 const hare=kind==='rabbit',owl=kind==='owlet',bird=kind==='bird'||owl,fox=kind==='cub',cat=kind==='cat',turtle=kind==='hatchling'
 const a=new Carver(),fur=({bird:'#ffc52c',owlet:'#b58867',cat:'#f59835',cub:'#ef732f',rabbit:'#fff4e5',squirrel:'#cd7636',otter:'#945736',hatchling:'#85c353'} as Record<string,string>)[kind]||'#eda446',white='#fff3cf',stripe='#b25118'
 a.ball(fur,0,0,0,8,8,11,1);a.ball(white,0,-2,3,7,6,9,1)
 if(turtle){
  a.ball('#245d52',0,4,-3,11.4,8,11,1);a.cone('#ffc859',0,3,-3,11.9,11.9,2)
  a.cone('#4baf67',0,11,-3,6,5,2,6)
 }
 a.finish(body,mat)
 a.ball(fur,0,1,0,11,10.1,9.6,2);a.ball(white,0,-2.4,4,9.4,6.92,6.38,1)
 for(const i of [-1,1]){
  if(hare){
   a.ball(fur,i*5,13,0,3.25,10.2,3,1);a.ball('#ffad99',i*5,13,2,2,7.3,2,1)
  }else if(cat||fox||owl){
   a.cone(fur,i*6.6,9,0,5,1,fox?14:10,5);a.cone('#ffad99',i*6.6,9,2,3.3,.56,fox?10:6,4)
  }else if(!bird&&!turtle)a.ball(fur,i*8,7,0,3.2,3.5,2.4,1)
  if(owl)a.ball(white,i*4.5,.8,7.8,5.2,6.3,1.95,1)
  a.ball(ink,4.22*i,-.4,9.36,owl?2.8:1.66,owl?3.5:2.25,1.2,1);a.ball('#ffffff',4.22*i-.4,.21,10.35,.68)
  a.ball('#ffaca2',6*i,-2.9,8,1.67,.8,.68,1)
  if(!bird)a.post(ink,0,-3,10.34,i*1.36,-3.6,9.99,.32)
 }
 if(bird)a.cone('#f47919',0,-2.5,10.77,2.55,.8,3.5,5)
 else if(!turtle)a.ball('#ac533e',0,-2.2,10.52,1.1,.82,.66,1)
 if(cat||kind==='squirrel')for(let i=-1;i<=1;i++)a.post(stripe,i*2.66,7,7.4,i*2.2,4.83,8.95,.75)
 a.finish(head,mat)
 if(hare)a.ball(white,0,2,-2,4.34,4.34,4.34,1)
 else if(fox||kind==='squirrel'){
  a.ball(fur,0,6,-8,6,11,7,1);a.ball(white,0,14,-8,5,6,5,1)
  if(!fox)a.ball(fur,0,15,-6,8,9,8,1)
 }else if(bird||turtle)a.cone(fur,0,1,-3,3,.4,6)
 else {a.post(fur,0,0,0,0,7,-8,2.19);a.post(fur,0,7,-8,0,15,-8,2.19);a.ball(white,0,15,-8,2.32,3.8,2.35,1)}
 a.finish(tail,mat)
 const paws=[-1,1].flatMap(i=>(bird?[1]:[-1,1]).map(k=>{
  const paw=bird?group(body,i*7,3,0):group(root,i*4,7,k*5)
  if(bird)a.ball(fur,i*4,-1,0,6,3.4,6,1)
  else{a.post(fur,0,1,0,0,-4,0,2.37);a.ball(white,0,-4.36,1,2.83,2.71,3.23,1)}
  a.finish(paw,mat);return {paw,i:i*k}
 }))
 root.scale.setScalar(bird?1.16:1.37)
 let yaw=0,started=false
 return {root,move(x:number,z:number,angle:number,t:number,travel:number,dt:number){
  const delta=Math.atan2(Math.sin(angle-yaw),Math.cos(angle-yaw))
  yaw+=!started||!t?delta:delta*(1-Math.exp(-dt*12));started=true
  root.position.set(x,bird?18+Math.sin(t*4)*2:1,z);root.rotation.y=yaw
  body.position.y=11+Math.sin(t*3)*.38+(hare?Math.abs(Math.sin(t*10))*6*travel:0)
  head.rotation.x=-.21;head.rotation.z=.08*Math.sin(t*2);tail.rotation.z=.67*Math.sin(t*3)
  for(const {paw,i} of paws)if(bird)paw.rotation.z=Math.sin(t*15)*.72*i
  else paw.rotation.x=Math.sin(t*16)*.7*travel*i
 }}
}
