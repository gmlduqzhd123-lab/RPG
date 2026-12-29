import {activity} from './pose'
import {hq,vistaDraw,art} from './ink'
import {screenButton} from './display'
import {brush} from './pixels.js'
import {character} from './actors'
import {newCanvas} from './terrain'
import {fir,skyline,lodge,sledPaint,sleigh} from './frost'
import {rider,ground,Coast,Move,Track} from './coast'
import {winterWords,sceneIndex,tales,rivals} from './winter'
import {Expedition} from './game'
import {words} from './data'
import {playFX,settings} from './storage'

const el=(id:string)=>document.getElementById(id)!
const update=(id:string,line:string)=>{if(el(id).textContent!==line)el(id).textContent=line}
const ink='#17204b',white='#fffef4',sun='#ffda64',mint='#76ffc5',light='#c9f8ff',rose='#ff6381',blue='#4e70ad'
type Pen=ReturnType<typeof brush>
function pine(b:Pen,x:number,y:number,height:number,n:number,glow=false){
 const pic=art('props')
 if(pic)b.c.drawImage(pic,726,2,358,358,x-height*.48,y-height*.95,height*.96,height)
 else fir(b,x,y,height,n,glow)
}
function layers(i:number){
 const h=newCanvas(480,232),b=brush(h,480,232)
 hq(h,480,232)
 if(!vistaDraw(b.c,5,0,0,480,163))skyline(b,480,161,i,154+i*92)
 b.rect(0,152,480,80,'#516fa1')
 for(let x=0;x<480;x+=2){
  const y=146+Math.sin(x/53)*9+Math.sin(x/24)*3
  b.rect(x,y,2,50,['#8cb4e8','#7cc5ce','#a493da','#86c7e7','#e29cc3'][i])
  b.rect(x,y,2,4,'#e6fcff')
 }
 const woods=newCanvas(480,188),t=brush(woods,480,188)
 hq(woods,480,188)
 for(let j=0;j<12;j++)pine(t,20+40*j,158+Math.sin(j)*5,32+(j*41)%35,i%3)
 if(i===0||i===4)for(let j=0;j<3;j++)lodge(t,60+j*157,165,.65+(j%2)*.24,i)
 if(i===3)for(let j=0;j<18;j++){
  const x=10+j*26,y=166
  for(let k=0;k<13;k++)t.rect(x-k,y-45-j%4*6+k*3,k*2+1,64,k%4===0?light:'#4b9dcc')
 }
 for(let x=0;x<480;x++){
  const y=165+7*Math.cos(x*Math.PI/120)
  t.rect(x,y,1,42,'#a7c7f4');t.rect(x,y,1,3,light)
 }
 return [h,woods]
}

export class Ride{
 m:Coast
 frame=0
 private images:HTMLCanvasElement[]
 constructor(public g:Expedition,public replay:boolean,d:Track,public finish:()=>void){
  this.images=layers(Math.floor(d.i/2))
  const s=g.s
  this.m=new Coast(d,s.job,s.easy,s.pet===7,(event)=>{
   if(event==='point'){
    if(!this.replay)g.trailPoint()
    playFX('win')
   }else if(event==='bump'||event==='ward'){playFX(event==='bump'?'hurt':'ping');if(!this.replay)g.mark()}
   else playFX(event==='throw'?'throw':'sled')
  })
  this.m.bond=g.friendship
 }
 html(){
  const m=this.m
  return `<section class="ski" aria-label="${m.stage.title}">
  <div class="snowTop"><b>${this.replay?'다시 타기':'임무 '+(51+m.i)} · ${m.stage.title}</b><span id="skiTally"></span>${screenButton('miniWide')}<button data-action="restRide">잠깐 쉬기</button></div>
  <div class="snowFrame"><canvas id="skiPath" aria-label="${m.stage.tip}"></canvas><div id="skiCue"></div><div id="skiHint"></div></div>
  <div class="snowTip">${m.stage.tip}</div>
  <div class="winterLine" role="status"><b id="skiWord"></b><span id="skiLine"></span></div>
  <div class="snowKeys">
   <button class="jump" data-action="jump">뛰기<small>${settings.hideKeys?'':settings.classic?'↑':'띄어쓰기'}</small></button><button data-action="duck">숙이기<small>${settings.hideKeys?'':settings.classic?'↓':'↓ · ㄴ'}</small></button><button class="gold" data-action="throw">던지기<small>${settings.hideKeys?'':settings.classic?'띄어쓰기':'ㅁ'}</small></button>
   <button class="heat" id="warmUp" data-action="heat">낱말 불씨</button>
  </div><div class="skiFoot">두 번까지 뛰기　·　줄 바꿈으로도 던지기　·　5 낱말 불씨　·　← 잠깐 쉬기</div></section>`
 }
 stop(){cancelAnimationFrame(this.frame)}
 action(k:string){
  const m=this.m
  if(k==='heat'){
   if(m.d.fire>0&&!m.warm&&!m.over){
    const w=this.g.letter()+1
    if(m.boost(w)){this.g.spark(m.d)}
   }
  }else if(k==='jump'||k==='duck'||k==='throw')m.act(k as Move)
 }
 play(){
  this.stop()
  const pad=el('skiPath') as HTMLCanvasElement
  const b=brush(pad,480,232);hq(pad,480,232)
  pad.onpointerdown=e=>{
   if(e.button!==0)return
   const r=pad.getBoundingClientRect()
   this.action(e.clientY<r.top+r.height*.59?'jump':'throw')
  }
  let last=0
  const run=(ms:number)=>{
   if(!pad.isConnected)return
   const dt=last&&!document.hidden?Math.min(.052,(ms-last)/1000):0
   last=ms;this.m.tick(dt)
   if(this.m.elapsed>1.25){this.finish();return}
   this.draw(b)
   this.frame=requestAnimationFrame(run)
  }
  this.draw(b);this.frame=requestAnimationFrame(run)
 }
 draw(b:Pen){
  const {c,rect:r,disk:d,plus:p}=b,m=this.m,t=m.t,dist=m.path,s=this.g.s
  const a=m.target,ctx=m.d
  const sprite=(key:string,x:number,y:number,size:number,id=0)=>{
   const seated=key==='hero'||key==='npc'
   const pose=seated?(m.low?activity.duck:activity.sled):Math.floor(t*5)%2
   c.save()
   c.translate(x,y)
   c.scale(size,size)
   // Recline on the seat to clear the bough. Never squash the head or limbs.
   if(seated&&m.low){c.translate(12,key==='npc'?-5:-2.25);c.rotate(-1.23)}
   c.drawImage(character(key,id,pose,seated?3:0,s.gear),-24,-47,48,48)
   c.restore()
  }
  c.drawImage(this.images[0],0,0,480,232)
  const offset=Math.floor(dist*.32)%480
  c.drawImage(this.images[1],-offset,0,480,188);c.drawImage(this.images[1],480-offset,0,480,188)
  for(let j=0;j<4;j++){
   const x=(652+j*166-Math.round(dist*.71)%664)%664-68
   pine(b,x,183,57+(j*29)%55,j%3,m.i>=8)
  }
  r(0,182,480,50,white);r(0,188,480,44,'#b7ebff');r(0,193,480,39,'#90c6ed')
  r(0,198,480,34,'#567dc1');r(0,203,480,29,'#345485')
  for(let i=0;i<56;i++){
   const x=500-(Math.floor(dist)+i*79)%530
   r(x,190+i%5,5+i%15,2,i%3?'#6e9fd9':white)
   const n=(43*i)%19
   r(x,198,4+n%8,n,'#6388ca');r(x+1,198,3,n*.7,'#99c9ec')
   if(n%4===0)p(x,210+n,2,iceColor(i))
  }
  for(let i=0;i<76;i++){
   const x=480-(i*107+dist*(.1+(i%4)*.12))%488,y=(i*59+t*(11+i%22))%182
   r(x,y,i%7===0?2:1,1,white)
   if(i%14===1)p(x,y,2,'#f3fffaab')
  }
  const crystal=(x:number,y:number,size:number)=>{
   const n=Math.round(size)
   for(let j=-n;j<=n;j++){
    const w=n-Math.floor(Math.abs(j)*.79)
    r(x-w,y+j,w*2+1,1,Math.abs(j)<n-1?'#61eaff95':white)
    r(x-w,y+j,2,1,white);r(x+w-1,y+j,2,1,'#1283e1')
   }
   p(x+n*.45,y-n*.33,4,white)
  }
  if(m.fight){
   const x=m.enemyX,y=ground-m.enemyH,f=m.foe,large=f===3,scale=large?2.57:f===1?2.18:2.03
   const color=m.guard?rose:mint
   d(x,ground+1,32,4,'#30448651')
   if(!m.over){
    r(x-39,y-49,78,9,ink)
    for(let j=0;j<m.stage.count;j++){
     const w=74/m.stage.count
     r(x-37+j*w,y-47,w-1,5,j<ctx.won?'#415386':'#7eeaff')
    }
   }
   if(large||f===1){
    for(const dir of [-1,1])for(let j=0;j<33;j++){
     const wx=x+(20+j)*dir,wy=y-3-Math.sin(t*6)*j*.45-j*.39
     r(wx,wy,2,25-j*.58,ink);r(wx,wy+1,2,21-j*.58,large?'#6c6aea':'#b5e8ff')
     if(j%7<3)r(wx,wy+7,2,14-j*.4,large?'#50dfea':'#f9ffff')
    }
   }
   sprite(['frostWolf','frostOwl','frostBear','winterDragon'][f],x,y+(large?35:26),scale)
   if(f===2&&!m.guard)for(const side of [-1,1]){d(x+25*side,y-4,10,10,ink);d(x+25*side,y-4,8,8,white)}
   if(m.guard&&!m.over){
    for(let i=0;i<27;i++){
     const angle=i*Math.PI*2/27+t*.8
     d(x+40*Math.cos(angle),y+33*Math.sin(angle),2,2,color)
    }
    crystal(x-19,y+3,14)
   }else if(!m.over){
    crystal(x-13,y+7,10)
    p(x-14,y+6,3,sun)
   }
   if(m.flash>0||m.over)for(let j=0;j<17;j++){
    const distance=18+(m.over?m.elapsed*.6+.5:.62-m.flash)*(12+j*4)
    p(x+distance*Math.cos(j*5),y+distance*Math.sin(j*5),j%3+1,j%2?light:sun)
   }
   if(m.guard&&!a&&!m.over){
    const high=m.foe===1||m.foe===3&&[1,3,4,6].includes(m.count%8)
    const warn=ground-(high?47:24)
    r(0,warn-3,354,7,'#ff415290')
    for(let j=0;j<12;j++)r(j*32,warn,13,2,white)
   }
  }
  if(a){
   const x=a.x,y=ground-a.h
   if(a.kind==='seed'){
    d(x,y,15,15,'#ffff9b74');d(x,y,9,12,ink);d(x,y,8,11,'#df762e');d(x-1,y-1,6,9,sun)
    d(x-7,y-10,7,4,ink);d(x-7,y-10,6,3,mint);d(x+5,y-12,5,5,ink);d(x+5,y-12,4,4,'#74ee79')
    p(x-2,y-2,3,white);p(x+16,y-9,2,sun);p(x-17,y+4,2,sun)
   }else if(a.kind==='spike'){
    for(let j=-1;j<2;j++)for(let u=0;u<=29;u++){
     const w=u*.32,n=j===0?u:u*.72
     r(x+j*12-w,ground-30+n+(j===0?0:8),w*2+2,2,ink)
     r(x+j*12-w+2,ground-30+n+(j===0?0:8),Math.max(1,w*2-2),1,j===0?rose:'#de6de2')
    }
    p(x,ground-31,3,white)
   }else if(a.kind==='branch'||a.kind==='wood'){
    d(x+28,ground-10,15,3,'#26437869')
    r(x+19,ground-111,19,103,ink);r(x+22,ground-111,13,102,'#83445b')
    c.save()
    if(a.kind==='branch')c.translate(0,-22)
    for(let j=0;j<33;j++){
     r(x-10+j,ground-37-j*.42,7,9,ink)
     r(x-10+j,ground-35-j*.42,7,4,'#ab635c')
    }
    pine(b,x+28,ground-37,106,1)
    for(let j=0;j<5;j++){
     const xx=x-35+j*11,h=12+(j%3)*4
     for(let k=0;k<h;k++){r(xx-k/2,ground-43-h+k,k+1,2,'#0b4c5e');r(xx-k/2,ground-43-h+k,k*.5,2,k<h*.6?light:'#297c71')}
    }
    r(x-41,ground-43,57,12,ink);r(x-42,ground-46,58,7,white)
    for(let j=0;j<5;j++){r(x-39+j*10,ground-39,4,5,rose);r(x-40+j*10,ground-44,2,8,light)}
    c.restore()
    if(a.kind==='wood')for(let j=0;j<3;j++){
     r(x-11,ground-15+j*5,19,5,ink);r(x-10,ground-14+j*5,16,3,'#d96527');d(x+7,ground-13+j*5,2,2,sun)
     p(x-14,ground-13-j,2,sun)
    }
   }else if(a.kind==='bell'){
    r(x,0,2,y-9,ink);d(x,y,11,11,ink);d(x,y,9,9,sun);d(x,y+8,4,5,ink)
    r(x-14,y+3,29,5,ink);r(x-12,y+4,25,3,'#ff8e37');p(x-3,y-4,3,white);d(x,y+9,2,2,sun)
   }else if(a.kind==='rabbit'||a.kind==='bud'){
    d(x,y,23,23,'#25539aaf')
    if(a.kind==='rabbit')sprite('rabbit',x,y+15,1.65)
    else{for(let j=0;j<5;j++)d(x+9*Math.sin(j*1.257),y+9*Math.cos(j*1.257),7,7,'#ff5296');d(x,y,6,6,sun)}
    crystal(x,y,22)
   }else{
    for(let j=7;j>=0;j--)d(x+j*4,y+Math.sin(j+t*8)*2,12-j,10-j,iceColor(j))
    d(x,y,12,12,ink);d(x,y,10,10,rose);p(x-3,y-1,4,white)
    if(a.kind==='feather')for(let j=0;j<15;j++){r(x+j,y-j,6,4,ink);r(x+j+1,y-j,4,3,white)}
   }
  }
  if(m.freed&&(m.flash>0||m.over)){
   const v=m.freed,k=m.over?Math.min(1,m.elapsed):1-m.flash/.62
   const x=v.x-35*k,y=ground-v.h
   if(v.kind==='rabbit')sprite('rabbit',x+23*k,y+15-Math.sin(k*Math.PI)*39,1.82)
   if(v.kind==='bud'){
    for(let j=0;j<8;j++)d(x+15*Math.sin(j*.785+k),y+15*Math.cos(j*.785+k),9,9,j%2?'#ff6894':'#ffbeda')
    d(x,y,9,9,sun);p(x-1,y-1,4,white)
   }
   for(let j=0;j<12;j++){
    const r=7+(j%3*6+20)*k
    p(x+r*Math.sin(j*2.4),y+r*Math.cos(j*2.4)-k*17,j%3+1,j%3===0?sun:light)
   }
  }
  const x=rider,y=ground-m.h,skin=sledPaint[s.paint??0]||sledPaint[0]
  if(m.i===6)for(let i=0;i<2;i++){
   const u=x-40-i*30,v=ground-m.h*(.75-.2*i)
   sprite('npc',u,v-4,.87,34+i);r(u-12,v-5,24,5,ink);r(u-10,v-4,20,2,rose)
  }
  d(x,ground+1,Math.round(30-m.h*.09),3,'#1751986e')
  if(m.warm){
   d(x,y-26,42,37,'#ffde7557')
   for(let i=0;i<27;i++)p(x+39*Math.sin(t*3+i*.233),y-26+36*Math.cos(t*3+i*.233),2,i%2?sun:mint)
  }
  if(!m.h)for(let j=0;j<11;j++)d(x-25-(j*17+dist*.41)%39,ground-3-Math.sin(j*2+t*5)*5,1+j%3,1+j%2,white)
  if(m.bird)sprite('owlet',x-38,y-35+Math.sin(t*5)*4,1.28)
  c.save();c.translate(x,y);c.rotate(m.daze>0?.21:Math.max(-.17,Math.min(.18,-m.v*.00068)))
  sprite('hero',0,-11,1.4,s.job);sleigh(b,0,0,skin);c.restore()
  for(const shot of m.shots){
   d(shot.x,ground-shot.h,8,8,ink);d(shot.x,ground-shot.h,7,7,shot.homing?sun:iceColor(0))
   d(shot.x-2,ground-shot.h-2,4,4,white)
   for(let i=1;i<4;i++)r(shot.x-9-i*5,ground-shot.h+i,4-i,3,white)
  }
  if(m.flash>0||m.over)for(let i=0;i<17;i++){
   const k=(.62-m.flash)+(m.over?m.elapsed:0)
   p(x+Math.cos(i*8.7)*(25+k*52),y-25+Math.sin(i*8.7)*(27+k*61)-k*20,i%4+1,i%3?sun:mint)
  }
  const slot=sceneIndex(m.i,ctx.won),word=words[winterWords[m.i][slot]-1]
  const ember=m.warm&&ctx.word?words[ctx.word-1]:null
  update('skiTally',ctx.won+'/'+m.stage.count+' · '+ctx.points+'점')
  update('skiCue',m.cue);el('skiCue').classList.toggle('now',m.cue.startsWith('지금'))
  update('skiHint',m.until>t?m.hint:m.fight?rivals[m.foe]+(m.guard?' · 피하기':' · 얼음 깨기'):m.stage.goal)
  update('skiWord',ember?ember.word:word.word)
  update('skiLine',ember?ember.meaning:tales[m.i][slot])
  update('warmUp',m.warm?'불씨 '+Math.ceil(ctx.warm)+'초':'낱말 불씨 '+ctx.fire)
  ;(el('warmUp') as HTMLButtonElement).disabled=m.warm||!ctx.fire||m.over
 }
}
function iceColor(n:number){return n%2?'#bfffff':'#77ecff'}
