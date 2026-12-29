import {follow,pace,Stride,walkFrame} from './motion'
import {ink,art,swatch,sheet,hq,tau,vistaDraw,type Brush} from './ink'
import {character} from './actors'
import {sprite,object,lantern,pinwheel,dew} from './townArt'
import {drawHero} from './voiceArt'
import {life,grade,settled,people,letters,resident,atPlot,landW as W,landH as H,landmarks,spot,door} from './life'
import {treeLevel,unlocked,victory} from './voice'
import {plans,townOf,visitor} from './town'
import {pets} from './data'
import {rand,type Point} from './world'
import type {Adventure} from './game'

export const wood='#633b38',cream='#fff4c4',amber='#ffc84d',deep='#183551'
const flowers=['#fffef7','#ff9cab','#ffde67','#ffdff6','#e8c0fe']
export function caption(c:Brush,x:number,y:number,label:string,hue=cream,size=17,dark=deep){
 c.save()
 c.font='800 '+size+'px "Malgun Gothic",sans-serif'
 const w=c.measureText(label).width+20,h=size+12
 x=Math.min(W-w/2-6,Math.max(x,w/2+6))
 const {rect}=ink(c)
 rect(x-w/2,y-h/2+2,w,h,11,'#19203066')
 rect(x-w/2,y-h/2,w,h,11,dark+'ee',hue,1.4)
 c.fillStyle=hue;c.textAlign='center';c.textBaseline='middle'
 c.fillText(label,x,y+1);c.restore()
}
export function actor(c:Brush,key:string,n:number,x:number,y:number,size:number,frame=0,dir=0){
 ink(c).oval(x,y,size*.235,6,'#2a254345')
 c.drawImage(character(key,n,frame,dir),x-size/2,y-size+1,size,size)
}
export const friend=(s:Adventure)=>pets[visitor(s)]?.key||'bird'
function scenery(s:Adventure){
 const v=life(s),n=grade(s),r=rand(441),night=v.clock===3
 const a=sheet(W,H),c=hq(a,W,H,2),{oval,rect,path,wash,flower,star,line}=ink(c)
 rect(0,0,W,H,0,wash(0,590,'#64bdea','#ffedbb','#96cb50'))
 vistaDraw(c,0,0,-98,W,365)
 rect(0,103,W,490,0,wash(110,573,'#84bb5a','#cfeb75','#80c965'))
 const meadow=swatch(c,0,180)
 if(meadow){c.globalAlpha=.53;c.fillStyle=meadow;c.fillRect(0,104,W,492);c.globalAlpha=1}
 for(let j=0;j<36;j++)sprite(c,r()>.74?1:0,j*27,135+r()*17,55+r()*49)
 if(n>=7){sprite(c,6,122,122,100);sprite(c,5,55,119,123);sprite(c,6,69,82,91)}
 for(let i=0;i<63;i++){
  const x=i*14
  rect(x,127,16,8,2,'#b96938',wood,1.3);rect(x,127,16,3,1,'#ffd385')
  if(i%2===0)rect(x,118,9,24,3,'#fbbc6d','#89482a',1.7)
 }
 for(let i=0;i<1830;i++){
  const x=r()*W,y=141+r()*451
  oval(x,y,3*r()+.5,1.7,i%2?'#749b4177':'#ffffb677')
  if(i%21===0)flower(x,y,3+2*r(),flowers[i%5],'#94653d')
  if(i%9===0)for(const d of [-1,0,1])line(x,y,x+2.5*d,y-7*r(),'#39814a85',1.5)
 }
 const roads='M440 585V532 M113 189Q101 333 111 534 M768 188Q779 402 768 532 M245 189Q235 359 245 532 M635 189Q644 387 635 532 M505 189Q512 393 505 532 M375 189Q368 321 375 532 '+[187,310,423,536].map(y=>'M72 '+y+'q174 -6 353 -1t382 0').join(' ')
 for(const [k,col] of ['#82b650','#e6aa61','#ffd996','#ffe2a1'].entries())path(roads,'',col,[33,29,25,17][k])
 for(let j=0;j<300;j++){
  const x=76+r()*722,y=[187,310,423,536][j%4]+r()*19-10
  oval(x,y,r()*4+1,1.6,j%2?'#fff4be':'#f1ba75')
  if(n>=1&&j%4===0)flower(x,y+(j%8===0?19:-19),4,flowers[j%5],'#af884e')
 }
 for(const side of [0,W]){
  for(let i=0;i<9;i++)sprite(c,i%3===0?1:0,side+(side?-1:1)*(3+r()*33),168+i*50,105+r()*60)
  for(let j=0;j<72;j++)flower(side+(side?-1:1)*(47+r()*35),180+r()*385,3+r()*6,flowers[j%5],'#855b45')
 }
 for(let j=0;j<15;j++){
  const p=spot(j)
  if(atPlot(s,j)>=0)continue
  for(let k=0;k<7;k++){
   const x=p.x-42+r()*84,y=p.y-5-r()*46
   oval(x,y,6,2,'#68964788')
   if(k%3===0)flower(x,y-4,6,flowers[(k+j)%5],'#987640')
   else for(let d of [-1,0,1])line(x,y,x+5*d,y-6-9*r(),'#60a33f',2.6)
  }
 }
 rect(0,576,W,74,0,wash(573,650,'#216fa3','#48c3da','#83e1dc'))
 for(let i=0;i<69;i++){
  const x=i*13,y=579+Math.cos(i*.45)*4
  oval(x,y+6,14,9,'#8b9b8f','#a9fffa',2)
  oval(x,y+2,14,9,'#66914b','#458253',1);oval(x,y-2,15,7,'#a5d660')
  if(i%2)flower(x,y-9,5+r()*3,flowers[i%5],'#af7c48')
 }
 for(let j=0;j<115;j++){const x=r()*W,y=594+r()*59;line(x,y,x+6+r()*14,y,'#bbfbff88',2)}
 for(let j=0;j<16;j++){
  const x=r()*W,y=611+r()*49
  oval(x,y,18,8,'#329776','#246c67',2);oval(x,y-2,16,7,'#8cda64')
  if(j%3===0)flower(x,y-8,8,'#ff93b3','#c14e67')
 }
 for(let i=0;i<10;i++)rect(390,562+i*10,100,13,3,n>=5?i%2?'#a5bfc8':'#c5d2cf':i%2?'#f4ba6b':'#f8ce87',wood,2)
 for(const x of [387,493]){
  rect(x-4,553,9,109,3,'#b56b3b',wood,2)
  for(const y of [557,631]){rect(x-7,y-22,14,28,3,'#d9934b',wood,2);oval(x,y-21,7,5,'#ffe69b',wood,1.6)}
 }
 if(n>=3)for(let i=0;i<3;i++){
  const x=128+i*207
  path(`M${x} 4q102 70 206 0`,'',wood,2)
  for(let j=1;j<10;j++){
   const p=j/10,xx=x+p*206,yy=5+140*p*(1-p)
   if(j%3===2)lantern(c,xx,yy+8,7,night)
   else path(`M${xx-8} ${yy}l8 15 9 -15Z`,['#ff8779','#ffe684','#77dde0'][j%3],wood,1.2)
  }
 }
 return a
}
function tint(c:Brush,clock:number){
 const {rect,wash}=ink(c)
 if(clock===1)return
 const cols=clock===3?['#17154da6','#1f245988','#18254c99']:clock===2?['#ef753977','#ffaf4238','#ff775233']:['#fff0af63','#feeeac22','#8af2e32e']
 rect(0,0,W,H,0,wash(0,H,...cols))
}
function post(c:Brush,x:number,y:number,has:boolean){
 const {rect,oval,path,line,wash}=ink(c)
 oval(x,y,50,12,'#162f5033')
 for(const d of [-1,1])rect(x+19*d-6,y-44,12,44,3,'#df8848',wood,2)
 rect(x-43,y-86,86,62,11,wash(y-88,y-24,'#ffb465','#df4946','#ac3236'),wood,3)
 path(`M${x-52} ${y-79}l52 -28 52 28 -3 10 -49 -19 -49 20Z`,'#3f8095',deep,3)
 rect(x-28,y-66,56,10,4,'#632933','#ffb886',2)
 if(has){
  rect(x-25,y-56,50,30,5,cream,wood,2)
  for(const d of [-1,1])line(x+d*23,y-54,x,y-36,wood,1.4)
  oval(x,y-38,6,6,'#ff6855',wood,1.4)
 }
}
export function pen(c:Brush,x:number,y:number,t:number,moved:boolean){
 const {rect,oval,line,flower}=ink(c)
 oval(x,y-11,72,34,'#5b9d44','#3e764d',2);oval(x,y-17,67,30,'#b4d35a')
 for(let d of [-1,1])line(x-64,y-22+d*7,x+64,y-22+d*7,'#bd7242',6)
 for(let j=0;j<6;j++)rect(x-65+j*24,y-41,10,31,3,'#fed198',wood,2)
 for(let i=-1;i<2;i++){
  if(moved)actor(c,'sheep',0,x+i*41+Math.cos(t+i)*4,y+Math.sin(t*2+i)*6,i?69:79,Math.floor(t*3+i+4)%4,i>0?1:0)
  else flower(x+i*31,y-12,10,flowers[1+i],wood)
 }
}
export function neighbor(i:number,t:number){
 const y=[312,425,536,189,312,425,536,189][i]
 const a=t*.43*pace+i*3.4,sign=i<4?-1:1
 const offset=sign*121*Math.cos(a),speed=-sign*Math.sin(a)
 const phase=speed>0?offset/64:(242-offset)/64
 return {x:440+sign*180+offset,y:y+4*Math.sin(a*2),dir:speed<0?1:3,frame:Math.abs(speed)<.12?0:walkFrame(phase)}
}
export type WalkState={stride:Stride,focus:number,goal:number,moving:boolean,time:number,zoom:boolean,dx:number,dy:number,fx:number}
export class VillageArt{
 base?:HTMLCanvasElement
 tag=''
 constructor(private c:Brush,private s:Adventure){}
 private pet?:Point
 private following=new Stride()
 private left=false
 draw(w:WalkState,dt:number){
  const {s,c}=this,v=life(s),t=w.time,n=grade(s),night=v.clock===3,b=townOf(s)
  const tag=[n,v.clock,!!art('views'),!!art('props'),!!art('soils'),...b.plots].join()
  if(this.tag!==tag){this.base=scenery(s);this.tag=tag}
  const {oval,rect,line,path,star,flower}=ink(c)
  c.save()
  const k=w.zoom?1.8:1
  w.dx=Math.max(0,Math.min(W-W/k,v.x-.5*W/k));w.dy=Math.max(0,Math.min(H-H/k,v.y-.56*H/k))
  c.scale(k,k);c.translate(-w.dx,-w.dy)
  c.drawImage(this.base!,0,0,W,H)
  post(c,144,158,!!letters(s).length)
  sprite(c,v.nest===3?1:0,340,167,169);sprite(c,n===7?5:6,545,170,175)
  line(339,120,369,87,wood,6)
  oval(370,86,30,11,'#9d5038',wood,2)
  for(let j=-2;j<=2;j++)oval(370+j*9,89,12,5,j%2?'#db993f':'#ffce76',wood,1.6,j*.33)
  if(v.nest<3)star(371,66+Math.sin(t*3)*4,10,amber,wood,4)
  pen(c,742,147,t,resident(s,1))
  if(v.nest===3)actor(c,'bird',0,369,85+Math.sin(t*3)*2,85,Math.floor(t*4)%4,1)
  else actor(c,'bird',0,388,146+Math.cos(t*4)*4,82,Math.floor(t*4)%4,1)
  for(let i=0;i<15;i++){
   const id=atPlot(s,i);if(id<0)continue
   const {x,y}=spot(i)
   c.save();c.translate(x,y);object(c,b.plots[i],t,night)
   if(id<=2)for(let j=0;j<4;j++){
    const h=(j*15+t*21)%54
    c.globalAlpha=(1-h/54)*.64;oval(25+Math.sin(h/12)*6,-80-h,5+h*.17,5+h*.15,'#fff6de')
   }
   if(id===4&&v.picked!==s.q)for(let j=-1;j<=1;j++)oval(j*18,-44+7*Math.sin(5*j),5,5,'#fa4b34',wood,1)
   c.restore()
  }
  if(n>=4){
   c.save();c.translate(225,595);c.rotate(t*.65)
   oval(0,0,37,37,'','#7e342d',9)
   for(let i=0;i<8;i++){c.rotate(tau/8);line(0,0,36,0,'#ae5935',7);rect(29,-8,16,15,3,'#e39b48',wood,2)}
   oval(0,0,11,11,amber,wood,3);c.restore()
  }
  for(let i=0;i<6;i++){
   const x=33+((i*147+t*(22+i*2))%819),y=602+i%3*17
   if(x>356&&x<524)continue
   oval(x,y,10,5,i%2?'#ffbf54':'#ff9173','#20849b',1);star(x-10,y,6,'#fb875a',wood,4);oval(x+5,y-1,1,1,deep)
   line(x-6,y-6,x+5,y-6,'#dbfffb',1.4)
  }
  if(!night)for(let i=0;i<2;i++){
   const x=(t*46+224+i*42)%1000-65,y=29+12*i+7*Math.sin(t)
   const a=4*Math.sin(6*t+i)
   for(const d of [-1,1])path('M'+x+' '+y+'q'+(d*4)+' '+(a-7)+' '+(d*11)+' '+a,'','#294450',2.2)
  }
  tint(c,v.clock)
  if(night){
   for(let i=0;i<15;i++)if([0,1,2,3,8,11].includes(atPlot(s,i))){
    const p=spot(i);dew(c,p.x,p.y-35,39,'#ffcf68');lantern(c,p.x+41,p.y-32,8,true)
   }
   dew(c,805,42,54,amber);oval(805,42,23,23,cream)
   for(let j=0;j<27;j++)star(j*37%W,7+j*39%65,1+j%3,cream,'',4)
   if(b.festival)for(let j=0;j<4;j++){
    const f=(t*.47+.23*j+.41)%1,x=102+j*221
    c.globalAlpha=1-f*f
    for(let i=0;i<14;i++)star(x+Math.cos(i*tau/14)*61*f,49+Math.sin(i*tau/14)*55*f,4,flowers[j])
    c.globalAlpha=1
   }
  }
  for(const x of [388,493]){lantern(c,x,531,12,night);if(night)dew(c,x,530,38,amber)}
  for(let i=0;i<6;i++)if(unlocked(s,i))lantern(c,[72,220,412,456,640,815][i],137,11,true)
  if(victory(s)){dew(c,545,48,42,amber);star(545,48,24,amber,wood);star(545,47,14,cream)}
  if(n>=2||night)for(let i=0;i<(n>=6?39:14);i++){
   const x=i*181%790+47+Math.sin(t+i)*23,y=215+i*63%352+Math.cos(t*2+i)*12
   if(night){dew(c,x,y,9,amber);oval(x,y,1.8,1.8,cream)}
   else for(const j of [-1,1])oval(x+j*3,y,3,4+2*Math.cos(t*13),flowers[i%5],wood,.7,j*.5)
  }
  if(w.goal>=0&&w.goal<=18){
   const p=door(w.goal)
   oval(p.x,p.y,25,10,'#fffbb675',cream,2)
   star(p.x,p.y,9,cream,wood,4)
  }
  for(let j=0;j<16;j++){
   const x=(91*j+Math.cos(t+j)*36)%W,y=(t*22+63*j)%638
   oval(x,y,4,2,'#fff6dcdb','',0,t+j)
  }
  for(let j=0;j<4;j++){
   const p=spot(j+15)
   caption(c,p.x,p.y+9,j===3&&!resident(s,1)?'꽃동산':landmarks[j]+(j===0&&letters(s).length?' ✉':''),j===0&&letters(s).length?amber:cream,18)
  }
  if(!b.plots.some(id=>id>=0)){
   const p=spot(12);oval(p.x,p.y-38,51,22,'#67943eb0',cream,2)
   caption(c,p.x,p.y-44,'＋ 첫 집 짓기',cream,19,'#276446')
  }
  for(const i of settled(s)){
   const p=neighbor(i,t)
   actor(c,'npc',people[i].id,p.x,p.y,75,t?p.frame:0,p.dir)
   if(Math.hypot(p.x-v.x,p.y-v.y)>70)caption(c,p.x,p.y-65,people[i].name,'#d8fff0',15)
  }
  const x=Math.min(836,Math.max(49,v.x+(v.dir===1?38:-38))),y=v.y-5
  const pet=this.pet??={x,y}
  const lerp=follow(11,dt),dx=(x-pet.x)*lerp,dy=(y-pet.y)*lerp
  pet.x+=dx;pet.y+=dy
  if(Math.abs(dx)>dt*9)this.left=dx<0
  const d=Math.hypot(dx,dy)
  this.following.record(d>dt*6?d:0,dt,54)
  actor(c,friend(s),0,pet.x,pet.y+Math.sin(t*5)*1.4,69,t?this.following.frame():0,this.left?1:0)
  drawHero(c,s,v.x,v.y,89,t,w.stride.frame(),v.dir)
  if(w.focus>=0&&w.focus<15){
   const p=spot(w.focus),id=atPlot(s,w.focus)
   if(id>=0)caption(c,p.x,p.y-95,plans[id].name,cream,18)
  }
  if(w.fx>0)for(let j=0;j<14;j++)star(v.x+Math.sin(2.4*j)*47,v.y-5-(1-w.fx)*70-j%4*13,5,amber,cream,4)
  c.restore()
 }
}
