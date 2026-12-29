import {Group,MeshLambertMaterial} from 'three'
import {Carver,group,tau} from './carve'
import {tree,fence,blossom,bush} from './lots42'
import {model,need,landmarks} from './forms'
import {type Prop} from './world'
const honey='#ffbc3b',wood='#894632',dark='#483045',cream='#fff4cb'
const sizes:Record<string,number>={house:124,lodge:102,conch:95,pavilion:109,shrine:93,market:91,loom:87,storefront:107}
export const tint=['#ffffff','#ffe1c4','#ddfbff','#fff2ce','#ffd1df','#e1e2ff']
export function scenery(root:Group,m:MeshLambertMaterial,p:Prop,z:number,active:boolean){
 const {kind:k,n,x,y}=p,a=new Carver(),chapter=Math.floor(z/5)
 const base=group(root,x,0,y)
 let w=17,back=0
 let spin:Group|undefined
 if(sizes[k]){
  const name=k==='market'?'market':k==='shrine'||k==='pavilion'&&chapter===4?'moon':landmarks[chapter]
  need(name);const size=sizes[k],piece=model(base,name,size,tint[(n+z)%6],true)
  if(!piece){base.removeFromParent();return}
  back=size*.245;w=size*.5
  piece.rotation.y=k==='house'?(n-1)*.14:0
  for(const i of [-1,1]){
   bush(a,i*w*.83,back*.7,size*.108,chapter===5?'#87d6d9':'#7fbd48')
   blossom(a,i*w*.84,10,back*.94,n%2?cream:'#ff8e8d',4)
  }
 }else if(k==='tree'||k==='fir'){
  const scale=.72+.1*n
  if(k==='fir'){
   a.cone(wood,0,11,0,6,4,22)
   for(let j=0;j<3;j++){
    a.cone('#197073',0,26+15*j,0,28-5*j,1,35)
    a.cone('#eeffff',0,32+15*j,0,25-5*j,0,31)
   }
  }else tree(a,0,0,scale,chapter===1?1:chapter===4?2:z===3?2:n===1?3:0)
  w=31
 }else if(k==='bush'){bush(a,0,0,14);blossom(a,4,12,4,'#ffdbaa')}
 else if(k==='fence'){fence(a,0,0,26);w=11}
 else if(k==='crystal'||k==='boulder'){
  for(let j=-1;j<=1;j++){
   const h=k==='crystal'?(j?31:59):21
   const color=k==='boulder'?'#637b94':['#ba91fe','#62e8eb','#8192f8'][n%3]
   a.cone(color,j*15,h*.37,j*6,11,10,h*.74,6)
   a.cone(k==='boulder'?'#9ab5bc':'#adefff',j*15,h*.86,j*6,10,0,h*.31,6)
  }
  w=25
 }else if(k==='lamp'||k==='lantern'||k==='beacon'){
  a.cone(wood,0,15,0,2.1,1.6,30);a.cone(dark,0,4,0,6,5,8)
  a.ball(k==='lantern'&&n?'#a4f8ff':'#ffca45',0,32,0,8,10,8,1);a.cone('#583039',0,42,0,10,1,7,6)
  a.ball(cream,0,45,0,2.6);w=9
 }else if(k==='well'){
  a.cone('#957972',0,9,0,21,21,18,12);a.ring(cream,0,18,0,19,2,true);a.cone('#53c8dd',0,18,0,16,16,1)
  for(const i of [-1,1])a.post(wood,i*17,15,0,i*17,42,0,2.2)
  a.cone('#c34c37',0,49,0,32,11,16,6);a.cone(honey,0,57,0,11,4,4,6);w=25
 }else if(k==='mill'){
  a.cone(cream,0,35,0,27,18,70,12);a.cone('#cd3c44',0,78,0,30,1,32,12)
  a.box(wood,0,12,25,16,26,6,true);a.ring(honey,0,12,29,4,1)
  spin=group(base,0,64,29)
  const b=new Carver()
  for(let i=0;i<4;i++){
   const t=i*tau/4,u=Math.cos(t),v=Math.sin(t)
   b.post(wood,0,0,0,u*46,v*46,0,2)
   b.box('#fff7d7',31*u-6*v,31*v+6*u,0,29,10,2,false,t)
   b.box('#e65c44',44*u-6*v,44*v+6*u,0,3,10,2.2,false,t)
  }
  b.ball(honey,0,0,3,7,7,4,1);b.finish(spin,m);back=18;w=34
 }else if(k==='reef'||k==='kelp'){
  a.ball('#7db1b3',0,4,0,23,9,16,1)
  for(let i=-2;i<=2;i++){
   const h=26+9*Math.cos(i*3+n),col=k==='kelp'?i%2?'#55ca96':'#129c9d':i%2?'#ff7257':'#ff9d83'
   a.post(col,i*6,5,i*2,i*9,h,i*5,4.2,2.8)
   a.post(col,i*8,h*.55,i*4,i*9+7,h*.82,i*5,3,2)
   a.ball(col,i*9,h,i*5,3,4,3)
  }
  w=25
 }else if(k==='chest'||k==='crate'){
  const c=k==='chest'
  a.box('#b25929',0,8,0,26,15,18,true)
  if(!active||!c)a.box('#eb8f37',0,17,0,26,7,18,true)
  else{a.box('#ed903e',0,20,-8,26,14,5,true);a.ball(honey,0,15,0,9,3,7,1)}
  for(const i of [-1,1])a.box(c?honey:wood,i*9,10,0,3,21,19,true)
  if(c){a.box(honey,0,13,10,7,8,3,true);a.ball(dark,0,13,12,1.5)}
 }else if(k==='ferry'){
  a.ball('#a05132',0,7,0,38,11,15,1);a.ball('#f6ba70',0,13,0,35,5,14,1)
  a.post(wood,0,12,0,0,58,0,1.5)
  a.tri(cream,[0,19,1],[0,55,1],[30,21,1]);a.tri('#ff7346',[0,57,1],[-19,51,0],[0,48,0])
  w=31
 }else if(k==='drum'||k==='bullseye'){
  for(const i of [-1,1])a.post(wood,i*10,0,5,0,28,-5,2)
  a.ball('#bb312f',0,22,0,18,18,9,1)
  a.ball(cream,0,22,6,16,16,6,1)
  for(const i of [4,10,15])a.ring(k==='drum'?honey:'#cd3a36',0,22,12,i,1.3)
  w=17
 }else if(k==='cart'){
  a.box('#a86239',0,12,0,36,16,23,true)
  for(const i of [-1,1]){a.ring(wood,0,10,i*14,9,2);a.post(wood,-2,12,i*9,39,18,i*9,2)}
  for(let j=0;j<6;j++)a.ball(j%2?'#fc6337':'#ffc340',(j%3-1)*10,21,j<3?-5:5,6,6,6,1)
  w=22
 }else if(k==='snowman'||k==='sheep'||k==='bread'){
  if(k==='snowman'){
   a.ball('#f9ffff',0,13,0,15,15,15,1);a.ball('#ffffff',0,34,0,11,11,11,1)
   a.cone('#d24951',0,44,0,12,9,11);a.ring(honey,0,25,0,9,3,true)
   a.post('#ff7b34',0,34,9,0,34,19,2,0)
  }else if(k==='sheep'){
   a.ball('#fffbe4',0,13,0,14,12,14,1);a.ball('#cb884a',0,16,11,9,8,7,1)
   for(const i of [-1,1])for(const j of [-1,1])a.cone(wood,i*7,3,j*6,2,2,7)
  }else{a.ball('#fff3be',0,9,0,12,10,11,1);blossom(a,0,18,1,'#fa8081',4)}
  for(const i of [-1,1])a.ball(dark,i*4,k==='snowman'?36:k==='sheep'?17:11,k==='sheep'?17:10,1.5,2,1.3,1)
 }else if(['flag','pennant','silk'].includes(k)){
  a.cone(wood,0,23,0,1.5,1.2,46);a.ball(honey,0,47,0,2.5)
  a.tri(['#f3455f','#4ea0ff','#ffae18','#60c993'][n%4],[0,44,0],[22,37,1],[0,28,0]);w=8
 }else if(k==='passage'||k==='gate'){
  for(const i of [-1,1]){
   a.cone('#b13d30',i*26,22,0,3.4,2.8,44);a.cone('#e39f34',i*26,4,0,6,5,8)
   a.ball(honey,i*26,42,0,5,7,5,1)
  }
  a.ring('#58e1d7',0,20,0,20,1.4)
  a.post('#28385e',-34,49,0,34,49,0,4)
  a.box('#156f77',0,54,0,72,6,21,true)
  a.ball(honey,0,57,0,5);w=32
 }else{base.removeFromParent();return}
 a.finish(base,m);base.position.z-=back
 return {base,spin,w,p}
}
export function flowerBeds(main:Group,mat:MeshLambertMaterial,blooms:number){
 const a=new Carver()
 for(const i of [-1,1]){
  const x=463+i*33
  a.box('#804431',x,1.8,272,44,4,37,true)
  for(const j of [-1,1]){
   a.box('#cf844a',x,4,272+j*18,46,6,3,true)
   a.box('#e99f58',x+j*21,4,272,3,6,37,true)
  }
 }
 for(let j=0;j<100;j++){
  const n=Math.floor(j/2),x=463+(j%2?33:-33)+(n%5-2)*7.7,z=258+Math.floor(n/5)*3.1
  if(j<blooms){
   const h=10+(n%3)*1.43
   a.post('#69ab32',x,3,z,x,h,z,.65)
   a.ball('#87c63f',x+1.3,8,z,2,.9,1.3)
   const col=['#ff8893','#ffba32','#fff9dd','#aee7fc','#eca4fb'][j%5]
   for(let k=0;k<4;k++)a.ball(col,x+Math.sin(k*1.57)*1.46,h+Math.cos(k*1.57)*1.46,z,1.45)
   a.ball(honey,x,h,z+.93,1.25)
  }else a.ball('#bd7849',x,4,z,1,.6,1)
 }
 a.finish(main,mat)
}
export function crossing(main:Group,mat:MeshLambertMaterial,z:number,q:number){
 const span:Record<number,number[]>={2:[407,149,320,73],6:[421,123,326,90],8:[376,149,319,88],11:[411,103,322,66]}
 if(!span[z])return
 const [x,w,y,h]=span[z],a=new Carver(),broken=z===2&&q===4
 for(let i=0;i<14;i++){
  if(broken&&i>1&&i<12)continue
  const u=x+(i+.5)*w/14
  a.box(i%2?'#c17948':'#e2a561',u,0,y,w/14-.6,4,h,true)
  for(const side of [-1,1]){
   a.ball(dark,u,2,y+side*(h*.5-4),.74)
   if([1,5,9,12].includes(i)){
    const v=y+side*(h*.5-2)
    a.cone('#954736',u,8,v,3,2.8,16);a.ball(honey,u,17,v,3.1)
    if(!broken&&i<12)a.post('#af5b32',u,12,v,u+w/14*(i===9?3:4),12,v,1.3)
   }
  }
 }
 a.finish(main,mat)
}
