import {ink,tau,hq,vistaDraw,type Brush} from './ink'
import {character} from './actors'
import {sprite} from './townArt'
import {loop} from './landscape'
import {beacon,laurel,spells,treeLevel,victory} from './voice'
import {level,type Adventure,type Expedition} from './game'
import {pets} from './data'

const gold='#ffca44',white='#fff9d0',navy='#333458'
const glyphs=[
 'M9 27Q6 11 30 4Q30 26 9 27ZM5 32L24 12M15 21V14M18 18H24',
 'M13 6H26L22 20Q36 22 32 29H10L14 14L5 11L3 6Z M14 15L23 16M5 22L10 21M3 27H6',
 'M5 13H21C30 13 26 2 20 7L19 9 M2 18H28C35 18 35 9 30 10 M7 23H20C31 23 24 33 19 29L17 27',
 'M4 23L12 22L6 10L16 16L18 3L22 16L32 9L26 22L33 23L19 30Z M8 32L3 31M29 32L34 30',
 'M15 6Q17 18 29 19Q17 20 15 33Q13 20 2 19Q13 18 15 6Z M27 2L29 7L34 9L29 11L27 16L25 11L20 9L25 7Z',
 'M4 22C4 6 24 6 24 21Q32 8 34 19Q35 24 28 24L6 25Z M9 23L14 16L20 23M14 16V11M28 19L29 19M7 29H11M19 29H23',
 'M3 25C12 24 9 4 24 7Q32 8 32 15Q21 10 21 20C23 25 27 26 33 25Q28 31 20 28Q13 32 3 25ZM4 13L5 12M10 7L9 6',
 'M18 31C14 26 1 19 3 10Q8 1 18 11Q27 1 33 10Q36 19 18 31Z M9 13Q9 11 12 11',
 'M18 22Q11 25 3 11Q17 10 18 22Q16 8 33 5Q31 21 18 22V30M10 31Q18 26 26 31'
]
export const spellIcon=(i:number)=>`<svg class="spellArt" aria-hidden="true" viewBox="0 0 44 44"><circle cx="22" cy="23" r="20" fill="#283047"/><circle cx="22" cy="21" r="19" fill="${spells[i].hue}" stroke="#fff6ca" stroke-width="1.6"/><path d="M6 20A16 16 0 0 1 37 15Q19 11 6 25" fill="#ffffff6b"/><path transform="translate(5 4) scale(.94)" d="${glyphs[i]}" fill="${i===2?'none':'#fffee0'}" stroke="#293857" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"/></svg>`
function wings(c:Brush,x:number,y:number,s:Adventure,t:number,r=1){
 const n=laurel(level(s))
 if(!n)return
 const {oval,star,path}=ink(c),hue=['#ffb54b','#ae9fff','#7beaa3'][s.job]
 c.save();c.translate(x,y);c.scale(r,r)
 for(let k of [-1,1]){
  c.save();c.scale(k,1);c.translate(6,-13);c.rotate(Math.sin(t*3)*.09)
  for(let j=0;j<Math.min(4,n);j++){
   c.save();c.rotate(-.32*j);const m=.67+n*.085
   c.scale(m,m)
   path('M0 1 Q9 -2 15 -9 Q18 5 1 6Z',j%2?white:hue,navy,1.1)
   oval(10,0,3,.8,'#ffffff','',1,-.54);c.restore()
  }
  if(n>=5)star(17,-13,3+Math.sin(t*4),gold,navy,4)
  c.restore()
 }
 if(n===6)oval(0,-39,11,2.5,'',gold,1.6)
 c.restore()
}
export function voiceGlow(c:Brush,g:Expedition,t:number){
 const s=g.s,v=g.voice,{x,y}=s,{oval,star,line}=ink(c)
 wings(c,x,y,s,t)
 if(g.reading)oval(x,y-16,26,26,'#fff78825','#ffec88',1.65)
 if(!v.remaining)return
 const i=v.index,hue=spells[i].hue
 oval(x,y,23,7,hue+'46',hue,1.1)
 for(let k=0;k<7;k++){
  const a=k*2.4+t*3,h=(k*18+t*26)%35,xx=x+Math.sin(a)*(18+h*.21)
  if(i===6)oval(xx,y-h,2,3,hue,white,.7)
  else if(i===2)line(xx,y-h,xx+[0,13,0,-13][g.direction],y-h+[-12,0,12,0][g.direction],hue,1.5)
  else star(xx,y-h,1.8+Math.sin(a)*.7,hue,white,4)
 }
 if(i===0)c.globalAlpha=.62
 if(i===5){c.translate(x,y);c.scale(1.09,.6);c.translate(-x,-y)}
}
export function voicePath(c:Brush,g:Expedition,t:number){
 const v=g.voice
 if(!v.remaining)return
 const {star,line,oval}=ink(c)
 if(v.index===8||v.index===6){
  const vine=v.index===8,{x,y}=v.origin,r=vine?108:149
  c.save();c.globalAlpha=Math.min(1,v.remaining*1.6)
  oval(x,y,r,r,vine?'#c2fb7233':'#72e7ff28',vine?'#e2ff8f':'#d6fffe',1.6)
  for(let k=0;k<29;k++){
   const a=k*tau/29+(vine?0:t*1.6),xx=x+Math.cos(a)*r,yy=y+Math.sin(a)*r
   const h=11+Math.sin(t*6+k)*4
   if(vine){
    line(xx,yy,xx+3,yy-h,'#288452',2.4)
    oval(xx,yy-h*.64,5,2,'#c5ef5e','#38734d',.9,.6)
    oval(xx+5,yy-h,5,2.5,'#89ed62','#38734d',.9,-.7)
   }else oval(xx,yy-h*.6,3,6,'#89efff','#e1fcff',1,a)
  }
  c.restore()
 }
 if(v.index!==4)return
 const b=beacon(g)
 if(!b)return
 const {x,y}=g.s,dx=b.x-x,dy=b.y-y,r=Math.hypot(dx,dy)
 for(let n=22+t*27%20;n<r;n+=20)star(x+dx*n/r,y+dy*n/r-6,3.5,white,'#b66425',4)
 oval(b.x,b.y,24,8,'#fff7ba66',gold,2)
 star(b.x,b.y-45+Math.sin(t*3)*4,12,white,'#b86a17',4)
 return b
}
export function drawHero(c:Brush,s:Adventure,x:number,y:number,w:number,t:number,frame=0,dir=3){
 ink(c).oval(x,y,w*.31,w*.072,'#20293959')
 if(frame<48)wings(c,x,y,s,t,w/48)
 c.drawImage(character('hero',s.job,frame,dir,[...s.gear,s.garden?.outfit||0,laurel(level(s))]),x-w/2,y-w*.98,w,w)
}
export function orchard(el:HTMLCanvasElement,s:Adventure){
 const c=hq(el,660,232,2),{oval,rect,wash,flower,star,line}=ink(c),n=treeLevel(s)
 loop(el,t=>{
  rect(0,0,660,232,0,wash(0,184,'#51b5ed','#dbfbff','#9bb952'))
  vistaDraw(c,0,0,-36,660,308)
  if(n>=5){
   c.save();c.globalAlpha=.66
   for(let i=0;i<5;i++)oval(324,243,257-i*7,231-i*7,'',['#ff8788','#ffdf62','#a5ef6e','#7bfbff','#cd9deb'][i],8)
   c.restore()
   rect(478,93,58,119,16,wash(92,207,'#b2faff','#55d4ee','#e4ffff'))
   for(let i=0;i<12;i++){const y=98+(t*52+i*37)%74;line(482+4*i,y,482+4*i,y+20,'#ffffffcc',2);oval(484+i*4,196+Math.sin(t*3+i)*2,10,7,'#d9ffff')}
  }
  for(const x of [30,626,81,591])sprite(c,n===7?3:0,x,217,x%2?135:206)
  oval(330,246,390,80,'#51823f','#355942',2)
  oval(330,234,355,65,wash(157,222,'#e7ee73','#97ce51','#67993b'))
  oval(330,202,87,13,'#44642e77')
  const w=[0,80,149,168,186,195,212,223][n]
  if(n===0){
   oval(330,186,17,21,gold,'#a05229',3,.37)
   star(330,183,10,white,'',4)
   oval(318,159,15,7,'#aee84a','#39754a',2,.53);oval(342,156,14,8,'#84dd60','#39754a',2,-.67)
  }else sprite(c,n===1?0:n===7?3:1,330,207,w)
  for(let k=0;k<6+n*3;k++){
   const a=k*2.399+t*.2,r=14+((k*53+t*5)%Math.max(w*.51,38))
   star(330+Math.sin(a)*r,190-w*.5+Math.cos(a)*r*.66,3+Math.sin(k+t*2)*1.4,white,'#cb823e',4)
  }
  for(let k=0;k<32;k++)flower((k*131+41)%660,196+k%5*8,4+k%4,k%3?'#ffdb74':'#fffaf5','#bf7438')
  if(n>=3)for(let i=0;i<5;i++){
   const x=330+Math.sin(t*.6+2*i)*150,y=82+Math.cos(t+4*i)*42
   for(let j of [-1,1])oval(x+j*4,y,4+Math.sin(t*12)*1.5,7,i%2?'#8cdeff':'#ffbd47',navy,1,.57*j)
  }
  drawHero(c,s,208,202,111,t,t%3.7<.16?4:0,0)
  if(n>=4||s.pet>=0)c.drawImage(character(s.pet<0?'sheep':pets[s.pet].key,0,Math.floor(t*3)%3,1),397,117,89,89)
  if(victory(s)){star(536,155+Math.sin(t*2)*5,27,gold,'#a26426');star(536,155+Math.sin(t*2)*5,14,white)}
 },55)
}
