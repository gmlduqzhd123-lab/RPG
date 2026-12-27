import {Adventure,upgrade} from './game'
import {catalog} from './data'
const key='urimal.v2.'+catalog.version
export type Settings={audio:boolean,selected:number,last:number,open:boolean,shore:boolean,sky?:boolean,sea?:boolean,festival?:boolean,winter?:boolean}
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
 const disk=read(key)
 let local:any
 try{
  if(db)local=await new Promise((resolve,reject)=>{
   const req=db!.transaction('records').objectStore('records').get(key)
   req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject()
  })
 }catch{}
 const data=local?.time>(disk?.time||0)?local:disk
 if(!Array.isArray(data?.slots))return
 for(let i=0;i<slots.length;i++)slots[i]=upgrade(data.slots[i],i%3)
 if([0,1,2].includes(data.settings?.selected))Object.assign(settings,data.settings)
}
export function save(){
 const data={slots,settings,time:Date.now()}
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
