import {Scene,Group,OrthographicCamera,HemisphereLight,DirectionalLight,WebGLRenderer} from 'three'
import {edition} from './edition'
import {settings} from './storage'
import {cast,need,source,model,landmarks} from './forms'
import {fittedPerson} from './rig50'
import {beast} from './beast50'
import {paint,freeMesh} from './carve'

const stills=new Map<string,HTMLCanvasElement>()
const stage=new Scene(),mat=paint()
const eye=new OrthographicCamera(-56,56,56,-56,1,900)
let lens:WebGLRenderer|undefined,off=false
function ready(){
 if(lens)return lens
 const c=document.createElement('canvas')
 if(!c.getContext('webgl2',{alpha:true,antialias:true})){off=true;return}
 const r=lens=new WebGLRenderer({canvas:c,alpha:true,antialias:true})
 c.addEventListener('webglcontextlost',()=>{off=true})
 r.setSize(240,240,false)
 const key=new DirectionalLight('#fff5e4',1.85)
 key.position.set(-.4,.7,1);stage.add(key,new HemisphereLight('#fff9f3','#ffe9e1',2.1))
 return r
}
export function portrait(k:string,n:number,f=0,dir=0,gear:number[]=[]){
 if(off||edition<50||typeof document==='undefined'||settings.flatWorld||n<0)return
 const id=[k,n,f,dir,gear].join('|')
 if(stills.has(id))return stills.get(id)
 const stand=new Group()
 const turn=[0,-1.25,Math.PI,1.25][dir]||0,step=f>=16?(f%16)/16:f/4
 const human=k==='hero'||k==='npc'&&n!==0,building=k==='den'
 try{
  if(human){
   if(k==='hero'&&!cast[n])return
   const v=fittedPerson(stand,mat,k==='hero'?n:0,k==='hero'?-1:n,gear)
   if(!v)return
   if(k==='npc')v.body.scale.multiplyScalar(1.18)
   v.update(0,0,turn,.38+step,step,f>=16||f>0&&f<4,.12,f===10,{strike:[6,7,8].includes(f)?.91:0,jump:f===14||f===15?.75:0,guard:f===13?1:0})
  }else if(building){
   const name=landmarks[n]
   need(name)
   const b=source(name)
   if(!b)return
   model(stand,name,89/Math.max(b.height,b.width)*b.height)
   stand.rotation.y=.42
  }else{
   const v=beast(stand,k,k==='mob'?77:80,k==='mob'?n:-1)
   if(!v)return
   v.tick(0,0,dir===1?-.75:dir===3?.75:.12,.21+step*.42,.52,.1,f===6?1:0,f===5?.12:0)
   v.root.position.y=3
   v.root.scale.setScalar(Math.min(1,101/(v.mesh.scale.x*(v.mesh.geometry.boundingBox!.max.x-v.mesh.geometry.boundingBox!.min.x))))
  }
  const r=ready()
  if(!r)return
  stage.add(stand);eye.position.set(0,building?223:148,340);eye.lookAt(0,53,0)
  r.render(stage,eye)
  const pic=document.createElement('canvas');pic.width=pic.height=240
  pic.getContext('2d')!.drawImage(r.domElement,0,0)
  if(stills.size>=128)stills.delete(stills.keys().next().value!)
  stills.set(id,pic)
  return pic
 }catch{off=true;return}
 finally{freeMesh(stand)}
}
