import {portrait} from './portraits50'
import {walkFrame} from './motion'
import {Brush,hq,ink,sheet,tau,vistaDraw} from './ink'
import {character} from './actors'
import {Camp,dens,winds,trailStep} from './hollow'
import type {Adventure} from './game'
import {pets} from './data'

export const bw=560,bh=392
const px=(n:number)=>58+n%7*74,py=(n:number)=>69+Math.floor(n/7)*70
export const cellAt=(x:number,y:number)=>x<21||x>539||y<34||y>384?-1:Math.floor((y-34)/70)*7+Math.floor((x-21)/74)
const palettes=[
 ['#0c424c','#072c41','#9fda74','#56a563','#285c54'],
 ['#296793','#0b375c','#ffe2ae','#bea179','#684b54'],
 ['#67a5d7','#6a68ab','#fff9df','#bbddff','#6d82c1'],
 ['#0074a1','#0c275f','#8aeee0','#41bcbf','#206383'],
 ['#692944','#27173d','#febf63','#df8758','#844353'],
 ['#5897c3','#253974','#fffef8','#a8dcfc','#4a8bc4'],
 ['#814a81','#171448','#ffe0bd','#e9938e','#8e5484']
]
const brown='#542c32',cream='#fffbcc'
function glow(c:Brush,x:number,y:number,r:number,hue:string){
 const grad=c.createRadialGradient(x,y,0,x,y,r)
 grad.addColorStop(0,hue+'ba');grad.addColorStop(1,hue+'00')
 c.fillStyle=grad;c.fillRect(x-r,y-r,2*r,2*r)
}

function ground(c:Brush,i:number,n:number,bridge:boolean){
 const {oval,rect,flower,star,line,wash,path}=ink(c),tile=dens[i].floor[n],p=palettes[i]
 const x=px(n),y=py(n),v=(n*31+i)%7
 c.save();c.translate(x,y)
 if(tile==='#'||tile==='D'&&!bridge||tile==='='){
  if(tile==='D'){
   for(const m of [-25,25])rect(m-3,-20,6,45,3,'#724139','#482134',1.5)
   for(const m of [-17,16])line(-23,m,23,m,'#fee1a5',2)
   rect(-11,-7,22,19,5,'#af7150','#432238',2);oval(0,-9,7,8,'','#ffde98',3);oval(0,2,3,4,'#392438')
  }else if(tile==='='){
   oval(0,0,27,22,'#3478ad','#a5eeff',1.2)
   for(const m of [-7,7]){
    oval(m,m>0?-5:7,4.7,6.6,'#fffbd2','',1,.21)
    oval(m+2,m>0?-14:-2,5,3,'#fffbd2','',1,.21)
   }
  }else if(i===0){
   for(let j=0;j<14;j++){
    const a=j*2.4,r=j<9?21:10,xx=Math.sin(a)*r,yy=Math.cos(a)*r
    oval(xx,yy+5,14,11,'#0d4238')
    oval(xx,yy,13,10,wash(yy-10,yy+8,j%3?'#65a654':'#acd159','#127465'),'#175343',1.2,a)
    if(j%3===0)flower(xx,yy,4,j%2?'#ffe4aa':'#ffa3ba')
   }
  }else if(i===4){
   for(const a of [-1,1]){
    const xx=a*15
    line(xx,-26,xx,26,'#503045',4);rect(xx-12,-18,24,31,10,wash(-18,13,'#ffe175','#fb7546','#eb4861'),brown,2)
    for(const yy of [-19,10])rect(xx-8,yy,16,5,1,'#6d3945')
    oval(xx,-3,4,8,'#fff2b3')
   }
  }else if(i===2||i===6){
   for(let j=0;j<5;j++)oval(j*11-22,Math.sin(n+j)*5,15,11,'#fffafa42')
   star(-11,7,4,cream,'',4);star(12,-10,6,'#ffffffbb','',4)
  }else{
   for(let j=-1;j<=1;j++)oval(j*7,j*12,20-j*3,5,'','#c9f9ff4f',1.6)
   if(i===1&&n%2){
    oval(-8,0,17,11,'#56af73','#216671',2);flower(-8,-5,9,'#ffe7f1','#d07694')
   }else if(i===3){
    for(let j=-2;j<=2;j++){
     const h=j%2===0?-16:0
     path('M0 24 Q'+(j*16)+' 21 '+(j*10)+' '+h,'','#efa2a0',6)
     oval(j*10,h,4,5,'#ffd0ad')
    }
   }else if(i===5)path('M-22 16 L-6 -20 L3 1 L9 -12 L21 16Z','#9bcfff','#d3edff',2)
  }
  c.restore();return
 }
 const ice=tile==='~',cold=ice?'#92e8ff':p[2]
 oval(0,8,37,31,'#08274252')
 rect(-35,-27,70,62,14,p[4],'#152b4ba8',2)
 rect(-35,-30,70,59,13,wash(-30,27,cold,ice?'#448de4':p[3]),'#fff6d08c',1.5)
 if(ice){
  path('M-29 3L5 -26H20L-30 16ZM-14 22L29 -15L30 -4L-1 23Z','#ecffff87')
  star(14,6,7,'white','',4)
 }else if(i===4||tile==='D'){
  for(let j=-1;j<=1;j++){
   line(-31,j*16+7,31,j*16+7,'#6434386b',1.4)
   for(const xx of [-26,26])oval(xx,j*16,1.6,1.6,'#81385296')
  }
 }else{
  for(let j=0;j<6;j++)oval((j*31+13*v)%49-25,(j*17+n*3)%37-17,1+j%3,1.3,j%2?'#23556934':'#ffffff80')
  if(tile==='.'&&v%3===0)flower(v%2?20:-19,13,5,['#fffbd5','#fff1bd','#fbddff'][v%3])
 }
 if(tile==='S')for(let j=0;j<4;j++)oval(Math.cos(j*tau/4)*9,Math.sin(j*tau/4)*9,6.3,6.3,'#fffbdbbd')
 if(winds.includes(tile)){
  c.rotate([0,-1,1,2][winds.indexOf(tile)]*Math.PI/2)
  for(const j of [-12,4])path('M-17 '+(j+5)+'l17 -13l17 13v9l-17 -12l-17 12Z','#247cbb','white',2)
 }
 c.restore()
}
function backdrop(i:number,lit:boolean){
 const b=sheet(bw*2,bh*2),c=hq(b,bw,bh,2),{rect,wash,oval}=ink(c),p=palettes[i]
 rect(0,0,bw,bh,0,wash(0,bh,p[0],p[1]))
 c.globalAlpha=.58;vistaDraw(c,dens[i].land,0,0,bw,bh);c.globalAlpha=1
 rect(0,0,bw,bh,0,wash(0,bh*.76,p[0]+'28',p[0]+'af',p[1]+'d9'))
 for(let j=0;j<100;j++){
  const x=(j*137)%bw,y=(j*29)%bh
  oval(x,y,1.2+(j%4)*.5,1.4,'#f4ffff73')
 }
 for(let n=0;n<35;n++)ground(c,i,n,lit)
 return b
}
export type Motion={from:number,path:number[],kind:string,began:number,span:number,d:number,take:number}
export function trailArt(el:HTMLCanvasElement,s:Adventure,i:number){
 const c=hq(el,bw,bh,2),{rect,line,oval,wash,star,path}=ink(c)
 const floor=dens[i].floor
 let bg:HTMLCanvasElement,previous=false
 return (p:Camp,t:number,aid:number,m?:Motion)=>{
  const u=m?Math.min(1,(performance.now()-m.began)/m.span):1
  if(!bg||p.lit!==previous){bg=backdrop(i,p.lit);previous=p.lit}
  c.drawImage(bg,0,0,bw,bh)
  const marker=portrait('den',dens[i].land)
  if(marker)for(let n=0;n<35;n++)if(floor[n]==='#'&&(n+i)%3===1){
   c.drawImage(marker,px(n)-35,py(n)-49,70,70)
  }
  for(let n=0;n<35;n++){
   const x=px(n),y=py(n),tile=floor[n],a='123'.indexOf(tile)
   if(tile==='C'&&p.stars!==7){
    // The lock glows as more stars are found. The chest appears after the third.
    oval(x,y,24,22,'#25274488','#ffdf84',1.6)
    for(let k=0;k<3;k++)star(x+13*Math.sin(k*tau/3),y-13*Math.cos(k*tau/3),7,p.stars&1<<k?'#ffed6f':'#636a85',cream)
   }else if(tile==='C'){
    glow(c,x,y-8,58,'#ffdf4a')
    rect(x-24,y-12,48,33,5,wash(y-9,y+23,'#f48738','#b13827'),brown,2.6)
    rect(x-25,y-22,50,23,8,wash(y-22,y,'#fff4a2','#ffb627','#cc5224'),brown,2.5)
    for(const j of [-16,16])rect(x+j-3,y-20,6,39,3,'#ffdc63',brown,1.5)
    rect(x-26,y-4,52,7,2,'#fdca51',brown,2)
    star(x,y,11,'#fffed6','#c5681f')
    star(x+21,y-20,6+Math.sin(t*4)*1.5,cream,'#ce672c',4)
   }else if(tile==='L'){
    if(p.lit)glow(c,x,y-6,49,'#ffe83f')
    rect(x-17,y-23,34,42,14,wash(y-18,y+18,...(p.lit?['#ffffa6','#ffb348']:['#f48164','#a6284d'])),brown,2)
    for(const h of [-23,14])rect(x-13,y+h,26,6,2,'#7c4139',brown,1.5)
    star(x,y-2,11,p.lit?'#fffde1':'#ffa376',brown,4)
   }else if(tile==='P'){
    oval(x,y,28,24,'#174fb3','#edffff',2.3)
    c.save();c.translate(x,y);c.scale(1,.83);c.rotate(t*2.3)
    for(let j=0;j<3;j++){
     c.rotate(tau/3)
     path('M-23 0 Q-25 -20 -4 -24 Q-20 -9 -12 -3 Q-9 0 -2 -8 Q-10 12 -23 0','#71ffff')
    }
    c.restore();oval(x,y,6,5,'#142870')
   }
   if(a>=0&&!(p.stars&1<<a)){
    if(a===2&&i>0&&!p.stars&&Math.hypot(px(n)-px(p.at),py(n)-py(p.at))>111){
     glow(c,x,y,23,'#fff6aa')
     for(let j=0;j<3;j++)star(x+Math.cos(j*2+t)*12,y+Math.sin(j*2+t)*12,5,'#fffbde','#e3882f',4)
     continue
    }
    const h=y-6+Math.sin(t*3+n)*3
    oval(x,y+15,14,4,'#3a283a4f');glow(c,x,h,34,'#ffe663')
    star(x,h,21,'#ffaf21','#8b461b');star(x,h-2,17,wash(h-13,h+11,'#fffaa3','#ffd426'),'#fff5b3')
    for(let j=0;j<2;j++)star(x+(j?-20:20),h+(j?10:-16),3.8+Math.sin(t*4+j),cream,'#cc7a1a',4)
   }
  }
  if(i===0){
   const g=c.createRadialGradient(px(p.at),py(p.at),53,px(p.at),py(p.at),220)
   g.addColorStop(0,'#06375e00');g.addColorStop(1,'#14336069')
   rect(0,0,bw,bh,0,g)
   for(let j=0;j<24;j++){
    const x=(37+j*129)%bw+7*Math.sin(t+j),y=(j*77)%bh+5*Math.cos(t*2+j*.9)
    glow(c,x,y,12,'#f3ff7b');oval(x,y,2.3,2.3,'#fffea2')
   }
  }
  const hint=aid>=0&&trailStep(i,p,aid)
  if(hint){
   const x=px(hint.path[0]),y=py(hint.path[0])
   rect(x-33,y-30,66,60,12,'#ffed6433','#293555',6)
   rect(x-33,y-30,66,60,12,'','#fff46a',4)
   c.save();c.translate((px(p.at)+x)/2,(py(p.at)+y)/2)
   c.rotate([0,-1,1,2][aid]*Math.PI/2)
   path('M0 -15L15 1H7V14H-7V1H-15Z','#fff970','#573122',2.3);c.restore()
  }
  let x=px(p.at),y=py(p.at),dir=0,jump=0,scale=1
  if(m){
   dir=[2,1,3,0][m.d]
   if(u<1){
    const z=m.path.length*u,k=Math.floor(z),f=z-k
    const start=k?m.path[k-1]:m.from,end=m.path[k]
    if(m.kind==='pool'&&k===1){
     const b=f<.5?start:end
     x=px(b);y=py(b);scale=.1+.9*Math.abs(f*2-1)
    }else{
     x=px(start)*(1-f)+px(end)*f;y=py(start)*(1-f)+py(end)*f
     jump=Math.sin(u*Math.PI)*(m.kind==='hop'?32:m.kind==='wind'?7:0)
    }
   }
   if(m.take>=0&&u>.47)for(let j=0;j<9;j++){
    const r=(u-.47)*85
    star(x+Math.cos(j*.7)*r,y-15+Math.sin(j*.7)*r,5-r/12,'#fff6a5','#f5a732',4)
   }
  }
  oval(x,y+10,23,8,'#2c264e7a')
  oval(x,y+10,25,10,'','#fff2a6',2)
  if(s.pet>=0&&pets[s.pet]){
   const pet=character(pets[s.pet].key,0,Math.floor(t*4)%4,0)
   c.drawImage(pet,x-49,y-26+Math.sin(t*3)*2,47,47)
  }
  const face=character('hero',s.job,jump>10?u<.5?14:15:m&&u<1&&m.kind!=='ice'?walkFrame(u*m.path.length*.8):0,dir,[...s.gear,s.garden?.outfit||0])
  const width=83*scale
  c.drawImage(face,x-width/2,y+13-width-jump,width,width)
  c.save();c.translate(x,y-58-jump+Math.sin(t*4)*1.4);path('M-8 -5 H8 L0 4Z','#fff59b','#633a24',1.6);c.restore()
 }
}
