import {cast,need} from './forms'
import {prepareArt} from './ink'
import {setupSounds,soundScene} from './sound'
import {chooseKey,watchFocus} from './arrows'
import Phaser from 'phaser'
import {Client,$} from './ui'
import {binding,moveDirection} from './bindings'
import {restore,storing,settings} from './storage'
import {clamp} from './world'

async function launch(){
 prepareArt()
 await restore()
 setupSounds(settings)
 watchFocus($('sheet'))
 const ui=new Client()
 if(!settings.flatWorld){
  need(cast[settings.selected||0]);need('mori')
  for(const name of [...cast,'straw','market','moon','boy','girl','elder'])need(name)
 }
 const keys=new Set<string>()
 let stick=-1,pad=-1,tabbed=false,attacking=-1,x=0,y=0,saved=0
 const center=()=>{
  x=y=0;stick=pad=-1
  document.querySelectorAll('.stepKey.held').forEach(b=>b.classList.remove('held'))
  if($('thumb'))$('thumb').style.transform=''
 }
 ui.clearInput=()=>{
  keys.clear();center();attacking=-1;tabbed=false;ui.painter?.space.cancelTouch()
  if(ui.g)ui.g.held=false
 }
 const down=(k:string)=>Number(keys.has(k))
 const motion=(e:PointerEvent)=>{
  if(e.pointerId===pad){
   const target=document.elementFromPoint(e.clientX,e.clientY)?.closest<HTMLElement>('.stepKey')
   const n=Number(target?.dataset.dir)
   x=n===1?-1:n===2?1:0;y=n===0?-1:n===3?1:0
   document.querySelectorAll('.stepKey').forEach(b=>b.classList.toggle('held',b===target))
   return
  }
  if(e.pointerId!==stick)return
  const r=$('joy').getBoundingClientRect()
  const dx=e.clientX-r.x-r.width/2,dy=e.clientY-r.y-r.height/2
  const d=Math.hypot(dx,dy),stretch=Math.max(1,d/(r.width*.32))
  const amount=d<=6?0:Math.min(1,.25+.75*(d-6)/Math.max(1,r.width*.30-6))
  x=amount*dx/Math.max(1,d);y=amount*dy/Math.max(1,d)
  $('thumb').style.transform='translate('+dx/stretch+'px,'+dy/stretch+'px)'
 }
 document.addEventListener('pointerdown',e=>{
  tabbed=false
  if(ui.view!=='field'||e.button!==0)return
  const target=e.target as HTMLElement
  if(target.closest('.stepKey')){
   e.preventDefault();center();pad=e.pointerId
   $('movePad').setPointerCapture(pad);motion(e)
  }else if(target.closest('#joy')){
   e.preventDefault()
   center();stick=e.pointerId
   $('joy').setPointerCapture(stick);motion(e)
  }else if(target.closest('#skill0')){
   attacking=e.pointerId;$('skill0').setPointerCapture(attacking);ui.g.held=true;ui.handle('attack',0)
  }else if(target.closest('#jumpKey')){
   e.preventDefault();ui.handle('leap')
  }else if(target.closest('#field')){
   if(ui.painter.space.press(e)){
    e.preventDefault();$('field').setPointerCapture(e.pointerId)
   }else ui.g.tap(ui.painter.hitPoint(e.clientX,e.clientY))
  }
 })
 document.addEventListener('pointermove',e=>{motion(e);ui.painter?.space.drag(e)})
 $('field').addEventListener('wheel',e=>{
  if(ui.view!=='field'||!ui.painter.space.active)return
  e.preventDefault();ui.painter.space.zoom(Math.exp(-clamp(e.deltaY,-160,160)*.00134))
 },{passive:false})
 $('field').addEventListener('dblclick',()=>{if(ui.view==='field'&&ui.painter.space.active){ui.g.cancel();ui.painter.space.reset()}})
 const release=(e:PointerEvent)=>{
  if(ui.painter?.space.release(e)&&ui.view==='field')ui.g.tap(ui.painter.hitPoint(e.clientX,e.clientY))
  if(e.pointerId===stick||e.pointerId===pad)center()
  if(e.pointerId===attacking){attacking=-1;ui.g.held=false}
 }
 document.addEventListener('pointerup',release);document.addEventListener('pointercancel',release);document.addEventListener('lostpointercapture',release)
 document.addEventListener('keydown',e=>{
  if(e.altKey||e.ctrlKey||e.metaKey)return
  if(document.querySelector('.yq-back,.ysi-back'))return
  if(/^(Enter|NumpadEnter|Space)$/.test(e.code)&&e.target instanceof Element&&e.target.closest('.share,.credit a'))return
  const typing=e.target instanceof HTMLElement&&e.target.closest('input,textarea,select,[contenteditable]')
  if(ui.view==='audio'&&e.target instanceof HTMLElement&&(e.code==='ArrowUp'||e.code==='ArrowDown')){
   const up=e.code==='ArrowUp',el=e.target
   const knobs=Array.from(document.querySelectorAll<HTMLInputElement>('#sheet input[data-volume]'))
   const button=(selector:string)=>document.querySelector<HTMLElement>('#sheet '+selector)
   let next:HTMLElement|null=null
   if(el instanceof HTMLInputElement){
    next=knobs[knobs.indexOf(el)+(up?-1:1)]??(up?button('.listening button[aria-pressed=true]')||button('.listening button'):button('.soundSamples button:enabled')||button('.soundDone'))
   }else if(!up&&el.closest('.listening'))next=knobs[0]
   else if(up&&(el.closest('.soundSamples')||el.closest('.soundDone')&&!button('.soundSamples button:enabled')))next=knobs.at(-1)!
   if(next){
    e.preventDefault()
    button('button.keyAim')?.classList.remove('keyAim');next.focus();next.scrollIntoView({block:'nearest'});return
   }
  }
  if(typing){
   if(e.code==='Escape'&&!e.isComposing){e.preventDefault();ui.close()}
   return
  }
  const raw=e.code.replace(/^Numpad([0-9])$/,'Digit$1')
  const classic=!!settings.classic
  if(raw==='KeyG'||raw==='Escape'&&ui.wide){
   e.preventDefault();if(!e.repeat)ui.handle('full')
   return
  }
  const k=!classic&&['sled','swim','contest'].includes(ui.view)?
   raw==='KeyE'?'Digit5':raw==='KeyA'?'Enter':raw==='KeyS'?(ui.view==='sled'?'ArrowDown':'Enter'):raw==='Space'&&ui.view==='sled'?'ArrowUp':raw:raw
  if(ui.view==='field'&&ui.painter.space.active&&['BracketLeft','BracketRight','Minus','Equal','Home'].includes(k)){
   const space=ui.painter.space
   if(k==='Home')space.reset()
   else if(k.startsWith('Bracket'))space.turn(k==='BracketLeft'?-.12:.12)
   else space.zoom(k==='Minus'?.91:1.1)
   e.preventDefault();return
  }
  if(ui.view==='field'&&k==='Tab'){tabbed=true;return}
  if(ui.view==='field'&&tabbed&&['Space','Enter','NumpadEnter'].includes(k)&&e.target instanceof HTMLButtonElement){
   const step=e.target.dataset.dir
   if(step!==undefined){
    e.preventDefault();keys.add(['ArrowUp','ArrowLeft','ArrowRight','ArrowDown'][Number(step)])
    e.target.classList.add('held')
   }else if(k==='NumpadEnter'){e.preventDefault();if(!e.repeat)e.target.click()}
   return
  }
  if(ui.view==='village'&&ui.village?.key(e))return
  if(ui.view==='town'&&ui.town?.key(e))return
  if(ui.view==='den'&&ui.walk){
   const d=['ArrowUp','ArrowLeft','ArrowRight','ArrowDown'].indexOf(k)
   if(d>=0){
    e.preventDefault()
    if(!e.repeat)ui.walk.step(d)
    return
   }
  }
  if(ui.view==='sled'&&ui.ride){
   if(/^(ArrowUp|ArrowLeft|ArrowRight|ArrowDown|Enter|Space|NumpadEnter|Digit5|Escape)$/.test(k)){
    e.preventDefault()
    if(!e.repeat){
     if(k==='Escape'||k==='ArrowLeft')ui.pauseRide()
     else ui.ride.action(k==='ArrowUp'?'jump':k==='ArrowDown'?'duck':k==='Digit5'?'heat':'throw')
    }
   }
   return
  }
  if(ui.view==='contest'&&ui.board&&/^(ArrowRight|ArrowLeft|ArrowUp|ArrowDown|Enter|Space|NumpadEnter|Digit5)$/.test(k)){
   e.preventDefault()
   if(!e.repeat||k.startsWith('Arrow'))ui.board.key(k)
   return
  }
  if(ui.view==='swim'&&ui.swims&&/^(ArrowUp|ArrowDown|ArrowLeft|ArrowRight|Space|Enter|NumpadEnter)$/.test(k)){
   e.preventDefault();if(e.repeat)return
   if(k.startsWith('Arrow'))ui.swims.move(k==='ArrowUp'||k==='ArrowLeft'?-1:1)
   else ui.swims.splash()
   return
  }
  if(ui.view!=='field'&&chooseKey($('sheet'),e,!classic))return
  if(k==='Escape'){
   if(e.repeat)return
   if(ui.view==='field')ui.handle('menu')
   else if(ui.view!=='home')ui.close()
   return
  }
  if(ui.view!=='field'){
   if((ui.view==='scene'||ui.view==='kite')&&!e.repeat&&/^Digit[12345]$/.test(k))ui.handle('choose',Number(k.slice(-1))-1)
   if(ui.view==='quiz'&&!e.repeat&&/^Digit[123]$/.test(k))ui.handle('answer',Number(k.slice(-1))-1)
   return
  }
  const dir=moveDirection(k,classic),act=binding(k,classic)
  if(dir<0&&!act)return
  e.preventDefault()
  if(e.repeat||keys.has(k))return
  keys.add(k)
  if(dir>=0){
   document.querySelectorAll('.stepKey')[dir]?.classList.add('held')
   return
  }
  ui.press(act)
  if(act==='leftPick'||act==='rightPick'){
   document.querySelectorAll<HTMLButtonElement>('.fieldNav button')[act==='leftPick'?0:1]?.click()
  }else if(act==='word')ui.handle(ui.s.q>=40?'breeze':ui.s.q>=30?'surge':ui.s.q>=20?'kite':ui.s.q>=10?'letter':'power')
  else if(act.startsWith('quickWord:'))ui.handle('quickWord',Number(act.at(-1)))
  else if(act.startsWith('attack:'))ui.handle('attack',Number(act.at(-1)))
  else ui.handle(act)
 })
 document.addEventListener('keyup',e=>{
  const code=e.code.replace(/^Numpad([0-9])$/,'Digit$1')
  if(ui.view==='village')ui.village?.up(e)
  keys.delete(code)
  const dir=moveDirection(code,settings.classic)
  if(dir>=0&&pad<0)document.querySelectorAll('.stepKey')[dir]?.classList.remove('held')
  if(tabbed&&['Space','Enter','NumpadEnter'].includes(e.code)){
   for(const b of Array.from(document.querySelectorAll<HTMLElement>('.stepKey.held'))){
    if(pad>=0)break
    keys.delete(['ArrowUp','ArrowLeft','ArrowRight','ArrowDown'][Number(b.dataset.dir)])
    b.classList.remove('held')
   }
  }
 })
 const pause=()=>{
  ui.clearInput()
  ui.village?.pause()
  if(ui.view==='sled')ui.pauseRide()
  if(ui.started)ui.save()
 }
 window.addEventListener('blur',pause)
 window.addEventListener('pagehide',pause)
 document.addEventListener('visibilitychange',()=>{
  if(document.hidden){
   pause()
   if(ui.view==='field'&&ui.started)ui.show('menu')
  }
 })
 window.addEventListener('resize',()=>{if(ui.view==='field')ui.clearInput()})
 class Field extends Phaser.Scene{
  create(){
   const ctx=this.game.canvas.getContext('2d')!
   this.game.events.on(Phaser.Core.Events.POST_RENDER,()=>{
    if(!ui.started||document.hidden)return
    const w=Math.max(innerWidth,1),h=Math.max(innerHeight,1)
    const ratio=Math.max(1,Math.min(devicePixelRatio||1,2.5,Math.sqrt(5500000/(w*h))))
    const pw=Math.round(w*ratio),ph=Math.round(h*ratio)
    if(ctx.canvas.width!==pw||ctx.canvas.height!==ph)this.scale.resize(pw,ph)
    ctx.setTransform(pw/w,0,0,ph/h,0,0)
    ui.painter.draw(ctx)
   })
  }
  update(time:number,delta:number){
   soundScene(ui.view,ui.started?ui.g:undefined)
   if(ui.view!=='field'||document.hidden)return
   const dx=x||(settings.classic?down('KeyD')-down('KeyA'):0)+down('ArrowRight')-down('ArrowLeft')
   const dy=y||(settings.classic?down('KeyS')-down('KeyW'):0)+down('ArrowDown')-down('ArrowUp')
   ui.g.held=attacking!==-1||keys.has(settings.classic?'Space':'KeyA')
   const seconds=clamp(delta/1000,0,.1),steps=Math.max(1,Math.ceil(seconds*30))
   const aim=ui.painter.space.axes(dx,dy)
   for(let n=0;n<steps&&ui.view==='field';n++)ui.g.tick(seconds/steps,aim.x,aim.y)
   if(!ui.g.stopped&&time>=ui.refreshAt){
    ui.drawHUD()
    ui.refreshAt=time+90
   }
   if(time-saved>4000){
    saved=time;ui.save()
    if(!storing)ui.toast('지금은 기록이 저장되지 않을 수 있어요.')
   }
  }
 }
 new Phaser.Game({
  type:Phaser.CANVAS,parent:'field',backgroundColor:'#15213b',
  width:innerWidth,height:innerHeight,banner:false,
  scale:{mode:Phaser.Scale.NONE},render:{pixelArt:false,roundPixels:false},
  input:{keyboard:false,mouse:false,touch:false,gamepad:false},
  audio:{noAudio:true},scene:Field
 })
}
if('serviceWorker' in navigator&&location.protocol!=='file:')window.addEventListener('load',()=>{navigator.serviceWorker.register('./sw.js').catch(()=>{})})
launch().catch(error=>{console.error(error);$('sheet').textContent='모험을 여는 중 문제가 생겼어요. 새로고침해 주세요.'})
