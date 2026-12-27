import {newCanvas} from './terrain'
import {character} from './actors'
import {rand} from './world'
import {pets,tasks} from './data'
import {settings} from './storage'
import type {Adventure} from './game'
import {cleared,garden} from './bloom'

const palettes=[
 ['#2966a9','#69cef1','#ffdc9d','#698ac5','#376b97','#255974','#338068','#a7d547','#187bad'],
 ['#121946','#3d518e','#d49ac5','#665da3','#383c78','#203764','#367384','#81d6ae','#156296'],
 ['#3d6bd0','#88e2ff','#ffefd9','#a4b6de','#6781bc','#4e6d98','#499d85','#bcf589','#67bcd3'],
 ['#144384','#3fbaba','#acf5e1','#4ea9b8','#137190','#125977','#24877f','#8bdf9d','#116aa7'],
 ['#422359','#ee6963','#ffd179','#a75777','#673364','#442855','#874957','#ffab50','#743363'],
 ['#101939','#325b97','#eea7ce','#807fc0','#3f5789','#192f60','#8ab9e9','#eafaff','#3a79b4']
]
export const calm=()=>settings.calm??matchMedia('(prefers-reduced-motion: reduce)').matches
export function loop(el:HTMLElement,paint:(t:number)=>void,rate=55){
 let last=-100
 function step(ms:number){
  if(!el.isConnected)return
  if(ms-last>=rate&&!document.hidden){paint(ms/1000);last=ms}
  requestAnimationFrame(step)
 }
 paint(0)
 if(!calm())requestAnimationFrame(step)
}
function tools(a:HTMLCanvasElement){
 const c=a.getContext('2d')!
 const r=(x:number,y:number,w:number,h:number,p:string)=>{c.fillStyle=p;c.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))}
 function d(x:number,y:number,w:number,h:number,p:string){
  for(let k=-h;k<=h;k++){
   const z=Math.round(w*Math.sqrt(1-k*k/((h+.25)**2)));r(x-z,y+k,2*z+1,1,p)
  }
 }
 function tree(x:number,y:number,h:number,shade:string,light:string){
  r(x-1,y-h*.45,3,h*.45,'#402d45')
  for(let j=0;j<3;j++){
   const w=Math.round(h*(.18-j*.03)),top=y-h*(.65+j*.17)
   for(let k=0;k<=w*2;k++){
    const z=Math.floor(k*.5)
    r(x-z,top+k,z*2+1,1,shade);r(x-z,top+k,z,1,light)
   }
  }
 }
 const star=(x:number,y:number,size=1,p='#fff6b4')=>{r(x-size,y,size*2+1,1,p);r(x,y-size-1,1,size*2+3,p);r(x,y,1,1,'#fff')}
 function castle(x:number,y:number,s=1,red='#d54c46'){
  c.save();c.translate(Math.round(x),Math.round(y));c.scale(s,s)
  const edge='#453753',shadow='#a27d93',cream='#ffdea4'
  function tower(X:number,Y:number,w:number,h:number,cap:number){
   r(X-w-1,Y-h,2*w+3,h+1,edge);r(X-w,Y-h+1,2*w+1,h-1,cream)
   r(X+2,Y-h+1,w-1,h-1,shadow);r(X-w,Y-h,2,h,'#fff6d6')
   for(let i=5;i<h;i+=10){
    for(let k=-w+3;k<w;k+=5){
     r(X+k-1,Y-h+i,3,5,'#f2b586');r(X+k,Y-h+i-1,1,5,edge);r(X+k,Y-h+i+1,1,2,'#fff697')
    }
    r(X-w-1,Y-h+i+6,2*w+3,1,shadow)
   }
   r(X-w-2,Y-h-3,2*w+5,4,edge);r(X-w-2,Y-h-2,2*w+4,2,'#fff1bf')
   for(let i=0;i<cap;i++){
    const wd=Math.floor((i/cap)**1.35*(w+4)),top=Y-h-3-cap+i
    r(X-wd-1,top,2*wd+3,1,edge);r(X-wd,top,wd+1,1,i%6===4?'#fc956a':red)
    r(X-wd,top,1,1,'#ffb552');r(X+1,top,wd,1,i%6===4?red:'#962e4b')
   }
   const fy=Y-h-cap-3
   r(X,fy-7,1,8,edge);r(X+1,fy-7,7,4,red);r(X+4,fy-6,6,2,red);r(X,fy-8,1,2,'#fff7ab')
  }
  tower(-12,-10,6,32,20);tower(10,-15,5,39,22);tower(0,-15,7,48,25)
  r(-21,-25,43,25,edge);r(-20,-24,40,24,cream)
  for(let i=-19;i<=19;i+=5){r(i,-28,3,5,edge);r(i,-27,2,5,cream);r(i,-20,2,5,shadow)}
  tower(-21,0,5,25,14);tower(20,0,5,23,15)
  d(0,-8,6,7,shadow);r(-6,-8,13,8,shadow);d(0,-8,4,5,edge);r(-4,-8,9,8,edge)
  star(0,-20,2,'#df7946');c.restore()
 }
 function cloud(x:number,y:number,k:number,tint:string){
  for(const [u,v,w] of [[-21,0,9],[-11,-2,10],[2,-6,13],[14,-1,9],[24,0,6]]){
   d(x+u*k,y+v*k,w*k,Math.round(w*k*.56),tint)
  }
  r(x-35*k,y+2,71*k,2,tint)
 }
 return {c,r,d,tree,star,castle,cloud}
}

export function vista(canvas:HTMLCanvasElement,s?:Adventure,preview=-1){
 let layer:HTMLCanvasElement,stage:number,H:number,W:number,mid:number,foot:number,small:boolean
 const area=preview>=0?preview:s?Math.floor(s.zone/5):0,p=palettes[area],night=[1,4,5].includes(area)
 function build(){
  small=canvas.clientWidth/canvas.clientHeight<1.09
  H=small?240:270;W=Math.max(192,Math.round(H*canvas.clientWidth/Math.max(1,canvas.clientHeight)))
  layer=newCanvas(W,H);canvas.width=W;canvas.height=H
  mid=Math.round(W*(small?.5:.72));stage=small?142:153;foot=small?211:222
  const {c,r,d,star,tree,castle,cloud}=tools(layer),rng=rand(634)
  const g=c.createLinearGradient(0,0,0,stage)
  g.addColorStop(0,p[0]);g.addColorStop(.66,p[1]);g.addColorStop(1,p[2]);c.fillStyle=g;c.fillRect(0,0,W,H)
  const sun=mid+Math.min(83,W*.24)
  c.globalAlpha=.14
  for(let i=1;i<=5;i++)d(sun,stage-84,19+i*8,19+i*8,'#fffdd2')
  c.globalAlpha=1;d(sun,stage-84,19,19,'#fffce5')
  for(let i=0;i<W*.4;i++){
   const x=rng()*W,y=rng()*stage*.65
   if(night||i%8===0)r(x,y,1,1,'#ffffffab')
   if(i%18===0)star(x,y)
  }
  for(let j=0;j<35;j++){
   const x=rng()*W,y=22+rng()*110,k=.25+rng()*.9
   c.globalAlpha=night?.19:.59;cloud(x,y,k,p[2]);cloud(x-4,y+2,k,'#fff5e4')
   r(x-15,y+7,32,1,'#fff8df')
  }
  c.globalAlpha=1
  for(let j=0;j<3;j++)for(let x=-3;x<=W;x++){
   const y=stage-30+18*j+12*Math.sin(x*.042+j*7)+5*Math.sin(x*.123+j*3)+rng()*2-17*Math.abs(Math.sin(x*.027+j))
   r(x,y,1,95,p[3+j])
   if(j===0&&y<stage-53)r(x,y,1,Math.min(8,stage-y-53),'#f9ecff')
   if(j===2&&x%4===0)tree(x,y+3,7+rng()*11,p[5],p[5])
  }
  r(0,stage+7,W,120,p[8]);for(let i=0;i<W*2;i++){
   const y=rng()*62,x=rng()*W
   r(x,stage+y+7,1+rng()*14,1,Math.abs(x-sun)<(y+7)*.56?'#fff0baab':'#a3efff66')
  }
  // The high citadel, a stone viaduct and the waterfalls on the eastern cliffs.
  const base=stage-12,cx=mid-7
  for(let x=cx-27;x<W+48;x+=21){
   r(x,base+6,21,4,'#594b75');r(x,base+5,21,1,'#ffcf89')
   for(let k=0;k<5;k++)r(x-7+k,base+10+k,15-k*2,1,'#695776')
   r(x-3,base+15,7,21,'#544e72');r(x-3,base+15,2,20,'#c08e85')
  }
  for(let x=-65;x<66;x++){
   const y=Math.floor(base-4+Math.abs(x*.21)+4*Math.sin(x*.092))
   r(cx+x,y,1,base+50-y-Math.abs(x*.28)+rng()*4,['#47456a','#5f5577','#816080'][Math.abs(Math.floor(x/5))%3])
   r(cx+x,y,1,6,p[6]);r(cx+x,y,1,2,p[7])
   if(x%6===0&&Math.abs(x)>16)tree(cx+x,y+1,9+rng()*18,p[5],p[6])
  }
  for(const dx of [-46,-42,32,36,39]){
   r(cx+dx,base+9,5,41,'#60c8ea');r(cx+dx,base+9,2,39,'#d1fbff')
   d(cx+dx,base+49,6,3,'#d2faff')
  }
  castle(cx,base,small?.71:.96,area===5?'#4da4ee':area===1?'#8f6de6':'#eb4746')
  for(const sign of [-1,1]){
   let x=sign<0?0:W-1
   for(let j=0;j<12;j++)tree(x-sign*rng()*45,201,28+rng()*65,p[5],p[6])
  }
  for(let x=0;x<W;x++){
   const y=Math.round(foot-20+3*Math.sin(x*.042)+rng()*3)
   r(x,y,1,100,p[6]);r(x,y,1,7+rng()*14,p[7])
   const dy=Math.sin(x*.048)*4
   r(x,foot-6+dy-rng()*2,1,14+Math.abs(x-mid)*.04,area===5?'#bddff7':'#e5a866')
   if(rng()<.48)r(x,foot+dy-4+rng()*8,2+rng()*6,2,'#ffeab083')
  }
  for(let i=0;i<W*1.2;i++){
   const x=rng()*W,y=foot-15+rng()*63
   if(y<foot+14&&Math.abs(x-mid)<92)continue
   r(x,y,1,6,p[5]);r(x-1,y+2,3,2,p[7])
   if(i%3===0){d(x,y,2,2,['#fe7290','#fff8cb','#f8c550','#c0b0ff'][i%4]);r(x,y,1,1,'#ffdb4e')}
  }
 }
 let shape=0
 function paint(t:number){
  let aspect=canvas.clientWidth/Math.max(1,canvas.clientHeight)
  if(!layer||aspect!==shape){shape=aspect;build()}
  const {c,r,d,star,cloud}=tools(canvas)
  c.imageSmoothingEnabled=false;c.drawImage(layer,0,0)
  c.globalAlpha=night?.22:.55
  for(let i=0;i<5;i++)cloud(((i*166+t*(2+i))%(W+100))-50,19+i*11,.68,'#fffbec')
  c.globalAlpha=1
  for(let i=0;i<4;i++){
   const x=(mid+24+i*11+t*7)%(W+12),y=stage-74-3*i+Math.sin(t+i)*4
   for(let j=-2;j<=2;j++)r(x+j,y-Math.abs(j)*Math.sin(5*t+i),1,1,'#443760')
  }
  for(let i=0;i<27;i++){
   const x=mid-53+(i*41)%104
   if(small&&x<mid)continue
   r(x<mid?mid-53+i%7:mid+25+i%10,stage-3+(t*48+i*29)%36,1,3,'#fff')
  }
  const lead=s?.job??0,cast=[(lead+1)%3,(lead+2)%3,lead]
  for(let j=0;j<3;j++){
   const size=j===2?60:49,x=mid+[-40,40,0][j],y=foot+(j===2?3:-3)
   d(x,y,16,4,'#3320426e')
   c.drawImage(character('hero',cast[j],Math.floor(t*2+j)%4,j===1?1:0,j===2&&s?[...s.gear,garden(s).outfit]:undefined),x-size/2|0,Math.round(y-size+Math.sin(t*3+j)),size,size)
  }
  const px=mid+69+Math.round(3*Math.cos(t*1.6))
  d(px,foot+3,9,3,'#33204270');c.drawImage(character(pets[s?.pet??0]?.key||'cat',0,Math.floor(t*4)%4,1),px-18,foot-32-Math.floor(Math.abs(Math.sin(t*3))*3),36,36)
  for(let j=0;j<36;j++){
   const x=(j*83+t*(3+j%5))%W,y=(j*59+t*(area===5?15:3))%H
   if(j%5===0)star(x,y,1)
   else r(x,y,2,2,area===5?'#fff':'#fff6adb9')
  }
 }
 loop(canvas,paint,68)
 if(calm())new ResizeObserver((_,o)=>{if(canvas.isConnected)paint(0);else o.disconnect()}).observe(canvas)
}

export const pins=[[17,70],[16,24],[50,26],[49,70],[82,70],[83,24]]
export function atlas(canvas:HTMLCanvasElement,s?:Adventure){
 const W=420,H=244,m=newCanvas(W,H)
 const {c,r,d,star,tree,castle,cloud}=tools(m),rng=rand(92)
 const g=c.createLinearGradient(0,0,0,H)
 g.addColorStop(0,'#1c467c');g.addColorStop(.32,'#267cb0');g.addColorStop(.8,'#1b8ba6');g.addColorStop(1,'#195483')
 c.fillStyle=g;c.fillRect(0,0,W,H)
 for(let i=0;i<850;i++)r(W*rng(),H*rng(),1+rng()*8,1,i%3?'#89eaff3a':'#16286329')
 const center=pins.map(([u,v])=>[Math.round(W*u/100),Math.round(H*v/100)])
 for(let i=1;i<6;i++){
  const [x,y]=center[i-1],[xx,yy]=center[i]
  for(let j=0;j<24;j++){
   const k=j/24,dx=x+(xx-x)*k+Math.sin(k*3.14)*9,dy=y+(yy-y)*k+Math.sin(k*3.14)*7
   d(dx,dy,2,2,'#194876');d(dx,dy,1,1,'#ffeaa6')
  }
 }
 center.forEach(([x,y],i)=>{
  const p=palettes[i],unseen=s&&!s.visited.some(z=>Math.floor(z/5)===i)
  c.save();c.translate(x,y)
  if(i===2){cloud(-17,9,1,'#e9e8ff');cloud(15,3,1.3,'#e1faff')}
  d(0,6,58,25,'#72dcf589');d(0,5,54,24,'#b5ffea');d(0,4,51,23,'#644864')
  d(0,1,49,21,'#da9566');d(0,-3,49,20,'#fada8d');d(0,-5,48,20,p[6]);d(-2,-7,45,18,p[7])
  for(let j=0;j<12;j++){
   const x=(j%2?1:-1)*(16+rng()*22)
   tree(x,7-rng()*14,8+rng()*17,p[5],i===5?'#eefbff':p[6])
  }
  if(i===5){
   for(let j=0;j<3;j++)for(let k=0;k<31;k++){
    const h=Math.floor(k*.67),y=-42+7*j+k
    r(-10+j*14-h,y,2*h+1,1,k<12?'#e2ffff':'#6399cc')
    r(-10+j*14,y,h,1,k<9?'white':'#364f97')
   }
  }
  if(i===1){d(-21,-28,12,12,'#fffcbd');d(-16,-31,10,10,'#26639a')}
  if(i===3){d(0,-6,32,14,'#1cb3da');d(-3,-8,24,8,'#0d80b4');c.drawImage(character('mob',27),-27,-45,54,54);star(24,-19)}
  else if(i===4){
   for(let j=-1;j<=1;j++){
    r(j*20-9,-13,18,19,'#784454');r(j*20-6,-13,11,18,'#ffc479')
    for(let k=-1;k<=1;k++)r(j*20+k*8-4,-17,8,7,k===0?'#ffeeb4':'#cd3549')
    r(j*20-10,-21,20,4,'#643761');d(j*20,-25,4,5,'#ff794e');r(j*20-2,-27,3,5,'#ffe187')
   }
  }else if(i===2){
   r(-8,-24,17,27,'#56374d');r(-6,-24,13,26,'#ffe4ae')
   for(let k=0;k<12;k++)r(-k,-35+k,2*k+1,1,'#cc4f44')
   for(let k=0;k<4;k++){
    c.save();c.translate(0,-23);c.rotate(.48+k*Math.PI/2)
    r(-1,0,2,20,'#6d4250');r(-5,5,5,15,'#fcfbdb')
    c.restore()
   }
   star(0,-23,2)
  }else if(i===0){
   for(let k=-1;k<=1;k++){
    const x=k*15,y=k===0?-7:0
    r(x-9,y-13,19,16,'#7f4a40');r(x-8,y-12,17,14,'#ffe1a3')
    for(let j=0;j<12;j++)r(x-j,y-25+j,2*j+1,1,k?'#b4463e':'#ed7147')
    r(x-3,y-7,6,9,'#814751');r(x+5,y-10,3,4,'#faad37')
   }
  }else castle(0,4,.48,['#d24f47','#8248ba','#2985bc','#6488af','#c8425c','#4382d8'][i])
  if(unseen){
   c.fillStyle='#0c204e77';c.beginPath();c.ellipse(0,-6,57,32,0,0,Math.PI*2);c.fill()
   cloud(-9,-11,1.2,'#a4c1db');cloud(16,0,1.1,'#d4e1eb')
  }
  if(s&&cleared(s,i)===10){r(20,-32,2,28,'#632c41');r(22,-32,15,11,'#ffb835');star(28,-27,2)}
  c.restore()
 })
 for(const [x,y] of [[4,120],[144,8],[278,230],[418,122]])cloud(x,y,.84,'#b4e9ff')
 canvas.width=W;canvas.height=H
 loop(canvas,t=>{
  const {c,star}=tools(canvas);c.drawImage(m,0,0)
  for(let i=0;i<14;i++)if(Math.sin(t*2+i)>.5)star((i*98+18)%W,(i*53+17)%H)
  if(s){
   const [x,y]=center[Math.floor(s.zone/5)]
   c.drawImage(character('hero',s.job,Math.floor(t*3)%4,0,s.gear),x-9,y-33+Math.round(Math.sin(t*3)),40,40)
  }
 },90)
}
export {tools}
export function drawMemory(el:HTMLCanvasElement,s:Adventure,i:number){
 const [z,q]=garden(s).first[i+1]
 const ch=Math.max(0,Math.floor(z/5)),p=palettes[ch],rng=rand(31+z*4+i)
 const {r,d,c,tree,star,castle,cloud}=tools(el);c.imageSmoothingEnabled=false
 const g=c.createLinearGradient(0,0,0,61);g.addColorStop(0,p[0]);g.addColorStop(1,p[2])
 c.fillStyle=g;c.fillRect(0,0,300,78);d(211,19,12,12,'#fffddb');cloud(85,21,.64,'#fff4dc')
 for(let i=0;i<14;i++)d(i*24,68,36,Math.round(15+rng()*20),p[4])
 for(let i=0;i<43;i++)tree(rng()*300,62,16+rng()*19,p[5],p[6])
 if(z===-2){
  for(let i=0;i<10;i++){
   const x=23+i*27;r(x,52,2,15,'#27985a');d(x,51,6,6,i%2?'#ffe965':'#ff91ac');star(x,50,2)
  }
 }else if(ch!==3)castle(54,60,.5)
 r(0,60,300,18,ch===3?p[8]:p[7])
 for(let j=0;j<48;j++)r(rng()*300,62+rng()*16,2+rng()*5,1,'#fff5c693')
 for(let j=0;j<6;j++)star(220+j*11,42+Math.sin(j)*9)
 c.drawImage(character('hero',s.job,1,0,[...s.gear,garden(s).outfit]),110,16,54,54)
 c.drawImage(character(tasks[q]?'npc':pets[s.pet]?.key||'cat',tasks[q]?.npc||0,0,1),162,22,46,46)
}
