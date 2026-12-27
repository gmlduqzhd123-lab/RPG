import {Adventure,upgrade} from './game'
import {catalog} from './data'
const key='urimal.v33.'+catalog.version, lastEdition='urimal.v32.'+catalog.version, beforeLast='urimal.v31.'+catalog.version, prior='urimal.v3.'+catalog.version, older='urimal.v2.'+catalog.version
export let copied=0
export let damaged=false
export type Settings={classic?:boolean,hideKeys?:boolean,practised?:boolean,arrows?:boolean,roomy?:boolean,trim?:boolean,calm?:boolean,large?:boolean,shortcut?:number,side?:boolean,audio:boolean,selected:number,last:number,open:boolean,shore:boolean,sky?:boolean,sea?:boolean,festival?:boolean,winter?:boolean}
export const settings:Settings={audio:false,selected:0,last:0,open:false,shore:false}
export const slots:(Adventure|null)[]=Array(18).fill(null)
let db:IDBDatabase|undefined
export let storing=true
function read(key:string){
 try{return JSON.parse(localStorage.getItem(key)||'null')}catch{return null}
}
export async function restore(){
 try{
  db=await new Promise<IDBDatabase>((resolve,reject)=>{
   const req=indexedDB.open('urimal-expedition',1)
   req.onupgradeneeded=()=>req.result.createObjectStore('records')
   req.onsuccess=()=>resolve(req.result)
   req.onerror=()=>reject(req.error)
   req.onblocked=()=>reject()
   setTimeout(()=>reject(),1500)
  })
 }catch{}
 // The old namespace is always read-only. A migrated empty slot stays empty.
 async function copies(name:string){
  let other:any
  if(db)try{
   other=await new Promise((resolve,reject)=>{
    const req=db!.transaction('records').objectStore('records').get(name)
    req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject()
   })
  }catch{}
  const disk=read(name)
  return [disk,other].filter(d=>Array.isArray(d?.slots)).sort((a,b)=>(b.time||0)-(a.time||0))
 }
 let records=await copies(key)
 const moving=!records.length
 if(moving){
  records=await copies(lastEdition)
  if(!records.length)records=await copies(beforeLast)
  if(!records.length)records=await copies(prior)
  if(!records.length)records=await copies(older)
 }
 if(!records.length)return
 const data=records[0]
 if(data.slots.length>slots.length)slots.length=Math.min(90,data.slots.length)
 for(let i=0;i<slots.length;i++){
  if(data.slots[i]==null){slots[i]=null;continue}
  for(const record of records){
   if(i>=18&&![0,1,2].includes(record.slots[i]?.job))continue
   try{slots[i]=upgrade(record.slots[i],i<18?i%3:record.slots[i]?.job)}catch{}
   if(slots[i])break
  }
  if(!slots[i])damaged=true
  if(moving&&slots[i])copied++
 }
 if([0,1,2].includes(data.settings?.selected))Object.assign(settings,data.settings)
 if(moving){
  settings.open=false
  if(copied||!damaged)save()
 }
}
export function save(landing?:{s:Adventure,x:number,y:number}){
 // Even if the window closes over a fence, resume on safe ground.
 const snapshot=landing?slots.map(a=>a===landing.s?{...a,x:landing.x,y:landing.y}:a):slots
 const data={slots:snapshot,settings,time:Date.now()}
 try{localStorage.setItem(key,JSON.stringify(data));storing=true}catch{storing=false}
 if(db)try{
  const t=db.transaction('records','readwrite')
  t.objectStore('records').put(data,key)
  t.oncomplete=()=>{storing=true}
 }catch{}
}
let context:AudioContext|undefined
export function playFX(type:string){
 if(!settings.audio)return
 try{
  const ctx=context??=new AudioContext()
  if(ctx.state==='suspended')ctx.resume().catch(()=>{})
  const time=ctx.currentTime
  const sound=ctx.createBufferSource()
  const seconds=type==='win'?.44:type==='swing'?.18:type==='hurt'?.24:.09
  const buf=ctx.createBuffer(1,Math.round(ctx.sampleRate*seconds),ctx.sampleRate)
  const data=buf.getChannelData(0)
  for(let i=0;i<data.length;i++)data[i]=(Math.random()*2-1)*Math.pow(1-i/data.length,1.8)
  const f=ctx.createBiquadFilter(),gain=ctx.createGain()
  f.type='bandpass';f.frequency.setValueAtTime(type==='hurt'?340:type==='swing'?1700:980,time)
  f.Q.value=type==='win'||type==='ping'?7:.9
  f.frequency.exponentialRampToValueAtTime(type==='win'||type==='ping'?6100:190,time+seconds)
  sound.buffer=buf;gain.gain.value=.2;sound.connect(f).connect(gain).connect(ctx.destination);sound.start()
 }catch{}
}
