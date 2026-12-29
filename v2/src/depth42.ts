import {formRevision} from './forms'
import {BufferAttribute,BufferGeometry,Color,DirectionalLight,DoubleSide,Fog,Group,HemisphereLight,Mesh,MeshBasicMaterial,MeshLambertMaterial,OrthographicCamera,PlaneGeometry,Scene,SRGBColorSpace,TextureLoader,Vector3,WebGLRenderer} from 'three'
import {Carver,freeMesh,group,paint,tau} from './carve'
import {person,companion} from './cast42'
import {facility} from './lots42'
import {valley,landmark,canvasMap,giftsFor} from './valley42'
import hall from '../scene/hall.json'
import {caption,neighbor,friend,type WalkState} from './villageArt'
import {life,spot,grade,landW as W,landH as H,landmarks,people,settled,resident,letters} from './life'
import {basePlan,townOf,improved,plans} from './town'
import type {Adventure} from './game'
import {follow} from './motion'
import {ink,sheet,type Brush} from './ink'
import {calm} from './landscape'

const toArray=(b64:string)=>Uint8Array.from(atob(b64),c=>c.charCodeAt(0))
const direction=[0,-Math.PI/2,Math.PI,Math.PI/2]
const lerp=(a:number,b:number,n:number)=>a+(b-a)*n
const distance=(x:number,y:number)=>Math.hypot(x,y)
function council(parent:Group){
 // The original was exported privately from Tripo Studio. See tools/hall.mjs.
 const packed=new Int16Array(toArray(hall.xyzuv).buffer)
 const index=new Uint16Array(toArray(hall.index).buffer),n=packed.length/5
 const xyz=new Float32Array(n*3),uv=new Float32Array(n*2)
 for(let i=0;i<n;i++){
  for(let j=0;j<3;j++)xyz[i*3+j]=packed[i*5+j]/32000
  for(let j=0;j<2;j++)uv[i*2+j]=packed[i*5+3+j]/32000
 }
 const g=new BufferGeometry()
 g.setIndex(new BufferAttribute(index,1));g.setAttribute('position',new BufferAttribute(xyz,3))
 g.setAttribute('uv',new BufferAttribute(uv,2));g.computeVertexNormals()
 const map=new TextureLoader().load('data:image/jpeg;base64,'+hall.albedo)
 map.flipY=false;map.colorSpace=SRGBColorSpace;map.anisotropy=4
 const mat=new MeshLambertMaterial({map,side:DoubleSide})
 const mesh=new Mesh(g,mat)
 mesh.scale.setScalar(157);mesh.position.y=.5;parent.add(mesh)
 return mat
}

export class VillageDepth{
 readonly el=document.createElement('canvas')
 private view:WebGLRenderer
 private scene=new Scene()
 private main=group(this.scene)
 private camera=new OrthographicCamera(-480,480,355,-355,1,4000)
 private lamp=new DirectionalLight(0xfff1d6,2.04)
 private sky=new HemisphereLight(0xfff9ef,0xffd7bf,2.07)
 private stone=paint()
 private lake
 private townHall
 private ponds=new Map<number,Group[]>()
 private plots=new Map<number,ReturnType<typeof facility>&{value:number,birth:number}>()
 private residents=new Map<number,ReturnType<typeof person>>()
 private lead
 private cat
 private meadow
 private sheep=false
 private rewards?:ReturnType<typeof giftsFor>
 private level=-1
 private outfit=0
 private catX:number
 private catZ:number
 private bird
 private shade
 private shadowSheet=new PlaneGeometry(1,1)
 private shadowList:Mesh[]=[]
 private animation=0
 private dusk=-1
 private lastSeason=-1
 private fog=new Fog(0xc9f3ff,1630,2220)
 private dot=new Vector3()
 private frameSize=0
 private pointer=new Map<number,{x:number,y:number}>()
 private origin=0
 private span=0
 private dragged=false
 private ratio=1
 private target=1
 private angle=calm()?0:.36
 private bearing=0
 private preview?:ReturnType<typeof facility>
 private previewPaint=new MeshLambertMaterial({vertexColors:true,side:DoubleSide,transparent:true,opacity:.66})
 private lookX=440
 private lookZ=290
 private lastX?:number
 private lastZ=0
 private heading?:number
 private slow=0
 private scale=1
 private lost=false
 private picked=-1
 private focusSpot=-1
 private marks:{n:number,x:number,y:number,w:number,h:number}[]=[]
 constructor(private land:HTMLCanvasElement,private s:Adventure,private c:Brush,failed:()=>void){
  this.el.className='villageDepth';this.el.setAttribute('aria-hidden','true')
  this.view=new WebGLRenderer({canvas:this.el,antialias:true,alpha:false,powerPreference:'low-power'})
  this.el.addEventListener('webglcontextlost',e=>{e.preventDefault();if(!this.lost&&this.land.isConnected)failed()})
  this.scene.add(this.lamp,this.sky,this.lamp.target)
  this.scene.fog=this.fog;this.scene.background=new Color(0x9ce6f4)
  this.lamp.target.position.set(440,0,300)
  this.lake=valley(this.main,this.stone)
  const anchors=[15,16,17,18].map(i=>{
   const p=spot(i)
   return group(this.main,p.x,0,p.y-(i===17?56:36))
  })
  this.townHall=council(anchors[2])
  this.bird=landmark(anchors[1],this.stone,16,false)
  landmark(anchors[0],this.stone,15,false)
  this.meadow=anchors[3]
  this.sheep=resident(s,1)
  landmark(this.meadow,this.stone,18,this.sheep)
  const v=life(s)
  this.catX=v.x-37;this.catZ=v.y-9
  this.lead=person(this.main,this.stone,s.job,-1,[...s.gear,s.garden?.outfit||0])
  this.outfit=s.garden?.outfit||0
  this.cat=companion(this.main,this.stone,friend(s))
  const sm=sheet(96),ctx=sm.getContext('2d')!,g=ctx.createRadialGradient(48,48,3,48,48,48)
  g.addColorStop(0,'#ffffffd0');g.addColorStop(.48,'#ffffff93');g.addColorStop(1,'#ffffff00')
  ctx.fillStyle=g;ctx.fillRect(0,0,96,96)
  this.shade=new MeshBasicMaterial({map:canvasMap(sm),transparent:true,color:0x233626,depthWrite:false})
  this.sync(true)
  land.before(this.el)
  this.visible(true)
 }
 private shadow(x:number,z:number,w:number,d:number){
  const shadow=this.shadowList[this.picked]??new Mesh(this.shadowSheet,this.shade)
  if(!shadow.parent){this.shadowList.push(shadow);this.main.add(shadow);shadow.rotation.x=-Math.PI/2}
  shadow.position.set(x-3,.84,z+2);shadow.scale.set(w,d,1);shadow.visible=true
  this.picked++
 }
 private fitted=-1
 private sync(initial=false){
  if(this.fitted!==formRevision){
   if(this.fitted>=0){
    freeMesh(this.cat.root);this.cat=companion(this.main,this.stone,friend(this.s))
    this.outfit=-1
    this.residents.forEach(v=>freeMesh(v.body));this.residents.clear()
    this.plots.forEach(v=>freeMesh(v.base));this.plots.clear();this.ponds.clear()
    initial=true
   }
   this.fitted=formRevision
  }
  const {s}=this
  const level=grade(s),sheep=resident(s,1),outfit=s.garden?.outfit||0
  if(level!==this.level){
   this.level=level
   if(this.rewards)freeMesh(this.rewards.root)
   this.rewards=giftsFor(this.main,this.stone,level)
  }
  if(sheep!==this.sheep){
   this.sheep=sheep
   for(const part of [...this.meadow.children])freeMesh(part)
   landmark(this.meadow,this.stone,18,sheep)
  }
  if(this.outfit!==outfit){
   this.outfit=outfit;freeMesh(this.lead.body)
   this.lead=person(this.main,this.stone,s.job,-1,[...s.gear,outfit])
  }
  for(const [i,value] of townOf(s).plots.entries()){
   const old=this.plots.get(i)
   if((old?.value??-1)===value)continue
   if(old){freeMesh(old.base);this.plots.delete(i);this.ponds.delete(i)}
   if(value<0)continue
   const obj=facility(this.main,this.stone,basePlan(value),improved(value))
   const p=spot(i);obj.base.position.set(p.x,1,p.y-20)
   this.plots.set(i,{...obj,value,birth:initial||calm()?-9:this.animation})
   if(obj.id===9){
    this.ponds.set(i,[0,1].map(k=>{
     const fish=group(obj.base),a=new Carver(),color=k?'#ff7c3a':'#fff5c4'
     a.ball(color,0,6.66,0,5,1.84,2.94,1);a.cone(color,-5,6.85,0,3.58,.5,2,3);a.finish(fish,this.stone)
     return fish
    }))
   }
  }
  for(const j of settled(s)){
   if(!this.residents.has(j))this.residents.set(j,person(this.main,this.stone,0,people[j].id))
  }
 }
 visible(on:boolean){
  this.el.hidden=!on
  this.land.classList.toggle('overVillage',on)
  if(!on)this.cancel()
 }
 dispose(){
  if(this.lost)return
  this.lost=true;this.cancel();freeMesh(this.main)
  for(const m of [this.stone,this.previewPaint,this.lake.water,this.lake.grass,this.shade,this.townHall]){m.map?.dispose();m.dispose()}
  this.view.dispose();this.view.forceContextLoss()
  this.land.classList.remove('overVillage');this.el.remove()
 }
 get zoomed(){return this.target>1.15}
 magnify(next?:number){this.target=Math.max(.83,Math.min(2.24,next??(this.zoomed?1:1.9)))}
 wheel(d:number){this.magnify(this.target*Math.exp(-d*.0013))}
 rotate(dir:number){this.bearing+=dir*Math.PI/6}
 reset(){this.bearing=0;this.angle=Math.atan2(Math.sin(this.angle),Math.cos(this.angle));this.target=1}
 moveAxes(x:number,y:number){
  const c=Math.cos(this.angle),s=Math.sin(this.angle)
  return {x:x*c+y*s,y:-x*s+y*c}
 }
 cancel(){this.pointer.clear();this.dragged=false}
 private gap(){
  const [a,b]=Array.from(this.pointer.values())
  return a&&b?distance(a.x-b.x,a.y-b.y):0
 }
 down(e:PointerEvent){
  if(e.button!==0)return
  this.land.setPointerCapture(e.pointerId)
  if(!this.pointer.size){this.dragged=false;this.origin=e.clientX}
  this.pointer.set(e.pointerId,{x:e.clientX,y:e.clientY})
  if(this.pointer.size>1){this.dragged=true;this.span=this.gap()}
 }
 drag(e:PointerEvent){
  const last=this.pointer.get(e.pointerId)
  if(!last)return
  this.pointer.set(e.pointerId,{x:e.clientX,y:e.clientY})
  if(this.pointer.size>1){
   const gap=this.gap()
   if(this.span>5)this.magnify(this.target*gap/this.span)
   this.span=gap
  }else if(this.dragged||Math.abs(e.clientX-this.origin)>6){
   this.dragged=true
   this.angle-=(e.clientX-last.x)*Math.PI/this.land.clientWidth
   this.bearing=this.angle
  }
 }
 release(e:PointerEvent){this.pointer.delete(e.pointerId)}
 pick(u:number,v:number){
  if(this.dragged)return
  const x=u*W,y=v*H
  const found=this.marks.filter(p=>((x-p.x)/p.w)**2+((y-p.y)/p.h)**2<1)
   .sort((a,b)=>distance(a.x-x,a.y-y)-distance(b.x-x,b.y-y))[0]
  if(found)return {n:found.n,x,y}
  const right=(u-.5)*(this.camera.right-this.camera.left)
  const down=(v-.5)*(this.camera.top-this.camera.bottom)/Math.sin(this.elevation())
  const p=this.moveAxes(right,down)
  return {n:-1,x:this.lookX+p.x,y:this.lookZ+p.y}
 }
 private elevation(){return .802-(this.ratio-1)*.174}
 private screen(x:number,z:number,h=0){
  const p=this.dot.set(x,h,z).project(this.camera)
  return {x:(p.x+1)*W/2,y:(1-p.y)*H/2}
 }
 private weather(clock:number){
  if(this.lastSeason===clock)return
  this.lastSeason=clock
  const [sun,sky,ground,water,lawn,air]=[
   [0xffdfae,0xfffedc,0xffb17a,0x79d7d6,0xffefcf,0xffe2bc],
   [0xfff3d7,0xe1f5ff,0xffdab2,0x4ec9d9,0xffffff,0xafe2ef],
   [0xff945e,0xffceac,0xed84a1,0x699fce,0xffaf8a,0xffad98],
   [0x8abaff,0x708ad1,0x926fa7,0x244887,0x526490,0x222d61]
  ][clock]
  this.sky.color.setHex(sky);this.sky.groundColor.setHex(ground)
  this.lamp.color.setHex(sun);this.lamp.intensity=[2,2.11,2.27,1.29][clock]
  this.lamp.position.set(clock===2?1300:-160,clock===1?1130:715,720)
  this.lake.water.color.setHex(water);this.lake.grass.color.setHex(lawn)
  this.fog.color.setHex(air);this.dusk=clock===3?1:clock===2?.5:0
  this.shade.opacity=clock===3?.64:.54
 }
 draw(w:WalkState,dt:number,editor=-1,opening=-1,plan=-1){
  const {s,c,camera}=this,v=life(s),quiet=calm(),t=w.time
  if(this.lost)return
  this.sync()
  if(editor>=0&&!this.plots.has(editor)&&plan>=0){
   if(this.preview?.id!==plan){
    if(this.preview)freeMesh(this.preview.base)
    this.preview=facility(this.main,this.previewPaint,plan)
   }
   const p=spot(editor)
   this.preview.base.position.set(p.x,4+Math.sin(t*2.4)*1.6,p.y-20)
  }else if(this.preview){freeMesh(this.preview.base);this.preview=undefined}
  this.animation+=dt
  this.weather(v.clock)
  if(dt>.055)this.slow++
  else this.slow=Math.max(0,this.slow-1)
  if(this.slow>=16&&this.scale>.66){this.scale*=.81;this.slow=0}
  const width=Math.max(480,Math.round(this.scale*Math.min(1440,this.land.clientWidth*Math.min(2,window.devicePixelRatio*1.4))))
  if(width!==this.frameSize){this.view.setSize(width,Math.round(width*H/W),false);this.frameSize=width}
  const factor=quiet?1:follow(10,dt)
  const diff=this.bearing-this.angle
  this.angle+=quiet||Math.abs(diff)<.0002?diff:diff*follow(this.animation<.8?5:15,dt)
  this.ratio=lerp(this.ratio,this.target,factor)
  const zoom=Math.min(1,Math.max(0,(this.ratio-1)*1.6))
  const p=editor>=0?spot(editor):{x:v.x-58*Math.sin(this.angle),y:v.y-58*Math.cos(this.angle)}
  this.lookX=lerp(this.lookX,lerp(440,p.x,zoom),factor)
  this.lookZ=lerp(this.lookZ,lerp(290,p.y,zoom),factor)
  const tilt=this.elevation(),yaw=this.angle
  const half=(474+92*Math.abs(Math.sin(yaw*2)))/this.ratio
  camera.left=-half;camera.right=half;camera.top=half*H/W;camera.bottom=-camera.top
  camera.position.set(this.lookX+Math.sin(yaw)*Math.cos(tilt)*1560,1560*Math.sin(tilt),this.lookZ+Math.cos(yaw)*Math.cos(tilt)*1560)
  camera.lookAt(this.lookX,0,this.lookZ);camera.updateProjectionMatrix();camera.updateMatrixWorld()
  this.picked=0
  for(const x of [48,233,439,650,830])this.shadow(x,120,96,64)
  this.marks.length=0
  const sizes=W/(2*half)
  const hero=this.screen(v.x,v.y,45)
  const hover=Math.sin(t*2.4)
  this.bird.position.y=51+hover*2
  if(this.rewards)this.rewards.wheel.rotation.z=t*.73
  this.bird.rotation.y=.35*Math.sin(t*2.6)
  const empty=!townOf(s).plots.some(n=>n>=0)
  for(let i=0;i<19;i++){
   const a=spot(i),q=this.plots.get(i),z=a.y-(i===17?56:i>=15?36:20)
   if(i>=15||q||editor>=0||empty&&i===12){
    const pt=this.screen(a.x,z,i>=15?37:q?25:2)
    this.marks.push({n:i,...pt,w:sizes*(i>=15?68:57),h:sizes*(i>=15?61:41)})
   }
   if(i>=15||q)this.shadow(a.x,z,i>=15?166:114,i>=15?116:80)
   if(!q)continue
   const {base,roof,id,fan,birth}=q,elapsed=this.animation-birth
   const close=distance(hero.x-this.screen(a.x,z,41).x,hero.y-this.screen(a.x,z,41).y)<70*sizes
   const hidden=close&&Math.cos(yaw)*(z-v.y)+Math.sin(yaw)*(a.x-v.x)>0
   const h=hidden&&editor<0?.39:1
   base.scale.y=elapsed<.44?.08+.92*Math.sin(elapsed/.44*Math.PI/2):lerp(base.scale.y,h,factor)
   roof.position.y=opening===i?lerp(roof.position.y,55,factor):Math.max(0,.67-elapsed)*48
   if(id===12)fan.rotation.x=.44*Math.sin(t*2.2)
   if(id===13)fan.rotation.z=.24*Math.sin(t*2.3+.4)
   if(id===15)fan.rotation.z=-t*3.4
   this.ponds.get(i)?.forEach((fish,j)=>{
    const a=t*(j?.93:1.46)+j*Math.PI
    fish.position.set(Math.sin(a)*23,0,Math.cos(a)*15);fish.rotation.y=a
   })
  }
  const moving=w.moving&&!!t
  if(this.lastX!=null&&w.moving&&distance(v.x-this.lastX,v.y-this.lastZ)>.02){
   this.heading=Math.atan2(v.x-this.lastX,v.y-this.lastZ)
  }
  this.lastX=v.x;this.lastZ=v.y
  const dir=this.heading??(v.y>=575&&v.dir===2?0:direction[v.dir]??0)
  const bridge=v.y>574?Math.sin((v.y-574)*Math.PI/153)*7+1:0
  this.lead.update(v.x,v.y,dir,t,w.stride.phase,moving,dt,w.focus>=20&&!moving&&!!t)
  this.lead.body.position.y+=bridge
  this.shadow(v.x,v.y,75,48)
  this.shadowList[this.picked-1].position.y+=bridge+1
  for(const [i,person] of this.residents){
   const n=neighbor(i,t)
   person.update(n.x,n.y,n.dir===1?-1.57:1.57,t,(n.frame%16)/16,!!n.frame&&!!t,dt,w.focus===20+i&&!!t)
   this.shadow(n.x,n.y,55,34)
   const pos=this.screen(n.x,n.y,29)
   if(editor<0)this.marks.push({n:20+i,...pos,w:25*sizes,h:34*sizes})
  }
  const dx=v.x-this.catX,dz=v.y-this.catZ,d=distance(dx,dz)
  if(d>46){const m=follow(13,dt)*(d-46)/d;this.catX+=dx*m;this.catZ+=dz*m}
  if(this.catZ>571)this.catX=Math.min(474,Math.max(406,this.catX))
  const cat=this.cat
  cat.move(this.catX,this.catZ,d>48?Math.atan2(dx,dz):yaw+.24*Math.sin(t*1.5),t,d>48?1:0,dt)
  this.shadow(this.catX,this.catZ,45,30)
  if(this.catZ>574&&Math.abs(this.catX-440)<50){
   const h=Math.sin((this.catZ-574)*Math.PI/153)*7+1
   cat.root.position.y+=h;this.shadowList[this.picked-1].position.y+=h+1
  }
  for(let k=this.picked;k<this.shadowList.length;k++)this.shadowList[k].visible=false
  this.view.render(this.scene,this.camera)
  c.clearRect(0,0,W,H)
  const {oval,star}=ink(c)
  const night=this.dusk
  if(night){
   const glow=(x:number,z:number,h:number,r:number)=>{
    const p=this.screen(x,z,h)
    const g=c.createRadialGradient(p.x,p.y,1,p.x,p.y,r)
    g.addColorStop(0,'#fffbbb');g.addColorStop(.25,'#ffd051a1');g.addColorStop(1,'#ff982900')
    c.globalAlpha=night;oval(p.x,p.y,r,r,g);c.globalAlpha=1
   }
   for(const [x,z] of [[88,207],[792,204],[60,455],[817,443],[363,552],[517,552],[245,165],[647,166]])glow(x,z,43,24*sizes)
   for(const x of [493,597])glow(x,145,41,32*sizes)
   for(const [i,q] of this.plots)if(q.id<4)for(const j of [-26,26])glow(spot(i).x+j,spot(i).y+6,26,19*sizes)
   for(let i=0;i<(this.level>=6?26:0);i++){
    const p=this.screen(66+i*81%755+15*Math.sin(t+i),190+i*137%350,30+Math.sin(i*7+t)*20)
    star(p.x,p.y,2+Math.sin(i+t*3),'#fff78d','',4)
   }
  }
  if(this.level>=2&&this.dusk<1)for(let i=0;i<8;i++){
   const x=71+i*97+17*Math.sin(t+i),z=215+i*63%337+10*Math.cos(t*2+i)
   const p=this.screen(x,z,32+Math.sin(t*3+i)*5)
   for(const j of [-1,1])oval(p.x+j*3*sizes,p.y,3*sizes,(4+1.75*Math.cos(t*13))*sizes,['#ff86a2','#fff6db','#b196ff','#ffe023'][i%4],'#803d34',.64,j*.44)
  }
  // Landmarks and their click targets share the same camera projection.
  const labels:typeof this.marks=[]
  for(const m of this.marks){
   const i=m.n,selected=i===editor||editor<0&&(w.goal>=0?w.goal:w.focus)===i
   const start=empty&&i===12
   if(editor>=0&&i<15){
    const b=spot(i),p=this.screen(b.x,b.y-20,4)
    if(selected){
     const q=this.screen(b.x,b.y+18,2)
     p.y=q.y;p.x=q.x
    }
    oval(p.x,p.y,39*sizes,17*sizes,selected?'#fff69ccc':'#fff9db42',selected?'#ff9d16':'#ffffffb3',selected?4:2)
    caption(c,p.x,p.y,String(i+1),selected?'#ffe052':'#fffce7',this.land.clientWidth<480?23:17)
    labels.push({n:i,x:p.x,y:p.y,w:30,h:22})
   }else if(editor<0&&(i>=15&&i<19||start||selected)){
    const name=i>=20?people[i-20].name:i>=15?i===18&&!resident(s,1)?'꽃동산':landmarks[i-15]:start?'첫 집 짓기':plans[this.plots.get(i)?.id??0].name
    const hint=i===15&&letters(s).length>0
    const crowded=this.land.clientWidth<480
    const size=(start||selected?19:16)+(crowded?6:0)
    let y=m.y+(start&&editor<0?0:i>=15&&i<19?m.h*.61:-m.h-12)
    if(Math.abs(hero.x-m.x)<54+29*sizes&&Math.abs(hero.y-y)<24+44*sizes)y=hero.y-28-51*sizes
    if(m.x<15||m.x>W-15||y<(crowded?97:63)||y>H-18)continue
    const label=name+(hint?' ✉':'')
    caption(c,m.x,y,label,hint||start||selected?'#ffe46a':'#fffadf',size)
    labels.push({n:i,x:m.x,y,w:label.length*size*.55+11,h:size*.6+9})
    if(start||selected)star(m.x,y-28+hover*3,8,'#ffe450','#934725',4)

   }
  }
  this.marks.unshift(...labels)
  if(editor<0){
   const p=this.screen(v.x,v.y,98)
   if(p.y>54)star(p.x,p.y+hover*2,7,'#fff36e','#855a32',4)
  }
 }
}
