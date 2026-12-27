import {sail,seals,letters} from './tide'
import {areas,tasks,words,storySize,jobs,npcNames,greetings,pets,items,symbols,mobs,tiers,tierColors,kinds,catalog,topics,story,cues} from './data'
import {Expedition,attributes,earn,wear,experience,newVoyage,newFlight,limit,createSave,buy,best,level,learn} from './game'
import {slots,settings,save,storing,playFX} from './storage'
import {picture,character} from './actors'
import {logo,paintLand,brush} from './pixels.js'
import {Painter} from './paint'
import {Point,W,H,dist,worlds,rand,home} from './world'
import {sunrise} from './air'
import {Weaving,kite} from './loom'
import {Loom,windWords} from './wind'
import {newCanvas} from './terrain'
export const $=(id:string)=>document.getElementById(id)!
const sheet=$('sheet'),hud=$('hud'),toast=$('toast')
const btn=(cmd:string,title:string,cls='',opts='')=>`<button type="button" data-action="${cmd}" class="${cls}" ${opts}>${title}</button>`
const icon=(name:string)=>picture(name)
const square=(cmd:string,im:string,label:string)=>btn(cmd,icon(im),'square',`aria-label="${label}" title="${label}"`)
const art=(key:string,n:number)=>picture(key,n,'face')
const threadBar=(q:number)=>`<div class="fiveThreads">${['바람','울림','봄빛','거울','구름'].map((t,i)=>'<b class="'+(q>=[21,24,26,28,30][i]?'won':'faint')+'">'+t+'</b>').join('')}</div>`
const pad=(n:number)=>String(n).padStart(2,'0')
const escape=(s:string)=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const header=()=>`<div class="sys">${square('sound',settings.audio?'on':'off',settings.audio?'효과음 끄기':'효과음 켜기')}${square('full','open','전체 화면')}${square('help','help','놀이 방법')}</div>`
const card=(im:string,title:string,body:string,back='close',wide=false)=>`<section class="window ${wide?'wide':''}" aria-label="${title}"><div class="top">${icon(im)}<h2>${title}</h2>${back?square(back,'close','닫기'):''}</div><div class="content">${body}</div></section>`
const stat=(a:number,b:number,cls='')=>`<span class="bar ${cls}"><i style="width:${Math.min(100,a/b*100)}%"></i></span>`
const elem=(id:string,html:string)=>{const el=$(id);if(el&&el.dataset.current!==html){el.dataset.current=html;el.innerHTML=html}}
const pictureCache:Record<string,string>={}
function portrait(job:number){
 if(pictureCache[job])return pictureCache[job]
 const b=newCanvas(128,72),{rect:r,plus,disk,c}=brush(b,128,72)
 const colors=[['#522134','#aa3e3e','#ffad53','#ffeb95'],['#34265d','#623aa3','#bb8bf8','#fff9d2'],['#0f3d48','#12796a','#83dc96','#ffff92']][job]
 const grad=c.createRadialGradient(64,49,10,64,40,73)
 grad.addColorStop(0,colors[2]);grad.addColorStop(.7,colors[1]);grad.addColorStop(1,colors[0]);r(0,0,128,72,grad)
 const rng=rand(job+18)
 for(let i=0;i<64;i++){
  const x=rng()*127,y=rng()*58
  if(i%8===0)plus(x,y,i%16?1:2,colors[3]);else r(x,y,1,1,colors[2])
 }
 for(let j=0;j<3;j++){
  c.globalAlpha=[.36,.68,.89][j]
  for(let x=0;x<128;x+=3){
   const a=43+j*7+Math.sin(x*.13+j)*4-Math.max(0,(32-j*8)/2-Math.min(x,128-x)*.4)
   const tall=4+Math.floor(13*rng())
   for(let i=0;i<tall;i++){
    const wd=Math.floor(i*.31)
    r(x-wd,a+i,wd*2+1,1,colors[0])
   }
   r(x,a+tall*.7,3,72,colors[0])
  }
 }
 c.globalAlpha=1
 disk(64,63,37,6,colors[1]);disk(64,62,34,4,colors[2]);disk(64,62,29,3,colors[0])
 return pictureCache[job]=b.toDataURL()
}
function landing(){
 const i=settings.selected
 sheet.className='lobby'
 sheet.innerHTML=`<div class="splash">
 <header class="panorama"><canvas id="village"></canvas>
 <div class="cap">${icon('book')}<span><span class="chapter">셋째 마당 · </span>바람꽃 하늘섬</span></div>
 ${header()}
 <div class="title"><h1>우리말 원정대</h1><canvas id="gametitle"></canvas>
 <div class="ribbon">${icon('spark')} 하늘을 잇는 다섯 빛깔 ${icon('spark')}</div></div>
 <div class="shine s1">${icon('spark')}</div><div class="shine s2">${icon('spark')}</div><div class="shine s3">${icon('spark')}</div>
 </header>
 <div class="selection">
 <div class="legend"><i></i>${icon('spark')} 모험가를 골라요 ${icon('spark')}<i></i></div>
 <div class="jobs">${jobs.map((j,k)=>btn('pick:'+k,`<span class="avatar" style="background-image:url('${portrait(k)}')">${picture('hero',k,'standing')}<span class="picked">${icon('check')}</span></span>
 <strong style="color:${j.hex}">${j.name}</strong><span class="trait">${slots[k]?`${level(slots[k]!)}단계 · 임무 ${slots[k]!.q}/30`:j.style}</span>`,'role',`aria-pressed="${k===i}"`)).join('')}</div>
 <div class="startRow">
 ${btn('start',`<strong>${slots[i]?'이어서 모험하기':'처음부터 모험하기'}</strong><small>${slots[i]?areas[slots[i]!.zone]:'첫째 마당 · 종달새 마을'}</small>`,'gold start')}
 ${btn('shore',`<strong>${slots[i+3]?'둘째 마당 이어하기':'둘째 마당 바로 가기'}</strong><small>${slots[i+3]?areas[slots[i+3]!.zone]+' · '+(slots[i+3]!.q-10)+'/20':'10단계부터 · 따로 저장'}</small>`,'moonStart start')}
 ${btn('sky',`<strong>${slots[i+6]?'셋째 마당 이어하기':'셋째 마당 바로 가기'}</strong><small>${slots[i+6]?areas[slots[i+6]!.zone]+' · '+(slots[i+6]!.q-20)+'/10':'20단계부터 · 따로 저장'}</small>`,'windStart start')}
 </div>
 <div class="byline">${catalog.label} ${words.length.toLocaleString('en-US')}개　·　직업별 자동 저장</div>
 </div>
 </div>`
 logo($('gametitle'));sunrise($('village') as HTMLCanvasElement)
}
function controls(g:Expedition){
 const s=g.s
 return `<div class="profile frame">${art('hero',s.job)}<div class="meters"><div id="level"></div><div id="vitals"></div><div id="xp"></div></div></div>
 <div id="where"></div>
 ${btn('map','<canvas width="150" height="100" id="map"></canvas><span id="place"></span>','minimap frame','aria-label="지도 열기"')}
 <div class="menubar">${[['bag','bag','봇짐'],['book','book','낱말'],['pets','paw','친구'],['menu','menu','차림표']].map(([a,b,c])=>btn(a,icon(b)+'<span>'+c+'</span>','mini frame')).join('')}</div>
 <div class="todo frame"><div id="objective"></div>${btn('guide','안내','guide','id="guide"')}</div>
 <div class="joy" id="joy"><div id="thumb"></div></div>
 <div class="keyboard"><b>방향 글쇠</b> 이동　<b>↵</b> 대화　<b>긴 글쇠</b> 공격</div>
 <div class="buttons">
 ${btn('auto','자동 공격','auto frame','id="auto"')}
 ${[['4','pot','간식','4'],['3','bell','소리 종','3'],['2','bolt','회피','2'],['1',['shield','star','flower'][s.job],g.job.ability,'1'],['0','sword','공격','']].map(([i,ic,l,key])=>btn('attack:'+i,`${icon(ic)}<span class="cd" id="cd${i}"></span><span class="skillname">${l}</span>${key?'<kbd>'+key+'</kbd>':''}`,'skill a'+i,`id="skill${i}" aria-label="${l}"`)).join('')}
 </div>
 ${btn('act','대화','doit gold','id="act"')}
 <div id="boss"></div>`
}
export class Client{
 g!:Expedition
 painter!:Painter
 loom?:Weaving
 started=false
 view='home'
 index=0
 tab=0
 page=0
 review=-1
 fromBook=false
 answer:string|null=null
 order:string[]=[]
 note=''
 toastTimer=0
 refreshAt=0
 isPaused=false
 clearInput=()=>{}
 constructor(){
  sheet.addEventListener('click',e=>this.command(e))
  hud.addEventListener('click',e=>this.command(e))
  sheet.addEventListener('pointerdown',()=>{toast.className=''})
  if(settings.open&&slots[settings.selected+(settings.sky?6:settings.shore?3:0)])this.start(settings.shore,settings.sky)
  else this.home()
 }
 get s(){return this.g.s}
 home(){
  this.clearInput();this.started=false;this.view='home';hud.hidden=true
  if(this.g)this.g.stopped=true
  settings.open=false;toast.className='';sheet.hidden=false
  landing()
 }
 start(shore=false,sky=false){
  settings.shore=shore;settings.sky=sky
  const id=settings.selected+(sky?6:shore?3:0)
  slots[id]??=sky?newFlight(settings.selected):shore?newVoyage(settings.selected):createSave(settings.selected)
  const s=slots[id]!
  this.earned=0;this.volume=0;this.topic=-1;this.term="";this.bookPage=0
  this.g=new Expedition(s,this.event)
  this.painter=new Painter(this.g)
  settings.open=true;this.started=true
  hud.innerHTML=controls(this.g)
  this.resume();this.save()
  if(s.phase==='field'&&s.q===0)this.toast('고양이를 누르거나 길찾기를 눌러 봐요!')
  if(s.phase==='field'&&s.q===10)this.toast(s.zone<5?'새 길이 열렸어요. 길찾기로 달여울 나루에 가요!':s.done.length?'노란 느낌표를 따라 배를 띄워요.':'달빛이 사라졌어요! 나루의 봇짐을 눌러요.')
  if(s.phase==='field'&&s.q===20)this.toast(s.zone<10?'길찾기를 누르면 연을 타고 바람꽃 나루로 떠나요!':'하늘이 찢어졌어요! 노란 느낌표를 따라가요.')
  if(s.phase==='scene')this.scene()
  else if(s.phase==='word')this.quiz()
  else if(s.phase==='prize')this.show('prize')
  else if(s.phase==='ending')this.show('ending')
 }
 resume(){
  if(!this.started){this.home();return}
  this.clearInput();sheet.hidden=true;sheet.innerHTML='';hud.hidden=false;this.view='field'
  this.g.stopped=false;this.drawHUD()
 }
 save(){
  if(this.started)this.s.lastSaved=Date.now()
  save()
 }
 toast(m:string){
  toast.textContent=m;toast.className='vis'
  window.clearTimeout(this.toastTimer)
  this.toastTimer=window.setTimeout(()=>toast.className='',3200)
 }
 event=(event:string,msg?:string,n=0)=>{
  if(event==='save'){this.save();return}
  if(event==='zone'){this.toast(msg!);this.drawHUD();return}
  if(event==='message'){this.toast(msg!);return}
  if(['swing','hurt','ping'].includes(event)){playFX(event);return}
  if(event==='loot'){this.toast(msg!);playFX('ping');return}
  if(event==='field'){this.resume();this.toast(this.g.task.intro);return}
  if(event==='scene'){this.scene();return}
  if(event==='continue'){this.resume();this.toast(msg!);return}
  if(event==='word'){this.quiz();return}
  if(event==='lesson'){this.handle('lesson',n);return}
  this.show(event,n)
 }
 drawHUD(){
  if(!this.started)return
  const s=this.s,g=this.g,q=g.task
  const lv=level(s),a=g.a
  elem('level',`<strong>${g.job.name} <b>${lv}단계</b></strong><span>${icon('coin')} ${s.gold}</span>`)
  elem('vitals',`${stat(s.hp,a.hp,'health')}<b>${Math.ceil(s.hp)} / ${a.hp}</b>`)
  elem('xp',`${stat((lv===limit(s))?100:s.xp%100,100,'xp')}<small>${(lv===limit(s))?'최고':s.xp%100+'%'}</small>`)
  elem('place',areas[s.zone])
  elem('where',s.q>=20?btn('kite',icon('star')+(g.kiteTime>0?'낱말 연 · '+Math.ceil(g.kiteTime)+'초':'낱말 연 날리기'),'power frame kitePower',g.kiteTime>0?'disabled':''):s.q>=10?btn('letter',icon('spark')+(g.hush>1?'달빛이 지켜 줘요':g.mailTime>0?'달빛 편지 · '+Math.ceil(g.mailTime)+'초':'달빛 편지'),'power frame moonPower',g.mailTime>0?'disabled':''):q?btn('power',icon(s.boost===s.q+1?'check':'spark')+(s.boost===s.q+1?'낱말의 힘 발동!':'낱말의 힘 얻기'),'power frame',s.boost===s.q+1?'disabled':''):'')
  const map=$('map') as HTMLCanvasElement,mc=map.getContext('2d')!
  mc.drawImage(this.painter.map,0,0)
  const dot=(p:Point,col:string,r:number)=>{
   mc.beginPath();mc.arc(p.x/W*150,p.y/H*100,r,0,Math.PI*2)
   mc.strokeStyle='#172036';mc.lineWidth=1.3;mc.stroke();mc.fillStyle=col;mc.fill()
  }
  for(let e of g.monsters)if(e.hp>0)dot(e,'#e64654',2)
  const aim=g.goal()
  if(aim)dot(aim,'#ffe330',4.5)
  dot(s,'#ffffff',3.7)
  const progress=q&&q.count>1?s.done.length+'/'+q.count:''
  const action=q&&(q.zone!==s.zone?areas[q.zone]+'에 가기':s.q>=10&&g.step&&!g.duel?g.step.name+' 살피기':s.q===2&&s.done.length===3?'양치기 솔아에게 가기':s.q===4&&s.done.length===3?'다리 고치기':s.q===8?'해 → 달 → 별 순서로 울리기':q.goal)
  elem('objective',btn(q?'quest':'book',q?`<b>${icon('book')} ${pad(s.q+1)}. ${q.title} <em>${progress}</em></b><span>${action}</span>`:`<b>${icon('bell')} 하늘섬 모험 완료</b><span>낱말 도감 열기</span>`,'task'))
  elem('guide',g.following?'멈추기':!q?'마을로':'길찾기')
  elem('auto','자동 공격 '+(s.auto?'켜짐':'꺼짐'));$('auto').classList.toggle('on',s.auto)
  const t=g.adjacent()
  $('act').hidden=!t
  if(t)elem('act',`${icon('hand')} ${t.kind==='npc'?t.name+' '+(t.n===3?'상점':t.n===9?'도감':'대화'):t.kind==='east'||t.kind==='west'?t.name+' 이동':t.name} <kbd>↵</kbd>`)
  for(let i=0;i<5;i++){
   const need=[0,3,5,7,0][i],locked=need>lv,num=i===4?s.inventory.slice(25,30).reduce((a,b)=>a+b,0):0
   const el=$('skill'+i) as HTMLButtonElement
   el.disabled=locked;el.classList.toggle('waiting',g.cd[i]>.12)
   elem('cd'+i,locked?need+'단계':g.cd[i]>.12&&i!==0?String(Math.ceil(g.cd[i])):i===4?'<small>×'+num+'</small>':'')
  }
  const boss=g.boss
  elem('boss',boss&&dist(boss,s)<245?`<div class="frame bossmeter">${boss.n===8?'꿀꺽이':mobs[boss.n].name} ${Math.ceil(boss.hp/mobs[boss.n].hp*100)}%${stat(boss.hp,mobs[boss.n].hp,'purple')}</div>`:'')
 }
 show(what:string,index=0,keep=false){
  this.clearInput()
  if(this.started){this.g.stopped=true;this.g.cancel();this.g.held=false}
  if(!keep){this.tab=0;this.page=0;this.note=''}
  this.index=index;this.view=what;sheet.className='overlay';sheet.hidden=false
  hud.hidden=true;toast.className=''
  this.drawWindow()
 }
 scene(){
  this.answer=null;this.hasMissed=false;this.hint=false;this.earned=0
  if(this.s.q>=20){
   this.loom=new Weaving(this.g.step as Loom,this.s.job,this.s.thread)
   this.s.thread=this.loom.path
   this.show('scene');this.loom.replay();return
  }
  this.order=this.g.step.choices.slice()
  for(let k=this.order.length-1;k>0;k--){
   const j=Math.floor(Math.random()*(k+1))
   ;[this.order[k],this.order[j]]=[this.order[j],this.order[k]]
  }
  this.show('scene')
 }
 quiz(i=-1){
  this.fromBook=i>=0;this.review=i>=0?i:story[this.s.q][1]
  const word=words[this.review]
  this.hint=false;this.hasMissed=false;this.earned=0;this.order=[word.answer,...word.wrong]
  for(let k=this.order.length-1;k>0;k--){const j=Math.floor(Math.random()*(k+1));[this.order[k],this.order[j]]=[this.order[j],this.order[k]]}
  this.answer=null;this.show('quiz')
 }
 close(){
  if(!this.started){this.home();return}
  if(this.s.phase==='scene'){
   if(this.s.q>=20){this.handle('threadHint');return}
   this.hint=true;this.drawWindow();return
  }
  if(this.view==='quiz'&&this.fromBook){if(this.batch< -1)this.resume();else this.show('book');return}
  if(this.view==='cast'||this.s.phase==='word')return
  if(this.s.phase==='prize'){this.g.next();return}
  if(this.s.phase==='ending'){this.s.phase='field';this.save()}
  if(this.view==='reset'||this.view==='help'){this.show('menu');return}
  this.resume()
 }
 command(e:Event){
  const b=(e.target as HTMLElement).closest<HTMLButtonElement>('button[data-action]')
  if(!b||b.disabled)return
  const [k,raw]=b.dataset.action!.split(':'),i=Number(raw)
  this.handle(k,i)
 }
 handle(k:string,i=0){
  if(k==='sound')settings.audio=!settings.audio
  if(k!=='attack')playFX('tap')
  if(k==='pick'){settings.selected=i;this.home();save();return}
  if(k==='start'||k==='shore'||k==='sky'){this.start(k==='shore',k==='sky');return}
  if(k==='close'){this.close();return}
  if(k==='full'){if(document.fullscreenElement)document.exitFullscreen().catch(()=>{});else if(document.documentElement.requestFullscreen)document.documentElement.requestFullscreen().catch(()=>this.toast('이 환경에서는 전체 화면을 쓸 수 없어요.'));else this.toast('전체 화면을 지원하지 않는 기기예요.');return}
  if(k==='sound'){save();if(this.view==='home')landing();else this.drawWindow();return}
  if(k==='help'){this.show('help');return}
  if(!this.started)return
  const s=this.s,g=this.g
  if(k==='home'){this.home();save();return}
  if(k==='erase'){slots[s.job+(s.sky?6:s.shore?3:0)]=null;this.home();save();return}
  if(k==='guide'){if(g.stopped)this.resume();g.guide();this.drawHUD();return}
  if(k==='act'){g.interact();return}
  if(k==='attack'){if(!g.stopped)g.attack(i);return}
  if(k==='auto'){s.auto=!s.auto;this.drawHUD();this.save();return}
  if(k==='next'){g.next();return}
  if(k==='sneak'){this.resume();g.sneaking=true;g.interact();return}
  if(k==='tryagain'){this.note='모리가 귀를 쫑긋 세웠어요. 소리를 줄여 봐요.';this.drawWindow();return}
  if(k==='depart'){s.phase='field';g.travel(5);this.resume();this.toast('여울이가 부르고 있어요. 봇짐부터 살펴봐요.');return}
  if(k==='tofield'){s.phase='field';this.resume();this.save();return}
  if(k==='fly'){s.phase='field';g.travel(10);this.resume();this.toast('다섯 빛깔의 실을 찾아 하늘을 기워요!');return}
  if(k==='go'){g.travel(i,true);this.resume();return}
  if(k==='lesson'){this.volume=i+1;this.show('sets');return}
  if(k==='vol'||k==='zone'){this.volume=i;this.term='';this.topic=-1;this.bookPage=0;this.drawWindow();return}
  if(k==='allwords'){this.topic=-1;this.bookPage=0;this.volume=0;this.drawWindow();return}
  if(k==='flip'){this.bookPage=i;$('terms').innerHTML=this.bookList();return}
  if(k==='continue'){
   const list=this.bookFilter()
   const a=list.find(w=>!s.mastered.includes(w.id))||list[0]
   if(!a){this.term='';this.topic=-1;this.bookPage=0;this.drawWindow();return}
   if(this.topic===-1&&!this.term.trim())this.pack(Math.floor((a.no-1)/10),true)
   else this.begin(list.filter(w=>!s.mastered.includes(w.id)).map(w=>w.no-1).slice(0,10).concat(list.every(w=>s.mastered.includes(w.id))?list.map(w=>w.no-1).slice(0,10):[]))
   return
  }
  if(k==='pack'){this.pack(i,true);return}
  if(k==='run'){this.begin(this.bookFilter().slice(this.bookPage*10,this.bookPage*10+10).map(w=>w.no-1),this.topic===-1&&!this.term.trim()?i:-1);return}
  if(k==='kite'){
   if(this.view==='field'&&s.q>=20&&g.kiteTime<=0){
    this.loom=new Weaving(kite(g.letter()+1),s.job)
    this.show('kite')
   }
   return
  }
  if(this.view==='cast'&&k==='cast'){
   this.resume();g.cast(i===0);this.save()
   if(!g.stopped)this.toast(i===0?'체력을 채웠어요. 8초 동안 피해를 막아요!':'가까운 적에게 벼락이 떨어지고 잠시 멈춰요!')
   return
  }
  if((this.view==='scene'&&s.q>=20||this.view==='kite')&&this.loom){
   const l=this.loom
   if(k==='replay'){l.replay();return}
   if(k==='choose'){
    if(l.r.mode==='space')return
    k='stitch';i=l.order[i]
   }
   const answer=l.choose(k,i)
   if(answer===1){
    this.earned=0
    for(const n of l.r.ids){
     if(!s.rewarded.includes(String(n)))this.earned+=2
     learn(s,n-1,true)
     if(l.path.errors.includes(n)&&!s.mistakes.includes(String(n)))s.mistakes.push(String(n))
    }
    playFX('win');l.stop()
    if(this.view==='kite')this.show('cast')
    else g.resolve()
   }else{
    if(answer<0)learn(s,-answer-1,false)
    else if(k==='stitch')playFX(l.r.mode==='echo'?['ping','swing','tap'][i]:'ping')
    this.drawWindow()
   }
   this.save();return
  }
  if(k==='letter'){if(s.q>=10&&g.mailTime<=0)this.begin([g.letter()],-3);return}
  if(k==='choose'&&this.view==='scene'&&s.phase==='scene'){
   const step=g.step,answer=this.order[i],w=words[step.no-1]
   if(!answer||answer===this.answer)return
   const right=answer===step.choices[0]
   this.earned=right&&!s.rewarded.includes(w.id)?2:0
   learn(s,step.no-1,right)
   if(right){
    if(this.hasMissed&&!s.mistakes.includes(w.id))s.mistakes.push(w.id)
    playFX('win');g.resolve()
   }else{
    this.answer=answer;this.hint=true;this.hasMissed=true
    this.drawWindow();this.save()
   }
   return
  }
  if(k==='power'){if(g.task&&s.q<10&&s.boost!==s.q+1)this.begin([story[s.q][0]],-2);return}
  if(k==='showword'){this.begin([i]);return}
  if(k==='advance'){
   if(this.answer!==words[this.review].answer)return
   if(this.batch===-3){this.resume();this.toast('적은 4초 동안 꼼짝 못 해요. 내 힘과 빠르기도 올랐어요!');return}
   if(this.batch===-2){this.resume();return}
   if(++this.pos<this.practice.length)this.quiz(this.practice[this.pos])
   else this.show('wrap')
   return
  }
  if(k==='hint'){this.hint=true;this.drawWindow();return}
  if(k==='answer'){
   if(this.view!=='quiz'||!this.order[i])return
   const w=words[this.review]
   if(this.answer===w.answer)return
   this.answer=this.order[i]
   const ok=this.answer===w.answer
   this.earned=ok&&!s.rewarded.includes(w.id)?2:0
   learn(s,this.review,ok)
   if(ok){
    if(this.hasMissed&&!s.mistakes.includes(w.id))s.mistakes.push(w.id)
    playFX('win')
    if(this.fromBook&&this.batch===-3){g.light();this.drawWindow()}
    else if(this.fromBook&&this.batch===-2){s.boost=s.q+1;s.hp=g.a.hp;g.invuln=3;this.drawWindow()}
    else if(!this.fromBook){earn(s);this.show('prize')}
    else this.drawWindow()
   }else{this.hasMissed=true;this.drawWindow()}
   this.save();return
  }
  if(k==='again'){this.begin(s.mistakes.slice(0,10).map(id=>Number(id)-1));return}
  if(k==='easy'){s.easy=!s.easy}
  else if(k==='cat'){this.tab=i;this.note='';this.page=0}
  else if(k==='page'){this.page=i}
  else if(k==='pet'){if(s.q>=pets[i].need)s.pet=i;this.note=pets[i].name+(i>=2?'과':'와')+' 함께 모험해요.'}
  else if(k==='wear'){wear(s,i);this.note=items[i].name+(s.gear.includes(i)?' 착용!':' 해제')}
  else if(k==='quick'){best(s);this.note='가진 장비 중 가장 좋은 장비를 입었어요.'}
  else if(k==='eat'){if(g.eat(i)){this.resume();return}else this.note=toast.textContent||''}
  else if(k==='buy'){if(buy(s,i))this.note=items[i].name+' 구매 완료!'}
  else{this.show(k,Number.isFinite(i)?i:0);return}
  this.save();this.drawWindow()
 }

 volume=0
 topic=-1
 term=''
 bookPage=0
 batch=-1
 earned=0
 hint=false
 hasMissed=false
 bookFilter(){
  const term=this.term.trim().replace(/\s+/g,'')
  return words.filter(w=>(!this.volume||this.volume===w.vol)&&(this.topic===-1||this.topic===-2&&this.s.mistakes.includes(w.id)||this.topic===-3&&story.flat().includes(w.no-1)||w.topic===this.topic)&&(!term||(/^[0-9]+$/.test(term)?w.no===Number(term):(w.word+w.meaning).replace(/\s+/g,'').includes(term))))
 }
 bookList(){
  const data=this.bookFilter(),count=Math.ceil(data.length/10)
  this.bookPage=Math.max(0,Math.min(this.bookPage,count-1))
  const p=this.bookPage
  const line=data.slice(p*10,p*10+10)
  const block=this.topic===-1&&!this.term.trim()&&line.length===10
  const index=line.length?Math.floor((line[0].no-1)/10):0
  const pass=line.filter(w=>this.s.mastered.includes(w.id)).length
  return `<div class="pages">${btn('flip:'+(p-1),'‹','',p===0?'disabled aria-label="이전 쪽"':'aria-label="이전 쪽"')}<span>${block?'제'+(index+1)+'회 · '+pass+'/10':data.length+'개 · '+(count?p+1:0)+'/'+count+'쪽'}</span>${btn('flip:'+(p+1),'›','',p>=count-1?'disabled aria-label="다음 쪽"':'aria-label="다음 쪽"')}${line.length?btn('run:'+index,block?'10문제 도전':'이 쪽 연습','gold'):''}</div>
  <div class="terms">${line.map(w=>btn('detail:'+(w.no-1),`<small>${w.no}</small><span>${escape(w.word)}</span>${this.s.mistakes.includes(w.id)?'<b class="red">↻</b>':this.s.mastered.includes(w.id)?icon('check'):''}`)).join('')||'<p>찾는 낱말이 없어요. '+btn('allwords','전체에서 찾기')+'</p>'}</div>`
 }
 openBook(){
  const s=this.s
  const modes=['전체','1권','2권','3권','4권','5권']
  const total=s.mastered.length.toLocaleString('en-US')
  return card('book','우리말 도감',`<div class="bookline"><strong>${icon('spark')} 익힌 말 ${total} / 1,000</strong>${btn('again','다시 풀기 '+s.mistakes.length,'',s.mistakes.length?'':'disabled')}</div>
${stat(s.mastered.length,1000,'xp')}
  <div class="tabs">${modes.map((v,i)=>btn('vol:'+i,v,i===this.volume?'chosen':'')).join('')}</div>
  <div class="search"><input type="search" id="query" placeholder="낱말 · 뜻 · 번호" aria-label="낱말, 뜻, 자료 번호 검색" value="${escape(this.term)}"><select id="topic" aria-label="주제별로 찾기">${['모험 속 '+storySize+'개','틀린 문제','모든 주제',...topics].map((t,i)=>`<option value="${i-3}" ${this.topic===i-3?'selected':''}>${t}</option>`).join('')}</select></div>
  <div id="terms">${this.bookList()}</div>
  <div class="actions">${btn('continue','이어서 풀기 '+icon('arrow'),'green')}${btn('sets','100회 목록')}</div>
  <p class="caption">${icon('flower')} 마을 꽃밭 ${Math.floor(s.rewarded.length/10)}/100 · 처음 맞히면 금화 2개<br>10개마다 꽃 한 송이와 산딸기즙, 체력 회복</p>`,'close',true)
 }
 practice:number[]=[]
 pos=0
 begin(indices:number[],batch=-1){
  if(!indices.length){this.show('book');return}
  this.practice=indices;this.pos=0;this.batch=batch
  this.quiz(indices[0])
 }
 pack(n:number,resume=false){
  const all=Array.from({length:10},(_,i)=>n*10+i)
  const fresh=all.filter(i=>!this.s.mastered.includes(words[i].id))
  this.begin(resume&&fresh.length?fresh:all,n)
 }
 drawWindow(){
  const view=this.view
  const action=(cmd:string,title:string)=>btn(cmd,title,'gold')
  const badge=(str:string)=>`<p class="caption">${str}</p>`
  const pair=(cmd:string,txt:string,second='close',t2='돌아가기')=>`<div class="actions">${action(cmd,txt)}${btn(second,t2)}</div>`
  const bubble=(n:number,txt:string)=>`<div class="dialog">${art('npc',n)}<div><strong>${npcNames[n]}</strong><p>${txt}</p></div></div>`
  const term=(i:number)=>`<div class="definition"><strong>${escape(words[i].word)}</strong><span>${escape(words[i].meaning)}</span></div>`
  const source=(i:number)=>{const w=words[i];return badge(`${w.vol}권 ${w.page}쪽　·　${w.no}번　·　${topics[w.topic]}`)}
  let html=''
  if(view==='help'){
   html=card('help','모험하는 법',`${bubble(0,'소리 종이 사라졌어! 노란 느낌표를 따라 마을의 말을 찾아 주라냥.')}
   <div class="tips"><p><b>1　움직이기</b> 땅이나 친구를 톡 누르거나 왼쪽 동그라미를 밀어요. 길을 잃으면 <b>길찾기</b>를 누르면 돼요.</p>
   <p><b>2　싸우기</b> 가까운 적을 자동으로 공격해요. 빨간 원에서 피하고 간식으로 힘을 채워요. 어려우면 차림표에서 <b>쉬운 전투</b>를 켜요.</p>
   <p><b>3　낱말 모으기</b> 임무에 맞는 말을 골라요. ‘낱말의 힘 얻기’를 누르면 체력을 채우고 더 강해질 수 있어요. 낱말 도감이나 공중에 뜬 책에서 1,000개 모두 연습할 수 있어요.</p>
   <p><b>4　달여울 고을</b> 싸우다 대화가 뜨면 잠시 멈춰요. 알맞은 말로 곤경에 빠진 동물들을 도와요. <b>달빛 편지</b>로 친구를 도우면 적이 잠시 멈추고 체력이 차요.</p></div>
   <p><b>5　바람꽃 하늘섬</b> 말조각을 잇고, 글자 사이를 눌러 띄어 써요. 징검돌이 빛난 차례는 ‘다시 보기’로 볼 수 있어요. 반대말로 되쏘거나 짝을 지어 줄 수 있어요.</p>
   <p><b>6　낱말 연</b> 흩어진 말을 완성해요. 바람 방패로 몸을 지키거나 벼락으로 적을 멈춰요.</p>
   ${badge('방향 글쇠로 이동 · 줄 바꿈으로 대화 · 띄어쓰기로 공격 · 1~3 재주 · 4 간식 · 5 낱말의 힘, 달빛 편지, 낱말 연')}
   ${action('close','알겠어요') }`)
   sheet.innerHTML=html;return
  }
  const s=this.s,g=this.g,q=g.task,n=this.index
  const msg=this.note?`<div class="note" role="status">${escape(this.note)}</div>`:''
  const chips=(ids:string[])=>`<div class="tabs">${ids.map((a,i)=>btn('cat:'+i,a,this.tab===i?'chosen':'')).join('')}</div>`
  const difficulty=btn('easy','쉬운 전투 '+(s.easy?'켜짐':'꺼짐'),s.easy?'green':'')
  if(view==='cast'){
   const w=words[this.loom!.r.no-1]
   html=card('star','낱말 연이 날아올랐어요!',`${term(w.no-1)}<p class="caption">모은 바람으로 어떤 일을 할까요?</p>
    <div class="abilities">${btn('cast:0',icon('shield')+'<b>바람 방패</b><small>체력을 채우고 8초 동안 피해를 막아요.</small>','windStart')}
    ${btn('cast:1',icon('bolt')+'<b>벼락 되치기</b><small>가까운 적들을 공격하고 잠시 멈춰요.</small>','gold')}</div>`,'')
  }else if(view==='kite'||view==='scene'&&s.q>=20){
   const special=view==='kite',l=this.loom!,duel=!special&&g.duel
   sheet.className='overlay onPath weaving'
   const face=special?art('squirrel',0):duel?art('mob',g.boss!.n):art('npc',q.npc)
   const name=special?'솔솔':duel?mobs[g.boss!.n].name:npcNames[q.npc]
   const path=special?square('close','close','모험으로'):`<div>${sail(s.q).map((a,i)=>`<i class="${i<s.done.length?'lit':i===s.done.length?'now':''}"></i>`).join('')}</div>`
   html=`<div class="sceneFlag">${icon(duel?'shield':'star')} ${special?'낱말 연 · '+l.r.no+'번':q.title} ${path}</div>${l.render(name,face,special)}`
  }else if(view==='scene'){
   sheet.className='overlay onPath'
   const r=g.step,done=s.done.length,duel=g.duel
   const guide=duel?art('mob',g.boss!.n):art('npc',q.npc)
   const message=this.answer?'다시 해 봐요. '+r.clue:this.hint?r.clue:''
   const head=duel?seals[g.boss!.n-13]:npcNames[q.npc]
   const pips=sail(s.q).map((a,i)=>`<i class="${i<done?'lit':i===done?'now':''}"></i>`).join('')
   const hint=this.hint?btn('hint',icon('bulb')+' '+(this.answer?escape(words[r.no-1].word):'실마리'),'foundHint','disabled'):btn('hint',icon('bulb')+' 실마리','askHint')
   html=`<div class="sceneFlag">${icon(duel?'shield':'star')} ${q.title} <div>${pips}</div></div>
   <section class="choicePanel ${duel?'duel':''}" role="dialog" aria-label="${r.name}">
    <div class="speech">${guide}<div><b>${head}  ·  ${r.name}</b><p>${escape(r.line).replaceAll('__','<strong>　?　</strong>')}</p></div>${hint}</div>
    ${message?' <div class="clue" role="status">'+message+'</div>':''}
    <div class="say">${this.order.map((v,j)=>btn('choose:'+j,'<i>'+(j+1)+'</i>'+v,(v.length>10?'longChoice ':'')+(this.answer===v?'miss':''),this.answer===v?'disabled':'')).join('')}</div>
   </section>`
  }else if(view==='menu'){
   html=card('menu','잠시 쉬기',`${badge(s.sky?'셋째 마당부터 따로 저장 중':s.shore?'둘째 마당부터 따로 저장 중':'세 마당을 이어서 모험하는 중')}<div class="menuGrid">
    ${action('close','계속하기') }${btn('map',icon('map')+' 지도')}
    ${btn('bag',icon('bag')+' 봇짐')}${btn('book',icon('book')+' 우리말 도감')}
    ${btn('pets',icon('paw')+' 동물 친구')}${btn('quest',icon('bell')+' 임무 일지')}
    ${btn('sound',icon(settings.audio?'on':'off')+' 효과음 '+(settings.audio?'켜짐':'꺼짐'))}${difficulty}
    ${btn('full',icon('open')+' 전체 화면')}${btn('help',icon('help')+' 놀이 방법')}
    ${btn('home','처음 화면')}${btn('reset','이 모험 지우기','danger')}</div>
    ${badge(storing?'이 기기에서 직업과 시작 방법에 따라 따로 저장해요.':'저장 공간이 막혀 있어요. 창을 닫으면 기록이 사라질 수 있어요.')}`)
  }else if(view==='reset'){
   html=card('heart','모험 기록 지우기',`<p>이 기기에서 <b>${g.job.name} ${level(s)}단계 · ${s.sky?'셋째 마당 따로 하기':s.shore?'둘째 마당 따로 하기':'처음부터 한 모험'}</b>의 장비, 임무, 낱말 기록을 모두 지울까요? 한 번 지우면 되돌릴 수 없어요.</p>${pair('close','기록 지키기','erase','이 기록만 지우기')}`)
  }else if(view==='quest'){
   html=card('bell','임무 일지',q?`<h3>${pad(s.q+1)}. ${q.title}</h3>${bubble(q.npc,q.intro)}${s.q<10?term(story[s.q][0]):'<div class="trail">'+sail(s.q).map(r=>'<span class="'+(s.done.includes(r.no)?'done':'')+'">'+(s.done.includes(r.no)?(s.q>=20?(r as Loom).ids:[r.no]).map(id=>words[id-1].word).join(' · '):r.name)+'</span>').join('')+'</div>'}${s.q>=20?threadBar(s.q):''}${badge(areas[q.zone]+' · '+q.goal)}${pair('guide','길찾기')}`:`<h3>하늘섬의 영웅</h3><p>하늘용과 함께 하늘을 이었어요. 이제 각 지역의 말꽃을 피워 봐요.</p>${pair('sets','우리말 100회 도전')}`)
  }else if(view==='map'){
   const areasList=areas.map((v,i)=>`<div class="row">${icon(i===s.zone?'pin':'map')}<div><b>${v} ${i===g.zone?'· 현재':''}</b><small>${i%5+1}권　${s.mastered.filter(k=>Math.floor((Number(k)-1)/200)===i%5).length}/200</small></div>${btn('go:'+i,i===s.zone?'입구로':s.visited.includes(i)?'이동':'미방문','',!s.visited.includes(i)?'disabled':'')}</div>`)
   html=card('map','세 마당 길잡이',`${badge('가 본 곳으로 바로 이동할 수 있어요. 마을에 가면 체력이 가득 차요.')}<div class="rows">${areasList.slice(0,5).join('')}<h3>달여울 고을</h3>${areasList.slice(5,10).join('')}<h3>바람꽃 하늘섬</h3>${areasList.slice(10).join('')}</div>${q?action('guide','임무 길찾기'):action('close','돌아가기')}`)
  }else if(view==='sneak'){
   html=card('paw','덤불 속 꼬리',`${bubble(0,'쉿! 고양이가 잠들었어요. 어떻게 걸어야 할까요?')}${msg}${btn('tryagain','쿵쿵 발을 굴러요')}${btn('sneak','사뿐사뿐 조용히 걸어요')}`)
  }else if(view==='talk'){
   html=card('star',npcNames[n],`${bubble(n,q&&q.npc===n?q.intro:greetings[n])}${q?pair('guide','임무 길찾기'):pair('book','낱말 모으기')}`)
  }else if(view==='pets'){
   html=card('paw','동물 친구',`${msg}<div class="rows">${pets.map((a,i)=>`<div class="row">${art(a.key,0)}<div><b>${a.name}</b><small>${a.desc}</small></div>${btn('pet:'+i,s.q<a.need?a.need+'번 임무':s.pet===i?'함께하는 중':'데려가기',s.pet===i?'chosen':'',s.q<a.need||s.pet===i?'disabled':'')}</div>`).join('')}</div>${badge('임무를 마치면 새 친구가 찾아와요. 한 번에 한 친구와 다닐 수 있어요.')}`)
  }else if(view==='bag'||view==='shop'){
   const shop=view==='shop',a=g.a
   const known=items.filter(it=>it.slot===this.tab&&(shop?it.id<30||s.inventory[it.id]:s.inventory[it.id]))
   html=card(shop?'shop':'bag',shop?'다솜의 상점':'모험 봇짐',`<div class="summary">${art('hero',s.job)}<div><strong>${g.job.name} ${level(s)}단계　${icon('coin')} ${s.gold}</strong>
   <small>체력 ${s.hp}/${a.hp} · 공격 ${a.atk} · 방어 ${a.def}</small></div>${shop?'':btn('quick','자동 장착')}</div>
   ${chips(kinds)}${msg}<div class="rows">${known.map(it=>{
    const id=it.id,count=s.inventory[id],on=s.gear.includes(id),eat=it.slot===5,held=count&&!eat
    const unable=shop&&(held||s.gold<it.cost)
    return `<div class="row"><span class="item" style="border-color:${tierColors[it.tier]}">${icon(symbols[it.slot])}</span><div><b style="color:${tierColors[it.tier]}">${it.name}${eat&&count?' ×'+count:''}</b><small>${tiers[it.tier]} · ${it.desc}</small></div>${btn((shop?'buy:':eat?'eat:':'wear:')+id,shop?held?'보유 중':icon('coin')+' '+it.cost:eat?'먹기':on?'벗기':'착용',on?'chosen':'',unable?'disabled':'')}</div>`
   }).join('')||'<p>아직 없어요. 임무를 마치거나 마을 상점에 가 보세요.</p>'}</div>
   ${shop?pair('bag','내 봇짐 열기'):badge('찾은 물건 '+s.found.length+'/50 · 좋은 보상 장비는 자동으로 착용해요.')}`,'close',true)
  }else if(view==='rest'){
   html=card('heart','다시 힘을 내요!',`${bubble(0,'잠깐 쉬어서 체력이 가득 찼어. 모은 물건과 임무 기록은 그대로야. 다시 가 보자냥!')}<div class="actions">${difficulty}${action('close','도전하기')}</div>`)

  }else if(view==='book'){
   html=this.openBook()
  }else if(view==='detail'){
   html=card('book','낱말 살펴보기',`${source(n)}${term(n)}${pair('showword:'+n,'한 문제 풀기','book','도감으로')}`,'book')
  }else if(view==='sets'){
   const vol=this.volume||1
   const row=Array.from({length:20},(_,i)=>(vol-1)*20+i)
   const first=row.find(idx=>words.slice(idx*10,idx*10+10).some(w=>!s.mastered.includes(w.id)))
   html=card('flower','우리말 100회 도전',`<div class="tabs">${areas.slice(0,5).map((v,i)=>btn('zone:'+(i+1),(i+1)+'권',vol===i+1?'chosen':'')).join('')}</div>
    <h3>${areas[vol-1+5*Math.floor(s.zone/5)]} · ${vol}권</h3><div class="setGrid">${row.map(idx=>{
     const count=words.slice(idx*10,idx*10+10).filter(w=>s.mastered.includes(w.id)).length
     return btn('pack:'+idx,`<strong>${idx+1}회</strong><small>${count===10?'완성!':count+' / 10'}</small>`,count===10?'green':idx===first?'chosen':'')
    }).join('')}</div>${pair(first!=null?'pack:'+first:'book',first!=null?'제'+(first+1)+'회 이어서 풀기':'도감 열기','close','모험으로')}`,'book',true)
  }else if(view==='quiz'){
   const i=this.review,w=words[i],correct=this.answer===w.answer,isSet=this.fromBook&&this.practice.length>1
   const title=this.fromBook?this.batch===-3?'달빛 편지':this.batch===-2?'낱말의 힘':this.batch>=0?'제'+(this.batch+1)+'회 도전':isSet?'낱말 연습':'한 문제 풀기':q.title
   const [sender,request]=letters[w.topic]
   const preview=this.fromBook&&this.batch===-3?
    `<div class="sealLetter">${art('npc',sender)}<div><b>${npcNames[sender]}의 부탁</b><p>${correct?'고마워! 편지에 담긴 달빛을 너에게 보낼게.':request}</p></div></div>${badge('체력 회복 · 힘과 빠르기 증가 · 적을 4초 동안 멈추기')}`
    :this.fromBook&&this.batch===-2?badge('성공하면 체력을 채우고 이번 임무에서 더 빠르고 강해져요!'):this.fromBook?source(i):badge(`${areas[q.zone]}  ·  임무 ${s.q+1} / 10`)
   const missing=!this.answer&&!this.hint
   const result=correct?`<div class="note right">${icon('check')} 맞았어요! ${this.earned?'금화 +2':''}${this.earned&&s.rewarded.length%10===0?' · 꽃 +1 · 산딸기즙 +1 · 체력 회복!':''}</div>`:this.answer?'<div class="note">괜찮아요. 풀이를 읽고 다시 골라요!</div>':''
   const question=escape(w.example).replaceAll('__','<span class="blank">　?　</span>')
   const showPrompt=!question.includes('?')&&!question.includes('!')&&!question.includes('골라요')&&!question.includes('찾아요')&&!question.includes('마을 이름')&&!question.includes('봐요')
   html=card(this.fromBook?'book':'bell',title,`${isSet?stat(this.pos+(correct?1:0),this.practice.length,'xp'):''}${preview}
   <div class="ask">${showPrompt?'<small>설명에 맞는 말을 찾아요.</small>':''}${question}</div>
   ${result}
   ${!missing?term(i):''}
   ${correct&&this.batch< -1? action('advance','힘을 얻고 돌아가기'):correct?pair('advance',this.pos+1<this.practice.length?'다음 문제':'연습 마치기','book','도감으로'):`<div class="answers">${this.order.map((item,j)=>btn('answer:'+j,`<i>${j+1}</i>${escape(item)}`,this.answer===item?'miss':'',this.answer===item?'disabled':'')).join('')}</div>${missing?btn('hint',icon('bulb')+' 도움말','link'):''}`}`,this.fromBook?this.batch< -1?'close':'book':'')
  }else if(view==='wrap'){
   const count=this.practice.filter(i=>s.mastered.includes(words[i].id)).length
   html=card('flower','연습을 마쳤어요',`<h3>${s.mastered.length===1000?'우리말 1,000선 완성!':(this.batch>=0?'제'+(this.batch+1)+'회 · ':'')+count+'개 성공!'}</h3>
    ${s.mastered.length===1000?bubble(0,'마을 꽃밭에 100송이가 다 피었어! 우리말 1,000개를 모두 되찾아 줘서 고마워, 우리말 영웅!'):''}${badge('도감에 익힌 말 '+s.mastered.length+'개 · 다시 풀기 '+s.mistakes.length+'개')}
   ${s.mistakes.length?btn('again','틀린 문제 다시 풀기'):''}
   ${pair(this.batch>=0&&this.batch<99?'pack:'+(this.batch+1):'book',this.batch>=0&&this.batch<99?'다음 회 도전':'도감 열기','close','모험으로')}`)
  }else if(view==='prize'){
   const i=s.q-1,t=tasks[i],it=items[t.reward]
   html=card('check','임무 완료!',`${bubble(t.npc,i<10?t.outro:sail(i).at(-1)!.result+' '+t.outro)}${i<10?term(story[i][1]):'<div class="trail">'+story[i].map(id=>'<span class="done">'+icon('spark')+escape(words[id].word)+'</span>').join('')+'</div>'}
    ${i>=20?threadBar(s.q):''}<div class="loot">${icon(symbols[it.slot])} ${it.name}　${icon('coin')} +${24+i*2+this.earned}　${level(s)}단계</div>
    ${q?badge('다음 임무 · '+q.title+'　/　'+cues[s.q]):''}${action('next',s.q===10?'소리 종 울리기':s.q===20?'달을 하늘로 띄우기':q?'다음 임무로 '+icon('arrow'):'무지개 다리 놓기')}`,'')
  }else if(view==='ending'){
   html=s.q===30?card('star','셋째 마당 완료',`<div class="victory">${art('squirrel',0)}${art('hero',s.job)}${art('mob',20)}</div><h3>하늘에 무지개 다리가 놓였어요!</h3>
    ${threadBar(s.q)}
    ${badge('하늘섬에서 엮은 말 '+windWords.length+'개 · 도감 '+s.mastered.length+' / 1,000')}
    <p>“우리의 말 한마디 한마디가 모여 하늘을 이었어. 무지개를 따라 이 소식을 온 마을에 전하자!”</p>
    ${action('tofield','바람꽃 나루로 돌아가기')}`,''):s.q===20?card('star','둘째 마당 완료',`<div class="victory">${art('otter',0)}${art('hero',s.job)}${art('mob',16)}</div><h3>달여울에 보름달이 떴어요!</h3>
   ${badge('달여울에서 되찾은 말 31개 · 도감 '+s.mastered.length+' / 1,000')}
   <p>“우리가 조용히 귀 기울여 주니 새가 안심했나 봐. 저기 봐, 물결마다 달빛이 빛나!”</p>
   ${pair('fly','바람꽃 하늘섬으로','tofield','나루에서 달 구경하기')}`,''):card('bell','첫째 마당 완료',`<div class="victory">${art('cat',0)}${art('hero',s.job)}${art('rabbit',0)}</div><h3>종달새 마을에 소리가 돌아왔어요!</h3>
   ${badge('임무 10 / 10　·　익힌 말 '+s.mastered.length+' / 1,000　·　물건 '+s.found.length+' / 50')}
   <p>“네가 되찾아 준 말들이 꽃으로 피어났어. 마을과 들판의 빛나는 책 속에 아직 모험이 남아 있다냥!”</p>
   ${pair('depart','달여울로 떠나기','tofield','마을 둘러보기')}`,'')
  }
  sheet.innerHTML=html
  if(view==='book'){
   const input=$('query') as HTMLInputElement,select=$('topic') as HTMLSelectElement
   const update=()=>{
    this.term=input.value;this.topic=Number(select.value);this.bookPage=0
    $('terms').innerHTML=this.bookList()
   }
   input.oninput=update;select.onchange=update
  }
 }

}
