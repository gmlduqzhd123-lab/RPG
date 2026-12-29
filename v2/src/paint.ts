import {FieldDepth} from './field50'
import {follow,walkFrame} from './motion'
import {voiceGlow,voicePath} from './voiceArt'
import {orbit} from './relics'
import {pattern,signs} from './companions'
import {partnerBadge} from './companyView'
import {Weather} from './seasons'
import {calm} from './landscape'
import {opponent} from './winter'
import {sledPaint} from './frost'
import {stalls,actors,match,markColors,badge} from './folk'
import {deep} from './deep'
import {sail} from './tide'
import {artIcon,character} from './actors'
import {ink as pen,hq,art as image} from './ink'
import {prop} from './village'
import {ground} from './meadow'
import {Can,newCanvas} from './terrain'
import {pets,mobs,npcNames,areas,tasks} from './data'
import {isKeeper} from './wind'
import {Expedition,danger,alive,level,Target} from './game'
import {clamp,W,H,Prop,Point,dist} from './world'
type C=CanvasRenderingContext2D
const tau=Math.PI*2
const art=new Map<string,Can>()
function sprite(k:string,n:number,z:number,active:boolean){
 const id=k+','+n+','+z+','+active
 let p=art.get(id)
 if(!p){
  p=prop(k,n,z,active)
  if(art.size>=56)art.delete(art.keys().next().value!)
  if(image('props'))art.set(id,p)
 }
 return p
}
const names=['모리','보리','솔아','상점','단비','별이','바람','새봄','돌돌','낱말 도감','여울','바다','이슬','나래','샘','보름','새하','다래','우람','봄이','누리','하늬','윤슬','물새','마루','두리','은별','한결','두리번','바름','다정','해찬','소담','한빛','겨울이','솔잎','초승이','산들','새싹']
const cream='#fff5c2',ink='#141c36',yellow='#ffcf4c'
function box(c:C,x:number,y:number,w:number,h:number,col:string){
 c.fillStyle=col
 if(w>1&&h>1&&w<80&&h<80){c.beginPath();c.roundRect(x,y,w,h,Math.min(w,h,6)*.35);c.fill()}
 else c.fillRect(x,y,w,h)
}
function oval(c:C,x:number,y:number,w:number,h:number,col:string,stroke=false,line=1){
 c.beginPath();c.ellipse(x,y,w,h,0,0,tau)
 if(stroke){c.lineWidth=line;c.strokeStyle=col;c.stroke()}
 else{c.fillStyle=col;c.fill()}
}
function label(c:C,t:string,x:number,y:number,col=cream,sz=10,bg=true){
 c.save()
 const tr=c.getTransform(),s=Math.hypot(tr.a,tr.c)
 if(Math.abs(tr.b)+Math.abs(tr.c)+Math.abs(tr.a-tr.d)>.0001){
  c.setTransform(s,0,0,s,tr.a*x+tr.c*y+tr.e,tr.b*x+tr.d*y+tr.f);x=0;y=0
 }
 c.font=`700 ${sz}px "Malgun Gothic","Apple SD Gothic Neo",sans-serif`
 c.textAlign='center';c.textBaseline='middle'
 const w=c.measureText(t).width/2+5
 if(bg)pen(c).rect(x-w,y-sz*.5-3,w*2,sz+6,8,'#101f3be8','#fff2bc87',.55)
 else{c.lineWidth=2;c.strokeStyle=ink;c.strokeText(t,x,y)}
 c.fillStyle=col;c.fillText(t,x,y+.2)
 c.restore()
}
function spark(c:C,x:number,y:number,col:string,r=2){
 pen(c).star(x,y,r*1.33,col,'',4)
}
function shadow(c:C,x:number,y:number,w:number){
 for(let i=0;i<3;i++)oval(c,x,y,w*(1.1-i*.14),Math.max(1,w*(.32-i*.05)),'#191e3534')
}
function actor(c:C,key:string,n:number,x:number,y:number,scale=1,f=0,dir=0,gear?:number[]){
 const a=character(key,n,f,dir,gear)
 c.drawImage(a,x-24*scale,y-47*scale,48*scale,48*scale)
}
function fire(c:C,x:number,y:number,col:string,r:number){
 const grad=c.createRadialGradient(x,y,0,x,y,r)
 grad.addColorStop(0,col);grad.addColorStop(1,col+'00')
 c.save();c.globalAlpha=.5;c.fillStyle=grad;c.fillRect(x-r,y-r,2*r,2*r);c.restore()
}
function questMark(c:C,x:number,y:number,t:number){
 y+=Math.sin(t*4)*2
 const {rect,oval,wash}=pen(c)
 rect(x-3.4,y-10,6.8,12,3.4,wash(y-10,y+2,'#fffcc0','#ffc124'),'#613618',1.1)
 oval(x,y+6.2,3.1,3.1,yellow,'#613618',1.1)
 spark(c,x-6,y-6,cream,1.8);spark(c,x+6,y+2,cream,1.45)
}
export class Painter{
 x=0;y=0;w=0;h=0;cx=0;cy=0;zoom=1
 prompt?:{t:Target,key:string}
 lastZone=-1;flourish=false;ground:Can|null=null
 private weather=new Weather()
 private previousTime=-1
 private previousScene=''

 map=newCanvas(300,200)
 painted=false
 space:FieldDepth
 constructor(public g:Expedition){this.space=new FieldDepth(g)}
 dispose(){this.space.dispose()}
 hitPoint(clientX:number,clientY:number):Point{return this.space.local(clientX/this.zoom-this.w/2,clientY/this.zoom-this.h/2)}
 prepare(c:C){
  const g=this.g,s=g.s
  const bloom=s.q>=(Math.floor(g.zone/5)+1)*10
  const vivid=!!image('views')&&!!image('props')&&!!image('soils')
  if(!this.ground||vivid!==this.painted||g.zone!==this.lastZone||this.flourish!==bloom){
   this.lastZone=g.zone;this.flourish=bloom;this.ground=ground(s.zone,this.flourish)
   this.painted=vivid
   const m=hq(this.map,150,100,2)
   m.drawImage(this.ground,0,0,150,100)
   for(const p of g.world.props){
    if(!['tree','crystal','market','house','mill','shrine','pavilion','lodge','fir'].includes(p.kind))continue
    const big=['market','house','mill','shrine','pavilion'].includes(p.kind)
    oval(m,p.x*150/W,p.y*100/H,big?6:3,big?5:2,big?'#994e34':'#215443')
   }
  }
  const width=innerWidth,height=innerHeight
  this.zoom=Math.max(1.4,Math.min(4,Math.max(Math.min(width/496,height/302),Math.min(width/224,height/357))))
  if(width/height>1.4)this.zoom=Math.max(1.3,Math.min(4,width/508,height/266))
  if(document.body.classList.contains('panorama'))this.zoom*=.88
  this.zoom*=this.space.update()
  const w=this.w=width/this.zoom,h=this.h=height/this.zoom
  const off=s.phase==='scene'?(height>width?.406:.368):height>width?0.52:0.544
  let tx=g.zone>=10?clamp(s.x-w*.49,0,Math.max(W-w,0)):clamp(s.x-w*.49,-25,Math.max(-25,W+25-w))
  let ty=g.zone>=10?clamp(s.y-h*off,0,Math.max(H-h,0)):clamp(s.y-h*off,-h*.13,Math.max(-h*.13,H+Math.max(32,h*.21)-h))
  if(this.space.active){
   const shift=this.space.axes(0,h*(off-.5)/.714)
   tx=s.x-w*.5-shift.x;ty=s.y-h*.5-shift.y
  }
  // Follow fractional coordinates so camera rounding cannot shake a stationary on-screen hero.
  const scene=[g.zone,w,h,off].join(),dt=g.clock-this.previousTime
  const snap=this.previousScene!==scene||dt<0||dt>.16||Math.hypot(tx-this.x,ty-this.y)>68||calm()
  const blend=snap?1:follow(18,dt)
  this.x+=(tx-this.x)*blend;this.y+=(ty-this.y)*blend
  this.previousScene=scene;this.previousTime=g.clock
  const d=this.space.project(this.cx-w/2,this.cy-h/2)
  this.cx=w/2+d.x;this.cy=h/2+d.y
  this.cx=s.x-this.x;this.cy=s.y-this.y
  c.imageSmoothingEnabled=true;c.imageSmoothingQuality='medium';c.lineJoin=c.lineCap='round'
  c.save();c.scale(this.zoom,this.zoom);c.translate(-this.x,-this.y)
  box(c,this.x,this.y,w+1,h+1,g.zone>=10?'#91cef9':g.zone===4?'#191832':'#28624d')
  this.space.floor(c,this.x+w/2,this.y+h/2)
  if(this.space.active){
   const radius=Math.hypot(w,h)*.79,ox=this.x+w/2,oy=this.y+h/2
   for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
    if(!i&&!j||ox+radius<i*W||oy+radius<j*H||ox-radius>(i+1)*W||oy-radius>(j+1)*H)continue
    c.save();c.translate(i>0?2*W:0,j>0?2*H:0);c.scale(i?-1:1,j?-1:1)
    c.drawImage(this.ground,0,0,W,H);box(c,0,0,W,H,'#1f315a54');c.restore()
   }
   c.drawImage(this.ground,0,0,W,H);return
  }
  c.drawImage(this.ground,0,0,W,H)
  if(g.zone>=10)return
  // Extend the forest beyond the playable edge.
  const border=g.zone===4?'crystal':'tree'
  if(this.y<50||this.y+h>H-50){
   for(let x=0;x<W+60;x+=29){
    for(let y=24;y>=this.y;y-=36)c.drawImage(sprite(border,0,g.zone,false),x-80,y-132,160,144)
    for(let y=H+40;y<this.y+h+70;y+=30)c.drawImage(sprite(border,1,g.zone,false),x-80,y-132,160,144)
   }
  }
  for(let y=45;y<H+100;y+=29){
   if(this.x<0)c.drawImage(sprite(border,0,g.zone,false),-98,y-132,160,144)
   if(this.x+w>W)c.drawImage(sprite(border,0,g.zone,false),W-63,y-132,160,144)
  }
 }
 draw(c:C){
  this.prepare(c)
  const g=this.g,s=g.s,t=g.clock,z=s.zone,goal=g.goal()
  const quiet=calm()
  const seen=(p:Point)=>this.space.active?Math.hypot(this.x+this.w/2-p.x,this.y+this.h/2-p.y)<Math.hypot(this.w,this.h)*.78+132:p.x>this.x-88&&p.x<this.x+this.w+88&&p.y>this.y-26&&p.y<this.y+this.h+146
  this.weather.paint(c,z,s,t,g.moving,g.direction,quiet)
  const warnings:(()=>void)[]=[]
  const rows:{y:number,fn:()=>void}[]=[]
  const add=(y:number,fn:()=>void)=>rows.push({y,fn})
  const upright=(x:number,y:number,draw:()=>void)=>()=>{
   if(!this.space.active){draw();return}
   c.save();this.space.face(c,x,y);try{draw()}finally{c.restore()}
  }
  const matches=(p:Target)=>goal&&goal.kind===p.kind&&goal.n===p.n
  if(g.gardenLight){
   const {x,y,until}=g.gardenLight
   c.save()
   c.globalAlpha=clamp((until-t)*2,0,1)
   const light=c.createRadialGradient(x,y,8,x,y,92)
   light.addColorStop(0,'#fff79924');light.addColorStop(.76,'#ffe85b54');light.addColorStop(1,'#bcff8c98')
   c.fillStyle=light;c.beginPath();c.arc(x,y,91,0,tau);c.fill()
   oval(c,x,y,91,91,'#faffbc',true,1.4)
   oval(c,x,y,86,86,'#ffffffa0',true,.7)
   for(let i=0;i<14;i++){
    const a=i*tau/14+(quiet?0:t*.22)
    spark(c,x+Math.cos(a)*87,y+Math.sin(a)*87,cream,i%2?2:4)
   }
   c.restore()
  }
  if(z===2){
   for(let i=0;i<95;i++){
    const x=429+(i*823)%105,y=Math.floor(i*51+t*13)%H
    if(i%7===0)spark(c,x,y,'#c7faff',1)
    else box(c,x,y,i%5+1,1,'#94e7ff')
   }
   if(!this.space.active)for(let i=0;i<15;i++){
    if(i>1&&i<13&&s.q===4)continue
    const x=405+i*10
    box(c,x,283,11,74,'#5e3f3a');box(c,x+1,284,9,70,'#b17743');box(c,x+1,286,6,66,'#dc9e53')
    box(c,x+2,304+(i%3)*4,2,22,'#c88a4b')
    for(let y of [289,348]){
     box(c,x+3,y,3,3,ink)
     if(i%3===1){box(c,x-1,y-9,9,16,'#593438');box(c,x,y-8,7,12,'#a06438');box(c,x,y-8,7,4,'#efb76b')}
    }
   }
   if(!this.space.active&&s.q>4)for(let y of [284,344]){
    box(c,404,y,153,6,'#653737');box(c,405,y,151,2,'#f7c275')
   }
  }
  if(z===4&&s.q<9){
   for(let y=90;y<583;y+=16){box(c,510,y,4,14,'#a983f990');spark(c,512,y,'#ebafff')}
  }
  if(z===0){
   // A flower for every ten different entries solved. Fill both beds from the inside out.
   const blooms=Math.floor(s.rewarded.length/10)
   if(!this.space.active)for(const side of [-1,1]){
    const left=side<0?410:475
    pen(c).rect(left,253,42,37,10,'#966744','#743f2b',1.2)
    pen(c).rect(left+2,255,38,33,9,'#754939','#f6c285',1)
    for(let i=0;i<50;i++){
     const x=left+5+(i%5)*8,y=258+Math.floor(i/5)*3
     if(2*i+(side===1?1:0)>=blooms){
      oval(c,x,y,1.6,.8,'#a17848');continue
     }
     box(c,x-2,y-1,5,3,'#4e7e36')
     box(c,x-1,y-2,2,3,'#9cc94a')
     pen(c).flower(x,y-3,2.6,['#ff839f','#ffbd57','#fff4de','#93e6fa','#da9cf8'][Math.floor(i/10)])
     box(c,x,y-3,1,1,'#fff79d')
    }
   }
   if(blooms===100)for(let i=0;i<12;i++)spark(c,417+i*8,240+16*Math.sin(t+i*13),sunshine,2)
  }
  if(z>=25){
   for(let j=0;j<10;j++){
    const x=308+j*38,y=397+Math.sin(j*.8)*14
    oval(c,x,y+4,6,3,'#558db647')
    if(j<s.q-50){
     box(c,x-1,y-10,2,13,'#258976');oval(c,x+3,y,3,2,'#5ae48f')
     const col=['#ff7397','#ffb435','#bc64fa','#f65b5a','#eb62bd'][j%5]
     fire(c,x,y-10,col,17)
     for(let i=0;i<5;i++)oval(c,x+5*Math.sin(tau*i/5),y-10+5*Math.cos(tau*i/5),4,4,col)
     oval(c,x,y-10,3,3,'#fff8ad')
    }else{oval(c,x,y+1,6,5,'#6e9ad0');oval(c,x,y-1,6,5,cream)}
   }
   if(s.q===60&&z===25){
    actor(c,'winterDragon',0,541,285+Math.sin(t*2)*6,2.65,Math.floor(t*2)%2)
    label(c,'봄을 깨운 용',541,199,cream)
   }
  }
  if(z>=20&&z<25){
   for(let i=0;i<18;i++){
    const x=(i*151+37)%W,y=84+Math.sin(i+t)*17+(i*97)%382
    const light=(i+Math.floor(z/2))%2?'#ffcd66':'#fc8c58'
    const glow=13+Math.sin(t*2+i)*3
    fire(c,x,y,light,glow);spark(c,x,y,cream,1)
   }
   add(238,()=>{
    const total=Math.max(0,Math.min(10,s.q-40))
    const cord=(x:number)=>195+Math.round(14*Math.sin((x-272)*Math.PI/408))
    for(let x=272;x<680;x+=4)box(c,x,cord(x),4,2,'#512a45')
    for(let j=0;j<10;j++){
     const x=304+j*38+Math.round(quiet?0:Math.sin(t*1.6+j*.55)*2),y=cord(x)+12,shine=j<total,col=shine?markColors[j%5]:'#70445e'
     if(shine)fire(c,x,y,col,24)
     box(c,x-1,y-12,2,26,'#572c43')
     box(c,x-4,y-9,9,18,ink)
     oval(c,x,y,8,8,ink);oval(c,x,y,6,7,col)
     box(c,x-3,y-6,6,12,shine?'#ffe38e':'#4c3551')
     box(c,x-2,y+9,4,2,shine?'#ffce68':'#944653')
     const sway=quiet?0:Math.round(Math.sin(t*1.6+j*.55)*2)
     box(c,x-1+sway,y+11,3,4,shine?'#f55341':'#8d4355')
     box(c,x-2+sway,y+15,5,1,yellow)
     if(shine)spark(c,x,y,cream,3)
    }
   })
   if(z===20&&s.q===50){
    for(let i=0;i<4;i++){
     const x=297+i*100,y=347+Math.sin(t*2+i)*6
     actor(c,actors[i],0,x,y,1.7,Math.floor(t*3)%2)
    }
    for(let k=0;k<6;k++)for(let j=0;j<18;j++){
     const h=(t*.72+k*.35)%1,u=j*tau/18
     spark(c,142+k*132+Math.cos(u)*h*52,180+Math.sin(u)*h*48+30*h*h,markColors[j%5],h<.85?2:1)
    }
   }
  }
  if(z>=15&&z<20){
   if(!quiet)for(let j=0;j<46;j++){
    const x=(j*131+13*Math.sin(j+t))%W,y=H-(j*79+t*(10+j%11))%H
    if(!seen({x,y}))continue
    oval(c,x,y,2+j%4,2+j%4,'#e2fff977',true);box(c,x-1,y-1,1,1,cream)
   }
   if(!quiet)for(let j=0;j<6;j++)for(let i=0;i<5;i++){
    const x=W+48-((t*21+j*211+i*18)%(W+122)),y=128+j*67+Math.sin(t*2+j+i*5)*9
    if(!seen({x,y}))continue
    oval(c,x,y,5,2.5,'#0f4e7973');box(c,x+5,y-2,2,4,'#0f4e7973')
   }
   if(z===15&&s.q>=40){
    const x=354+Math.sin(t*.6)*89,y=286+Math.sin(t*1.4)*14
    actor(c,'mob',27,x,y,1.9,Math.floor(3*t)%2)
    actor(c,'mob',27,x+54,y+13,1.02)
   }
   if(g.racing||g.surgeTime>0){
    g.trail.forEach((a,j)=>{if(j%2===0)oval(c,a.x,a.y-2+Math.sin(j)*7,4-j*.06,4-j*.06,j%4?'#ccfff5bb':'#aafaff99',true,1.6)})
   }
   if(g.duel&&g.boss&&dist(s,g.boss)<230){
    oval(c,s.x,s.y,76,76,g.surgeTime>0||g.bounce>0||g.held?'#64ffe9a1':'#ffe49568',true,1.5)
   }
  }
  if(z>=10&&z<15){
   if(!quiet)for(let j=0;j<60;j++){
    const x=(j*61+t*(11+j%8))%W,y=65+j*83%490+6*Math.sin(t+j)
    if(y<114||y>483)box(c,x,y,9+j%13,1,'#fff9f6bc')
    else{box(c,x,y,3,2,j%2?'#fffbd7':'#ff8692');box(c,x+1,y+1,2,1,'#fdcaae')}
   }
   if(z===11){
    const count=s.q>22?11:s.q===22?Math.min(11,s.done.length*6):0
    for(let j=0;j<11;j++){
     const x=409+j*10
     if(j<count){
      box(c,x,286,10,72,ink);box(c,x+1,288,8,68,'#b37350');box(c,x+1,289,5,66,'#ffce81')
      for(const y of [292,348])box(c,x+3,y,4,4,'#75444b')
     }else if(j%2===0){
      oval(c,x+3,320+Math.sin(j+t)*5,10,6,'#e9fff292');spark(c,x+3,315+Math.sin(j+t)*5,cream,2)
     }
    }
   }
   if(z===12&&s.q>=24)for(let j=0;j<30;j++){
    const x=162+j*21,y=235+Math.sin(j*6.7)*31
    const awake=s.q>24||j<10*s.done.length
    if(awake){for(let a=0;a<5;a++)oval(c,x+5*Math.cos(a*1.26),y+5*Math.sin(a*1.26),4,4,j%2?'#ff7ea2':'#ffe392');oval(c,x,y,3,3,'#fffcc5')}
    else spark(c,x,y,'#cbffff',4)
   }
   if(z===10&&s.q>=30){
    for(let j=0;j<5;j++)for(let x=0;x<480;x+=3)box(c,x,204+Math.sin(x*.014+1.1)*38+j*4,4,5,['#ff8499','#ffe263','#99edb5','#b6aaff','#ffffea'][j])
    const dx=153+Math.sin(t*.62)*73,dy=231+Math.sin(t*1.3)*12
    fire(c,dx,dy-18,'#fff2b5',32);actor(c,'mob',20,dx,dy,1.65)
   }
   if(z===14&&s.q<29)for(let j=152;j<479;j+=13){
    box(c,538,j,3,14,'#fff59883');spark(c,540,j+Math.sin(t+j)*4,'#fff6c0',2)
   }
  }
  if(z>=5&&z<10){
   const bank=z===5?449:519
   if(z!==7&&z!==9){
    for(let j=0;j<120;j++){
     const y=bank+(j*37)%(640-bank),x=(j*31+Math.round(t*9))%W
     if(z===5&&x>352&&x<505&&y<520)continue
     if(Math.sin(j*4+t*2)<.2)continue
     box(c,x,y,j%7+2,1,j%3?'#69b7cd':'#d3fff5')
     if(j%12===0)spark(c,x,y,'#f5fff3',2)
    }
   }
   if(z===5&&s.q>=20){
    fire(c,562,493,'#fff7aa',76)
    for(let j=0;j<49;j++){
     const x=Math.round(Math.sqrt(25**2-(j-24)**2)),u=Math.sin(j*2.7+t*3)*3
     if(j%4!==1)box(c,560-x+u,472+j,x*2,1,'#fff6bb')
    }
   }
   if(z===9&&s.q<19){
    for(let j=75;j<593;j+=14){
     box(c,523,j,5,14,'#e8709890')
     spark(c,525,j+Math.sin(t+j)*5,'#ffcd8a')
    }
   }
   if(z===7||z===5){
    for(let j=0;j<19;j++){
     const x=57+j*49,y=158+25*Math.cos(.9*j+t*.4)
     if(z===5&&j%3)continue
     fire(c,x,y,'#ecb76c',18);box(c,x-2,y-4,5,8,'#f59055');box(c,x-1,y-3,3,6,sunshine)
    }
   }
  }
  if(s.q>=10&&z===0){
   for(let i=0;i<38;i++){
    const x=315+i*8,y=249+Math.sin(i/4)*12
    box(c,x,y,8,1,ink)
    if(i%2===0){box(c,x,y,6,8,[yellow,'#fd6b82','#52ecff'][i%3]);fire(c,x,y,cream,13)}
   }
  }
  this.space.draw(c,this.w,this.h)
  for(let i=0;i<g.walk.length;i+=2){let p=g.walk[i];oval(c,p.x,p.y,2,2,'#6c533ea1');box(c,p.x-1,p.y-2,3,3,cream)}
  for(const p of g.world.props){
   if(!seen(p)||!g.visible(p)||p.kind==='bridge')continue
   const a=g.pointOf(p),{x,y,n,kind}=a
   if(matches(a))oval(c,x,y+2,18+Math.sin(t*5),7,'#fff498',true,1.7)
   add(y,upright(x,y,()=>{
    const target=matches(a)
    const prompt=!g.stopped&&this.prompt?.t.kind===kind&&this.prompt.t.n===n?this.prompt:undefined
    let top=28
    if(kind==='sled'){
     const i=n-50,foe=opponent(i),dy=y+Math.sin(t*3)*3
     fire(c,x,dy-14,'#ffbb4b',32);shadow(c,x,y,24)
     if(foe>=0){
      if(!this.space.has(p.key))actor(c,['frostWolf','frostOwl','frostBear','winterDragon'][foe],0,x,dy,1.95,Math.floor(t*3)%2)
     }else{
      box(c,x-17,dy-36,2,30,ink);box(c,x-15,dy-36,18,11,'#fb4368');spark(c,x-6,dy-31,cream,3)
      box(c,x-22,dy-4,44,4,ink);box(c,x-20,dy-3,42,2,yellow);box(c,x+20,dy-8,4,6,ink)
      box(c,x-14,dy-10,4,8,ink);box(c,x+10,dy-10,4,8,ink)
      box(c,x-21,dy-14,39,8,ink);box(c,x-19,dy-12,35,4,sledPaint[s.paint||0])
      actor(c,'owlet',0,x,dy-12,1.49,Math.floor(t*3)%2)
     }
     label(c,a.name,x,y-(foe>=0?61:47),yellow,11);top=foe>=0?83:66
    }else if(kind==='stall'){
     const a=stalls[n-40],y1=y-Math.sin(t*3)*3
     fire(c,x,y1-15,'#ffc24d',38);shadow(c,x,y,22)
     if(a.mode==='push')if(!this.space.has(p.key))actor(c,actors[match(n-40)],0,x,y1,1.89,Math.floor(t*3)%2)
     if(a.mode==='jegi'){
      for(let i=-2;i<=2;i++)for(let j=0;j<19;j++)box(c,x+i*j*.31,y1-j-7,4,3,markColors[i+2])
      oval(c,x,y1-7,9,5,ink);oval(c,x,y1-8,8,4,sunshine);spark(c,x,y1-8,cream)
     }
     if(a.mode==='toss')c.drawImage(sprite('jar',n,z,true),x-80,y1-132,160,144)
     if(a.mode==='cake')for(let i=0;i<3;i++){
      oval(c,x,y1-5-i*8,21-3*i,7,ink);oval(c,x,y1-6-i*8,19-3*i,5,['#ffadad','#b8f9b0',cream][i])
     }
     label(c,a.place,x,y-(a.mode==='push'?58:43),yellow,11);top=a.mode==='push'?79:62
    }else if(kind==='dive'){
     const step=deep[s.q-30][n%10],ready=n%10<s.done.length
     const dy=y-15+Math.sin(t*3+n)*3
     if(target)fire(c,x,dy,'#ffde5b',36)
     if(step.kind==='hoop'){
      for(const [w,h,color,size] of [[16,25,ink,5],[16,25,'#ff943c',3.5],[16,25,'#fff299',1.5]] as const)oval(c,x,y-13,w,h,color,true,size)
      for(let k=0;k<4;k++)spark(c,x+16*Math.cos(t*3+k*1.57),y-13+25*Math.sin(t*3+k*1.57),cream,3)
     }else if(step.kind==='starfish'){
      fire(c,x,dy,'#fff49c',24)
      for(let j=0;j<5;j++){
       const a=Math.PI*2*j/5-Math.PI/2+.25*Math.sin(t*2)
       for(let k=0;k<13;k++){
        const w=5-Math.floor(k*.35)
        oval(c,x+Math.cos(a)*k,dy+Math.sin(a)*k,w,w,'#e58a35')
        oval(c,x+Math.cos(a)*k,dy+Math.sin(a)*k-1,w-1,w-1,yellow)
       }
      }
      spark(c,x,dy,'#fff',4)
     }else if(step.kind==='calf'){
      actor(c,'mob',27,x,dy+8,1.65,Math.floor(t*4)%2)
     }else if(step.kind==='net'){
      actor(c,'hatchling',0,x,y-3,1.75)
      for(const side of [-1,1])for(let j=-1;j<2;j++)for(let i=0;i<27;i++){
       const dx=side*(i-13)+j*11
       if(Math.abs(dx)<18){box(c,x+dx,y-i-4,2,2,'#754536');box(c,x+dx,y-i-4,1,1,cream)}
      }
      box(c,x-20,y-31,40,3,'#914e33');box(c,x-20,y-3,40,3,'#914e33')
     }else if(step.kind==='spout'){
      oval(c,x,y-2,17,8,ink);oval(c,x,y-3,14,5,'#43edec')
      for(let j=0;j<12;j++)box(c,x+Math.sin(j)*10,y-4-((t*31+j*6)%33),2,6,j%2?cream:'#84efff')
     }else if(step.kind==='beacon'){
      c.drawImage(sprite('beacon',n,z,ready),x-80,y-132,160,144)
      if(ready)fire(c,x,y-42,'#fff68c',92)
     }else if(step.kind==='fish'){
      fire(c,x,dy,'#ffe270',34)
      oval(c,x,dy,12,7,ink);oval(c,x,dy,10,6,yellow);box(c,x-6,dy-2,3,3,ink);box(c,x+10,dy-5,5,10,'#ff9468')
     }else{
      oval(c,x,dy,13,13,'#67ffff96');oval(c,x,dy,13,13,'#f6fffd',true,2)
      oval(c,x,dy,8,8,'#faf4c7');oval(c,x-3,dy-4,3,3,'#fff')
      spark(c,x+9,dy-9,cream,3)
     }
     if(target){
      const h=step.kind==='beacon'?69:step.kind==='hoop'?50:44
      label(c,step.label,x,y-h,yellow,10);top=h+21
     }
    }else if(kind==='point'){
     const step=sail(Math.floor(n/10))[n%10],ready=n%10<s.done.length
     if(ready&&['paper','bundle'].includes(step.art))return
     const up=step.art==='light'||step.art==='tablet'
     if(target||ready&&up)fire(c,x,y-16,ready?'#6cfffb':'#ffc657',ready?36:25)
     if(step.art==='wheel'&&ready){
      box(c,x-2,y-23,5,23,'#884234');c.save();c.translate(x,y-23);c.rotate(t*2.2)
      for(const a of ['#f93862','#fcbe2d','#40bbd9','#8255bc']){
       c.rotate(Math.PI*.5)
       for(let j=0;j<14;j++)box(c,-j*.85,-j,Math.max(1,j),1,a)
      }
      c.restore();oval(c,x,y-23,3,3,cream)
     }else{
      const offset=step.art==='swallow'?Math.sin(t*4)*4:step.art==='kite'&&ready?-26+Math.sin(t*3)*7:0
      c.drawImage(sprite(step.art,n,z,ready),Math.round(x)-80,Math.round(y+offset)-132,160,144)
     }
     if(ready){spark(c,x,y-26,'#aaffce',3);return}
     if(target){
      label(c,step.name,x,y-(up?57:41),yellow,10)
      top=up?76:61
     }else spark(c,x,y-24+Math.sin(t*3)*2,'#ffeea4',2)
    }else if(kind==='npc'){
     if(!this.space.active)shadow(c,x,y,n?12:10)
     if(!this.space.has(p.key))actor(c,'npc',n,x,y-(!quiet&&Math.sin(2*t+n)>0?1:0),n?1.39:1.63,quiet?0:!n?Math.floor(t*3)%4:(t+n)%4.7<.17?4:dist(s,p)<72&&t%2<.6?10:0)
     const phrase=prompt&&s.q===0&&n===0?prompt.key+'사뿐사뿐':prompt?prompt.key+names[n]+(n===3?' 상점':n===9?' 도감':' 말 걸기'):names[n]
     label(c,phrase,x,y-(this.space.active?n?52:43:n?46:38),target||prompt?'#ffdf74':cream,9)
     top=this.space.active?n?72:64:n?67:59
    }else if(kind==='bread'||kind==='sheep'){
     if(!this.space.active)shadow(c,x,y,10)
     if(!this.space.has(p.key))actor(c,kind,0,x,y-2-Math.abs(Math.sin(t*5+n))*3,1.35,Math.floor(t*6)%4)
     top=kind==='bread'?33:40
    }else if(kind==='fairy'){
     const yy=y-13+Math.sin(t*4+n)*4
     fire(c,x,yy,'#ffff64',24);spark(c,x,yy,sunshine,5);box(c,x-2,yy-2,5,5,'#ffffdd')
     }else if(kind==='lesson'){
     const dy=y-25+Math.sin(t*3)*3
     const earned=s.rewarded.filter(id=>Math.floor((Number(id)-1)/200)===z%5).length
     shadow(c,x,y,12);fire(c,x,dy+7,'#fff675',23)
     c.drawImage(artIcon('book'),x-12,dy,24,24)
     spark(c,x+10,dy+2,cream,2)
     label(c,earned===200?'완성!':a.name,x,y-39,'#fff698',9)
    }else if(kind==='wood'){
     shadow(c,x,y,13)
     for(let i=0;i<3;i++){box(c,x-11,y-6-i*4,22,6,ink);box(c,x-10,y-5-i*4,20,4,'#e7974d');box(c,x-10,y-5-i*4,18,1,'#ffda89')}
     spark(c,x+9,y-18,cream)
    }else if(kind==='switch'||kind==='echo'){
     let ready=s.q>(kind==='switch'?6:8)||s.done.includes(n)&&s.q===(kind==='switch'?6:8)
     const color=ready?'#8ff99b':['#ffb554','#8ae9ff','#ed9bff'][n]
     shadow(c,x,y,12);box(c,x-8,y-16,16,17,ink);box(c,x-6,y-14,12,12,'#77718b')
     fire(c,x,y-18,color,17)
     for(let j=-9;j<=9;j++){let a=Math.floor((10-Math.abs(j))*.69);box(c,x-a,y-23+j,a*2+1,1,color)}
     spark(c,x-1,y-24,cream)
     label(c,ready?'완료':kind==='switch'?String(n+1):a.name,x,y-42,color,11)
     top=63
    }else{
     const active=kind==='chest'?s.opened.includes(n):kind==='gate'?s.q>=19:kind==='lantern'||s.q>=(Math.floor(z/5)+1)*10
     const pic=this.space.has(p.key)?null:sprite(kind==='passage'&&n===25?'snowgate':kind==='passage'&&n===20?'fairgate':kind==='passage'&&n===15?'arch':kind==='passage'&&n===10?'windgate':kind,n,z,active)
     c.save()
     if(['tree','shrine','house','mill','crystal','pavilion','gate','market','loom','lodge','fir','arch','passage','snowgate','windgate','fairgate'].includes(kind)&&s.y<y+2&&s.y>y-122&&Math.abs(s.x-x)<(['house','pavilion','gate','loom','lodge','market','mill','shrine','passage'].includes(kind)?77:48))c.globalAlpha=.28
     if(pic)c.drawImage(pic,Math.round(x)-80,Math.round(y)-132+(kind==='ferry'?Math.round(Math.sin(t*2+n)*2):0),160,144)
     if(kind==='lantern')fire(c,x,y-28,n?'#75daff':'#ffab42',32+Math.sin(t*3+x)*3)
     if(kind==='pavilion'){
      fire(c,x-48,y-38,'#ffa747',23);fire(c,x+48,y-38,'#ffa747',23)
     }
     if(kind==='passage'){
      label(c,a.name,x,y-(n>=15?96:n===10?67:48),'#90ffe6',10)
      fire(c,x,y-15,'#75ecff',22);top=n>=15?115:n===10?86:66
     }
     if(kind==='mill'&&!this.space.has(p.key)){
      c.save();c.translate(x,y-68)
      c.rotate(Math.PI/4+(s.q>6||s.q===6&&s.done.includes([1,0,2][n])?t*.9:0))
      for(let k=0;k<4;k++){
       c.rotate(Math.PI/2);box(c,-2,-48,4,50,'#633043')
       box(c,0,-47,12,33,'#91483a');box(c,1,-46,10,31,'#fff3b9')
       for(let j=-44;j<-16;j+=7)box(c,0,j,12,1,'#da9054')
      }
      oval(c,0,0,6,6,ink);oval(c,0,0,4,4,yellow);c.restore()
     }
     if(!quiet&&(kind==='house'||kind==='lodge')){
      const chimney=kind==='lodge'?[-20,-61]:[30,-104]
      for(let i=0;i<4;i++){
       const tt=(i*9+Math.floor(t*10))%36
       oval(c,x+chimney[0]+Math.sin(t+tt/9)*4,y+chimney[1]-tt,3+tt/10,3+tt/14,'#fffee564')
      }
     }
     if(!quiet&&(kind==='tree'||kind==='shrine')&&dist(s,p)<61&&g.moving){
      for(let i=0;i<5;i++){
       const v=(t*31+i*11)%49
       box(c,x+Math.sin(2*i+t*4)*26,y-49+v,3,2,z>=5?'#ffe4bd':'#d8f466')
      }
     }
     if(kind==='lamp')fire(c,x,y-34,'#ffcb50',20)
     if(kind==='chest'&&!active)spark(c,x-5,y-22,cream,Math.round(2+Math.sin(t*4)))
     if(kind==='chest'&&active){
      const h=y-20+(quiet?0:Math.sin(t*3)*2)
      fire(c,x,h,'#7dfff0',20)
      for(let j=0;j<3;j++)spark(c,x+(j-1)*8,h+(j===1?-5:1),j===1?cream:'#87fff6',j===1?4:2)
      if(!prompt&&dist(s,p)<121)label(c,'숨은 길',x,y-40,'#a5ffec',10)
      top=41
     }
     if(kind==='east'||kind==='west'){
      label(c,(kind==='west'?'‹ ':'')+p.name+(kind==='east'?' ›':''),x,y-49,cream,10);top=68
     }
     c.restore()
    }
    if(prompt&&['bread','wood','chest','sheep'].includes(kind)){
     const name=kind==='chest'?(s.opened.includes(n)?'숨은 길':'열기'):kind==='wood'?'줍기':kind==='bread'?'잡기':'부르기'
     label(c,prompt.key+name,x,y-top,'#fff5a4',10)
    }else if(target)questMark(c,x,y-top,t)
   }))
  }
  if(z===2&&s.q===4&&s.done.length===3)questMark(c,394,290,t)
  if(s.q===2&&z===1){
   s.done.forEach((k,i)=>{
    const pos=g.behind(28+i*28)
    add(pos.y,()=>{shadow(c,pos.x,pos.y,9);actor(c,'sheep',0,pos.x,pos.y,1,g.moving&&!quiet?walkFrame(g.stride.phase+i*.27):0)})
   })
  }
  for(const e of g.monsters.filter(alive)){
   const {x,y,n}=e
   if(!seen(e))continue
   const m=mobs[n],boss=n===8||isKeeper(n),scl=n===27?2.63:n===20?3.1:n===8?3.7:n===13?3.45:n===16?3.22:boss?2.65:1.54
   if(e.wind>0){
    const shape=danger(n,e.phase),tx=e.target.x,ty=e.target.y,r=e.radius
    if(shape==='ring'){
     oval(c,tx,ty,r*.735,r*.735,'#ff4339a1',true,r*.53)
     oval(c,tx,ty,r*.47,r*.47,'#fff698',true,2)
     oval(c,tx,ty,r,r,'#ff564e',true,2)
     oval(c,tx,ty,r*(.47+.53*Math.min(1,e.wind/1.57)),r*(.47+.53*Math.min(1,e.wind/1.57)),'#ffeca8',true,1.4)
    }else if(shape==='cross'||shape==='lane'){
     const h=shape==='cross'?118:138
     c.save();c.translate(tx,ty)
     for(let d=0;d<(shape==='cross'?2:1);d++){
      box(c,-r,-h,r*2,h*2,'#ff3d5299')
      for(const dir of [-1,1]){box(c,r*dir,-h,2,h*2,'#ff4540');box(c,dir*r*Math.min(1,e.wind/1.57),-h,1,h*2,'#ffeab3')}
      c.rotate(Math.PI*.5)
     }
     c.restore()
    }else{
     oval(c,tx,ty,r,r,'#ff433988')
     oval(c,tx,ty,r,r,'#ff5749',true,2)
     oval(c,tx,ty,r*Math.min(e.wind,1),r*Math.min(e.wind,1),'#ffe09a',true,1.4)
    }
    // Keep the warning clear of the traveller's head and the safe centre of a ring.
    const height=shape==='cross'||shape==='lane'?Math.max(67,r+20):Math.max(66,r+11)
    const ax=tx,ay=ty-height<this.y+14?ty+Math.max(37,r+11):ty-height
    warnings.push(()=>{
     const pulse=quiet?0:Math.round(Math.sin(t*16))
     oval(c,ax,ay,8+pulse,8+pulse,'#591c3c')
     oval(c,ax,ay,7+pulse,7+pulse,'#fa513f')
     box(c,ax-1,ay-5,3,6,'#fffad5');box(c,ax-1,ay+2,3,3,'#fffad5')
    })
   }
   const nearHero=Math.abs(s.x-x)<(boss?53:22)&&y>=s.y&&y<s.y+(boss?90:36)
   add(nearHero?s.y-1:y,upright(x,y,()=>{
    if(!this.space.active)shadow(c,x,y,11*scl)
    const fly=['bat','slime','heron','owl','dragon','frost','puff','whale','puffer','ray','octopus'].includes(m.shape)
    const jump=boss&&e.wind>0?18*Math.sin(e.wind*Math.PI/1.1):0
    const yy=y-(fly?Math.abs(Math.sin(t*4+e.hue))*5:0)-jump
    c.save()
    if(isKeeper(n)&&n<24){
     const radius=n===16||n===20?51:39
     fire(c,x,yy-23,'#919bff',radius+15)
     for(let h=0;h<g.task.count-e.phase;h++){
      const a=t*1.4+h*Math.PI*2/(g.task.count-e.phase),sx=x+Math.cos(a)*radius,sy=yy-23+Math.sin(a)*24
      oval(c,sx,sy,6,6,ink);oval(c,sx,sy,5,5,n===13?'#ba315b':'#734da2')
      spark(c,sx,sy,'#fef0a7',3)
     }
    }
    if(e.wind>0){
     const scale=boss?2:1
     for(const sign of [-1,1])for(let i=0;i<3;i++){
      const f=quiet?.6:(t*3+i*.33)%1
      const X=x+sign*scale*(13+3*i+3*f),Y=yy-scale*(3+f*16)
      box(c,X,Y,scale,4*scale,'#fc6847');box(c,X,Y,scale,2*scale,cream)
     }
    }
    if(e.flash>0&&s.phase==='field')c.globalAlpha=.72
    if(!this.space.has('enemy'+e.uid))actor(c,'mob',n,x,yy,scl,e.wind>0?6:e.flash>0?5:quiet?0:Math.floor(t*5+e.hue)%4)
    c.restore()
    if(e.ice&&e.ice>0){
     oval(c,x,yy-15,19,21,'#9be6ff87');oval(c,x,yy-15,19,21,'#d6ffff',true,1.7)
     for(let i=-1;i<=1;i++)spark(c,x+i*12,yy-31+Math.abs(i)*5,'#f1ffff',4)
    }
    if(n===8&&g.mouthOpen){
     oval(c,x,yy-27,12,10,'#fff2a5')
     oval(c,x,yy-27,10,8,'#512344')
     oval(c,x,yy-23,6,3,'#ff87a4')
     spark(c,x+16,yy-35,cream,5);spark(c,x-16,yy-31,cream,4)
    }
    const top=yy-(n===8?88:n===16||n===20?85:boss?70:35),w=boss?72:30
    if(n>=24&&g.goal()?.n===e.uid&&dist(s,e)>120)questMark(c,x,top-18,t)
    if(!boss&&(g.lastTarget===e||matches({x,y,n:e.uid,kind:'enemy',name:''})))label(c,m.name,x,top-9,'#ffe7cc',9)
    if(!boss||dist(s,e)>=245){box(c,x-w/2-1,top,w+2,5,ink);box(c,x-w/2,top+1,w*e.hp/m.hp,3,boss?'#cf7bfa':'#fb675e')}
    if(g.goal()?.kind==='enemy'&&goal?.n===e.uid&&!boss)questMark(c,x,top-29,t)
   }))
  }
  if(goal?.kind==='bell'&&goal.n===0){
   const {x,y}=goal
   add(y+5,upright(x,y,()=>{
    const h=y-19+(quiet?0:Math.sin(t*3)*3)
    oval(c,x,y,21,8,'#ffa44c70')
    oval(c,x,y,22,9,'#fff7a6',true,1.5)
    fire(c,x,h,'#ffe07d',43)
    c.drawImage(artIcon('bell'),x-15,h-15,30,30)
    spark(c,x+16,h-8,cream,4)
    if(dist(goal,s)<84)label(c,'소리 종',x,h-26,cream,10)
   }))
  }
  const {x:bx,y:by,stone}=g.bud
  if(seen(g.bud)){
   if(stone)add(by,upright(bx,by,()=>{
    shadow(c,bx,by,14)
    // Mossy stone has a low, flat silhouette.
    for(const [dy,w,col] of [[0,12,'#39394e'],[-2,12,'#797590'],[-4,11,'#9496ac'],[-6,10,'#bed0d7'],[-8,7,'#ebebda']] as const)
     box(c,bx-w,by+dy,w*2,3,col)
    box(c,bx-9,by-8,8,3,'#78b753');box(c,bx-6,by-9,7,2,'#c5ef73')
    box(c,bx+5,by-5,3,4,'#626680');box(c,bx+8,by-7,2,3,'#fff1cb')
   }))
   if(g.seedHere)add(by+1,upright(bx,by,()=>{
    const y=by-30+(quiet?0:Math.sin(t*3)*2)
    oval(c,bx,by,16,5,'#ffe386',true,1)
    fire(c,bx,y,'#ffff70',21)
    for(const side of [-1,1]){
     box(c,bx+side*5-4,y-9,8,6,'#183b43');box(c,bx+side*5-3,y-8,6,4,'#65ec82')
     box(c,bx+side*6-2,y-8,4,2,'#c0ff63');box(c,bx+side*2-2,y-5,4,3,'#369560')
    }
    oval(c,bx,y+2,7,7,'#713e37')
    oval(c,bx,y+1,6,6,'#ffb437');oval(c,bx-1,y,5,5,'#ffe96a')
    spark(c,bx-1,y,'#fffef1',3);spark(c,bx+10,y+3,'#fff9aa',quiet?2:Math.round(2+Math.sin(t*6)))
    if(!g.stopped&&dist(s,g.bud)<59&&g.leap.high<6)label(c,dist(s,g.bud)<26?'뛰어 잡기':'말씨앗',bx,y-19,cream,10)
   }))
  }
  if(s.pet>=0){
   const p=g.partner
   // Keep the companion just behind the hands while crossing paths.
   const close=Math.abs(p.x-s.x)<30&&p.y-s.y<20
   add(close?Math.min(p.y,s.y-.1):p.y,upright(p.x,p.y,()=>{
    const py=p.y-(quiet?0:g.leap.friend+Math.abs(Math.sin(g.petJoy*8))*6)
    if(!this.space.active)shadow(c,p.x,p.y,9-g.leap.friend*.13)
    if(g.petJoy>0){
     const y=py-30-(1.1-g.petJoy)*9,x=p.x-3
     box(c,x,y,3,2,'#ff78a2');box(c,x+4,y,3,2,'#ff78a2')
     box(c,x,y+2,7,2,'#ff4273');box(c,x+1,y+4,5,1,'#e82b68');box(c,x+2,y+5,3,1,'#ce2453')
    }
    const r=g.friendship
    const fy=py-(s.pet===2||s.pet===4?9:1)-(quiet?0:Math.abs(Math.sin(t*4))*2)
    if(r||s.q-pets[s.pet].need>=5)spark(c,p.x-10,fy-22+(quiet?0:Math.sin(t*3)*2),'#fff79b',2)
    if(!this.space.active)actor(c,pets[s.pet].key,0,p.x,fy,1.32+.08*r,quiet?0:g.buddy.moving?g.buddy.frame():s.pet===2?Math.floor(t*4)%4:0,g.buddyLeft?1:0)
    partnerBadge(c,p.x+6,fy-22-r,r,.94)
    if(g.giftTime>0)for(let i=0;i<5;i++){
     const u=i*tau/5+(quiet?0:t*4)
     spark(c,p.x+Math.cos(u)*18,fy-15+Math.sin(u)*15,'#fff39c',3)
    }
   }))
  }
  for(let p of g.drops){
   c.drawImage(artIcon('coin'),p.x-6,p.y-12+Math.sin(t*6)*3,12,12)
   spark(c,p.x-7,p.y-15,cream)
  }
  const knot=pattern(s).full
  if(knot>=0){
   const tint=signs[knot].ink
   oval(c,s.x,s.y,18,6,tint,true,1.1)
   if(!quiet&&g.moving)for(const i of [2,5,8]){
    const p=g.trail[i]
    if(p)spark(c,p.x,p.y-2,tint,2.8-i*.23)
   }
  }
  const lift=g.leap.high
  if(!this.space.active)add(s.y,()=>shadow(c,s.x,s.y,17-lift*.21))
  add(s.y+(lift>2?22:0),upright(s.x,s.y,()=>{
   c.save()
   c.translate(0,quiet?-lift*.48:-lift)
   voiceGlow(c,g,quiet?0:t)
   if(lift>9&&!quiet){
    for(let i=-1;i<=1;i+=2)box(c,s.x+13*i,s.y+1,1,Math.min(11,lift*.32),'#ffffcbbf')
   }
   if(s.boost===s.q+1)for(let j=0;j<3;j++)spark(c,s.x+Math.cos(t*2+j*2.09)*20,s.y-5+Math.sin(t*2+j*2.09)*6,cream,1)
   if(g.shield>0){oval(c,s.x,s.y-14,24,26,'#54efd644');oval(c,s.x,s.y-14,24,26,'#a1fff9',true,1.6);spark(c,s.x-18,s.y-30,'#fffbcc',3)}
   if(g.invuln>.7)oval(c,s.x,s.y-11,20,21,'#fff3aa9f',true)
   const f=g.stride.frame(g.sneaking||g.voice.active(5))
   const l=s.phase==='field'&&t-g.attackAt<.18&&s.attackCount?Math.sin((t-g.attackAt)*17)*4:0
   const xx=s.x+Math.cos(g.attackAngle)*l,yy=s.y+Math.sin(g.attackAngle)*l
   if(g.racing){
    actor(c,'mob',27,xx,yy+9,1.43,f,g.direction===3?1:0)
    if(s.q===38)for(let j=0;j<s.done.length;j++)spark(c,xx+Math.cos(t*2+j)*28,yy-15+Math.sin(t*2+j)*11,yellow,3)
   }
   if(g.inSea&&s.q===36&&s.done.length%2===1){
    const xx=s.x+Math.sin(t*2)*28
    fire(c,xx,s.y-11,'#fff6a4',60);oval(c,xx,s.y-11,7,4,yellow);box(c,xx+6,s.y-14,4,6,'#ff8067')
   }
   if(g.block>0){oval(c,xx,yy-14,20,22,'#ffd97762');oval(c,xx,yy-14,20,22,'#fff29a',true,2)}
   if(!g.moving&&s.pet>=0&&t%15>13&&g.monsters.length===0)label(c,'함께 가자!',xx,yy-49,cream,9)
   const elapsed=s.attackCount&&g.attackAt>0&&s.phase==='field'?t-g.attackAt:10
   const pose=g.shine>.08?5:g.roll>0?9:elapsed<.07?6:elapsed<.17?7:elapsed<.28?8:g.leap.up?g.leap.age<.28?14:15:g.block>0?13:
    g.moving||g.sneaking||g.voice.active(5)?f:quiet?0:t%4.9<.15?4:0
   c.save()
   if(!quiet&&!g.moving&&!pose){
    c.translate(xx,yy);c.scale(1,1+Math.sin(t*3.5)*.008);c.translate(-xx,-yy)
   }
   if(g.roll>0&&!quiet){
    c.translate(xx,yy-17)
    c.rotate((Math.cos(g.rollAngle)<0?-1:1)*tau*(1-g.roll/.26))
    c.translate(-xx,17-yy)
   }
   if(!this.space.active)actor(c,'hero',s.job,xx,yy-(g.racing?11:0),1,pose,g.direction,[...s.gear,s.garden?.outfit||0,Math.floor(level(s)/10),knot+1])
   c.restore()
   if(s.hunt&&s.hunt.wear>=0)orbit(c,s.hunt.wear,xx,yy,t)
   if(z>=20&&z<25&&badge(s.charm)>=0){
    const theme=markColors[badge(s.charm)]
    const x=xx+Math.sin(t*2)*20,y=yy-30+Math.cos(t*2)*6
    fire(c,x,y,theme,10);spark(c,x,y,theme,3)
   }
   if(z>=15&&z<20&&!g.racing){
    oval(c,xx,yy-19,13,13,'#aefbff26');oval(c,xx,yy-19,13,13,'#cbffff98',true,1)
    box(c,xx-8,yy-27,4,2,'#ecffff')
   }
   if(z>=25&&!quiet&&s.q<60&&g.direction!==2){
    const breath=t%2.8
    if(breath<1){
     const dx=g.direction===1?-1:1
     const u=xx+dx*(10+breath*14),v=yy-20-breath*7
     oval(c,u,v,2+breath*3,2+breath*2,'#ffffff7d')
     oval(c,u+dx*4,v-1,2,2,'#ffffff9c')
    }
   }
   if(g.shine>0)fire(c,xx,yy-15,'#ff6331',27)
   if(g.charge>0){
    const r=24+8*g.charge
    for(let i=0;i<5;i++){
     const a=(quiet?0:t*3)+i*tau/5
     const x=xx+r*Math.cos(a),y=yy-17+r*Math.sin(a)*.68
     fire(c,x,y,'#72ecff',8+g.charge*4);spark(c,x,y,'#d8ffff',2+2*g.charge)
    }
   }
   if(g.swings>0)for(let i=0;i<3;i++)oval(c,xx+(i-1)*7,yy-43,2.6,2.6,i<g.swings?'#ffdf6f':'#482f57')
   if(g.sneaking)label(c,'사뿐사뿐',s.x,s.y-48,cream,10)
   c.restore()
  }))
  rows.sort((a,b)=>a.y-b.y).forEach(a=>a.fn())
  for(const b of g.balls){
   fire(c,b.x,b.y,b.col,11);oval(c,b.x,b.y,5,5,b.col);spark(c,b.x,b.y,cream,3)
  }
  if(z===18&&s.q===36){
   const gl=c.createRadialGradient(s.x,s.y,32,s.x,s.y,190)
   gl.addColorStop(0,'#08163700');gl.addColorStop(1,'#08163773')
   c.fillStyle=gl;c.fillRect(this.x,this.y,this.w,this.h)
   for(let j=0;j<s.done.length;j++)if(j%2===1){
    const a=deep[6][j];fire(c,a.x,a.y-44,'#fff69a',99)
   }
  }
  for(const p of g.foam){
   if(p.delay>0)continue
   const x=p.x,y=p.y-10,near=dist(s,p)<76
   const shade=p.back?'#87fff7':near?'#ffd752':'#ff436d'
   fire(c,x,y,shade,17);oval(c,x,y,8,8,ink);oval(c,x,y,7,7,shade)
   oval(c,x,y,5,5,p.back?'#00aea3':near?'#ff8e2b':'#b52760')
   box(c,x-4,y-4,4,2,cream)
   if(near||p.back)spark(c,x,y,cream,3)
  }
  if(s.phase!=='scene'){
   this.fx(c)
   for(const mark of warnings)mark()
  }
  // Drifting petal pixels and cave lights.
  if(!quiet)for(let i=0;i<44;i++){
   const x=this.x+(i*137+t*7)%(this.w+25),y=this.y+(i*63+t*4+Math.sin(t+i)*4)%(this.h+20)
   if(z>=25){oval(c,x+Math.sin(t+i)*5,(y-this.y+t*13)%this.h+this.y,1+Number(i%3===0),1+Number(i%3===0),s.q===60?'#ff87a8':'#ffffffdc')}
   else if(z>=20){if(i%3===0)box(c,x,y,3,2,i%2?'#ffbd6f':'#ff91a0')}
   else if(z>=15){if(i%2)spark(c,x,y,'#e7ffef80',1)}
   else if(z>=10){box(c,x,y,3,1,i%2?'#fff3ad':'#ff9cac');box(c,x+1,y-1,3,1,'#ffeccd')}
   else if(z>=4||s.q>=10){
    if(Math.sin(t*2+i)>0){if(z>=5)fire(c,x,y,'#9affe9',5);spark(c,x,y,z===4?'#b2aeff':'#fff0b6',1)}
   }else box(c,x,y,2,1,i%3?'#fff4b698':'#ffb587dc')
  }
  const target=voicePath(c,g,quiet?0:t)||goal
  c.restore()
  if(target&&!g.stopped)this.pointer(c,target)
 }
 pointer(c:C,p:Point){
  const dx=p.x-this.g.s.x,dy=p.y-this.g.s.y,l=Math.hypot(dx,dy)
  if(l<73)return
  const projected=this.space.project(dx,dy),a=Math.atan2(projected.y,projected.x),r=this.space.active?46:37
  // Leave paired golden footprints along the routed path, including turns.
  if(this.g.following){
   c.save();c.scale(this.zoom,this.zoom);c.translate(-this.x,-this.y)
   this.space.floor(c,this.x+this.w/2,this.y+this.h/2)
   let x=this.g.s.x,y=this.g.s.y,offset=14,i=0
   for(const to of this.g.walk){
    const dx=to.x-x,dy=to.y-y,l=Math.hypot(dx,dy),b=Math.atan2(dy,dx)
    for(;offset<l;offset+=13){
     const side=++i%2?3:-3
     const u=x+Math.cos(b)*offset-Math.sin(b)*side,v=y+Math.sin(b)*offset+Math.cos(b)*side
     oval(c,u,v,2,3,'#795036');oval(c,u,v-1,1.6,2.4,'#ffef75')
     if(i%4===Math.floor(this.g.clock*5)%4)spark(c,u,v-2,'#fffbe1')
    }
    offset-=l;x=to.x;y=to.y
   }
   c.restore()
  }
  c.save();c.scale(this.zoom,this.zoom)
  c.translate(this.cx+Math.cos(a)*r,this.cy-10+Math.sin(a)*r)
  c.rotate(a)
  c.beginPath();c.moveTo(7,0);c.lineTo(-4,-6);c.lineTo(-2,0);c.lineTo(-4,6);c.closePath()
  c.strokeStyle='#644226';c.lineWidth=2;c.stroke();c.fillStyle='#ffe163';c.fill()
  c.restore()
 }
 fx(c:C){
  for(let e of this.g.effects){
   const k=1-e.t/e.max,x=e.x,y=e.y,r=e.rad
   c.save();c.globalAlpha=Math.min(1,2*(1-k))
   if(e.kind==='dust'&&!calm()){
    oval(c,x,y,3+k*r,2+k*4,e.color,true,1.4)
    for(let i=-3;i<=3;i++){
     const a=x+i*r*.35*Math.sqrt(k),b=y-3-Math.sin(k*Math.PI)*(i%2?9:5)
     box(c,a,b,3,2,e.color)
    }
   }
   if(e.kind==='arc'){
    c.translate(x,y);c.rotate(e.angle)
    c.beginPath();c.moveTo(0,0)
    for(let i=1;i<9;i++)c.lineTo(i*r/9,Math.sin(i*31+k*15)*6)
    c.lineTo(r,0);c.lineWidth=5;c.strokeStyle='#a071f5';c.stroke();c.lineWidth=1.8;c.strokeStyle='white';c.stroke()
   }
   if(e.kind==='text'){
    this.space.face(c,x,y)
    const near=Math.abs(x-this.g.s.x)<31&&Math.abs(y-this.g.s.y+26)<15
    const left=x<this.g.s.x?-1:1
    const isNumber=/^[+−]/.test(e.str)
    const dx=near&&isNumber?left*(30+k*12):0
    label(c,e.str,x+dx,y-(near&&!isNumber?22:0)-18*k,e.color,near?11:12,false)
   }
   if(e.kind==='ring'){oval(c,x,y,r*(.35+.65*k),r*(.35+.65*k),e.color,true,3*(1-k)+.4)}
   if(e.kind==='slash'){
    c.shadowColor=e.color;c.shadowBlur=9
    c.strokeStyle=e.color;c.lineWidth=6*(1-k)+1
    c.beginPath();c.arc(x,y,r*(.75+.25*k),e.angle-1.68+k*1.5,e.angle+.5+k*1.5);c.stroke()
    c.lineWidth=2;c.strokeStyle='#fff';c.stroke()
   }else if(e.kind==='bolt'){
    const a=x+Math.cos(e.angle)*r*k,b=y+Math.sin(e.angle)*r*k
    fire(c,a,b,e.color,16);oval(c,a,b,5,5,e.color);spark(c,a,b,cream,3)
   }else if(e.kind==='meteor'){
    for(let i=-1;i<=1;i++){
     const a=x+20*i+(1-k)*28,b=y-(1-k)*125
     fire(c,a,b,e.color,24);pen(c).line(a,b,a+9,b-37,e.color,2.2)
     pen(c).star(a,b,8,cream,e.color)
    }
   }else if(e.kind==='burst'){
    for(let i=0;i<14;i++){
     const a=i*2.4,l=(.38+i%4*.17)*r*Math.sqrt(k)
     spark(c,x+Math.cos(a)*l,y+Math.sin(a)*l,e.color,i%3?1:3)
    }
   }
   c.restore()
  }
 }
}
const sunshine='#fff8b2'
