import {chooseKey,watchFocus} from './arrows'
import Phaser from 'phaser'
import {Client,$} from './ui'
import {restore,storing} from './storage'
import {clamp} from './world'

async function launch(){
 await restore()
 watchFocus($('sheet'))
 const ui=new Client()
 const keys=new Set<string>()
 let stick=-1,attacking=-1,x=0,y=0,saved=0
 const center=()=>{
  x=y=0;stick=-1
  if($('thumb'))$('thumb').style.transform=''
 }
 ui.clearInput=()=>{
  keys.clear();center();attacking=-1
  if(ui.g)ui.g.held=false
 }
 const down=(k:string)=>Number(keys.has(k))
 const motion=(e:PointerEvent)=>{
  if(e.pointerId!==stick)return
  const r=$('joy').getBoundingClientRect()
  const dx=e.clientX-r.x-r.width/2,dy=e.clientY-r.y-r.height/2
  const d=Math.hypot(dx,dy),stretch=Math.max(1,d/(r.width*.32))
  x=d>6?dx/stretch:0;y=d>6?dy/stretch:0
  $('thumb').style.transform='translate('+x+'px,'+y+'px)'
 }
 document.addEventListener('pointerdown',e=>{
  if(ui.view!=='field'||e.button!==0)return
  const target=e.target as HTMLElement
  if(target.closest('#joy')){
   e.preventDefault()
   stick=e.pointerId
   $('joy').setPointerCapture(stick);motion(e)
  }else if(target.closest('#skill0')){
   attacking=e.pointerId;ui.g.held=true;ui.g.attack()
  }else if(target.closest('#field')){
   const p=ui.painter.hitPoint(e.clientX,e.clientY)
   ui.g.tap(p)
  }
 })
 document.addEventListener('pointermove',motion)
 const release=(e:PointerEvent)=>{
  if(e.pointerId===stick)center()
  if(e.pointerId===attacking){attacking=-1;ui.g.held=false}
 }
 document.addEventListener('pointerup',release);document.addEventListener('pointercancel',release)
 document.addEventListener('keydown',e=>{
  if(e.isComposing||e.altKey||e.ctrlKey||e.metaKey)return
  const k=e.code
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
  if(ui.view!=='field'&&chooseKey($('sheet'),e))return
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
  if(k==='Digit0'){e.preventDefault();if(!e.repeat)ui.handle('guide');return}
  if(!/^(Arrow|Key[WASDQEMNB]|Space|Enter|Digit[12345])/.test(k))return
  e.preventDefault()
  if(e.repeat)return
  keys.add(k)
  if(k==='Space')ui.g.attack()
  if(k==='KeyE'||k==='Enter')ui.handle('act')
  if(k==='KeyM')ui.handle('map')
  if(k==='KeyN')ui.handle('book')
  if(k==='KeyB')ui.handle('bag')
  if(k==='KeyQ')ui.handle('attack',4)
  if(k==='Digit5')ui.handle(ui.s.q>=40?'breeze':ui.s.q>=30?'surge':ui.s.q>=20?'kite':ui.s.q>=10?'letter':'power')
  else if(k.startsWith('Digit'))ui.handle('attack',Number(k.slice(-1)))
 })
 document.addEventListener('keyup',e=>keys.delete(e.code))
 const pause=()=>{
  ui.clearInput()
  if(ui.view==='sled')ui.pauseRide()
  if(ui.started)ui.save()
 }
 window.addEventListener('blur',pause)
 window.addEventListener('pagehide',pause)
 document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()})
 class Field extends Phaser.Scene{
  create(){
   const ctx=this.game.canvas.getContext('2d')!
   this.game.events.on(Phaser.Core.Events.POST_RENDER,()=>{
    if(!ui.started)return
    ctx.resetTransform()
    ui.painter.draw(ctx)
   })
  }
  update(time:number,delta:number){
   if(ui.view!=='field'||document.hidden)return
   const dx=x||down('KeyD')-down('KeyA')+down('ArrowRight')-down('ArrowLeft')
   const dy=y||down('KeyS')-down('KeyW')+down('ArrowDown')-down('ArrowUp')
   ui.g.held=attacking!==-1||keys.has('Space')
   ui.g.tick(clamp(delta/1000,0,.045),dx,dy)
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
  scale:{mode:Phaser.Scale.RESIZE},render:{pixelArt:true,roundPixels:true},
  input:{keyboard:false,mouse:false,touch:false,gamepad:false},
  audio:{noAudio:true},scene:Field
 })
}
launch().catch(error=>{console.error(error);$('sheet').textContent='모험을 여는 중 문제가 생겼어요. 새로고침해 주세요.'})
