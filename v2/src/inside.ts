import {activity} from './pose'
import {ink,tau,vistaDraw,type Brush} from './ink'
import {sprite,object,lantern,dew} from './townArt'
import {drawHero} from './voiceArt'
import {cream,wood,amber,deep,actor,caption,friend,pen} from './villageArt'
import {townOf} from './town'
import {life,atPlot,people,settled,resident} from './life'
import {garden} from './bloom'
import type {Adventure} from './game'
const cloth=['#ff997a','#71d8cf','#ceadea']
const shade=['#ad4644','#207875','#855091']
function room(c:Brush,s:Adventure,t:number,id:number,editing:boolean,asleep:boolean){
 const {rect,oval,path,line,wash,flower,star}=ink(c),v=life(s)
 const color=cloth[v.rug],edge=shade[v.rug]
 rect(0,0,880,650,0,wash(0,370,id===2?'#acd9e9':'#f5c994','#ffe9b7'))
 for(let x=0;x<950;x+=31)rect(x,0,30,357,1,'#fff4c91c','#ae6c413d',1)
 for(let i=0;i<8;i++){
  const y=330+i*45
  rect(-30,y,960,48,2,wash(y,y+45,'#fece83',i%2?'#da9257':'#e49d58'),'#98543a',3)
  for(let j=0;j<4;j++){
   const x=j*257-(i%2)*148+39
   line(x,y,x,y+43,'#975032',3);oval(x+8,y+12,2.4,2.4,wood)
   line(x+28,y+9,x+155,y+9,'#ffe2aa',2)
   oval(x+125,y+26,40,4,'','#b16a4361',1)
  }
 }
 for(const x of [8,258,619,866]){
  rect(x-24,-4,46,367,4,'#914a2e',wood,4);rect(x-16,-4,20,364,3,'#c77643')
 }
 rect(0,0,880,38,5,'#955236',wood,5);line(0,28,880,28,'#e29f6c',4)
 rect(281,59,314,215,12,'#904831',wood,4);rect(290,72,295,190,8,'#91d9ee')
 vistaDraw(c,id===2?5:0,292,72,292,191)
 if(v.clock===3)rect(292,72,292,191,1,'#1c285e88')
 for(const x of [302,438,574])rect(x,71,10,194,2,'#b16235',wood,2)
 rect(292,147,292,9,1,'#b16235',wood,2);rect(267,259,346,21,4,'#efac60',wood,3)
 for(const x of [285,593]){
  c.save();c.translate(x,0);c.scale(x===593?-1:1,1)
  path('M-14 48H103Q82 129 18 166L42 260Q10 284 -17 253Z',color,edge,4)
  path('M-3 49H56Q49 108 4 165Z','#ffffff42');rect(-14,161,39,12,5,amber,wood,2)
  c.restore()
 }
 for(const x of [94,781]){
  line(x,24,x,78,wood,4);dew(c,x,100,86,'#ffe187');lantern(c,x,95,29,true)
 }
 rect(36,205,182,150,10,'#964823',wood,4)
 for(let i=0;i<3;i++){
  rect(42,215+i*44,169,39,7,'#db9350',wood,2)
  oval(128,235+i*44,8,6,amber,wood,2)
 }
 for(let i=0;i<4;i++)rect(93+i*10,201-i*11,83,12,3,cloth[i%3],wood,2)
 for(let i=0;i<2;i++)rect(662,194+i*119,174,17,5,'#b87847',wood,3)
 for(let i=0;i<3;i++){
  const x=695+50*i
  if(v.display===0){oval(x,284,18,28,'#4f8e9c',wood,2);flower(x,241,17,['#fd8a94',cream,'#ffc563'][i],wood)}
  if(v.display===1)star(x,281,24,[amber,cream,'#acf5fd'][i],wood,4+i)
  if(v.display===2)sprite(c,4+i,x,313,59)
 }
 const trophies=Math.min(5,garden(s).treasures.length+(s.voices?.wins?1:0))
 for(let j=0;j<trophies;j++)star(681+34*j,175,16,amber,wood)
 oval(440,496,303,118,edge,wood,4);oval(440,489,290,110,color,cream,4)
 oval(440,489,274,98,'',edge,4)
 for(let i=0;i<24;i++)flower(440+253*Math.cos(tau*i/24),489+84*Math.sin(tau*i/24),9,cream)
 const bed=v.furniture[0]
 for(let j=0;j<6;j++){
  const x=150+j%3*289,y=439+Math.floor(j/3)*151,f=v.furniture.indexOf(j)
  if(editing){oval(x,y-24,109,56,'#fff8ca50',cream,3);caption(c,x,y+23,String(j+1),cream,19)}
  if(f===0){
   rect(x-113,y-143,226,131,20,'#ae5c36',wood,5)
   rect(x-106,y-122,212,101,20,cream,wood,3)
   rect(x-86,y-127,172,53,21,'#fffcef','#d5995b',3)
   if(asleep){
    c.save();c.beginPath();c.rect(x-100,y-172,200,120);c.clip()
    drawHero(c,s,x,y-15,147,t,activity.sleep,0);c.restore()
   }
   rect(x-112,y-73,224,71,17,color,wood,3)
   rect(x-113,y-77,226,22,9,cream,wood,3)
   for(let k=-2;k<=2;k++)flower(x+k*41,y-31,12,cream,edge)
  }
  if(f===1){
   for(const d of [-1,1])rect(x+d*62-8,y-59,17,55,5,'#9e482a',wood,4)
   oval(x,y-58,102,40,'#985936',wood,4);oval(x,y-68,102,39,'#e99752',wood,4)
   oval(x,y-71,50,21,cream,wood,3)
   for(let k=-1;k<=1;k++)oval(x+k*23,y-80-k*k*5,15,18,k===0?'#ee623e':'#b8cf4d',wood,2)
   for(let k=0;k<3;k++)oval(x+Math.sin(t*2+k)*10,y-108-(t*14+k*11)%43,6,11,'#fff6dbaa')
  }
  if(f===2){
   oval(x,y-19,64,17,'#30254a35')
   path(`M${x-44} ${y-86}l12 72h64l12 -72Z`,'#c05c47',wood,4)
   rect(x-50,y-94,100,24,7,'#fdba63',wood,4)
   for(let k=-2;k<=2;k++){
    oval(x+k*19,y-103-k%2*11,18,29,'#65ae51','#255644',2,k*.5)
    flower(x+17*k,y-133+Math.cos(k*3)*14,18,k%2?cream:'#ff8b99',wood)
   }
  }
 }
 if(!asleep)drawHero(c,s,bed===4?530:442,538,154,t,t%4.9<.15?4:0)
 actor(c,friend(s),0,327,568,106,Math.floor(t*4)%4)
 if(asleep)caption(c,150+bed%3*289,265+Math.floor(bed/3)*151,'새근새근 …',cream,22)
 if(v.clock===3)rect(0,0,880,650,0,'#27214b23')
}
export function indoor(c:Brush,s:Adventure,id:number,t:number,p:number,editing:boolean,slide:boolean){
 const {rect,oval,star,line,wash,flower,path}=ink(c),v=life(s),n=atPlot(s,id)
 if(n>=0&&n<=2){room(c,s,t,n,editing,!editing&&p>0&&n===0&&v.rested===s.q);return}
 rect(0,0,880,650,0,wash(0,600,'#65c4fc',cream,'#a0d563'))
 vistaDraw(c,n===9?1:0,0,0,880,560)
 if(v.clock===3)rect(0,0,880,560,0,'#1c29677d')
 oval(440,702,820,259,wash(435,630,'#dcee7c','#7eb646'),'#477754',4)
 oval(448,531,335,54,'#f9d98aaf')
 for(let i=0;i<55;i++){
  const x=(i*147)%880,y=566+(i*37)%97
  flower(x,y,9+i%6,i%2?'#ffd458':'#ffecda','#ac7040')
 }
 
 if(id===16){
  sprite(c,v.nest===3?1:0,431,535,465+v.nest*23)
  const x=565,y=v.nest<2?490:v.nest===2?346:228
  if(v.nest>=2)path('M520 496Q650 420 519 355Q430 312 531 220','', '#60963c',19)
  for(let i=0;i<v.nest*3;i++)oval(521+43*Math.sin(i*2),472-i*29,23,11,'#a5dd44','#407541',2,.7*Math.sin(i))
  oval(561,226,53,19,'#a95937',wood,4)
  for(let j=-2;j<=2;j++)oval(561+17*j,231,20,9,j%2?'#dba24a':'#ffcf74',wood,2,.35*j)
  actor(c,'bird',0,x,y+Math.sin(t*3)*7,142,Math.floor(t*5)%4,1)
 }else if(id===18){c.save();c.translate(550,484);c.scale(3.3,3.3);pen(c,0,0,t,resident(s,1));c.restore()}
 else if(n>=0){
  const a=n===12||n===13?t:0
  c.save();c.translate(489,498);c.scale(3.65,3.65)
  object(c,townOf(s).plots[id],n===15?t*(p>0?4:1):t,v.clock===3);c.restore()
  if(n===12||n===13){
   const swing=Math.sin(a*2.4)*36,angle=.24*Math.sin(t*2.3+.4)
   // The hands meet the two ropes at their height, above the moving seat.
   const x=n===12?489+swing*.76:489+139*Math.cos(angle),y=n===12?431:408+139*Math.sin(angle)
   const jump=p>0?Math.sin(p*Math.PI)*95:0
   drawHero(c,s,x,y-jump,n===12?192:143,t,jump>6?activity.jump:n===12?activity.swing:activity.seat,n===12?0:1)
   actor(c,friend(s),0,n===13?489-139*Math.cos(angle):325,n===13?398-139*Math.sin(angle)-(p>0?Math.sin(2*Math.PI*p)**2*56:0):511,131,Math.floor(t*3)%4)
  }else if(n===14){
   const h=slide?0:p>0?1-p:1
   drawHero(c,s,432+h*228,289+173*(.5-.5*Math.cos(Math.PI*h)),144,t,activity.seat,3)
  }
  if(n===7&&v.garden>0)for(let j=0;j<5;j++){
   const x=334+j*73,h=[0,7,44,122][v.garden]+j%2*19
   line(x,461,x+Math.sin(t+j)*5,461-h,'#376940',9)
   oval(x-13,453-h*.58,21,9,'#8bd951',wood,1,.63)
   if(v.garden===3)flower(x,461-h,29,['#ff8d9a','#fdf5f4',amber][j%3],wood)
  }
  if(p>0&&n===9)for(let j=0;j<4;j++){
   const x=363+j*95,y=425-Math.sin(Math.PI*p)*(71+j%2*53)
   oval(x,y,25,14,'#f96a46',wood,2);star(x-26,y,13,amber,wood);oval(x+13,y-5,3,4,deep)
  }
  if(p>0&&n===10)for(let i=0;i<14;i++)oval(425+i*9,359-165*Math.sin((p+i/14)*Math.PI)**2,6,14,'#70dcff',cream,2)
  if(n===8&&settled(s).length)actor(c,'npc',people[settled(s)[0]].id,585,509,158,0,1)
 }
 if(n!==12&&n!==13&&n!==14){
  drawHero(c,s,231,536,182,t,p>0?10:0,3)
  actor(c,friend(s),0,123,560,132,Math.floor(t*4)%4)
 }
 if(p>0)for(let i=0;i<21;i++){
  const x=227+i*23,y=488-(1-p)*360-i%3*47
  if(n===5||n===6)flower(x,y,10,n===5?'#ff97be':'#ff9157')
  else star(x,y,7+i%8,cream,wood,4)
 }
}
