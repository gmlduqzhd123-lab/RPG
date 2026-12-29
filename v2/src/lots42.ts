import {model,need} from './forms'
import {Group,MeshLambertMaterial} from 'three'
import {Carver,group,tau} from './carve'

const timber='#96502f',bark='#693948',cream='#ffefb0',stone='#98a6a9',sun='#ffbf3e',flame='#ed5f3e'
const jade='#178278',grass='#91c745',pine='#357d55'
export function blossom(a:Carver,x:number,y:number,z:number,c:string,r=4){
 a.post(pine,x,0,z,x,y,z,1.12)
 for(let i=0;i<5;i++){
  const t=i*tau/5
  a.ball(c,x+r*.72*Math.cos(t),y,z+r*.72*Math.sin(t),r*.64,r*.52,r*.64)
 }
 a.ball('#ffb127',x,y+r*.39,z,r*.53)
}
export function bush(a:Carver,x:number,z:number,r:number,c=grass){
 a.ball(pine,x,3,z,r,r*.54,r*.87)
 a.ball(c,x+r*.13,r*.36,z,r*.88,r*.69,r*.84)
 a.ball('#b5db4c',x-r*.6,r*.32,z+r*.44,r*.54,r*.56,r*.53)
}
export function tree(a:Carver,x:number,z:number,s:number,k=0){
 const colors=[['#349053','#62bb47','#aad946'],['#e96482','#ff97b0','#ffd2cf'],['#df4835','#fa8239','#ffbb34'],['#1e8664','#47b27d','#88d65c']][k]
 a.cone(timber,x,29*s,z,8*s,4*s,58*s,8)
 for(const i of [-1,1]){
  a.post(timber,x,23*s,z,x+i*19*s,44*s,z,4.5*s,2.9*s)
  a.post(bark,x,7*s,z,x+13*s*i,1,z+5*s,4*s,1*s)
 }
 for(let i=0;i<7;i++){
  const angle=i*tau/7,dx=Math.cos(angle)*18*s,dz=Math.sin(angle)*16*s
  const y=(49+(i%3)*5)*s,r=(18+3*(i%2))*s
  a.ball(colors[i%3?1:0],x+dx,y,z+dz,r,r*.94,r,1)
  a.ball(colors[2],x+dx*1.55,y+6*s,z+dz*1.55,8*s,7*s,8*s)
  if(k===1||i%2===1)a.ball(k===1?'#fff7d2':'#ffab38',x+dx*1.96,y-3*s,z+dz*1.96,3.5*s)
 }
 a.ball(colors[1],x,65*s,z,29*s,26*s,28*s,1)
 a.ball(colors[2],x-5*s,76*s,z-3*s,22*s,17*s,21*s,1)
}
export function fence(a:Carver,x:number,z:number,w:number,vertical=false){
 const n=Math.ceil(w/28)
 for(let i=0;i<=n;i++){
  const u=i*w/n,X=vertical?x:x+u,Z=vertical?z+u:z
  a.box('#cd8549',X,9,Z,6,19,6)
  a.box(cream,X,19,Z,6.6,2.5,6.6)
 }
 for(const y of [6,14])a.box('#f3ae58',x+(vertical?0:w/2),y,z+(vertical?w/2:0),vertical?3:w,3.7,vertical?w:3)
}
function tileRoof(r:Carver,h:number,w:number,d:number,col:string,edge:string){
 // The ridge curves into a flared eave. Each rib is built in roof space.
 for(const i of [-1,1]){
  const p=(k:number,f:number)=>{
   const x=w*k*(.86+.14*f)
   return [x,h+(1-f)**1.6*24+Math.pow(Math.abs(k),3)*8,i*d*f]
  }
  for(let j=-6;j<6;j++){
   for(let l=0;l<4;l++){
    const y=l/4,Y=y+.25,m=p(j/6,y),n=p((j+1)/6,y),b=p(j/6,Y),c=p((j+1)/6,Y)
    r.tri(col,m,n,b);r.tri(col,n,c,b)
    r.post(edge,m[0],m[1],m[2],b[0],b[1],b[2],1.4)
    if(l===3)r.post(timber,b[0],b[1]-2.5,b[2],c[0],c[1]-2.5,c[2],3.1)
    if(j===5)r.post(edge,n[0],n[1],n[2],c[0],c[1],c[2],2.2)
   }
  }
  r.post(edge,0,h+24,0,i*w*.9,h+29,0,3)
  r.post(edge,i*w*.86,h+29,0,i*w*.93,h+34,0,2.5)
  for(const u of [-1,1])r.tri(timber,[u*w*.72,h+26,0],[u*w*.72,h-1,i*d*.74],[u*w*.72,h-1,0])
 }
}
export function house(a:Carver,r:Carver,id:number){
 const thatch=id===0,snow=id===2,shop=id===3
 const wall=thatch?'#ffd184':snow?'#82c7df':shop?'#f7c975':'#fff2d1'
 a.box('#a47352',0,4,0,89,8,61,true)
 a.box('#ffd996',0,8,0,90,3.4,62)
 a.box(wall,0,26,0,76,36,47)
 for(const x of [-38,-13,13,38])for(const z of [-24,24])a.box(timber,x,26,z,4.8,37,4.8)
 for(const x of [-26,26])for(const z of [-24,24]){
  a.box(timber,x,26,z,19,22,4)
  a.box(cream,x,26,z,16,18,4.8)
  a.box(timber,x,26,z,1.75,19,5.2);a.box(timber,x,26,z,17,1.5,5.3)
 }
 a.box(bark,0,24,24,21,31,3);a.box('#c57943',0,24,26,17,28,2)
 a.box(timber,0,24,27,1.6,28,1.1)
 for(const i of [-1,1])a.ball(sun,i*3,21,28,1.6)
 for(let k=0;k<3;k++)a.box(stone,0,6-k*2,32+4*k,29,4,5)
 if(thatch){
  for(let j=0;j<5;j++){
   r.box(['#bb6432','#e58a38','#f6ac34','#ffd050','#ffdf71'][j],0,45+j*5,0,104-j*10,12,76-j*13,true)
  }
  for(let i=-2;i<3;i++)for(let j=0;j<4;j++)for(const k of [-1,1])
   r.post('#b76731',i*16,49+j*5,k*(39-j*6.6),i*16,54+j*5,k*(32-j*6.6),.98)
  r.box(timber,28,65,-11,11,23,10,true)
  r.box('#d28b5c',28,76,-11,15,4,14)
 }else tileRoof(r,45,52,36,snow?'#b1e3fa':shop?'#b13645':'#294d78',snow?'#ffffff':shop?'#fb7258':'#487597')
 for(const i of [-1,1]){
  a.post(timber,i*35,43,31,i*35,33,31,1.1)
  a.ball(flame,i*35,32,31,5,6.1,5,1)
  a.cone(sun,i*35,27,31,3,3,2.8)
 }
 if(shop){
  for(let i=-3;i<=3;i++)a.box(i%2?cream:'#f65c53',i*12,31,33,12,6,19)
  a.box(timber,0,10,38,83,14,16)
  for(let j=0;j<14;j++)a.ball([flame,sun,grass][j%3],j*5.8-38,17,38,4.5)
 }
}
export function facility(parent:Group,mat:MeshLambertMaterial,id:number,up=false){
 const base=group(parent),roof=group(base),a=new Carver(),r=new Carver(),fan=group(base)
 const rim=(x:number,z:number,w:number,d:number,n=12)=>{
  for(let i=0;i<n;i++){
   const t=tau*i/n
   a.ball(i%2?stone:'#dae1cb',x+w*Math.cos(t),5,z+d*Math.sin(t),9,6+i%3,8)
  }
 }
 if(id<4){
  const name=['straw','moon','snow','market'][id]
  need(name)
  const built=model(base,name,id===1?91:103,up?'#fff3db':'#ffffff',true)
  if(!built)house(a,r,id)
  else{
   for(const i of [-1,1]){
    bush(a,i*43,31,10);blossom(a,i*42,10,36,id%2?sun:'#ff7089')
    if(up){a.post(timber,i*49,0,12,i*49,43,12,1.8);a.ball(sun,i*49,39,12,5,8,5,1)}
   }
   a.box('#bb7943',0,2,43,34,4,10,true)
  }
 }
 else if(id<=6)tree(a,0,0,1,id-4)
 else if(id===7){
  a.box('#b37140',0,2,0,84,6,51,true)
  for(let i=0;i<15;i++)blossom(a,i%5*15-30,12+(i*13)%11,Math.floor(i/5)*14-14,['#ed5379',cream,'#ff9433','#d393fb'][i%4],5)
 }else if(id===8||id===11){
  a.box('#c3753c',0,5,0,76,10,56,true)
  for(const x of [-29,29])for(const z of [-21,21])a.cone('#bf4a32',x,28,z,3.8,3.6,46)
  tileRoof(r,50,46,33,'#1c665f','#48ae91')
  if(id===11){
   a.cone('#ae6427',0,35,0,14,10,21);a.cone(sun,0,22,0,16,14,5)
   a.post(bark,0,47,0,0,52,0,3)
  }else{
   a.box('#e28349',0,16,-21,60,11,7);a.cone(timber,0,19,0,13,12,5)
   a.cone(bark,0,14,0,4,4,8)
  }
 }else if(id===9){
  a.ball('#44cae2',0,3,0,44,2.2,30,1);rim(0,0,43,28,16)
  for(const k of [-1,1]){a.ball(pine,22*k,5.4,-7*k,10,1,7,1);blossom(a,22*k,9,-7*k,'#ffabc5',4)}
 }else if(id===10){
  a.cone(stone,0,11,0,23,22,20);a.ring('#e8d9ba',0,21,0,22,4,true)
  a.cone('#42b1c9',0,22,0,20,20,.6)
  for(const x of [-25,25])a.box(timber,x,30,0,5,60,5)
  a.post(bark,-30,40,0,30,40,0,3);a.post(cream,0,41,0,0,23,0,1.5)
  tileRoof(r,53,33,20,'#a44932','#f17a48')
 }else if(id===12){
  for(const i of [-1,1])for(const j of [-1,1])a.post(timber,i*35,0,j*19,i*35,66,0,3.2)
  a.post(flame,-43,65,0,43,65,0,4)
  fan.position.y=64
  for(const i of [-1,1])r.post(cream,i*18,0,0,i*18,-43,0,1.64)
  r.box(flame,0,-44,0,46,5,15,true)
 }else if(id===13){
  a.cone(sun,0,10,0,15,6,18,5)
  fan.position.y=18
  r.box(cream,0,0,0,92,6,16)
  for(const i of [-1,1]){
   r.box(i<0?flame:jade,i*36,5,0,21,6,18,true)
   r.post(timber,i*26,0,0,i*26,19,0,2.5)
  }
 }else if(id===14){
  for(const z of [-11,11]){
   a.post(timber,-29,0,z,-29,57,z,3);a.post(flame,-23,53,z,36,5,z,3)
  }
  for(let i=0;i<5;i++)a.post(cream,-29,i*10+6,-10,-29,i*10+6,10,2.23)
  a.box(sun,5,27,0,79,6,24,false,-.68)
  a.cone(jade,-28,67,0,23,0,23,6)
 }else if(id===15){
  a.cone(timber,0,36,0,4.9,3,72)
  fan.position.set(0,59,6)
  for(let k=0;k<4;k++){
   const p=k*tau/4,dx=Math.cos(p),dy=Math.sin(p)
   r.tri([flame,cream,jade,sun][k],[0,0,0],[dx*31-dy*13,dy*31+dx*13,0],[dx*14+dy*13,dy*14-dx*13,5])
  }
  r.ball(sun,0,0,4,5.3,5.3,5.3,1)
 }
 if(up){
  a.post(timber,38,0,-19,38,67,-19,1.43)
  a.tri(sun,[38,64,-19],[55,57,-19],[38,51,-19])
  blossom(a,-38,9,24,'#fff4cb')
 }
 a.finish(base,mat)
 r.finish(id>=12?fan:roof,mat)
 return {base,roof,fan,id}
}
