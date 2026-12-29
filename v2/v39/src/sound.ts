import type {Expedition} from './game'
import {cue,wordCue,type Instrument} from './foley'

export const scales=['master','music','fx','nature','word'] as const
export type Channel=typeof scales[number]
export type Bus=Exclude<Channel,'master'>
export type Mix=Record<Channel,number>
export const profiles:Mix[]=[
 {master:80,music:15,fx:40,nature:10,word:70},
 {master:80,music:55,fx:80,nature:30,word:80}
]
export const tracks:Record<string,string>={
 dawn:'별빛을 따라',meadow:'종달새의 아침',river:'달빛 흐르는 여울',cloud:'구름 위의 날갯짓',
 sea:'고래가 들려준 노래',fair:'도깨비 한마당',snow:'눈꽃 너머의 봄',garden:'말꽃이 피어나는 날',
 end:'천 가지 말의 기적',fight:'안개를 헤치고',boss:'용기를 모아'
}
const music=['meadow','river','cloud','sea','fair','snow']
const nature=['leaf','brook','gust','tide','square','crystal']
type Preference={audio:boolean,mix?:Mix}
let pref:Preference={audio:false}
export function volumes(){
 if(!pref.mix)pref.mix={...profiles[1]}
 return pref.mix
}
export function setupSounds(settings:Preference){
 pref=settings
 const input=pref.mix
 pref.mix={...profiles[1]}
 for(const key of scales){
  const n=input?.[key]
  if(typeof n==='number'&&Number.isFinite(n))pref.mix[key]=Math.max(0,Math.min(100,Math.round(n)))
 }
 pref.audio=pref.audio===true
 const wake=()=>{if(pref.audio&&!document.hidden&&(away||ctx?.state!=='running')){away=false;unlock()}}
 for(const key of ['pointerdown','keydown','click'])document.addEventListener(key,wake,true)
 const pause=()=>{away=true;quiet()}
 const back=()=>{away=document.hidden;if(!away&&ctx&&pref.audio)unlock()}
 window.addEventListener('blur',pause);window.addEventListener('pagehide',pause)
 window.addEventListener('focus',back);window.addEventListener('pageshow',back)
 document.addEventListener('visibilitychange',()=>document.hidden?pause():back())
 // Each bundled file registers just once. Never fetch sound before the first gesture.
 Object.assign(globalThis,{urimalClip:(key:string,data:string)=>receivers.get(key)?.(data)})
}
let ctx:AudioContext|undefined,noise:AudioBuffer
let buses:Record<Channel,GainNode>,away=false
let duckUntil=0,soft=false,ducked=false,nextUpdate=0
let sampleSerial=0
let song='dawn',bed='',lastZone=-1,combatUntil=0,extraAt=0,heartAt=0,epoch=0
let battle='',scene='',visitor:Expedition|undefined
export const currentSong=()=>tracks[song]
const cache=new Map<string,AudioBuffer>()
const jobs=new Map<string,Promise<AudioBuffer>>()
const receivers=new Map<string,(data:string)=>void>()
const retry=new Map<string,number>()
const last=new Map<string,number>()
let celebration:AudioBufferSourceNode|undefined
const oneShots=new Map<AudioScheduledSourceNode,Bus>()
const loops:Partial<Record<'music'|'nature',{key:string,source:AudioBufferSourceNode,amp:GainNode}>>={}
const wanted={music:'',nature:''}
const ready=()=>!!ctx&&pref.audio&&!away&&!document.hidden&&volumes().master>0
const ramp=(n:GainNode,v:number,t=.035)=>n.gain.setTargetAtTime(v,ctx!.currentTime,t)
function mix(){
 if(!ctx)return
 const a=volumes()
 ducked=ctx.currentTime<duckUntil
 ramp(buses.master,ready()?a.master*.009:0,.012)
 ramp(buses.music,a.music*.008*(ducked?.2:soft?.46:1),.16)
 ramp(buses.nature,a.nature*.008*(soft||ducked?.36:1),.16)
 ramp(buses.fx,a.fx*.008*(ducked?.44:1))
 ramp(buses.word,a.word*.01)
}
function unlock(){
 if(away||!pref.audio||!volumes().master)return
 try{
  if(!ctx){
   const C=window.AudioContext||(window as any).webkitAudioContext
   if(!C)return
   const c:AudioContext=new C()
   const gain=()=>c.createGain()
   buses={master:gain(),fx:gain(),music:gain(),word:gain(),nature:gain()}
   for(const k of scales)if(k!=='master')buses[k].connect(buses.master)
   const peak=c.createDynamicsCompressor()
   peak.threshold.value=-10;peak.ratio.value=8;peak.attack.value=.003;peak.release.value=.16
   buses.master.gain.value=0;buses.master.connect(peak).connect(c.destination)
   noise=c.createBuffer(1,c.sampleRate*2,c.sampleRate)
   const data=noise.getChannelData(0)
   for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1
   ctx=c
  }
  if(ctx.state!=='running')void ctx.resume().catch(()=>{})
  applySounds()
 }catch{}
}
function quiet(){
 epoch++;last.clear();duckUntil=0
 if(!ctx)return
 for(const source of oneShots.keys())try{source.stop()}catch{}
 oneShots.clear()
 for(const key of ['music','nature'] as const){
  wanted[key]=''
  try{loops[key]?.source.stop()}catch{}
  delete loops[key]
 }
 buses.master.gain.cancelScheduledValues(ctx.currentTime)
 buses.master.gain.value=0
 void ctx.suspend().catch(()=>{})
}
function clip(key:string){
 const c=ctx!,existing=cache.get(key)
 if(existing)return Promise.resolve(existing)
 const pending=jobs.get(key)
 if(pending)return pending
 const promise=new Promise<AudioBuffer>((ok,no)=>{
  const tag=document.createElement('script')
  const clean=()=>{receivers.delete(key);clearTimeout(alarm);tag.remove()}
  const fail=()=>{clean();no(new Error('소리를 불러오지 못했어요.'))}
  const alarm=setTimeout(fail,20000)
  receivers.set(key,str=>{
   clean()
   try{
    const raw=atob(str),data=new Uint8Array(raw.length)
    for(let i=0;i<raw.length;i++)data[i]=raw.charCodeAt(i)
    c.decodeAudioData(data.buffer).then(ok,no)
   }catch{no()}
  })
  tag.onerror=fail;tag.src='./sounds/'+key+'.js';document.head.append(tag)
 }).then(buf=>{
  // Keep the two latest scores and only the most recent landscape in memory.
  const other=[...cache.keys()].filter(k=>tracks[key]?tracks[k]:nature.includes(key)&&nature.includes(k))
  while(other.length>=(tracks[key]?2:1))cache.delete(other.shift()!)
  cache.set(key,buf);return buf
 }).catch(reason=>{retry.set(key,Date.now()+20000);throw reason}).finally(()=>jobs.delete(key))
 jobs.set(key,promise)
 return promise
}
function layer(bus:'music'|'nature',key:string){
 if(wanted[bus]===key)return
 wanted[bus]=key
 const c=ctx!
 const old=loops[bus]
 if(old?.key===key)return
 const fade=()=>{
  if(old){
   ramp(old.amp,0,.29);old.source.stop(c.currentTime+1.8)
   delete loops[bus]
  }
 }
 if(!key){fade();return}
 const token=epoch
 clip(key).then(buf=>{
  if(wanted[bus]!==key||!ready()||token!==epoch||loops[bus]?.key===key)return
  fade()
  const source=c.createBufferSource(),amp=c.createGain()
  source.buffer=buf;source.loop=true;amp.gain.value=0
  source.connect(amp).connect(buses[bus]);source.start()
  ramp(amp,1,.38);loops[bus]={key,source,amp}
 }).catch(()=>{
  if(wanted[bus]===key&&token===epoch){fade();wanted[bus]=''}
 })
}
function arrange(){
 if(!ready())return
 const a=volumes()
 if((retry.get(song)||0)<Date.now())layer('music',a.music?song:'')
 if((retry.get(bed)||0)<Date.now())layer('nature',a.nature?bed:'')
}
export function applySounds(){
 if(!ready()){quiet();return}
 mix();arrange()
 const a=volumes()
 for(const k of ['rewards','foley'])if((k==='foley'?(a.fx||a.word||a.nature):a.fx)&&!cache.has(k)&&(retry.get(k)||0)<Date.now())void clip(k).catch(()=>{})
}
export function changeSounds(on:boolean,profile=-1){
 if(profile>=0)pref.mix={...profiles[profile]}
 pref.audio=on
 if(on){
  if(!volumes().master)volumes().master=profiles[1].master
  away=false;unlock()
 }else quiet()
}
export function updateVolume(key:Channel,n:number){
 volumes()[key]=Math.min(100,Math.max(0,n))
 if(pref.audio&&volumes().master)unlock()
 else applySounds()
}
export function soundScene(view:string,g?:Expedition){
 const t=performance.now()
 if(view===scene&&g===visitor&&t<nextUpdate)return
 nextUpdate=t+135
 const field=view==='field'&&!!g
 const area=!g?-1:view==='swim'?3:view==='contest'?4:view==='sled'?5:Math.floor(g.s.zone/5)
 const safe=['field','home','choose','sled','contest','swim','garden','ending','audio'].includes(view)
 if(lastZone!==area||g!==visitor){combatUntil=heartAt=0;battle='';extraAt=t+3000}
 if(g&&field){
  const boss=g.boss
  const rival=boss&&Math.hypot(g.s.x-boss.x,g.s.y-boss.y)<245
  if(rival||g.nearest(130)){
   const next=rival?'boss':'fight'
   if(next!==battle)playFX(rival?'challenge':'warning')
   battle=next;combatUntil=t+3200
  }
  if(t>combatUntil)battle=''
  if(t>heartAt&&g.s.hp<=g.a.hp*.23&&g.s.hp>0){playFX('heart');heartAt=t+4200}
 }else if(view!=='menu'&&view!=='audio'&&view!=='config')battle=''
 scene=view;visitor=g;lastZone=area
 const garden=view==='garden'
 song=view==='ending'?'end':garden?'garden':battle||music[area]||'dawn'
 bed=garden?'leaf':field||view==='swim'||view==='sled'||view==='contest'||view==='audio'&&g?nature[area]:''
 if(!ready())return
 if(soft!==!safe||ducked!==(ctx!.currentTime<duckUntil)){soft=!safe;mix()}
 arrange()
 if(bed&&t>extraAt&&!battle){
  extraAt=t+6000+Math.random()*7700
  playFX(['bird','drop','wing','bubble','stall','frost'][nature.indexOf(bed)],'nature')
 }
}
function lower(seconds:number){
 duckUntil=Math.max(duckUntil,ctx!.currentTime+seconds)
 if(!ducked)mix()
}
function voice(bus:Bus):Instrument{
 const c=ctx!,time=c.currentTime
 const bind=(s:AudioScheduledSourceNode)=>{
  oneShots.set(s,bus)
  s.onended=()=>{oneShots.delete(s);s.disconnect()}
 }
 return {
  sample(i,v,rate=1,delay=0){
   const buf=cache.get(i<12?'foley':'rewards')
   if(!buf)return
   const s=c.createBufferSource(),a=c.createGain()
   a.gain.value=v;s.buffer=buf;s.playbackRate.value=rate
   if(i>=12){
    if(celebration)try{celebration.stop()}catch{}
    celebration=s
   }
   s.connect(a).connect(buses[bus]);bind(s)
   s.start(time+delay,i<12?i:[0,2,5,8.5][i-12],i<12?.98:[1.87,2.98,3.42,4.49][i-12])
  },
  sweep(f,to,len,amp,offset=0,q=0,attack=.01){
   if(oneShots.size>46)return
   const t=time+offset,a=c.createGain()
   a.gain.setValueAtTime(0,t);a.gain.linearRampToValueAtTime(amp,t+Math.min(len*.4,attack))
   a.gain.exponentialRampToValueAtTime(.0001,t+len);a.connect(buses[bus])
   if(q){
    const s=c.createBufferSource(),filter=c.createBiquadFilter()
    s.buffer=noise;s.loop=true;filter.type='bandpass';filter.Q.value=q
    filter.frequency.setValueAtTime(f,t);filter.frequency.exponentialRampToValueAtTime(to,t+len)
    s.connect(filter).connect(a);bind(s);s.start(t,Math.random());s.stop(t+len+.01)
   }else{
    const s=c.createOscillator()
    s.frequency.setValueAtTime(f,t);s.frequency.exponentialRampToValueAtTime(to,t+len)
    s.connect(a);bind(s);s.start(t);s.stop(t+len+.01)
   }
  }
 }
}
export function playFX(type:string,bus:Bus='fx'){
 if(!ready()||!volumes()[bus])return
 const now=ctx!.currentTime
 const delay=type.startsWith('foot')?.195:type==='warning'?1.5:type==='hurt'?.25:type==='tap'?.075:type==='victory'?1.35:.11
 if(now-(last.get(type)??-9)<delay)return
 last.set(type,now)
 if(type==='chapter'||type==='level'||type==='quest'||type==='victory'){
  lower(type==='chapter'?4:type==='level'?2.9:type==='quest'?2.3:.85)
 }
 cue(voice(bus),type)
}
export const hasSound=(no:number)=>no>=511&&no<=560
export function listenWord(no:number){
 if(!hasSound(no)||!ready()||!volumes().word)return
 for(const [s,bus] of oneShots)if(bus==='word'){try{s.stop()}catch{};oneShots.delete(s)}
 const token=epoch,serial=++sampleSerial
 const speak=()=>{
  if(token!==epoch||serial!==sampleSerial||!ready()||!volumes().word)return
  lower(1.55)
  wordCue(voice('word'),no)
 }
 if(!cache.has('foley')&&jobs.has('foley'))void jobs.get('foley')!.then(speak,()=>{})
 else speak()
}
