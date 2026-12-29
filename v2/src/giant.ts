import {hq,ink,tau,vistaDraw,type Brush} from './ink'
import {drawHero,spellIcon} from './voiceArt'
import {challenge,finishBeat,spells,voices} from './voice'
import {calm} from './landscape'
import {playFX} from './storage'
import type {Adventure} from './game'

const stone='#333653',ivory='#fff7be',gold='#ffbf37'
function giant(c:Brush,t:number,stage:number,p:number){
 const {path,rect,oval,wash,line,star,flower}=ink(c)
 const happy=stage===4,lit=stage>1
 const slab=(x:number,y:number,w:number,h:number,r:number)=>{
  rect(x,y,w,h,r,wash(y,y+h,'#f9f2c9','#acaeb0','#757f99','#525479'),stone,4)
  path(`M${x+6} ${y+r}q1 -${r-4} ${r} -${r-4}h${w*.53}l-10 6h-${w*.4}Z`,'#fff9dfaa')
 }
 function moss(x:number,y:number,w:number){
  for(let i=0;i<=10;i++){
   const xx=x+w*(i-5)/10,yy=y-Math.sin(i*.33)*7,r=6+Math.abs(Math.sin(i*5))*7
   oval(xx,yy,r,r*.87,'#348468','#275a56',1.7)
   oval(xx,yy-4,r*.92,r*.68,'#86bd47');oval(xx-2,yy-7,r*.65,r*.35,'#c0df67')
   if(i%3===2)flower(xx,yy-9,6,i%2?'#fff1c4':'#ff8b8d','#a55436')
  }
 }
 c.save();c.translate(454,155+Math.sin(t*2)*5-p*8);c.rotate(happy?-.05:-.024)
 for(const k of [-1,1]){
  c.save();c.scale(k,1)
  slab(9,47,59,47,12);slab(7,76,76,28,12)
  slab(56,-39,59,54,18)
  moss(90,-34,39)
  c.translate(100+Math.sin(t*2+k)*5,20+Math.sin(t*2.5+k)*9-(happy?64:0));c.rotate(-.23*k)
  slab(-19,-7,62,64,16)
  oval(9,22,20,20,'#525776',stone,3)
  star(9,22,17,lit?ivory:'#83ece1',stone,4)
  for(let i=0;i<3;i++)slab(i*22-21,39,22,25,7)
  slab(-34,15,25,35,9);c.restore()
 }
 path('M-72 -33L-49 -52H45L72 -32L65 33L37 67H-38L-65 34Z',wash(-48,65,'#8493a8','#555d7e','#8593a4'),stone,5)
 for(const d of [-1,1]){
  c.save();c.scale(d,1)
  path('M19 56L51 31L56 -6L39 0L33 28Z','#abb9c2',stone,3)
  path('M50 -12L46 18L39 29','',lit?gold:'#75e6d7',5);c.restore()
 }
 oval(0,12,38,38,'#333650',stone,4)
 oval(0,12,34,34,lit?'#bc5f2c':'#3d657d',lit?gold:'#9fc6ce',4)
 oval(0,12,25,25,'',ivory,1)
 if(stage===1){moss(-2,6,47);moss(2,22,39)}
 if(lit||stage===1&&p){
  const r=32+Math.sin(t*5)*2
  c.save();c.shadowColor=gold;c.shadowBlur=25
  star(0,12,r,gold,stone);star(0,11,r*.7,ivory);c.restore()
 }else star(0,12,22,'#70d6d6','#24495a')
 c.translate(-12,-72+Math.sin(t*2)*2);c.rotate(-.055)
 slab(-81,-46,162,93,26)
 rect(-68,-24,136,54,21,wash(-20,29,'#21344f','#445875'),stone,3)
 for(const k of [-1,1]){
  const x=k*35
  if(happy)path(`M${x-10} 7q10 -21 20 0`,'',ivory,6)
  else{
   const h=t%4.2<.11?2:stage?14:8
   oval(x-4,0,9,h,lit?'#ffd854':'#77ffe2')
   oval(x-6,-3,4,h*.49,'#fffeda')
  }
  line(x-11,17,x+5,17,'#ff9a84',4)
  slab(k*80-12,-16,24,33,6)
 }
 path('M-9 11Q0 19 10 11','',ivory,3)
 moss(0,-41,136)
 path('M-6 -50Q-36 -84 -49 -75Q-44 -49 -6 -50 M-5 -50Q5 -89 35 -81Q28 -52 -5 -50','#a4d74f','#36633d',3)
 star(-4,-51,16,gold,stone);star(-4,-52,9,ivory)
 c.restore()
}
function scene(c:Brush,s:Adventure,t:number,j:number,cycle:number,p:number){
 const {oval,rect,line,star,wash,flower,path}=ink(c)
 rect(0,0,660,296,0,wash(0,220,'#7db6e1','#f7dfb9'))
 vistaDraw(c,2,0,-19,660,359)
 rect(0,0,660,296,0,wash(0,290,'#44377770','#687ec321','#2127588e'))
 path('M0 210 Q124 179 278 215 T660 183V296H0Z','#647354','#4a5e5b',4)
 for(let i=0;i<11;i++){
  const x=i*68-20,y=242+Math.sin(i*1.4)*6
  rect(x,y,73,72,8,wash(y,y+66,'#c2dd65','#628949','#87938c','#43485b'),stone,3)
  oval(x+32,y+1,47,9,'#a7cc56');flower(x+22,y,5,i%2?ivory:'#ffa693','#9e5533')
  line(x+12,y+22,x+45,y+22,'#c3d2ad',2)
 }
 oval(453,252,132,19,'#29355272')
 giant(c,t,j,p)
 const d=cycle,first=j===0,r=j===4?1:p,a=j===2?100+252*r:j===3?352+40*r:j===4?327:106
 const y=242-(first?Math.sin(p*Math.PI)*113:0)
 if(first){
  const x=405-d*413
  for(let i=0;i<4;i++){
   const u=x+i*22,h=51-i*9
   path(`M${u-10} 243l9 -${h}l16 ${h}Z`,'#b38552',stone,3)
   path(`M${u-10} 233l10 -${h}l14 ${h-6}`,'',ivory,4)
  }
 }
 if(j===1||j===3){
  const m=52+Math.abs(.71-d)*115
  oval(454,167,m,m,'',ivory,2.5);oval(454,167,51,51,'',gold,3)
  for(let i=0;i<8;i++)star(454+Math.sin(i*tau/8+t)*m,167+Math.cos(i*tau/8+t)*m,7,ivory,stone,4)
  if(j===1&&p)line(a+15,176,454,167,'#fffda8b0',8)
 }
 if(j===2)for(let i=0;i<19;i++){
  const x=413-(d*427+i*37)%468,h=66+i*47%140
  line(x,h,x+24+i%5*10,h,'#caffffdd',2.6)
 }
 drawHero(c,s,a,y,137,t,p>0?first?14:j===2?Math.floor(p*9)%4:7:Math.floor(t*2)%2)
 if(j===4||p)for(let i=0;i<24;i++){
  const l=t*1.8+i*1.7,lx=j===4?(i*71+31)%660:a+(39+67*p)*Math.cos(l),ly=j===4?(t*68+i*127)%290:y-51+Math.sin(l)*(43+54*p)
  star(lx,ly,3+i%6,i%2?ivory:'#ffc760','#98513d',4)
 }
}
export const giantBody=(s:Adventure)=>`<div class="rockGame">
 <div class="rockSteps">${challenge.map((p,i)=>`<span class="${i<voices(s).giant?'won':''}">${spellIcon(p.i)}<b>${p.scene}</b></span>`).join('')}</div>
 <canvas width="1320" height="592" id="stone" aria-label="천둥을 삼킨 돌거인과 겨루는 들판"></canvas>
 <div class="rockHint" role="status"></div>
 <div class="beatTrack" aria-hidden="true"><i></i><b></b></div>
 <button class="strike gold primary" data-action="beat"></button>
 <div class="rockFoot"></div></div>`
export class GiantFight{
 private done=false
 private phase=0
 private misses=0
 private elapsed=0
 private anim=0
 private cycle=0
 private slow=calm()
 private free(){return this.slow||this.s.easy||this.s.assist||this.misses>=2}
 private get ready(){return this.free()||this.cycle>=.48&&this.cycle<=.95}
 private canvas:HTMLCanvasElement
 private button:HTMLButtonElement
 private c:Brush
 private track:HTMLElement
 private foot:HTMLElement
 private info:HTMLElement
 constructor(private root:HTMLElement,private s:Adventure,private save:()=>void,private exit:()=>void){
  this.phase=voices(s).giant
  this.canvas=this.root.querySelector<HTMLCanvasElement>('#stone')!
  this.button=this.root.querySelector<HTMLButtonElement>('.strike')!
  this.c=hq(this.canvas,660,296,2)
  this.track=this.root.querySelector<HTMLElement>('.beatTrack')!
  this.foot=this.root.querySelector<HTMLElement>('.rockFoot')!
  this.info=this.root.querySelector<HTMLElement>('.rockHint')!
  this.canvas.onclick=()=>{if(!this.done)this.beat()}
  this.start()
  this.render()
  let last=performance.now()
  const loop=(ms:number)=>{
   if(!this.canvas.isConnected||this.slow)return
   if(!document.hidden&&ms-last>=32){
    const dt=Math.min(.08,(ms-last)/1000)
    this.elapsed+=dt
    if(this.anim>0){
     this.anim=Math.max(0,this.anim-dt)
     if(!this.anim)this.next()
    }else if(!this.done)this.cycle=(this.cycle+dt/(3.4-this.phase*.26))%1
    this.render()
   }
   if(document.hidden||ms-last>=32)last=ms
   requestAnimationFrame(loop)
  }
  requestAnimationFrame(loop)
 }
 private start(){
  const a=challenge[this.phase]
  this.root.querySelectorAll('.rockSteps span').forEach((el,i)=>{
   el.className=i<this.phase?'won':i===this.phase?'now':''
  })
  this.cycle=0;this.misses=0;this.track.classList.toggle('free',!!this.free())
  if(this.done){
   this.info.textContent='우르르 쾅! 잃어버린 천둥이 돌아왔어요.'
   this.foot.textContent=voices(this.s).wins===1?'금화 80개와 마을을 밝히는 별을 받았어요.':'돌거인과 함께한 모험 '+voices(this.s).wins+'번'
   this.track.hidden=true;this.button.textContent='말꽃나무로 가기';return
  }
  this.info.textContent=a.tip
  this.button.innerHTML=spellIcon(a.i)+spells[a.i].name+'<small></small>'
  this.foot.textContent=this.free()?'편할 때 그림이나 단추를 눌러요.':'별이 금빛 칸에 오면 그림이나 단추를 눌러요.'
 }
 beat(){
  if(this.done){this.exit();return}
  if(this.anim||!this.canvas.isConnected)return
  if(!this.ready){
   this.misses++;this.track.classList.toggle('free',!!this.free())
   this.foot.textContent=this.free()?'이제 언제든 눌러도 돼요!':'조금만 더 기다려요. 별이 금빛 칸에 오면 눌러요.'
   this.render();return
  }
  if(!finishBeat(this.s,this.phase,challenge[this.phase].i))return
  this.save();this.anim=.86
  playFX(['jump','coin','wing','spin'][this.phase])
  this.info.textContent=['돌물결을 넘었어요!','별이 환하게 빛나요!','맞바람을 뚫었어요!','쿵쿵! 소리가 깨어나요!'][this.phase]
  if(this.slow){this.next();this.render()}
 }
 private next(){
  this.anim=0;this.phase++;this.done=this.phase===4;this.start()
  if(this.done)playFX('quest')
 }
 private render(){
  const p=this.anim?1-this.anim/.86:0
  scene(this.c,this.s,this.elapsed,this.phase,this.phase===0&&this.anim?.49+.5*p:this.cycle,p)
  if(this.done)return
  const el=this.button.querySelector('small')!
  const txt=this.anim?'잘했어요!':this.ready?'지금!':'기다려요'
  if(el.textContent!==txt)el.textContent=txt
  this.button.classList.toggle('hit',!!this.ready)
  ;(this.track.lastElementChild as HTMLElement).style.left=(this.free()?71:this.cycle*100)+'%'
 }
}
