import {advance,facing,pace,slide,straighten,Stride} from './motion'
import {populate} from './arrows'
import {type Adventure,acquire,attributes,buy} from './game'
import {playFX,settings} from './storage'
import {calm} from './landscape'
import {hq} from './ink'
import {dist,type Point} from './world'
import {VillageDepth} from './depth42'
import {buildPanel} from './build42'
import {townOf,buildAt,improve,relocate,removeAt,plans} from './town'
import {garden,count,honours} from './bloom'
import {top,key,nameAt,walkPanel,insidePanel,mailPage,requestPage,hall} from './villagePanel'
import {place,open,blocks,pathTo,people,landW,landH,spot,door,seasons,grade,villageNames,letters,settled,resident,atPlot,arrange,water,visit,feed,sell,nest,welcome} from './life'
import {VillageArt,neighbor} from './villageArt'
import {indoor} from './inside'
const codes=['ArrowUp','ArrowLeft','ArrowDown','ArrowRight']
const markup=`<section role="dialog" aria-label="나의 마을" class="window hamlet">
 <div class="hamTop"></div><div class="content hamContent">
  <div class="hamWorld"><div class="hamMap">
   <canvas id="village" tabindex="0" aria-label="마을 걷기" aria-describedby="hamHint"></canvas>
   <div class="hamSky">${key('Depth','평면 보기')}<span class="spin42"><button data-action="hamLeft" aria-label="왼쪽으로 돌리기">↶</button>${key('North','바로 보기')}<button data-action="hamRight" aria-label="오른쪽으로 돌리기">↷</button></span>${key('Clock','한낮')}${key('Zoom','크게 보기')}</div>
  </div><div id="hamHint" role="status" aria-live="polite"></div></div>
  <div class="hamPanel"></div></div></section>`
type Page='build'|'walk'|'home'|'furnish'|'hall'|'mail'|'ask'
export class Village{
 private v
 private fields
 private land
 private art
 private c
 private panel
 private page:Page='walk'
 private placeId=-1
 private item=0
 private slide=false
 private stage?:VillageDepth
 private disabled=false
 private slot=12
 private plan=0
 private move=-1
 private empty=false
 private opening=-1
 private gateTime=0
 private get outside(){return this.page==='walk'||this.page==='build'}
 stride=new Stride()
 private tap=-1
 private held=new Set<number>()
 private path:Point[]=[]
 private nextSave=0
 private noteTime=0
 private last=-1
 private rank
 focus=-1
 goal=-1
 moving=false
 time=0
 zoom=false
 dx=0
 dy=0
 fx=0
 constructor(private root:HTMLElement,private s:Adventure,private save:()=>void,private leave:(action:string,i?:number)=>void){
  this.v=place(s);this.rank=grade(s);this.fields=blocks(s)
  populate(root,markup,'village')
  this.land=root.querySelector<HTMLCanvasElement>('#village')!
  this.c=hq(this.land,landW,landH,2);this.art=new VillageArt(this.c,s)
  this.panel=root.querySelector<HTMLElement>('.hamPanel')!
  if(!settings.flatVillage)this.beginDepth()
  this.land.onpointerdown=e=>{if(this.outside)this.stage?.down(e)}
  this.land.onpointermove=e=>{if(this.outside)this.stage?.drag(e)}
  this.land.onpointerup=e=>{if(this.outside&&this.stage){this.stage.release(e);this.status()}}
  this.land.onpointercancel=()=>{this.stage?.cancel();this.pause()}
  this.land.onwheel=e=>{
   if(!this.stage||!this.outside)return
   e.preventDefault();this.stage.wheel(e.deltaY);this.status()
  }
  this.land.onclick=e=>{
   const r=this.land.getBoundingClientRect(),z=this.zoom?1.8:1
   const x=(e.clientX-r.left)*landW/r.width/z+this.dx,y=(e.clientY-r.top)*landH/r.height/z+this.dy
   if(this.stage&&this.outside){
    const hit=this.stage.pick((e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height)
    if(!hit)return
    if(this.page==='build'){
     if(hit.n>=0&&hit.n<15)this.handle('Lot',hit.n)
    }else if(hit.n>=20)this.start(hit.n,neighbor(hit.n-20,this.time))
    else if(hit.n>=0)this.go(hit.n)
    else this.start(-1,hit)
   }else if(this.page==='walk')this.click(x,y)
   else if(this.page==='furnish')this.handle('Place',Math.floor(x*3/landW)+(y>477?3:0))
  }
  this.panel.onpointerdown=e=>{
   const b=(e.target as HTMLElement).closest<HTMLElement>('[data-walk]')
   if(!b)return
   e.preventDefault();b.setPointerCapture(e.pointerId)
   this.hold(Number(b.dataset.walk))
  }
  this.panel.onlostpointercapture=()=>{this.held.clear()}
  this.panel.onpointerup=()=>{this.held.clear()}
  this.panel.onpointercancel=()=>this.pause()
  this.panel.onclick=e=>{
   const b=(e.target as HTMLElement).closest<HTMLElement>('[data-walk]')
   if(b&&e.detail===0){this.hold(Number(b.dataset.walk));this.held.clear()}
  }
  this.render();this.flash(this.disabled?'이 기기에서는 평면으로 보여 드려요.':this.stage?'옆으로 쓸어 돌리고, 가고 싶은 곳을 눌러요.':'가고 싶은 곳이나 건물을 눌러 보세요.')
  const draw=(ms:number)=>{
   if(!this.land.isConnected){this.stage?.dispose();this.stage=undefined;return}
   if(document.hidden){this.last=-1;this.pause()}
   else if(this.last<0||ms-this.last>=(this.moving||this.tap>=0||this.held.size||this.path.length?0:30)){
    const dt=this.last<0?0:Math.min(.08,(ms-this.last)/1000);this.last=ms
    this.update(dt)
   }
   requestAnimationFrame(draw)
  }
  draw(performance.now())
 }
 private beginDepth(){
  try{this.stage=new VillageDepth(this.land,this.s,this.c,()=>this.dropDepth())}
  catch{this.disabled=true}
 }
 private dropDepth(){
  this.stage?.dispose();this.stage=undefined;this.disabled=true
  if(this.page==='build')this.open('walk')
  this.status();this.flash('입체 그림을 띄울 수 없어 평면으로 바꿨어요.')
 }
 private node(n:string){return this.root.querySelector<HTMLElement>(n)!}
 private status(){
  this.node('.hamTop').innerHTML=top(this.s)
  this.node('[data-action="hamClock"]').textContent=['☀','☀','◒','☾'][this.v.clock]+' '+seasons[this.v.clock]
  this.node('[data-action="hamZoom"]').textContent=(this.stage?.zoomed??this.zoom)?'전체 보기':'크게 보기'
  const mode=this.node('[data-action="hamDepth"]')
  mode.textContent=this.stage?'평면 보기':'입체 보기';mode.hidden=this.disabled||this.page==='build'
  this.node('.spin42').hidden=!this.stage
  this.node('.hamSky').hidden=!this.outside
  this.stage?.visible(this.outside)
 }
 private flash(text:string){
  this.node('#hamHint').textContent=text
  this.noteTime=3.6
 }
 private focusMap(){
  this.root.querySelector('.keyAim')?.classList.remove('keyAim');this.land.focus({preventScroll:true})
 }
 private render(prefer=''){
  const {v,page,s,placeId:i}=this
  const walking=page==='walk'
  this.root.dataset.life=page
  this.status()
  this.panel.innerHTML=walking?walkPanel(s):(page==='build'?buildPanel(s,this.slot,this.plan,this.move,this.empty):page==='mail'?mailPage(s,i):page==='hall'?hall(s):page==='ask'?requestPage(s,i-20):insidePanel(s,i,page,this.item,this.slide))+key('Back','마을로 돌아가기','hamBack')
  this.panel.scrollTop=0
  this.land.setAttribute('aria-label',walking?'마을 걷기':this.panel.querySelector('h3,b')?.textContent||'마을')
  if(walking){
   if(this.stage)this.node('.hamGuide').textContent='방향 글쇠로 걷고 ㄴ으로 살펴봐요. ㅂ과 ㄷ으로 돌리고 ㄱ으로 바로 봐요. 건물이나 이웃을 눌러도 돼요.'
   this.focusMap();this.near()
  }else{
   this.focus=-1
   const b=(prefer?this.panel.querySelector<HTMLButtonElement>('[data-action="ham'+prefer+'"]'):null)||this.panel.querySelector<HTMLButtonElement>('.primary,button:not(:disabled)')
   b?.focus({preventScroll:true})
   b?.scrollIntoView({block:'nearest'})
  }
  this.noteTime=0
 }
 pause(){
  this.opening=-1;this.held.clear();this.tap=-1;this.stride.stop();this.path=[];this.goal=-1;this.moving=false
 }
 back(){
  if(this.page==='walk')return false
  if(this.page==='build'&&(this.empty||this.move>=0)){this.handle('Cancel');return true}
  if(this.page==='furnish')this.open('home',this.placeId)
  else this.open('walk')
  return true
 }
 key(e:KeyboardEvent){
  const d=codes.indexOf(e.code)
  if(e.code==='Escape'){
   if(!e.repeat&&this.back()){e.preventDefault();return true}
   return false
  }
  if(this.page!=='walk')return false
  if(e.code==='Tab'){this.pause();return false}
  if(document.activeElement!==this.land&&this.root.contains(document.activeElement))return false
  if(this.stage&&['KeyQ','KeyE','KeyR'].includes(e.code)){
   e.preventDefault();if(!e.repeat)this.handle(e.code==='KeyQ'?'Left':e.code==='KeyE'?'Right':'North');return true
  }
  if(d>=0){
   e.preventDefault();if(!e.repeat)this.hold(d);return true
  }
  if(['Space','Enter','NumpadEnter','KeyS'].includes(e.code)){
   e.preventDefault();if(!e.repeat)this.act();return true
  }
  return false
 }
 up(e:KeyboardEvent){this.held.delete(codes.indexOf(e.code))}
 private hold(d:number){
  if(this.page!=='walk')return
  this.focusMap();this.opening=-1;this.path=[];this.goal=-1
  this.held.add(d)
  this.tap=d
  this.noteTime=0
 }
 private near(){
  const {v,s}=this
  let nearest=-1,best=56
  for(let i=0;i<=18;i++){
   if(i<15&&atPlot(s,i)<0&&!(i===12&&!townOf(s).plots.some(n=>n>=0)))continue
   const d=dist(v,door(i))
   if(d<best){nearest=i;best=d}
  }
  for(const j of settled(s)){
   const d=dist(v,neighbor(j,this.time))
   if(d<Math.min(best,50)){nearest=20+j;best=d}
  }
  this.focus=nearest
  if(this.page!=='walk')return
  const aim=this.node('.hamAim')
  const g=this.goal>=0?this.goal:nearest
  const tx=this.goal>=0?'멈추기':g<0?'길 안내':g>=20?'말 걸기':g===18&&resident(s,1)?'양 돌보기':g<15&&atPlot(s,g)<0?'집 짓기':nameAt(s,g)
  if(aim.textContent!==tx)aim.textContent=tx
  if(this.noteTime<=0){
   const note=this.node('#hamHint')
   const title=g<0?'건물을 누르거나 방향 글쇠로 걸어요.':this.goal>=0?nameAt(s,g)+' 쪽으로 가고 있어요.':nameAt(s,g)+' 곁이에요.　ㄴ 살펴보기'
   if(note.textContent!==title)note.textContent=title
  }
 }
 private start(n:number,p:Point){
  this.open('walk')
  this.goal=n;this.path=straighten(this.v,pathTo(this.fields,this.v,p),(x,y)=>open(this.fields,x,y))
  this.noteTime=0;this.near()
 }
 go(n:number){
  if(n<0||n>18)return
  this.start(n,door(n))
 }
 private click(x:number,y:number){
  for(const j of settled(this.s)){
   const p=neighbor(j,this.time)
   if(Math.abs(x-p.x)<26&&y<p.y+6&&y>p.y-56){this.start(20+j,p);return}
  }
  for(let i=18;i>=0;i--){
   const p=spot(i)
   const empty=i<15&&atPlot(this.s,i)<0
   if(empty&&(i!==12||townOf(this.s).plots.some(n=>n>=0)))continue
   if(Math.abs(x-p.x)<(i>=15?75:56)&&y>=p.y-(i>=15?115:90)&&y<=p.y+19){this.go(i);return}
  }
  this.start(-1,{x,y})
 }
 private act(){
  if(this.goal>=0){this.pause();this.near();return}
  if(this.focus>=0){this.enter(this.focus);return}
  if(letters(this.s).length)this.go(15)
  else if(!townOf(this.s).plots.some(n=>n>=0))this.go(12)
  else this.go(this.v.nest<3?16:17)
 }
 private enter(n:number,now=false){
  if(!now&&this.stage&&!calm()&&n>=0&&n<15&&atPlot(this.s,n)>=0&&atPlot(this.s,n)<4){
   this.pause();this.opening=n;this.gateTime=.35;return
  }
  this.save()
  if(n>=20)this.open('ask',n)
  else if(n===15)this.open('mail',-1)
  else if(n===17)this.open('hall')
  else this.open('home',n)
 }
 private open(page:Page,i=-1){
  this.pause();this.placeId=i;this.page=page;this.slide=false;this.fx=0
  this.render()
  if(page!=='walk')this.flash(page==='home'?nameAt(this.s,i)+' · 무엇을 할까요?':page==='ask'?'우리 마을의 이웃':page==='mail'?'모험을 마치면 새 편지가 와요.':page==='furnish'?'가구를 고른 뒤 그림 속 자리를 눌러도 돼요.':'작은 발걸음이 모여 마을을 키워요.')
 }
 private update(dt:number){
  const {v,s}=this,quiet=calm()
  if(!quiet)this.time+=dt
  this.fx=Math.max(0,this.fx-dt/1.48);this.noteTime-=dt
  if(this.page==='walk'){
   const x=v.x,y=v.y,free=(x:number,y:number)=>open(this.fields,x,y)
   if(this.held.size||this.tap>=0){
    // A press shorter than a refresh still gets a single small step.
    const held=(d:number)=>Number(this.held.size?this.held.has(d):this.tap===d)
    let dx=held(3)-held(1),dy=held(2)-held(0)
    if(this.stage){const p=this.stage.moveAxes(dx,dy);dx=p.x;dy=p.y}
    const span=this.held.size?dt:1/60
    const amount=this.stride.budget(span,236*pace)/Math.max(1,Math.hypot(dx,dy))
    slide(v,dx*amount,dy*amount,free)
    v.dir=facing(dx,dy,v.dir)
    this.tap=-1
   }else if(this.path.length){
    const amount=this.stride.budget(dt,365*pace)
    if(!advance(v,this.path,amount,free)){
     this.pause();this.flash('다른 쪽에서 다가가 보세요.')
    }
   }
   this.stride.record(Math.hypot(v.x-x,v.y-y),dt,89)
   this.moving=this.stride.moving
   if(this.moving)v.dir=facing(v.x-x,v.y-y,v.dir)
   if(this.moving)this.nextSave=.35
   if(!this.moving&&this.nextSave>0&&(this.nextSave-=dt)<=0)this.save()
   if(!this.path.length&&!this.moving&&this.goal>=0)this.enter(this.goal)
   else this.near()
  }
  if(this.opening>=0&&(this.gateTime-=dt)<=0)this.enter(this.opening,true)
  if(this.outside&&this.stage){
   try{this.stage.draw(this,dt,this.page==='build'?this.slot:-1,this.opening,this.move<0?this.plan:-1);return}
   catch(error){console.error(error);this.dropDepth()}
  }
  if(this.page==='home'||this.page==='furnish')indoor(this.c,s,this.placeId,this.time,this.fx,this.page==='furnish',this.slide)
  else this.art.draw(this,dt)
 }

 private confirm(text:string,sound='plant',prefer=''){
  this.save();playFX(sound);this.fx=prefer==='Rug'||prefer==='Display'||prefer.startsWith('Place:')?0:1;this.render(prefer)
  const n=grade(this.s)
  if(n>this.rank){this.rank=n;text=villageNames[n]+(n===7?'이 되었어요! ':'로 자랐어요! ')+text}
  this.flash(text)
 }
 private buildAction(k:string,i:number){
  const {s,slot}=this
  let message=''
  if(k==='Lot'&&i>=0&&i<15){
   if(this.move>=0&&relocate(s,this.move,i))message='자리를 옮겼어요.'
   this.slot=i
  }else if(k==='Pick'&&i>=0&&i<16)this.plan=i
  else if(k==='Shift'){this.move=slot;this.render('Lot:'+slot);this.flash('옮길 자리를 눌러요.');return true}
  else if(k==='Empty'){this.empty=true;this.render('Cancel');return true}
  else if(k==='Make'&&buildAt(s,slot,this.plan))message=plans[this.plan].say
  else if(k==='Grow'&&improve(s,slot))message='더 멋지게 가꿨어요.'
  else if(k==='Erase'&&this.empty&&removeAt(s,slot))message='자리를 비우고 재료를 되돌려 받았어요.'
  else if(k!=='Cancel')return false
  this.empty=false;this.move=-1
  if(message){
   this.fields=blocks(s);this.v=place(s);this.confirm(message,'plant','Lot:'+this.slot)
  }else{this.render(k==='Pick'?'Make':'Lot:'+this.slot);this.flash('지도에서 자리를 누르거나 번호를 골라요.')}
  return true
 }
 handle(k:string,i=-1){
  const {s,v,placeId:slot,page}=this
  const id=atPlot(s,slot)
  if(k==='Depth'&&page==='walk'){
   this.pause();this.zoom=false
   if(this.stage){this.stage.dispose();this.stage=undefined}
   else this.beginDepth()
   settings.flatVillage=!this.stage;this.save();this.render()
   this.flash(this.disabled?'이 기기에서는 평면으로 보여 드려요.':this.stage?'옆으로 쓸어 돌리고, 두 손가락으로 넓혀요.':'평면으로 바꿨어요.');return
  }
  if(this.stage&&this.outside&&['Left','Right','North'].includes(k)){
   if(k==='North')this.stage.reset()
   else this.stage.rotate(k==='Left'?-1:1)
   this.status();if(page==='walk')this.focusMap();return
  }
  if(k==='Build'&&this.stage){
   this.move=-1;this.empty=false;this.plan=i>=0&&i<16?i:0
   this.slot=atPlot(s,12)<0?12:Math.max(0,townOf(s).plots.indexOf(-1))
   this.stage.reset();this.open('build');this.flash(atPlot(s,this.slot)<0?'터와 모양을 살펴본 뒤 놓기를 눌러요.':'가꿀 곳이나 옮길 곳을 골라요.');return
  }
  if(k==='Plan'&&page==='build'){this.leave('Build');return}
  if(page==='build'&&this.buildAction(k,i))return
  if(k==='Close'||k==='Build'||k==='Party'||k==='Ball'||k==='Tree'){
   this.pause();this.leave(k,i);return
  }
  if(k==='Clock'&&this.outside){
   v.clock=(v.clock+1)%4;townOf(s).night=v.clock===3
   this.confirm(seasons[v.clock]+' 풍경이에요.','soft');return
  }
  if(k==='Zoom'&&this.outside){if(this.stage)this.stage.magnify();else this.zoom=!this.zoom;this.status();if(page==='walk')this.focusMap();return}
  if(k==='Back'){this.back();return}
  if(k==='Go'){this.go(i);return}
  if(k==='Act'){this.focusMap();this.act();return}
  if(k==='Mail'){this.open('mail',i);return}
  if(k==='Hall'){this.open('hall');return}
  if(k==='Meet'&&resident(s,i)){this.open('ask',20+i);return}
  if(k==='Invite'&&page==='mail'&&welcome(s,i)){
   this.open('ask',20+i)
   this.confirm('새 이웃 · '+people[i].name+'　★ 둘','win');return
  }
  if(page==='furnish'){
   if(k==='Room')this.open('home',slot)
   if(k==='Item'){this.item=i;this.render('Item:'+i);this.flash('놓을 곳을 골라요. 자리가 차면 서로 바꿔요.')}
   if(k==='Place'&&arrange(s,this.item,i))this.confirm('자리를 바꿨어요.','dress','Place:'+i)
   return
  }
  if(page!=='home')return
  if(k==='Here'&&slot===12&&id<0){
   if(buildAt(s,slot,0)){
    this.fields=blocks(s);this.v=place(s);this.confirm('첫 초가집을 지었어요. 안에서 쉬어 봐요!','win')
   }else this.leave('Build',0)
   return
  }
  if(k==='Nest'&&slot===16){
   const msg=nest(s,i)
   if(msg)this.confirm(msg,['soft','plant','jump'][i]);return
  }
  if(k==='Feed'&&slot===18&&resident(s,1)){this.confirm(feed(s),'friend');return}
  if(id<0)return
  if(id<3){
   if(k==='Furnish'){this.open('furnish',slot);return}
   if(k==='Rug'||k==='Display'){
    if(k==='Rug')v.rug=(v.rug+1)%3
    else v.display=(v.display+1)%3
    this.confirm(k==='Rug'?'깔개 빛깔을 바꿨어요.':'장식장에 기념품을 놓았어요.','dress',k);return
   }
  }
  if(id===3&&(k==='Buy'||k==='Sell')&&i>=25&&i<=29){
   if(k==='Buy'?buy(s,i):sell(s,i)){
    const msg=visit(s,slot)
    this.confirm((k==='Buy'?'봇짐에 담았어요. ':'간식을 팔았어요. ')+msg,'coin',k+':'+i)
   }
   return
  }
  if(k!=='Play')return
  if(id===7){this.confirm(water(s,slot),v.garden===2?'splash':'plant');return}
  if(id===14&&!this.slide){this.slide=true;this.flash('꼭대기에 올랐어요!');this.render();playFX('jump');return}
  this.slide=false
  if(id===0){
   if(v.rested!==s.q){s.hp=attributes(s).hp;v.rested=s.q}
   v.clock=0;townOf(s).night=false
  }
  if(id===1){
   const a=garden(s)
   const looks=[0,1,2,3].filter((n)=>[true,count(s)>=10,honours(s).length>0,a.treasures.length===6][n])
   if(looks.length===1){this.flash('낱말 열 개를 만나면 새 옷이 열려요.');return}
   v.look=looks[(looks.indexOf(a.outfit)+1)%looks.length];a.outfit=v.look
  }
  if(id===4){
   if(v.picked===s.q){this.flash('이 나무에서 열매를 땄어요. 다음 임무 뒤에 다시 와요.');return}
   v.picked=s.q;acquire(s,25)
  }
  let text=visit(s,slot)
  if(id===10){
   v.water=Math.min(3,v.water+1)
   if(!v.well){v.well=true;s.gold+=8;text='우물에서 반짝반짝 금화 여덟 개를 건졌어요!'}
  }
  if(id===11){v.clock=(v.clock+1)%4;townOf(s).night=v.clock===3}
  if(id>=12&&id<=14)v.ride=Math.min(99999,v.ride+1)
  this.confirm(text,id>=12?'jump':id===10||id===9?'splash':id===11?'bell':id===0?'heal':'plant')
 }
}
