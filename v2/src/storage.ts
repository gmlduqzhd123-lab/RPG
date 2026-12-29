import {edition} from './edition'
import type {Mix} from './sound'
import {Adventure,upgrade} from './game'
import {catalog} from './data'
const versionKey=(n:number)=>'urimal.v'+n+'.'+catalog.version
const key=versionKey(edition), previous='urimal.v41.'+catalog.version, prior40='urimal.v40.'+catalog.version, prior39='urimal.v39.'+catalog.version, prior38='urimal.v38.'+catalog.version, prev38='urimal.v37.'+catalog.version, prev37='urimal.v36.'+catalog.version, prev36='urimal.v35.'+catalog.version, prev35='urimal.v34.'+catalog.version, recent='urimal.v33.'+catalog.version, lastEdition='urimal.v32.'+catalog.version, beforeLast='urimal.v31.'+catalog.version, prior='urimal.v3.'+catalog.version, older='urimal.v2.'+catalog.version
export let copied=0
export let damaged=false
export type Settings={flatWorld?:boolean,flatVillage?:boolean,mix?:Mix,classic?:boolean,hideKeys?:boolean,practised?:boolean,arrows?:boolean,roomy?:boolean,trim?:boolean,calm?:boolean,large?:boolean,shortcut?:number,side?:boolean,audio:boolean,selected:number,last:number,open:boolean,shore:boolean,sky?:boolean,sea?:boolean,festival?:boolean,winter?:boolean}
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
  for(let n=edition-1;n>=42&&!records.length;n--)records=await copies(versionKey(n))
  if(!records.length)records=await copies(previous)
  if(!records.length)records=await copies(prior40)
  if(!records.length)records=await copies(prior39)
  if(!records.length)records=await copies(prior38)
  if(!records.length)records=await copies(prev38)
  if(!records.length)records=await copies(prev37)
  if(!records.length)records=await copies(prev36)
  if(!records.length)records=await copies(prev35)
  if(!records.length)records=await copies(recent)
  if(!records.length)records=await copies(lastEdition)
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

export {playFX} from './sound'
