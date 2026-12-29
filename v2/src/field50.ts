import {DirectionalLight,Group,HemisphereLight,OrthographicCamera,Scene,WebGLRenderer} from 'three'
import {edition,since} from './edition'
import {settings} from './storage'
import {calm} from './landscape'
import {type Point,clamp,dist} from './world'
import {type Expedition,alive,level} from './game'
import {pets} from './data'
import {formRevision,landmarks,model,need} from './forms'
import {beast} from './beast50'
import {person,companion} from './cast42'
import {Carver,group,paint,tau,freeMesh} from './carve'
import {scenery,flowerBeds,crossing} from './sites50'
import {isKeeper} from './wind'
import {opponent} from './winter'
import {actors,stalls,match} from './folk'
import {blossom} from './lots42'

type C=CanvasRenderingContext2D
const tilt=.714
function glow(main:Group,mat:ReturnType<typeof paint>,i:number){
 const pivot=group(main),a=new Carver()
 const col=['#bfffea','#ffba5b','#e1fffa','#ffbe68','#ffff88','#c3fa66','#64ecff','#ffadc4','#7df593'][i]
 if(i===8){a.cone('#22884a',0,9,0,1.1,.6,18);blossom(a,0,20,0,'#fff3a9',5)}
 else if(i===2||i===5)a.post(col,0,1,0,0,4,15,2,.4)
 else if(i===3)a.cone(col,0,5,0,3,1,9,5)
 else if(i===7){a.ball(col,2,0,0,3,3,2,1);a.ball(col,-2,0,0,3,3,2,1);a.cone(col,0,-3,0,.4,4,5)}
 else if(i===4)for(let j=0;j<3;j++)a.box(col,0,0,0,1.4,12,1.7,false,j*Math.PI/3)
 else if(i===1)a.ring(col,0,0,0,4,.84,true)
 else a.ball(col,0,0,0,2.2,3.1,2.2,1)
 a.finish(pivot,mat)
 return pivot
}
type Site=NonNullable<ReturnType<typeof scenery>>
export class FieldDepth{
 private scene=new Scene()
 private mat=paint()
 private camera=new OrthographicCamera(-1,1,1,-1,1,3000)
 private main=group(this.scene)
 private view?:WebGLRenderer
 private broken=false
 private key=''
 private sites=new Map<string,Site>()
 private people=new Map<string,ReturnType<typeof person>>()
 private fauna=new Map<string,NonNullable<ReturnType<typeof beast>>>()
 private hero!:ReturnType<typeof person>
 private buddy?:ReturnType<typeof companion>
 private aura:Group[]=[]
 private prev=0
 private seenTime=-1
 private lastFrame=''
 private res=1
 private mslow=0
 private fx=-1
 private cx=0
 private cy=0
 private sin=0
 private cos=1
 private facing=0
 private last?:Point
 private touches=new Map<number,Point>()
 private dragged=false
 private initial=0
 private previous=0
 private startAngle=0
 private pinch=0
 private pinchScale=1
 active=false
 angle=0
 scale=1
 constructor(private g:Expedition){
  const sun=new DirectionalLight('#fff1da',1.89)
  sun.position.set(-.41,1,.65)
  this.scene.add(sun,new HemisphereLight('#fffaf0','#ffddce',2.1))
 }
 dispose(){this.clear();this.mat.dispose();this.view?.dispose();this.view?.forceContextLoss();this.broken=true}
 private clear(){
  for(const c of [...this.main.children])freeMesh(c)
  this.sites.clear();this.people.clear();this.fauna.clear();this.aura=[];this.fx=-1;this.last=undefined
  this.key='';this.lastFrame=''
 }
 cancelTouch(){this.touches.clear();this.dragged=false}
 reset(){this.angle=0;this.scale=1;this.touches.clear()}
 turn(d:number){this.angle+=d}
 zoom(d:number){this.scale=clamp(this.scale*d,.76,1.65)}
 press(e:PointerEvent){
  if(!this.active)return false
  this.touches.set(e.pointerId,{x:e.clientX,y:e.clientY})
  const [a,b]=this.touches.values()
  if(this.touches.size===1){
   this.initial=a.x;this.previous=a.y;this.startAngle=this.angle;this.dragged=false
  }else{
   this.dragged=true;this.pinch=dist(a,b);this.pinchScale=this.scale
  }
  return true
 }
 drag(e:PointerEvent){
  const a=this.touches.get(e.pointerId)
  if(!a)return
  a.x=e.clientX;a.y=e.clientY
  if(this.touches.size===2){
   const [u,v]=this.touches.values()
   if(this.pinch>8)this.scale=clamp(this.pinchScale*dist(u,v)/this.pinch,.76,1.65)
  }else if(Math.hypot(a.x-this.initial,a.y-this.previous)>7){
   this.dragged=true;this.angle=this.startAngle-(a.x-this.initial)*.006
  }
 }
 release(e:PointerEvent){
  if(!this.touches.has(e.pointerId))return false
  this.touches.delete(e.pointerId)
  const [p]=this.touches.values()
  if(p){this.initial=p.x;this.previous=p.y;this.startAngle=this.angle}
  return !this.dragged&&e.type==='pointerup'
 }
 update(){
  const on=edition>=since(this.g.zone)&&!settings.flatWorld&&!this.broken
  if(on&&!this.view){
   try{
    const canvas=document.createElement('canvas')
    if(!canvas.getContext('webgl2',{alpha:true,antialias:true,powerPreference:'low-power',preserveDrawingBuffer:true}))throw Error()
    this.view=new WebGLRenderer({canvas,alpha:true,antialias:true,preserveDrawingBuffer:true,powerPreference:'low-power'})
    canvas.addEventListener('webglcontextlost',()=>{this.broken=true})
   }catch{this.broken=true}
  }
  this.active=on&&!this.broken
  this.cos=Math.cos(this.active?this.angle:0);this.sin=Math.sin(this.active?this.angle:0)
  return this.active?this.scale:1
 }
 axes(x:number,y:number){return {x:x*this.cos+y*this.sin,y:y*this.cos-x*this.sin}}
 project(x:number,y:number){
  return {x:x*this.cos-y*this.sin,y:(x*this.sin+y*this.cos)*(this.active?tilt:1)}
 }
 hit(x:number,y:number){
  if(!this.active)return {x,y}
  let best=Infinity,point:Point|undefined
  for(const p of [...this.g.interactables(),...this.g.monsters.filter(alive)]){
   const d=this.project(x-p.x,y-p.y)
   const big='uid' in p&&(isKeeper(p.n)||p.n===8)
   const gap=Math.hypot(d.x,(d.y+(big?28:14))*.72)
   if(gap<best&&gap<(big?36:21)){point={x:p.x,y:p.y};best=gap}
  }
  return point||{x,y}
 }
 local(x:number,y:number){
  const d=this.axes(x,y/(this.active?tilt:1))
  return this.hit(this.cx+d.x,this.cy+d.y)
 }
 floor(c:C,x:number,y:number){
  this.cx=x;this.cy=y
  if(!this.active)return
  c.translate(x,y);c.scale(1,tilt);c.rotate(this.angle);c.translate(-x,-y)
 }
 face(c:C,x:number,y:number){
  if(!this.active)return
  c.translate(x,y);c.rotate(-this.angle);c.scale(1,1/tilt);c.translate(-x,-y)
 }
 has(id:string){return this.active&&(this.sites.has(id)||this.fauna.has(id)||this.people.has(id))}
 private populate(){
  const {g}=this,s=g.s,z=g.zone,chapter=Math.floor(z/5)
  this.clear()
  this.hero=person(this.main,this.mat,s.job,-1,[...s.gear,s.garden?.outfit||0,Math.floor(level(s)/10)])
  this.hero.body.scale.multiplyScalar(.672)
  this.buddy=s.pet>=0?companion(this.main,this.mat,pets[s.pet].key):undefined
  this.buddy?.root.scale.multiplyScalar(.77)
  this.facing=0
  const addAnimal=(id:string,k:string,h:number,n=-1)=>{
   const v=beast(this.main,k,h,n)
   if(v)this.fauna.set(id,v)
  }
  if(z===0)flowerBeds(this.main,this.mat,Math.floor(s.rewarded.length/10))
  crossing(this.main,this.mat,z,s.q)
  let hasBuilding=false
  for(const p of g.world.props){
   const {kind,n,key}=p
   if(kind==='npc'){
    if(n===0)addAnimal(key,'cat',38)
    else{
     const v=person(this.main,this.mat,0,n)
     v.body.scale.multiplyScalar(.653);this.people.set(key,v)
    }
   }else if(kind==='sled'&&opponent(n-50)>=0){
    addAnimal(key,['frostWolf','frostOwl','frostBear','winterDragon'][opponent(n-50)],58)
   }else if(kind==='stall'&&stalls[n-40]?.mode==='push'){
    addAnimal(key,actors[match(n-40)],54)
   }else{
    const a=scenery(this.main,this.mat,p,z,s.opened.includes(n))
    if(a)this.sites.set(key,a)
    if(['house','pavilion','conch','lodge','loom','storefront'].includes(kind))hasBuilding=true
   }
  }
  if(!hasBuilding&&z!==4){
   const k=landmarks[chapter];need(k)
   const rear=group(this.main,480,0,z>=10?127:92)
   model(rear,k,chapter===4?156:130,'#fff6f0',true)
  }
  if(z===4){
   for(const i of [-1,1])scenery(this.main,this.mat,{x:490+i*95,y:128,n:1,key:'geode',kind:'crystal',name:''},z,false)
  }
  for(const e of g.monsters)addAnimal('enemy'+e.uid,'mob',e.n===8?94:isKeeper(e.n)||e.n===27?82:43,e.n)
 }
 draw(c:C,w:number,h:number){
  if(!this.active||!this.view)return
  const {view,g,cx,cy}=this,s=g.s,t=calm()?0:g.clock,z=g.zone
  const dt=clamp(g.clock-this.prev,0,.1)
  this.prev=g.clock
  const key=[z,s.q,Math.floor(s.rewarded.length/10),s.job,s.gear,s.pet,s.garden?.outfit,s.opened,Math.floor(level(s)/10),formRevision,g.monsters.map(e=>e.uid+'-'+e.n)].join('|')
  if(key!==this.key){this.populate();this.key=key}
  const from=performance.now(),u=this.cos,v=this.sin,cam=this.camera
  const pw=Math.max(1,Math.round(c.canvas.width*this.res)),ph=Math.max(1,Math.round(c.canvas.height*this.res))
  const frame=[pw,ph,w,h,cx,cy,this.angle,s.phase,s.q,s.done,g.clock].join()
  const unchanged=this.lastFrame===frame&&this.seenTime===g.clock
  this.lastFrame=frame;this.seenTime=g.clock
  if(view.domElement.width!==pw||view.domElement.height!==ph)view.setSize(pw,ph,false)
  const reach=1200*Math.sqrt(1-tilt*tilt)
  cam.position.set(cx+v*reach,tilt*1200,cy+u*reach)
  cam.lookAt(cx,0,cy)
  cam.left=-w/2;cam.right=w/2;cam.top=h/2;cam.bottom=-h/2;cam.updateProjectionMatrix()
  const cast=(x:number,y:number,r:number,fade=.21)=>{
   c.save();c.translate(x+2,y+2);c.scale(r,r*.61)
   const gradient=c.createRadialGradient(0,0,0,0,0,1)
   gradient.addColorStop(0,'#172440');gradient.addColorStop(.65,'#1724409c');gradient.addColorStop(1,'#17244000')
   c.globalAlpha=fade;c.fillStyle=gradient;c.fillRect(-1,-1,2,2);c.restore()
  }
  const inFrame=(p:Point)=>{
   const d=this.project(p.x-cx,p.y-cy)
   return Math.abs(d.x)<w*.5+102&&d.y>-h*.5-90&&d.y<h*.5+162
  }
  for(const {p,base,w:radius,spin} of this.sites.values()){
   base.visible=g.visible(p)&&inFrame(p)
   if(!base.visible)continue
   if(p.kind==='ferry')base.position.y=1+Math.sin(t*2+p.n)*1.2
   if(p.kind==='bread'||p.kind==='sheep'){
    const a=g.pointOf(p);base.position.set(a.x,Math.abs(Math.sin(5*t+p.n))*3,a.y)
    base.rotation.y=this.angle+.32*Math.sin(t*2+p.n)
   }
   const {x,z}=base.position
   const gap=this.project(x-s.x,z-s.y)
   const hide=radius>=20&&gap.y>-8&&gap.y<radius*1.77+26&&Math.abs(gap.x)<radius+16
   base.scale.y+=( (hide?.18:1)-base.scale.y)*(calm()||!dt?1:1-Math.exp(-dt*17))
   if(spin)spin.rotation.z=.74+(s.q>6||s.q===6&&s.done.includes([1,0,2][p.n])?t*.9:0)
   cast(x,z,radius*1.32)
  }
  for(const p of g.world.props){
   const human=this.people.get(p.key),animal=this.fauna.get(p.key)
   if(!animal&&!human)continue
   const {x,y}=p,d=dist(s,p)
   const angle=d<72?Math.atan2(s.x-x,s.y-y):this.angle+Math.sin(p.n*4)*.35
   if(human){
    human.body.visible=g.visible(p)
    human.update(x,y,angle,t,0,false,dt,d<82&&!!t)
   }
   if(animal){
    animal.root.visible=g.visible(p)
    animal.tick(x,y,angle,t,.34,dt)
   }
   if(g.visible(p))cast(x,y,19,.37)
  }
  for(const e of g.monsters){
   const unit=this.fauna.get('enemy'+e.uid)
   if(!unit)continue
   unit.root.visible=alive(e)&&inFrame(e)
   if(!unit.root.visible)continue
   const toward=Math.atan2(s.x-e.x,s.y-e.y)-this.angle
   const shown=dist(e,s)>165?this.angle:this.angle+Math.atan2(Math.sin(toward),Math.cos(toward))*(e.wind?.87:.51)
   unit.tick(e.x,e.y,shown,t+e.hue,t?.7:0,dt,e.wind,e.flash)
   if(e.n===8&&g.mouthOpen)unit.root.scale.y=1.15
   else unit.root.scale.y=1
   cast(e.x,e.y,isKeeper(e.n)||e.n===8?39:19,.34)
  }
  if(this.buddy){
   const p=g.partner
   this.buddy.move(p.x,p.y,g.buddy.moving?Math.atan2(s.x-p.x,s.y-p.y):this.angle+.29,t,g.buddy.moving?1:0,dt)
   this.buddy.root.position.y+=g.leap.friend*1.33+Math.abs(Math.sin(g.petJoy*8))*6
   cast(p.x,p.y,11,.38)
  }
  const last=this.last
  if(last&&dist(last,s)>.01&&g.moving)this.facing=Math.atan2(s.x-last.x,s.y-last.y)
  else if(!last)this.facing=this.angle
  else if(!g.moving&&g.clock-g.attackAt>.65)this.facing=[0,-Math.PI/2,Math.PI,Math.PI/2][g.direction]
  this.last={x:s.x,y:s.y}
  const age=s.attackCount?g.clock-g.attackAt:9,strike=age>=0&&age<.33?Math.sin(Math.PI*age/.33):0
  if(strike)this.facing=Math.PI/2-g.attackAngle
  this.hero.update(s.x,s.y,this.facing,t,g.stride.phase,g.moving,dt,false,{
   jump:Math.min(1,g.leap.high/19),guard:g.block>0?1:0,strike,low:g.voice.active(5)||g.sneaking,
   swim:g.inSea,roll:g.roll&&!calm()?.18*Math.sin(tau*g.roll/.26):0
  })
  this.hero.body.position.y+=g.leap.high*1.35+(g.racing?16:0)
  cast(s.x,s.y,21-g.leap.high*.17,.42)
  const fx=edition>=50?Array.from({length:9},(_,i)=>i).find(i=>g.voice.active(i))??-1:-1
  if(fx!==this.fx){
   this.aura.forEach(freeMesh);this.fx=fx
   this.aura=fx<0?[]:Array.from({length:9},()=>glow(this.main,this.mat,fx))
  }
  this.aura.forEach((a,i)=>{
   const u=tau*i/9+t*(fx===8?0:1.2),phase=(t*1.4+i/9)%1
   const r=fx===3?22+phase*36:fx===8?37:22
   a.position.set(s.x+Math.sin(u)*r,fx===8?0:fx===6?Math.sin(phase*Math.PI)*60:fx===0||fx===3?3:phase*34,s.y+Math.cos(u)*r)
   a.rotation.y=u;a.scale.setScalar(.5+Math.sin(phase*Math.PI)*.68)
  })
  try{if(!unchanged)view.render(this.scene,cam);this.overlay(c,w,h)}catch{this.broken=true;this.active=false}
  if(performance.now()-from>32&&++this.mslow>18&&this.res>.66){this.res*=.85;this.mslow=0}
 }
 private overlay(c:C,w:number,h:number){
  c.save();this.face(c,this.cx,this.cy)
  c.drawImage(this.view!.domElement,this.cx-w/2,this.cy-h/2,w,h)
  c.restore()
 }
}
