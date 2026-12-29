import {Group,Mesh} from 'three'
import {model,need,source} from './forms'
import {group,Carver,paint} from './carve'
import {mobs} from './data'

const lookup:Record<string,string>={
 cat:'mori',npc:'mori',owl:'owlet',turtle:'hatchling',winterDragon:'winter',frostOwl:'owlet',frostWolf:'cub',frostBear:'otter',king:'king',mask:'cub',boar:'otter',hare:'rabbit'
}
export const foeKey=(n:number)=>n===8?'gulp':n===19?'king':lookup[mobs[n].shape]||mobs[n].shape
const tints:Record<number,string>={0:'#96ffd3',2:'#ffc493',3:'#acd6ff',4:'#ecc7ff',5:'#ffaa67',6:'#a7a7ff',7:'#bdbaff',10:'#bbacdf',11:'#b4d888',12:'#8779d7',15:'#c5baba',16:'#b6a4ff',19:'#7b73e5',22:'#bfe6ff',23:'#7664be',28:'#ffcaa4',29:'#b1d4ff'}
const detail=paint()
function decorate(mesh:Mesh,k:string){
 const a=new Carver(),h=group(mesh)
 const gold='#ffbd2f',cream='#fffad3',dark='#482631'
 if(k==='boar'||k==='frostBear'){
  const boar=k==='boar'
  mesh.scale.x*=1.13;mesh.rotation.y=-.18
  for(const i of [-1,1]){
   a.ball(boar?'#713723':'#e0f5ff',i*.235,.871,.05,.107,.106,.083,1)
   if(boar)a.post(cream,i*.138,.547,.357,i*.18,.662,.417,.045,.001)
  }
  if(boar){
   a.ball('#ed8b7a',0,.63,.39,.142,.088,.08,1)
   for(const i of [-1,1])a.ball(dark,i*.058,.633,.458,.023,.037,.015,1)
  }
  a.ring(boar?'#e33639':'#458ff1',0,.45,.04,.236,.045,true);a.ball(gold,0,.42,.311,.061)
 }else if(k==='mask'||k==='frostWolf'){
  const masked=k==='mask'
  for(const i of [-1,1]){
   if(masked){
    a.ball(cream,.128*i,.637,.286,.178,.13,.08,1)
    a.ball(dark,.125*i,.648,.36,.05,.054,.02,1)
    a.post('#e53935',.154*i,.604,.362,.246*i,.645,.345,.013)
   }
   if(masked)a.post('#be3926',.15*i,.695,.355,.222*i,.73,.315,.015)
  }
  a.ball(masked?'#e84121':'#b4ffff',0,.75,.31,.039,.062,.041)
 }else if(k==='shadow'){
  a.ball('#423b65',0,.588,.212,.27,.14,.081,1)
  for(let i=-1;i<=1;i++)a.post(gold,.055*i,.541,.296,.055*i,.62,.295,.012)
 }else{h.removeFromParent();return}
 a.finish(h,detail)
}
const flaps=['bat','heron','owlet','bird','frost','ray']
export function beast(parent:Group,kind:string,height:number,n=-1){
 const k=kind==='mob'?foeKey(n):lookup[kind]||kind
 need(k)
 const src=source(k)
 if(!src)return
 const root=group(parent),pivot=group(root),isMob=kind==='mob',flap=flaps.includes(k)
 const mesh=model(pivot,k,height/(Math.max(1,src.width/src.height/(flap||k==='whale'?2:1.42))),kind.startsWith('frost')?'#c7e9ff':tints[n]||'#ffffff')!
 decorate(mesh,n===19?'shadow':kind)
 if(kind==='frostBear'||kind==='frostWolf')mesh.material.color.set('#dceaff')
 const tint=mesh.material.color.clone(),size=mesh.scale.y
 const floats=flap||['whale','puff','dragon','winter','puffer','octopus','hatchling'].includes(k)
 if(flap||k==='whale'||k==='mori'||k==='octopus')flex(mesh,k,src.width,src.height)
 let yaw=0,start=true
 return {root,mesh,tick(x:number,z:number,angle:number,t:number,travel:number,dt:number,wind=0,flash=0){
  const diff=angle-yaw
  yaw+=start||!t?diff:Math.atan2(Math.sin(diff),Math.cos(diff))*(1-Math.exp(-dt*12));start=false
  const beat=Math.sin(t*(isMob?6:13)),pulse=Math.sin(t*3.2),tense=wind?Math.min(1,wind*4):0
  const hop=floats?height*(.18+.069*pulse):Math.abs(beat)*travel*height*(k==='rabbit'?.28:.092)
  root.position.set(x,hop+.6,z);root.rotation.y=yaw
  const squash=1+beat*.027*travel+pulse*.018-tense*.13
  pivot.scale.set(1.5-.5*squash,squash,1.5-.5*squash)
  pivot.rotation.set(-.18+.05*pulse+.16*tense,.03*pulse,beat*.06*travel+flash*.33)
  mesh.material.color.copy(tint)
  mesh.material.emissive.setHex(flash>0?0xffdad2:tense?0x8f2b1b:kind.startsWith("frost")?0x334674:0)
  if(mesh.userData.flex)mesh.userData.flex.value=t
  mesh.position.y=-(src.geo.boundingBox?.min.y||0)*size
 }}
}
// Bend only the outer wing, fin, tentacle or tail vertices in local space.
function flex(mesh:Mesh,k:string,width:number,height:number){
 const clock=mesh.userData.flex={value:0}
 const mat=Array.isArray(mesh.material)?mesh.material[0]:mesh.material
 mat.customProgramCacheKey=()=>'flex-'+k
 mat.onBeforeCompile=shader=>{
  shader.uniforms.beatTime=clock
  const u='smoothstep('+(.17*width).toFixed(4)+','+(.47*width).toFixed(4)+',abs(position.x))'
  const code=k==='mori'?'transformed.x+=sin(beatTime*3.3)*smoothstep(.19,.34,-position.z)*.063;':
   k==='octopus'?'transformed.y+=sin(beatTime*5.+position.x*11.)*'+u+'*.075;':
   'transformed.y+=sin(beatTime*'+(k==='whale'||k==='ray'?'3.3':'10.')+')*'+u+'*'+(height*.123).toFixed(4)+';'
  shader.vertexShader='uniform float beatTime;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n'+code)
 }
}
