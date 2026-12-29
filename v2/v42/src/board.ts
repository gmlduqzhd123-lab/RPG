import {hq,vistaDraw} from './ink'
import {screenButton} from './display'
import {brush} from './pixels.js'
import {newCanvas} from './terrain'
import {artIcon,character} from './actors'
import {Match} from './match'
import {twilight} from './market'
import {actors,markColors,stalls,lines,tokens,phraseAt,foes} from './folk'
import {words} from './data'
import {Expedition} from './game'
import {playFX,settings} from './storage'
const saffron='#fd9850',ink='#241a35',light='#fff5c1',gold='#ffce56',mint='#70ffce'
const el=(key:string)=>document.getElementById(key)!
const set=(k:string,str:string)=>{if(el(k).textContent!==str)el(k).textContent=str}
function background(i:number){
 const out=newCanvas(480,240),b=brush(out,480,240),{rect:r,disk:d,c}=b
 hq(out,480,240)
 if(!vistaDraw(c,4,0,0,480,152))twilight(b,480,148,Math.floor(i/2))
 const ring=stalls[i].mode==='push'
 r(0,144,480,96,'#6b3549')
 for(let k=0;k<8;k++)for(let j=0;j<8;j++){
  const x=j*78-41*(k%2),y=146+k*13
  r(x,y,77,12,(k+j)%3?'#bc674c':'#ce7859')
  r(x,y,77,1,'#f0a56d');r(x+8,y+4,12+j*3,1,'#a9584b')
 }
 for(let j=0;j<3;j++)for(let k=0;k<2;k++){
  const x=k?470-20*j:10+j*20,y=124+4*j
  const a=character('npc',28+3*k+j)
  c.drawImage(a,x-20,y-39,40,40)
 }
 for(let i=0;i<480;i+=2)r(i,3+15*Math.sin(i/72)**2,2,2,ink)
 for(let j=0;j<16;j++){
  const x=j*31+7,y=10+15*Math.sin(x/72)**2
  r(x-3,y-7,7,16,ink);d(x,y,6,6,ink);d(x,y,5,5,j%2?'#f95c46':'#f99e4f')
  r(x-2,y-5,5,11,j%2?'#ffbb4b':light)
  r(x-1,y+8,2,4,gold)
 }
 if(ring){
  r(0,0,480,240,'#2816397d')
  for(let y=8;y<240;y+=18){
   for(const x of [3,467]){r(x,y,10,11,'#bd4055');r(x,y+3,10,5,gold)}
  }
 }else{
  for(const x of [6,456]){r(x,102,17,138,ink);r(x+2,106,13,134,'#8a363f');r(x+5,106,3,124,'#d95742');d(x+8,103,8,8,ink);d(x+8,102,6,6,gold)}
  r(0,129,480,10,ink);r(0,131,480,5,'#e98058')
  r(30,212,420,15,ink);r(33,214,414,10,'#b63653');r(36,216,408,1,gold)
 }
 return out
}
export class Board{
 frame=0
 last=0
 m:Match
 backdrop:HTMLCanvasElement
 cue=''
 wordUntil=0
 current=-1
 stop(){cancelAnimationFrame(this.frame)}
 constructor(public g:Expedition,public replay:boolean,d:Match['d'],readonly end:()=>void){
  const s=g.s
  this.m=new Match(d,s.job,s.easy,s.charm,s.pet===6,(kind,msg)=>{
   if(kind==='hit'){playFX(this.m.mode==='push'?'strike':'kick');return}
   if(kind==='point'){
    if(!this.replay)g.fairPoint()
    this.cue='';this.wordUntil=0;playFX('win')
   }
   if(kind==='miss'){this.cue='';playFX('miss')}
   if(kind==='settled'){
    this.m.last=msg;this.m.until=this.m.elapsed+.7
   }
   if(!this.replay&&kind!=='settled')g.mark()
  })
  this.m.bond=g.friendship
  this.backdrop=background(d.stage)
 }
 html(){
  const m=this.m,a=m.stall,push=m.mode==='push'
  const instructions=push?'화면을 눌러 겨누고 밖으로 밀어요. 막대가 금빛이면 더 세요!':a.tip
  const button={jegi:'제기 차기',toss:'화살 던지기',cake:'떡 놓기',push:'밀기'}[m.mode]
  const key=(k:string,title:string,style='')=>`<button type="button" class="${style}" data-action="${k}">${title}</button>`
  return `<section class="fairBoard" aria-label="${a.title}">
   <div class="ftop"><b>${this.replay?'다시 놀기':'임무 '+(m.i+41)} · ${a.title}</b><span id="tally"></span>${screenButton('miniWide')}${key('leaveFair','나가기')}</div>
   <div class="fstage"><canvas id="playmat" width="480" height="240" aria-label="${instructions}"></canvas>
    <div class="fline" id="line"></div><div class="fmsg" id="fmsg"></div>
   </div>
   <div class="fhelp">${instructions}</div>
   <div class="fwords" role="status"><b id="fword"></b><span id="fphrase"></span></div>
   <div class="fcontrols ${push?'versus':''}">${push?key('turn:-1','↶ 왼쪽'):''}${key('doFair',button,'gold actionFair')}${push?key('turn:1','오른쪽 ↷'):''}${key('fan','낱말 부채','windStart fan')}</div>
   <div class="fkeys">${settings.classic?'줄 바꿈 · 띄어쓰기':'ㅁ · ㄴ · 띄어쓰기'}로 ${button}　${push?'← → 겨누기　↑ 바로 겨누기　':''}5 낱말 부채</div>
  </section>`
 }
 play(){
  const pad=el('playmat') as HTMLCanvasElement
  const point=(e:PointerEvent)=>{
   const r=pad.getBoundingClientRect()
   if(this.m.active)this.m.pointAt((e.clientX-r.left)*480/r.width,(e.clientY-r.top)*240/r.height)
  }
  pad.onpointerdown=e=>{
   if(e.button!==0)return
   if(this.m.mode==='push'){pad.setPointerCapture(e.pointerId);point(e)}
   else this.act()
  }
  pad.onpointermove=e=>{if(e.buttons&&this.m.mode==='push')point(e)}
  const render=(ms:number)=>{
   if(!pad.isConnected)return
   const dt=!this.last||document.hidden?0:Math.min(.05,(ms-this.last)/1000)
   this.last=ms
   this.m.tick(dt)
   if(this.m.state==='finished'&&this.m.time>=1.12){this.end();return}
   this.paint(pad)
   this.frame=requestAnimationFrame(render)
  }
  this.paint(pad);this.frame=requestAnimationFrame(render)
 }
 act(){
  if(this.m.act())playFX('tap')
 }
 fan(){
  if(!this.m.boost())return
  const word=this.g.fan(this.m.d)
  this.current=word.no-1;this.cue=word.word
  this.wordUntil=this.m.elapsed+6
  playFX('ping')
 }
 key(k:string){
  if(k==='Digit5')this.fan()
  if(['Space','Enter','NumpadEnter'].includes(k))this.act()
  if(this.m.mode!=='push'||!this.m.active)return
  if(k==='ArrowLeft'||k==='ArrowRight')this.m.steer(k==='ArrowLeft'?-1:1)
  else if(k.startsWith('Arrow'))this.m.autoAim()
 }
 paint(pad:HTMLCanvasElement){
  const c=pad.getContext('2d')!,m=this.m,t=m.elapsed,d=m.d,n=d.wins,push=m.mode==='push'
  hq(pad,480,240)
  c.drawImage(this.backdrop,0,0,480,240)
  const r=(x:number,y:number,w:number,h:number,col:string)=>{c.fillStyle=col;c.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))}
  const o=(x:number,y:number,w:number,h:number,col:string)=>{c.fillStyle=col;c.beginPath();c.ellipse(x,y,w,h,0,0,Math.PI*2);c.fill()}
  const p=(x:number,y:number,s:number,col:string)=>{r(x-s,y,2*s+1,1,col);r(x,y-s,1,2*s+1,col)}
  const actor=(name:string,x:number,y:number,z:number,id=0,dir=0)=>c.drawImage(character(name,id,Math.floor(t*4)%2,dir,this.g.s.gear),Math.round(x-z*24),Math.round(y-z*47),48*z,48*z)
  const star=(x:number,y:number,size:number)=>c.drawImage(artIcon('star'),Math.round(x-size/2),Math.round(y-size/2),size,size)
  if(push){
   const [rx,ry]=m.radii
   for(const [j,col] of [ink,'#b44948','#ffe49a','#793d4b','#d8875b','#eaa761','#f2b672'].entries())o(240,120,rx+10-3*j,ry+10-3*j,col)
   for(let i=0;i<48;i++){
    const x=240+rx*Math.cos(i*.131),y=120+ry*Math.sin(i*.131)
    o(x,y,3,3,i%2?gold:ink)
   }
   for(let i=0;i<15;i++){r(238,47+10*i,4,5,'#a85b4a9e');r(101+i*19,120,10,2,'#a85b4a72')}
   for(const post of m.posts){
    const {x,y}=post
    o(x,y,15,15,ink);o(x,y,13,13,'#da4948');o(x,y-3,12,11,light);o(x,y-4,8,7,'#ca3e4c');p(x,y-4,4,gold)
   }
   const {player:a,rival:b}=m
   if(m.active){
    for(let i=0;i<18;i++){
     const len=29+i*8+(t*26%8),x=a.x+Math.cos(m.angle)*len,y=a.y+Math.sin(m.angle)*len
     if(((x-240)/rx)**2+((y-120)/ry)**2>1)continue
     o(x,y,3,3,ink);o(x,y,2,2,m.inRange?'#8affa1':'#fffbdc')
    }
   }
   for(const [k,token] of [a,b].entries()){
    const {x,y}=token
    o(x,y+6,23,20,'#44223b88');o(x,y,23,22,ink);o(x,y,21,20,k?'#cd3461':'#0a8091')
    o(x,y-2,19,18,k?'#ff896a':m.assist?gold:mint);o(x,y-3,17,16,k?'#96344d':'#1f476c')
    actor(k?actors[m.style]:'hero',x,y+12,k?1.62:1.29,k?0:m.job)
    if(m.active&&!k){p(x,y-32+Math.sin(t*6)*3,5,ink);star(x,y-33+Math.sin(t*6)*3,14)}
   }
   if(m.active){
    const glint=m.strong?gold:mint
    r(173,208,134,16,ink);r(175,210,130,12,'#523149')
    for(let i=0;i<10;i++)r(176+i*13,211,11,10,i<Math.round(m.charge*10)?glint:'#79506a')
    if(m.strong){star(164,215,16);star(316,215,16)}
   }
  }else if(m.mode==='jegi'){
   const dx=250,y=m.jigY,y0=m.line
   r(dx-33,29,66,185,'#17143892')
   r(dx-33,y0,66,211-y0,m.inRange?'#61ffabab':'#ffc447b8')
   for(const yy of [y0,210])r(dx-37,yy,74,3,m.inRange?mint:gold)
   for(let j=0;j<8;j++)r(dx-35,42+j*20,7,2,light)
   o(196,218,38,6,'#3f2149a8')
   actor('hero',196,214-(m.kick>0?12:0),2.38,m.job,3)
   if(m.kick>0){r(207,185,32,11,ink);r(210,187,27,7,saffron);star(240,185,12)}
   actor('npc',344,211,1.95,28+Math.floor(m.i/2))
   for(let j=-2;j<=2;j++)for(let a=0;a<26;a++){
    const x=dx+j*(1+a*.26)+Math.sin(t*9+a/10)*2
    r(x,y-a-3,5,3,markColors[(n+j+7)%5])
   }
   o(dx,y,12,7,ink);o(dx,y-1,10,5,gold);o(dx,y-2,6,3,light)
   p(dx+11,y-7,4,light)
  }else if(m.mode==='toss'){
   const x=m.active?m.aimX:m.dest,jar=m.active?m.potX:m.jar,u=m.active?0:m.progress
   actor('hero',66,211,2.05,m.job,3)
   const a=70,span=x-a,h=106
   const parabola=(k:number)=>164+k*2-Math.sin(k*Math.PI)*h
   for(let j=1;j<21;j++)o(a+span*j/21,parabola(j/21),2,2,m.inRange?mint:light)
   if(m.i===4)for(const sign of [-1,1]){o(jar+sign*17,213,8,8,ink);o(jar+sign*17,213,5,5,gold)}
   o(jar,193,27,23,ink);o(jar,193,24,20,'#c66742')
   r(jar-20,166,40,15,ink);r(jar-17,168,34,13,'#f3ba67')
   o(jar,166,29,9,ink);o(jar,166,26,6,m.inRange?mint:gold);o(jar,166,22,4,ink)
   r(jar-23,190,46,7,'#edb267');p(jar,193,7,light)
   if(m.active){
    r(jar-m.reach,145,m.reach*2,3,m.inRange?mint:gold)
    for(let v of [-1,1])r(jar+m.reach*v,141,2,10,light)
    star(x,145,19)
   }
   c.save();c.translate(a+span*u,parabola(u));c.rotate(Math.atan2(-Math.cos(Math.PI*u)*h*Math.PI,span))
   r(-30,-2,30,4,ink);r(-27,-1,27,2,gold);r(-31,-4,10,8,'#f9675b');r(-3,-3,6,6,light);c.restore()
  }else{
   actor('hero',66,212,1.91,m.job,3);actor('npc',410,210,1.85,30)
   r(124,198,232,17,ink);r(127,201,226,10,'#bf5440');r(129,201,222,4,gold)
   const rice=(x:number,y:number,k:number)=>{
    const w=55-(m.i===8?k*4:0)
    o(x,y,w+2,14,ink);o(x,y-1,w,12,['#fff6c3','#ffb1ac','#a4e7b3','#efc8fc','#ffd673'][k%5])
    o(x-9,y-6,w*.52,4,'#ffffffac');o(x+8,y-5,4,3,'#c26739')
   }
   d.stack.forEach((x,k)=>rice(x,191-21*k,k))
   if(m.state!=='finished'){
    const x=m.active?m.aimX:m.dest,y=m.active?49:49+(m.bottom-49)*m.progress**2
    r(m.peg-m.reach,m.bottom-8,2*m.reach,6,m.inRange?mint:gold)
    for(let j=0;j<6;j++)r(x-1,y+19+j*(m.bottom-y-19)/6,3,3,light)
    rice(x,y,n)
   }
  }
  const won=m.state==='finished'
  if(won||m.last.includes('+')&&m.elapsed<m.until)for(let i=0;i<46;i++){
   const x=(i*143+Math.cos(t*4+i)*21)%480,y=(i*71+t*98)%240
   p(x,y,2,markColors[i%5])
  }
  const fan=this.cue&&this.wordUntil>t,slot=phraseAt(m.i,d.wins)
  set('tally',d.wins+'/'+m.stall.count+' · '+d.points+'점')
  const notice=push?m.state==='them'?'상대 차례':m.active?m.strong?'지금 힘껏 밀어요!':'내 차례 · '+foes[m.style]:m.state==='us'?'힘껏 밀어요!':'':m.active&&m.inRange?'지금!':m.stall.goal
  set('line',won?'해냈어요!':notice)
  el('line').classList.toggle('go',m.active&&m.inRange)
  set('fmsg',m.until>t&&!(push&&m.active)?m.last:'')
  set('fword',fan?this.cue:words[tokens[m.i][slot]-1].word)
  set('fphrase',fan?words[this.current].meaning:lines[m.i][slot])
  const btn=el('playmat').closest('section')!.querySelector<HTMLButtonElement>('.fan')!
  btn.disabled=m.assist||!m.active||!d.boosts
  const text=m.assist?'부채의 힘!':'낱말 부채 '+d.boosts
  if(btn.textContent!==text)btn.textContent=text
  el('playmat').dataset.turn=m.active&&m.lock<=0?'open':'wait'
 }
}
