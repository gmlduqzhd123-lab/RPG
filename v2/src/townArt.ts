import {unlocked,victory} from './voice'
import {Brush,ink,art,hq,sheet,vistaDraw,swatch,tau} from './ink'
import {character} from './actors'
import {pets} from './data'
import {rand} from './world'
import type {Adventure} from './game'
import {basePlan,improved,townOf,finds,gatherType,hoop,guests,visitor} from './town'
import {calm,loop} from './landscape'

export const width=720,height=500
export const plotX=(i:number)=>100+i%5*130,plotY=(i:number)=>167+Math.floor(i/5)*119
export const plotAt=(x:number,y:number)=>x<35||x>=685||y<75||y>=432?-1:Math.floor((y-75)/119)*5+Math.floor((x-35)/130)
const edge='#593734',gold='#ffce53',peach='#fff1b3',ruby='#f66c53',water='#52cef8'
const colors=['#ff94ac',gold,'#fffaed','#ffd592','#ff796f','#bfb4ff']
const cards=[4,5,8,7,0,1,3,-1,6,-1,-1,9]
export function sprite(c:Brush,n:number,x:number,y:number,w:number,h=w){
 const src=art('props')
 if(!src)return
 const size=src.naturalWidth/4
 c.drawImage(src,n%4*size+2,Math.floor(n/4)*size+2,size-4,size-4,x-w/2,y-h,w,h)
}
export function dew(c:Brush,x:number,y:number,r:number,hue:string){
 const g=c.createRadialGradient(x,y,0,x,y,r)
 g.addColorStop(0,hue+'bf');g.addColorStop(1,hue+'00')
 c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2)
}
function timber(c:Brush,x:number,y:number,a:number,b:number,size=7){
 const {line}=ink(c)
 line(x,y,a,b,edge,size+2.6);line(x,y,a,b,'#b66337',size);line(x-1,y-1,a-1,b-1,'#ffcb72',size*.37)
}
export function pinwheel(c:Brush,x:number,y:number,t:number){
 const {path,oval}=ink(c)
 c.save();c.translate(x,y);c.rotate(t*2.1)
 for(const v of [ruby,gold,'#40d2bd','#80adff']){
  path('M0 0L-14 -29L8 -25Q18 -14 0 0',v,edge,1.25)
  path('M0 0L-14 -29L1 -17Z','#fff6cc97')
  c.rotate(Math.PI/2)
 }
 oval(0,0,5,5,peach,edge,1.8);c.restore()
}
export function lantern(c:Brush,x:number,y:number,r:number,lit:boolean){
 const {rect,line,oval,star,wash}=ink(c)
 if(lit)dew(c,x,y,r*3.2,'#ffb43c')
 line(x,y,x,y+r*1.88,'#dc442e',r*.25)
 oval(x,y,r,r*1.17,wash(y-r,y+r,'#ff6f45',lit?'#fff393':'#ffce61','#f04e38'),edge,1.4)
 for(const d of [-1,1])rect(x-r*.53,y+d*r-r*.17,r*1.06,r*.34,1,'#572f37')
 star(x,y,r*.57,peach,'#ea7f31',4)
}
// Illustrated resource markers are shared by the toolbar, prices and gathering.
function resource(c:Brush,k:number,x:number,y:number,scale:number){
 const {path,oval,line,wash}=ink(c)
 c.save();c.translate(x,y);c.scale(scale,scale)
 if(k===0){
  c.rotate(-.46)
  for(const [xx,yy] of [[4,-6],[-3,5]]){
   timber(c,xx-9,yy,xx+8,yy,11)
   oval(xx-10,yy,4,5.5,'#ffdb93',edge,1.3);oval(xx-10,yy,1.8,2.7,'#d4814f')
  }
 }else if(k===1){
  path('M-17 7L-11 -8L-1 -14L10 -11L17 1L12 12L-9 14Z',wash(-12,14,'#f5f9ff','#8dacc6','#5d698f'),'#324469',1.8)
  path('M-11 -7L-2 -12L10 -9L4 -4L-8 -2Z','#eefbff')
  path('M4 -4L10 -9L16 1L11 10L2 6Z','#7994b2')
  line(-8,-2,-4,9,'#b7d2ea',1.3)
 }else{
  path('M0 6Q-3 -13 15 -15Q17 3 0 6Z',wash(-15,6,'#ddfc7a','#48b760'),'#305737',1.6)
  path('M1 6Q-17 8 -16 -9Q-2 -8 1 6Z','#89d842','#305737',1.6)
  line(1,10,5,-5,'#346f39',2)
  oval(-4,10,8,5,'#ffbe52',edge,1.3,-.27);oval(8,10,6,4,'#ffe8ac',edge,1.3,.21)
 }
 c.restore()
}
export function object(c:Brush,id:number,t:number,night:boolean){
 const {rect,line,path,oval,star,wash,flower}=ink(c),n=basePlan(id),rich=improved(id)
 const size=n<4||n===8||n===11?111:99
 const pole=(x:number,y:number,a:number,b:number,w=6)=>timber(c,x,y,a,b,w)
 const blooms=(x:number,y:number,k:number)=>{
  for(let j=0;j<7;j++){
   const xx=x+Math.sin(j*1.8)*14,yy=y+Math.cos(j*3.56)*4
   oval(xx,yy,6,4,'#408d46');flower(xx,yy-4,3.7,colors[(k+j)%6],'#986652')
  }
 }
 oval(0,2,51,11,'#26363237')
 if(cards[n]>=0){
  sprite(c,cards[n],0,9,size+6,size+((n===4||n===5||n===6)?7:0))
  if(night&&n<4){dew(c,0,-31,29,'#ffe58d');dew(c,-27,-34,18,'#ffbf52')}
 }else if(n===7){
  oval(0,-10,51,21,'#378048',edge,1.7);oval(0,-13,48,17,'#754537')
  for(let j=0;j<28;j++){
   const xx=Math.sin(j*2.1)*(j%2?43:32),yy=-13+Math.cos(j*1.5)*11
   oval(xx,yy-4,9,5,'#4b9c57');flower(xx,yy-10,6.5,colors[j%6],'#866143')
  }
  for(let j=0;j<7;j++)rect(j*13-43,-6+Math.sin(j)*1.5,8,12,3,'#f1ac64',edge,1.4)
 }else if(n===9){
  oval(0,-13,54,26,'#327666','#36705d',2)
  for(let k=0;k<17;k++){
   const a=k*tau/17
   oval(48*Math.cos(a),-16+21*Math.sin(a),8,6,k%2?'#9fabaa':'#d6cab9','#5d747a',1)
  }
  oval(0,-15,45,19,wash(-33,4,'#228eb1','#6ce5e6'),'#f2ffe9',1.6)
  for(const x of [-27,25]){
   oval(x,-14,11,5,'#61bb59','#438246',1)
   flower(x-3,-17,6,'#ffadd5','#ae5b87')
  }
  oval(7*Math.sin(t*1.5),-14,11,4,'','#dbfbff',1.8)
  oval(7*Math.sin(t*1.5),-16,6,3,'#e86427');star(13,-24,4,'#fff','',4)
 }else if(n===10){
  for(const x of [-31,31])pole(x,-7,x,-58)
  for(let j=0;j<2;j++){
   rect(-28,-25+j*12,56,14,6,'#95abb4','#445666',1.7)
   for(let k=0;k<3;k++)line(-19+k*18+j*5,-23+12*j,-19+k*18+j*5,-13+j*12,'#526474',1.6)
  }
  oval(0,-25,28,9,water,'#39546c',4);oval(0,-25,29,10,'','#cdd7d6',2.6)
  pole(-32,-47,32,-47,5);line(0,-47,0,-21,edge,2)
  path('M-42 -54 L-27 -77 Q0 -91 27 -77 L42 -54 Q0 -48 -42 -54',wash(-83,-55,'#6098ad','#315174'),edge,2)
  pole(-41,-54,41,-54,3);blooms(33,1,2)
 }else if(n===12){
  for(const x of [-35,35]){pole(x-12,1,x,-78);pole(x+12,1,x,-78)}
  pole(-46,-78,46,-78)
  const dx=Math.sin(t*2.4)*10
  for(const x of [-16,16]){line(x,-75,x+dx,-20,edge,3.5);line(x,-75,x+dx,-20,peach,1.7)}
  rect(dx-24,-22,48,9,4,'#ef6849',edge,1.8)
  for(const x of [-35,35])flower(x,-78,7,gold,edge)
 }else if(n===13){
  path('M-17 3L0 -24L17 3Z',gold,edge,2)
  c.save();c.translate(0,-21);c.rotate(.24*Math.sin(t*2.3+.4))
  pole(-46,0,46,0,9)
  for(const d of [-1,1]){
   rect(38*d-11,-9,22,8,3,d===1?'#5dcaf9':ruby,edge,1.6)
   pole(26*d,0,26*d,-19,3.5)
  }
  c.restore()
 }else if(n===14){
  for(const d of [-38,-14])pole(d,0,d,-67)
  for(let j=0;j<4;j++)pole(-37,-10-j*13,-15,-10-j*13,4)
  path('M-16 -58Q0 -58 14 -32T49 -12L51 -3Q19 1 7 -25T-16 -49Z',gold,edge,2)
  path('M-17 -61Q-1 -61 13 -34T49 -13','',ruby,6)
  path('M-50 -64L-26 -88L-2 -64Z','#1eb6b3',edge,2);star(-26,-71,6,peach)
 }else{
  pole(0,0,0,-54);pinwheel(c,0,-61,t)
  blooms(-7,-2,3)
 }
 if(rich){
  blooms(-34,1,1);blooms(36,1,3)
  pole(43,1,43,-43,3);lantern(c,43,-34,7,true)
  star(40,-55,6+Math.sin(t*4),peach,edge,4)
 }
}
const icons=new Map<number,string>()
export function townIcon(i:number){
 const tile=cards[basePlan(i)]
 if(i>=0&&tile>=0){
  // A live background also works from a file, where pictures cannot be read back.
  return '<span class="townTile" aria-hidden="true" style="background-position:'+tile%4*100/3+'% '+Math.floor(tile/4)*50+'%"></span>'
 }
 if(!icons.has(i)){
  const el=sheet(216),c=hq(el,120,120,2)
  if(i<0)resource(c,-1-i,60,60,3)
  else {c.translate(60,102);object(c,i,.53,false)}
  icons.set(i,el.toDataURL())
 }
 return '<img alt="" src="'+icons.get(i)+'">'
}
function landscape(night:boolean,festival:boolean){
 const el=sheet(width,height),c=hq(el,width,height,2)
 const {rect,path,oval,wash,flower,line,star}=ink(c),r=rand(347)
 rect(0,0,width,130,0,wash(0,110,'#69cdff','#fff6dc'))
 vistaDraw(c,0,0,-28,width,191)
 rect(0,72,width,390,0,wash(72,456,'#79bd62','#c6e575','#84c565'))
 const meadow=swatch(c,0,182)
 if(meadow){c.globalAlpha=.55;c.fillStyle=meadow;c.fillRect(0,72,width,390);c.globalAlpha=1}
 for(let j=0;j<44;j++)sprite(c,j%7===0?1:0,j*17,80+r()*12,33+r()*37)
 for(let x=0;x<width;x+=26){
  rect(x,71,28,6,2,'#d88849','#794432',1)
  rect(x,73,26,2,1,peach)
  rect(x,64,8,22,4,'#ffdf91','#955339',1.4)
 }
 for(let i=0;i<1300;i++){
  const x=width*r(),y=89+r()*361
  oval(x,y,1+r()*2,1.2,i%2?'#5aa8457a':'#fff6ae9c')
  if(i%17===0)flower(x,y,3+r()*2,colors[i%6])
  if(i%9===0)for(const d of [-1,0,1])line(x,y,x+3*d,y-r()*7,'#3b97358c',1.7)
 }
 const road='M165 78Q155 193 167 286T164 433 M555 78Q567 193 557 286T554 433 M360 429V481 '+[190,309,428].map(y=>'M-10 '+y+'q145 -6 350 0t390 0').join(' ')
 for(const [i,v] of ['#75b34b','#e4a858','#f7ce88','#ffdb90'].entries())path(road,'',v,[31,28,24,18][i])
 for(let j=0;j<190;j++){
  const x=r()*width,y=190+119*(j%3)+Math.sin(x*.009+3)*2
  oval(x,y+r()*17-8,1+r()*2,1.1,j%2?'#fbefb8':'#dea56294')
 }
 for(let i=0;i<7;i++)for(const x of [0,width])sprite(c,[0,1,0,3,0,0,1][i],x,117+i*53,80+r()*27)
 for(let j=0;j<32;j++)for(const k of [0,1])flower(15+r()*29+k*647,95+r()*345,3+r()*5,colors[j%6],'#8a7333')
 rect(0,454,width,48,0,wash(454,500,'#1a86b0','#44cee3','#96efe0'))
 for(let x=-10;x<750;x+=10){
  const y=452+Math.sin(x*.04)*4
  oval(x,y+4,14,8,'#9fc1be','#d1ffff',2)
  oval(x,y,12,8,'#8f9267','#4c7253',1)
  oval(x,y-4,14,7,'#83bc45');oval(x,y-7,12,4,'#b4d95a')
  if(r()<.38)flower(x,y-8,3+r()*4,colors[x%6])
  line(x,y+20+r()*28,x+7,y+22+r()*23,'#c6f9ff80',1.8)
 }
 for(const x of [47,94,135,216,542,574,655,703]){
  const y=472+r()*25
  oval(x,y,14,6,'#419883','#207179',1.4);oval(x,y-2,14,5,'#94dc72')
  if(x%2)flower(x,y-6,7,'#ffb6da','#cd7a75')
 }
 for(let i=0;i<8;i++)rect(306,438+i*9,108,11,3,i%2?'#efa766':'#f9c777',edge,1.8)
 for(const x of [305,415]){
  timber(c,x,441,x,505,9)
  for(const y of [439,486]){timber(c,x,y,x,y-23,11);oval(x,y-24,6,4,peach,edge,1.5)}
 }
 if(night){
  rect(0,0,width,height,0,wash(0,500,'#121947dc','#192657a6','#29236294'))
  for(let i=0;i<74;i++)star(r()*width,r()*69,1+r()*2,peach,'',4)
  dew(c,480,32,58,'#ffce71')
  oval(480,32,20,20,'#fff4c4');oval(474,27,3,3,'#ffe08f');oval(488,40,4,4,'#ffe79d')
 }
 for(const x of [35,685,165,555,269,451]){
  const y=x===269||x===451?449:x===165||x===555?80:278
  timber(c,x,y,x,y-38,4)
  lantern(c,x,y-39,9,night)
 }
 if(festival){
  for(let i=0;i<3;i++){
   const x=i*240
   path('M'+x+' 0q120 61 240 0','',edge,2)
   for(let j=1;j<10;j++){
    const u=j/10,a=x+u*240,b=122*u*(1-u)
    if(j%2)lantern(c,a,b+9,7,night)
    else path('M'+(a-8)+' '+b+'l8 16 8 -16Z',colors[i+j/2],edge,1)
   }
  }
 }
 return el
}
export type Activity='build'|'gather'|'ball'|'view'|'move'|'names'|'edit'|'take'
export class TownScene{
 c:Brush
 base?:HTMLCanvasElement
 stamp=''
 cursor=-1
 hover=-1
 focus=-1
 mode:Activity='build'
 partyAt=-10
 effect={at:-1,time:-8,ball:false}
 constructor(public el:HTMLCanvasElement,public s:Adventure,act:(n:number)=>void){
  this.c=hq(el,width,height,2)
  const hit=(e:MouseEvent)=>{
   const b=el.getBoundingClientRect()
   return plotAt((e.clientX-b.left)*width/b.width,(e.clientY-b.top)*height/b.height)
  }
  el.onclick=e=>{const n=hit(e);if(n>=0)act(n)}
  el.onpointermove=e=>{if(e.pointerType==='mouse')this.over(hit(e))}
  el.onpointerleave=()=>this.over(-1)
  loop(el,t=>this.draw(t),40)
  if(calm()){
   // On resuming a quiet village the artwork can finish after the first frame.
   let remaining=48
   const ready=()=>{
    if(!el.isConnected)return
    if(art('props')&&art('views')&&art('pets')&&art('soils')||--remaining===0)this.refresh()
    else setTimeout(ready,250)
   }
   ready()
  }
 }
 over(n:number){if(n!==this.hover){this.hover=n;if(calm())this.refresh()}}
 burst(at:number,ball=false){this.effect={at,time:performance.now()/1000,ball}}
 refresh(){this.draw(calm()?0:performance.now()/1000)}
 draw(t:number){
  const {c,s,mode}=this,v=townOf(s),night=v.night,fest=v.festival
  const {oval,rect,line,star,wash,flower}=ink(c)
  const stamp=[night,fest,!!art('props'),!!art('views'),!!art('soils')].join()
  if(!this.base||stamp!==this.stamp){this.stamp=stamp;this.base=landscape(night,fest)}
  c.drawImage(this.base,0,0,width,height)
  for(let i=0;i<6;i++)if(unlocked(s,i)){
   const x=[56,139,219,505,588,671][i],y=27+Math.cos(t*2+i)*2
   const hue=['#b4ff8b','#6baaff','#9efaf9','#ff9c83','#ffadb1','#edeaff'][i]
   line(x,0,x,y,edge,2);dew(c,x,y,29,hue)
   oval(x,y,13,15,hue,edge,2);rect(x-6,y-17,12,5,1,gold,edge,2)
   line(x,y+14,x,y+24,gold,4);star(x,y,9,peach,edge,4)
  }
  if(victory(s)){dew(c,360,30,35,gold);star(360,30,21,gold,edge);star(360,29,13,peach)}
  const {at,time,ball}=this.effect,age=t-time,throwing=!calm()&&ball&&age>=0&&age<.78&&mode==='ball'
  const pick=this.cursor>=0?this.cursor:this.hover
  const active=mode==='build'||mode==='move'
  for(let i=0;i<15;i++){
   const x=plotX(i),y=plotY(i),id=v.plots[i],lit=pick===i||this.focus===i
   if(active&&id<0){
    oval(x,y-28,47,26,lit?'#fff3a28f':night?'#49589786':'#619f4577')
    c.setLineDash([6,6]);oval(x,y-28,46,25,'',lit?'#fff9bb':'#ffffe5de',2.3);c.setLineDash([])
    for(const [hue,w] of [['#33785f',9],['#fffbe3',5]] as const){
     line(x-9,y-28,x+9,y-28,hue,w);line(x,y-37,x,y-19,hue,w)
    }
   }
   if(lit&&mode!=='view'&&mode!=='names'){
    rect(x-60,y-93,120,111,21,'#ffeb6040','#8a562c',6)
    rect(x-60,y-93,120,111,21,'','#fff885',3.5)
   }
   if(id>=0){
    c.save();c.translate(x,y)
    if(!ball&&i===at&&age>0&&age<.45){
     const bounce=Math.sin(age/.45*tau)*(1-age/.45)*.18
     c.scale(1-bounce,1+bounce)
    }
    object(c,id,t,night)
    c.restore()
   }
  }
  if(night){
   rect(0,75,width,364,0,'#261e5719')
   for(let j=0;j<35;j++){
    const x=18+j*20+Math.cos(t+j)*11,y=94+j*83%325+Math.sin(t+j*7)*14
    dew(c,x,y,6,'#ffe96a');oval(x,y,1.8,1.8,peach)
   }
  }
  if(fest&&night)for(let j=0;j<4;j++){
   const f=((t-(this.partyAt>0&&!calm()?this.partyAt:0))*.55+.24*j+.27)%1,x=[85,264,430,638][j],y=43+[13,-4,5,-1][j]
   c.globalAlpha=1-f*f
   for(let k=0;k<13;k++){
    const a=k*tau/13
    star(x+Math.cos(a)*f*68,y+Math.sin(a)*f*64+17*f*f,3.5,colors[(j+k%2)%6],'',4)
   }
   c.globalAlpha=1
  }
  if(fest&&night&&t>=this.partyAt&&t-this.partyAt<3){
   const fall=(t-this.partyAt)/3
   for(let j=0;j<92;j++){
    const x=j*733%720+Math.sin(t*3+j)*14,y=fall*765-j%9*29
    star(x,y,3+2*Math.sin(j+t*4),colors[j%6],'',4)
   }
  }
  const friends=guests(s),lead=visitor(s)
  if(!friends.length)friends.push(-1)
  const sx=360,sy=478
  const actor=(p:number,x:number,y:number,d:number,size:number)=>{
   oval(x,y,size*.24,5,'#1a19354d')
   const pic=p===-2?character('hero',s.job,0,0,s.gear):character(p<0?'bird':pets[p].key,0,Math.floor(t*6)%4,d)
   c.drawImage(pic,x-size/2,y-size-(p===-2?0:Math.abs(Math.sin(t*5+p))*4),size,size)
  }
  actor(-2,sx,sy,0,72)
  // Match the visitor's feet to the moving seat or the slope.
  const riding=mode==='edit'&&this.focus>=0?basePlan(v.plots[this.focus]):-1
  if(riding>=12){
   const x=plotX(this.focus),y=plotY(this.focus),slide=Math.min(1,(t*.66+.39)%1*1.3)
   const a=.24*Math.sin(t*2.3+.4)
   const [px,py]=riding===12?[Math.sin(t*2.4)*10,-19]:
    riding===13?[-38*Math.cos(a),-27-38*Math.sin(a)]:
    riding===14?[-17+slide*66,-58+47*(.5-.5*Math.cos(slide*Math.PI))]:
    [24+Math.sin(t*3)*6,-Math.abs(17*Math.sin(t*4))]
   const pic=character(lead===-1?'bird':pets[lead].key,0,Math.floor(t*5)%4,riding===15?1:0)
   c.drawImage(pic,x+px-38,y+py-76,76,76)
  }
  for(const [j,p] of friends.entries()){
   const w=t*.55+2.2*j,a=j%3,b=j%3===0?447:193+(a-1)*119
   const side=j<3?-1:1,x=360+side*(140+92*Math.cos(w))+(j>5?side*94:0)
   if((mode==='ball'||riding>=12)&&p===lead)continue
   actor(p,x,b+Math.sin(w)*3,side*Math.sin(w)>0?1:0,84)
  }
  if(mode==='gather'||mode==='ball'){
   rect(0,0,width,height,0,'#0d283854')
   if(mode==='gather')for(const i of finds){
    if(v.picked&1<<i)continue
    const x=plotX(i),y=plotY(i)-37+Math.sin(i+t*3)*4
    dew(c,x,y,61,'#ffec56');oval(x,y,37,37,'#fff6ce',edge,3)
    oval(x,y,33,33,'','#ffbf49',3)
    resource(c,gatherType(i),x,y,1.38);star(x+27,y-26,8,peach,edge,4)
   }else{
    const n=throwing?at:hoop(v),x=plotX(n),y=plotY(n)-37
    dew(c,x,y,67,'#ffdd39')
    oval(x,y,38,38,'#136951c9',peach,5)
    for(let j=0;j<13;j++){
     const a=t*.52+j*tau/13
     flower(x+40*Math.cos(a),y+40*Math.sin(a),8,colors[j%5],edge)
    }
    star(x,y,18+Math.sin(t*5)*3,peach,'#de9234')
    const u=throwing?Math.min(1,age/.56):0,h=throwing?Math.sin(Math.min(1,age/.78)*Math.PI/2):0
    const bx=sx+30+(x-sx-30)*u,by=sy-49+(y-sy+49)*u-86*Math.sin(u*Math.PI)
    actor(lead,466+(x-466)*h,442+(y-414)*h,1,103)
    oval(bx,by,16,16,wash(by-16,by+16,'#fff4a8','#fc693b','#c42d28'),edge,2.3)
    star(bx,by,9,'#fffbd9')
   }
  }
  if(age>=0&&age<.92&&at>=0&&(!ball||age>.41)){
   const u=ball?(age-.41)/.51:age/.92
   for(let j=0;j<15;j++){
    const a=j*2.4,d=31+u*48
    star(plotX(at)+Math.cos(a)*d,plotY(at)-23+Math.sin(a)*d-u*37,9*(1-u),colors[j%6],edge,4)
   }
  }
 }
}
