import {pace} from './motion'
import type {Adventure} from './game'
import {Camp,dens,hasPrize,availableDen,starCount,prizeCount,walkDen,trailStep,nextTrail} from './hollow'
import {chapters} from './bloom'
import {words} from './data'
import {playFX} from './storage'
import {calm,loop} from './landscape'
import {hq,vistaDraw,ink} from './ink'
import {jewelArt,jewel} from './relics'
import {trailArt,bw,bh,cellAt,Motion} from './hollowArt'

const button=(cmd:string,body:string,cls='',opts='')=>`<button type="button" data-action="${cmd}" class="${cls}" ${opts}>${body}</button>`
const row=(n:number)=>[0,1,2].map(k=>'<b class="'+(n&1<<k?'found':'')+'">'+(n&1<<k?'★':'☆')+'</b>').join('')
const directions=['위','왼쪽','오른쪽','아래']
export function chart(s:Adventure){
 const total=prizeCount(s)
 const intro=total===7?'일곱 보물을 모두 모았어요! 보물을 골라 달아 봐요.':total===6?'새벽별 섬이 열렸어요. 마지막 보물을 찾아요!':'다녀온 마당에서 별 셋을 모아 보물함을 열어요.'
 const doors=dens.map((r,i)=>{
  const open=availableDen(s,i),won=hasPrize(s,i),p=s.hunt?.camps[i],pin=s.hunt?.wear===i
  const label=i===6?open?'마지막 비밀':'여섯 보물을 모으면 열려요':chapters[i]
  return button((won?'relic:':'den:')+i,`<canvas data-vista="${i}" aria-hidden="true"></canvas><span><small>${label}</small><strong>${r.name}</strong>
  <em>${won?(pin?'달고 있어요':r.prize):!open?i===6?total+' / 6':'아직 안 가 본 곳':p?'이어서 걷기 · 별 '+starCount(p.stars)+'/3':'찾으러 가기　›'}</em></span>${won?jewelArt(i):''}`,
   'secretGate'+(i===6?' dawn':'')+(won?' complete':'')+(pin?' pinned':''),open?'':'disabled')
 }).join('')
 return `<div class="huntIntro"><strong>보물 ${total} / 7</strong><span>${intro}</span></div><div class="secretList">${doors}</div>
 <div class="huntFeet">${button('map','왕국 지도')}${button('close','모험으로 돌아가기')}</div>`
}
export function paintChart(s:Adventure){
 document.querySelectorAll<HTMLCanvasElement>('canvas[data-vista]').forEach(el=>{
  const i=Number(el.dataset.vista),c=hq(el,290,110,2)
  c.fillStyle='#317499';c.fillRect(0,0,290,110)
  vistaDraw(c,dens[i].land,0,0,290,110)
  if(i===6){c.fillStyle='#99366170';c.fillRect(0,0,290,110)}
  const a=c.createLinearGradient(0,0,290,0)
  a.addColorStop(0,'#0c1e37f5');a.addColorStop(.48,'#112643d9');a.addColorStop(1,'#1728370e')
  c.fillStyle=a;c.fillRect(0,0,290,110)
  if(!hasPrize(s,i)&&availableDen(s,i))ink(c).star(252,47,13,'#ffdf64','#9f4924',4)
 })
}

export function cabinet(s:Adventure,i:number,coins:number){
 const r=dens[i],worn=s.hunt?.wear===i
 const best=s.hunt?.best?.[i]
 const headline=coins>0?'보물 발견!　금화 '+coins+'개':coins===0?'다시 찾아냈어요!':'나의 보물'
 const after=prizeCount(s)===6?'새벽별 섬이 열렸어요. 보물 지도에서 찾아보세요.':prizeCount(s)===7?'일곱 보물에 불이 켜졌어요. 온 왕국에 아침이 왔어요!':'보물을 달면 모험가 곁에서 반짝여요.'
 return `<div class="foundBanner"><canvas id="foundArt" aria-hidden="true"></canvas><div><small>${headline}</small><strong>${r.prize}</strong><span>${r.name}</span>${best?'<small>가장 짧은 길 · '+best+'걸음</small>':''}</div></div>
 <div class="wordTales">${r.ids.map((id,k)=>{
  const w=words[id-1]
  return '<p>'+r.lines[k].replace(w.word,'<b>'+w.word+'</b>')+'<small>'+w.meaning+'</small></p>'
 }).join('')}</div>
 <div class="afterHunt" role="status">${worn?'지금 이 보물을 달고 있어요. ':''}${after}${coins>0?'　마을 재료 · 나무 2 · 돌 2 · 씨앗 3':''}</div>
 <div class="huntFeet">${button('pinGem:'+i,worn?'보물 떼기':'보물 달기',worn?'green':'gold','aria-pressed="'+worn+'"')}${button('den:'+i,s.hunt?.camps[i]?'이어서 걷기':'다시 탐험하기')}
 ${button('hunt','보물 지도') }${button('close','모험으로 돌아가기')}</div>`
}
export function shinePrize(i:number){
 const el=document.getElementById('foundArt') as HTMLCanvasElement,c=hq(el,530,150,2),{star,oval}=ink(c)
 loop(el,t=>{
  c.fillStyle='#285677';c.fillRect(0,0,530,150);vistaDraw(c,dens[i].land,0,0,530,150)
  const g=c.createLinearGradient(0,0,490,0)
  g.addColorStop(0,'#14204009');g.addColorStop(.42,'#112241eb');g.addColorStop(1,'#142034ab')
  c.fillStyle=g;c.fillRect(0,0,530,150)
  oval(102,75,63,63,'#22123c94','#ffda76',2)
  jewel(c,i,102,75+3*Math.sin(t*2),50)
  for(let j=0;j<12;j++)star(102+Math.cos(j*5.3)*69,75+Math.sin(j*5.3)*58,4+2*Math.sin(t*2+j),'#fff4a1','',4)
 },55)
}
export function insideDen(i:number){
 return `<div class="wildWalk"><canvas id="wildFloor" aria-label="${dens[i].name}에서 별 셋을 모아 보물함 열기"></canvas>
 <div class="wildSide">
 <div class="wildCount"><span id="myStars"></span><span id="stepCount"></span><strong id="wildGoal"></strong></div>
 <div id="wildNote" role="status"></div>
 <div class="wildPad">${directions.map((v,d)=>button('foot:'+d,['↑','←','→','↓'][d],'','aria-label="'+v+'로 걷기"')).join('')}</div>
 <div class="wildKeys">방향 글쇠나 바닥을 눌러 걸어요.</div>
 <div class="wildAction">${button('lamp','길 비추기','primary','aria-pressed="false"') }${button('hunt','보물 지도')}</div>
 </div></div>`
}

export class TrailWalk{
 private el=document.getElementById('wildFloor') as HTMLCanvasElement
 private lamp=document.querySelector<HTMLButtonElement>('[data-action="lamp"]')!
 private goal=document.getElementById('wildGoal')!
 private note=document.getElementById('wildNote')!
 private stars=document.getElementById('myStars')!
 private paint:ReturnType<typeof trailArt>
 private lit=false
 private quiet=calm()
 private motion?:Motion
 private target=-1
 private wait=0
 private c:Camp
 private aid=-1
 private start?:{x:number,y:number}
 constructor(private s:Adventure,private i:number,private save:()=>void,private finish:(gold:number)=>void){
  this.c=s.hunt!.camps[i]
  this.paint=trailArt(this.el,s,i)
  this.status(dens[i].tip)
  this.el.onpointerdown=e=>{
   if(!e.isPrimary||e.button!==0)return
   this.start={x:e.clientX,y:e.clientY};this.el.setPointerCapture(e.pointerId)
  }
  this.el.onpointercancel=()=>{this.start=undefined}
  this.el.onpointerup=e=>{
   if(!this.start||!e.isPrimary)return
   const dx=e.clientX-this.start.x,dy=e.clientY-this.start.y
   this.start=undefined
   if(Math.max(Math.abs(dx),Math.abs(dy))>19){
    this.step(Math.abs(dx)>Math.abs(dy)?dx>0?2:1:dy>0?3:0);return
   }
   const r=this.el.getBoundingClientRect()
   const n=cellAt((e.clientX-r.x)*bw/r.width,(e.clientY-r.y)*bh/r.height)
   if(n<0||n===this.c.at){this.status(dens[i].tip);return}
   if(dens[i].floor[n]==='C'&&this.c.stars!==7){this.status('반짝이는 별 셋을 먼저 찾아요.');return}
   this.approach(n)
  }
  loop(this.el,t=>this.paint(this.c,t,this.aid,this.motion),14)
 }
 private status(text:string,k=-1){
  const c=this.c,den=dens[this.i],no=starCount(c.stars)
  this.stars.innerHTML=row(c.stars)
  document.getElementById('stepCount')!.textContent=(c.steps||0)+'걸음'
  this.goal.textContent=no===3?'보물함으로!':'별 '+no+' / 3'
  this.aid=this.lit?nextTrail(this.i,c):-1
  this.el.dataset.at=String(c.at)
  this.el.dataset.stars=String(no)
  this.note.innerHTML=k<0?text:text.replace(words[den.ids[k]-1].word,'<b>'+words[den.ids[k]-1].word+'</b>')
  for(let d=0;d<4;d++){
   const b=document.querySelector<HTMLButtonElement>('[data-action="foot:'+d+'"]')!
   b.classList.toggle('litWay',this.aid===d)
   b.classList.toggle('noWay',!trailStep(this.i,c,d))
   b.setAttribute('aria-label',directions[d]+'로 걷기'+(this.aid===d?' · 추천':''))
  }
  if(this.quiet)this.paint(c,0,this.aid)
 }
 light(){
  this.lit=!this.lit
  this.lamp.setAttribute('aria-pressed',String(this.lit))
  this.lamp.textContent=this.lit?'불 끄기':'길 비추기'
  this.status(this.lit?'노란 화살표를 따라 걸어요.':dens[this.i].tip)
 }
 private approach(n:number){
  if(!this.el.isConnected||document.hidden)return
  const d=nextTrail(this.i,this.c,n)
  if(d<0){
   this.target=-1;window.clearTimeout(this.wait)
   const tile=dens[this.i].floor[n]
   this.status(tile==='D'?'빨간 등불에 먼저 가 봐요.':'막힌 길이에요. 다른 돌을 눌러 보세요.');return
  }
  this.step(d,n)
 }
 step(d:number,n=-1){
  if(!this.el.isConnected)return
  window.clearTimeout(this.wait);this.target=n
  const a=walkDen(this.s,this.i,d)
  if(!a){
   this.status('그쪽은 막혀 있어요. 길을 비춰 볼까요?');return
  }
  const r=dens[this.i],from=this.c.at
  this.c=a.camp
  this.save()
  if(a.win){
   this.finish(a.gold)
   return
  }
  const span=this.quiet?0:Math.min(415,100+a.path.length*68)/pace
  this.motion={from,path:a.path,kind:a.kind,d,take:a.take,began:performance.now(),span:span||1}
  const msg=a.take>=0?r.lines[a.take]:a.light?'등불이 켜져 다리가 이어졌어요!':
   this.c.stars===7?'별 셋을 모았어요. 보물함까지 가요!':
   r.floor[this.c.at]==='C'?'별 셋을 모으면 열려요.':a.kind==='pool'?'빙글빙글, 다른 샘으로 나왔어요.':
   a.kind==='ice'?'얼음 위를 쭉 미끄러졌어요!':a.kind==='hop'?'폴짝! 징검돌을 건넜어요.':
   a.kind==='wind'?'바람이 등을 밀어 줬어요.':this.c.lit?'이어진 다리를 건너요.':r.tip
  if(a.take>=0)playFX('coin')
  else if(a.light)playFX('plant')
  else playFX(a.kind==='pool'?'splash':a.kind==='hop'?'jump':'soft')
  this.status(msg,a.take)
  if(this.target>=0&&!a.path.includes(this.target)&&a.take<0&&!a.light){
   this.wait=window.setTimeout(()=>this.approach(this.target),span+70/pace)
  }
 }
}
