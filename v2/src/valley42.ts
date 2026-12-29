import {CanvasTexture,Group,Mesh,MeshBasicMaterial,MeshLambertMaterial,PlaneGeometry,SRGBColorSpace} from 'three'
import {Carver,group,seed,tau} from './carve'
import {blossom,bush,fence,tree,house} from './lots42'

export function canvasMap(canvas:HTMLCanvasElement){
 const map=new CanvasTexture(canvas)
 map.colorSpace=SRGBColorSpace;map.anisotropy=4
 return map
}
function lawn(){
 const el=document.createElement('canvas');el.width=1920;el.height=1300
 const c=el.getContext('2d')!,r=seed(129)
 c.scale(2,2);c.translate(40,53)
 const fill=c.createLinearGradient(0,-53,80,598)
 fill.addColorStop(0,'#64ba6b');fill.addColorStop(.54,'#a4d958');fill.addColorStop(1,'#91cd5d')
 c.beginPath();c.roundRect(-40,-53,960,650,83);c.clip()
 c.fillStyle=fill;c.fillRect(-40,-53,960,650)
 for(let i=0;i<3400;i++){
  c.fillStyle=['#b1ef562c','#599c3920','#ffff9a25'][i%3]
  c.beginPath();c.ellipse(r()*960-40,r()*650-53,6+r()*26,3+r()*11,0,0,tau);c.fill()
 }
 const paths=[
 'M50 190 Q270 173 437 183 T829 186',
 'M72 310 Q193 303 306 310 T574 309 T812 313',
 'M74 425 C288 417 506 435 805 421',
 'M65 535 Q241 526 440 536 T810 531',
 'M438 601 Q442 520 439 486 L438 456 M439 436 L439 414',
 'M106 172 Q103 247 115 310 C129 395 104 440 111 539',
 'M773 185 C750 311 782 408 766 535',
 'M380 185 Q367 292 377 359 T375 534',
 'M504 183 Q511 282 504 366 T507 535']
 c.lineCap='round'
 for(const [width,color] of [[39,'#62994a44'],[34,'#e0b767'],[30,'#ffda86'],[21,'#ffe3a1']] as const){
  c.strokeStyle=color;c.lineWidth=width
  for(const p of paths)c.stroke(new Path2D(p))
 }
 for(let i=0;i<3600;i++){
  const x=r()*954-34,y=r()*644-47
  c.fillStyle=i%2?'#fffcd557':'#778f3726'
  c.beginPath();c.ellipse(x,y,1+r()*2,.5+r()*1.3,0,0,tau);c.fill()
 }
 for(let i=0;i<15;i++){
  const x=180+i%5*130,z=259+Math.floor(i/5)*113
  c.fillStyle='#bde57099';c.beginPath();c.roundRect(x-53,z-40,106,74,27);c.fill()
  c.fillStyle='#50834449'
  c.beginPath();c.ellipse(x-34,z+25,10,3.5,0,0,tau);c.fill()
 }
 for(let j=0;j<490;j++){
  const x=r()*935-25,y=r()*637-49
  if(y>153&&x>75&&x<807)continue
  c.fillStyle=j%3===0?'#ffb69b':'#ffffc8'
  c.beginPath();c.arc(x,y,1+r()*2.6,0,tau);c.fill()
 }
 return canvasMap(el)
}

export function valley(parent:Group,mat:MeshLambertMaterial){
 const a=new Carver(),r=seed(486),grass=new MeshBasicMaterial({map:lawn(),alphaTest:.4})
 const ground=new Mesh(new PlaneGeometry(960,650),grass)
 ground.rotation.x=-Math.PI/2;ground.position.set(440,.35,272);parent.add(ground)
 const water=new MeshBasicMaterial({color:'#51cace'})
 const lake=new Mesh(new PlaneGeometry(3600,3200),water)
 lake.rotation.x=-Math.PI/2;lake.position.set(440,-20,290);parent.add(lake)
 const wood='#ad623c',cream='#ffecbd'
 // Island banks, distant forest and reflections.
 a.box('#c68954',440,-15,272,865,30,631)
 a.box('#ce914b',440,-16,272,947,29,529)
 for(let j=0;j<140;j++){
  const x=j%2===0?-18+r()*920:r()>.5?899:-19
  const z=j%2===0?r()>.5?572:-33:9+r()*523
  a.ball(j%3?'#e1c284':'#ffd998',x,-15,z,23,11,23)
 }
 for(let i=0;i<240;i++){
  const t=r()*tau,x=440+Math.cos(t)*(529+r()*365),z=290+Math.sin(t)*(421+r()*245)
  if(i<83){
   if(z>492&&x>-22&&x<917)continue
   const h=25+r()*(z>200?61:126)
   a.ball(['#50af8a','#69bb68','#8cd56b','#278879'][i%4],x,-15,z,97+r()*56,h,99,1)
   if(i%4===0)a.ball('#d0eda4',x,h*.79-11,z,56,h*.25,51)
  }else a.ball('#bcfbdb',x,-19.21,z,14+r()*22,.29,2+r()*6)
 }
 for(let i=0;i<160;i++){
  const x=-155+r()*1230,z=i%2?608+r()*119:-187+r()*121
  a.ball(i%2?'#86e4db':'#e0fee6',x,-19+r()*.4,z,6+r()*21,.33,.87+r()*1.4)
 }
 for(let k=0;k<37;k++){
  const x=k<19?k*50-10:k%2?4:870,z=k<19?8+r()*50:66+Math.floor((k-19)/2)*55
  const s=(k<19?1.2:.86)*(.69+r()*.52)
  if(k%4===0||k===25||k===33)tree(a,x,z,s,k%3?1:3)
  else{
   a.cone(wood,x,s*15,z,6,5,s*29,7)
   for(let j=0;j<3;j++)a.cone(['#167666','#269060','#5eb953'][j],x,s*(36+23*j),z,s*(37-j*5),1,50*s,9)
  }
 }
 for(let i=0;i<48;i++){
  const x=i%2?r()*330+508:40+r()*326,z=565+r()*19
  if(i%4===0)bush(a,x,z,10+r()*10)
  blossom(a,x,6+r()*8,z,['#ef5691','#ff9529','#fff6cd','#9475e8'][i%4],2+r()*2.5)
 }
 fence(a,82,554,277);fence(a,523,554,268)
 fence(a,36,156,373,true);fence(a,845,162,364,true)
 for(let i=0;i<34;i++)bush(a,23+r()*811,38+r()*35,14+r()*15)
 for(let i=0;i<18;i++)bush(a,i%2?36:841,143+i*23,14+r()*9)
 for(let k=0;k<5;k++)tree(a,[48,233,439,650,830][k],120,k%2?.97:1.1,[1,0,1,2,0][k])
 for(let i=0;i<15;i++){
  const x=180+i%5*130,z=258+113*Math.floor(i/5)
  bush(a,x-44,z-24,9+r()*4)
  for(let j=0;j<3;j++)blossom(a,x-49+j*6,5+r()*5,z+18+r()*5,['#ffcc27','#ff79a0',cream][j],2.6)
  for(let j=0;j<2;j++)a.ball('#fcedb5',x+(j?5:-4),.38,z+31+j*10,8,1.6,4,1)
 }
 a.ball('#66ae6c',440,-18,793,158,27,88,1)
 // Arched plank footbridge over the near river.
 for(let i=0;i<18;i++){
  const y=Math.sin(i/17*Math.PI)*7
  a.box(i%2?'#d8793e':'#ec9552',440,y-2,574+i*9,96,5,8.6)
 }
 for(const x of [396,484])for(let i=0;i<=4;i++){
  const y=Math.sin(i/4*Math.PI)*7
  a.cone('#b34030',x,y+9,574+38*i,4,3.8,31)
  a.ball('#ffc44f',x,y+26,574+38*i,4.75)
  if(i<4)a.post('#ea573a',x,y+18,574+38*i,x,Math.sin((i+1)/4*Math.PI)*7+18,612+38*i,2.61)
 }
 a.finish(parent,mat)
 const lights=new Carver()
 for(const [x,z] of [[88,207],[792,204],[60,455],[817,443],[363,552],[517,552],[245,165],[647,166]]){
  lights.cone(wood,x,21,z,2.63,2.2,42)
  lights.cone('#864832',x,33,z,6,6,3)
  lights.box('#ffe16b',x,42,z,10,15,10,true)
  lights.cone('#37616a',x,53,z,11,1,10,5)
  lights.ball('#ffb538',x,58,z,2.78)
 }
 lights.finish(parent,mat)
 return {water,grass}
}

export function landmark(parent:Group,mat:MeshLambertMaterial,index:number,sheep:boolean){
 const a=new Carver(),part=group(parent)
 if(index===15){
  a.cone('#96502f',0,21,0,5.2,5.2,43)
  a.box('#e04537',0,47,0,48,31,30,true)
  a.box('#713345',0,50,15,29,4,2)
  a.box('#fff4cc',0,45,16,19,12,2,false,-.1)
  for(let i=-1;i<=1;i+=2)a.post('#c57d42',0,41,18,i*9,49-i,18,.82)
  a.box('#ad2331',0,63,0,51,7,35,true)
  a.post('#963e34',20,57,4,20,78,4,2)
  a.box('#ffcd37',29,74,4,17,10,3)
  for(const x of [-32,36])bush(a,x,5,15)
 }else if(index===16){
  a.cone('#9e5c36',0,21,0,13,9,48)
  a.post('#96502f',0,12,0,25,35,0,6)
  a.ball('#59a449',-17,27,-10,25,27,21,1);a.ball('#92c737',23,38,-13,23,22,23,1)
  a.cone('#bf6530',0,41,5,17,28,16)
  a.ring('#f6a641',0,50,5,24,4,true)
  part.position.y=51
  const b=new Carver()
  b.ball('#ffcd32',0,6,5,13,14,12,1)
  b.ball('#fff5c7',0,4,9,10,9,9,1)
  b.cone('#ff7b34',0,8,17,4.7,.4,5,5)
  for(const x of [-5.2,5.2])b.ball('#352341',x,11,16.6,1.88,2.5,1.6,1)
  b.finish(part,mat)
 }else if(index===18){
  fence(a,-55,-41,109)
  if(sheep){
   for(const x of [-33,4,38]){
    a.ball('#fff4d9',x,17,0,16,15,17,1);a.ball('#875635',x,17,13,10,10,9,1)
    for(const i of [-1,1]){a.cone('#774432',x+i*6,5,1,3,3,11);a.ball('#22203b',x+i*4,19,21,1.63)}
    a.ball('#fff5de',x,24,14,9.5,6,9,1)
   }
  }else{
   bush(a,0,-15,25)
   for(let j=0;j<12;j++)blossom(a,j%6*17-42,16+j%4*4,Math.floor(j/6)*18,['#f66380','#ffbe38','#ffefff'][j%3],6)
  }
 }
 a.finish(parent,mat)
 return part
}

// Each gift uses the same star thresholds as the hall and the flat view.
export function giftsFor(parent:Group,mat:MeshLambertMaterial,level:number){
 const root=group(parent),a=new Carver(),wheel=group(root,289,20,621)
 const colors=['#ee4556','#ffb436','#fff6dc','#52ddd0','#979cf5']
 if(level>=1){
  for(let j=0;j<42;j++){
   const x=84+j%21*36
   blossom(a,x,9,205+Math.floor(j/21)*348,colors[j%5],4)
  }
 }
 if(level>=3){
  for(const x of [82,682]){
   const z=557
   for(const i of [0,106])a.post('#9b5142',x+i,0,z,x+i,53,z,2)
   for(let i=0;i<7;i++){
    const u=x+15*i,h=44+Math.pow(i-3,2)*.9
    a.post('#5c3646',u,h,z,u+15,44+Math.pow(i-2,2)*.9,z,.83)
    a.tri(colors[(i+(x>600?2:0))%5],[u,h,z],[u+15,h,z],[u+8,h-21,z])
   }
  }
 }
 if(level>=4){
  a.finish(root,mat)
  for(const x of [-8,8]){
   a.ring('#894334',0,0,x,37,3.5)
   for(let i=0;i<5;i++){
    const y=37*Math.sin(i*tau/10),z=37*Math.cos(i*tau/10)
    a.post('#af5f2f',z,y,x,-z,-y,x,2.2)
   }
  }
  for(let i=0;i<10;i++){
   const y=38*Math.sin(i*tau/10),z=38*Math.cos(i*tau/10)
   a.box('#e7893f',z,y,0,9,9,24)
  }
  a.finish(wheel,mat)
  a.post('#864533',289,20,594,289,20,644,5)
  for(const z of [599,642])for(const i of [-1,1])a.post('#824424',289,20,z,289+i*20,-18,z,4.5)
 }
 if(level>=5){
  for(const x of [181,688]){
   a.ball('#70b950',x,-20,769,92,25,71,1)
   for(let j=0;j<12;j++){
    const y=Math.sin(j/11*Math.PI)*17,z=586+j*12
    a.box('#cfcbc1',x,y,z,62,9,11.8,true)
    for(const i of [-28,28]){
     a.box('#a5a6ad',x+i,y+5,z,7,14,11.8)
     if(j%2===0)a.cone('#f3d6ac',x+i,y+13,z,4,4,12)
    }
   }
  }
 }
 if(level>=7){
  a.ball('#47916c',419,4,-130,147,69,111,1)
  a.finish(root,mat)
  for(const i of [-1,0,1]){
   const base=group(root,419+i*78,i?48:67,-103)
   const roof=group(base),r=new Carver()
   house(a,r,1);a.finish(base,mat);r.finish(roof,mat)
   base.scale.setScalar(i?.77:1.14)
  }
 }else if(level>=1)a.finish(root,mat)
 return {root,wheel}
}
