import type {Adventure} from './game'
import {items,pets,tasks,words} from './data'
import {useWord} from './bloom'

export type Bond={hearts:number,played:number,stroke?:number,quest?:number}
export type Outfit={gear:number[],ties:number[]}
export type Company={
 bonds?:Record<number,Bond>,kept?:boolean,thanks?:{pet:number,hearts:number,at:number},
 ties?:number[],outfits?:(Outfit|null)[]
}

export const stages=['새 친구','단짝','둘도 없는 벗']
export const species=['고양이','토끼','새','수달','하늘다람쥐','거북','여우','부엉이']
export const stagesAt=(hearts:number)=>hearts>=5?2:hearts>=2?1:0
export const awake=(s:Adventure,i:number)=>Number.isInteger(i)&&!!pets[i]&&s.q>=pets[i].need
export const hearts=(s:Adventure,i=s.pet)=>s.bonds?.[i]?.hearts??0
export const rank=(s:Adventure,i=s.pet)=>stagesAt(hearts(s,i))
export const canStroke=(s:Adventure,i=s.pet)=>awake(s,i)&&s.bonds?.[i]?.stroke!==s.q
export const played=(s:Adventure,i:number,n:number)=>!!((s.bonds?.[i]?.played??0)&(1<<n))
export const strengths=[
 ['주위의 물건을 주워 줘요.','더 멀리 있는 물건도 주워 줘요.','아주 멀리 있는 물건까지 주워 줘요.'],
 ['달리기가 빨라지고 자주 공격해요.','더 빨리 달리고 더 자주 공격해요.','가장 빨리 달리고 더 자주 공격해요.'],
 ['5초마다 체력의 5%를 채워요.','4초마다 체력의 5%를 채워요.','3초마다 체력의 5%를 채워요.'],
 ['말로 도울 때 체력을 25% 채워요.','말로 도울 때 체력을 30% 채워요.','말로 도울 때 체력을 35% 채워요.'],
 ['7초마다 바람 방패를 펼쳐요.','6초마다 바람 방패를 펼쳐요.','5초마다 바람 방패를 펼쳐요.'],
 ['6초마다 물방울을 되치고 체력을 채워요.','5초마다 물방울을 되치고 체력을 채워요.','4초마다 물방울을 되치고 체력을 채워요.'],
 ['장터에서 놀이 점수를 10% 더 받아요.','장터에서 놀이 점수를 15% 더 받아요.','장터에서 놀이 점수를 20% 더 받아요.'],
 ['눈길에서 더 넓게 얼음을 깨요.','눈길에서 한층 넓게 얼음을 깨요.','눈길에서 가장 넓게 얼음을 깨요.']
]
export const picnics=[
 {no:521,name:'통나무 넘기',goal:3,action:'뛰어넘기',tip:'통나무가 노란 곳에 오면 뛰어요.'},
 {no:527,name:'나비와 숨바꼭질',goal:3,action:'살며시 걷기',tip:'나비가 눈을 감을 때 한 발씩 걸어요.'},
 {no:516,name:'별빛 모으기',goal:4,action:'별 잡기',tip:'빛나는 별 아래의 단추를 눌러요.'},
 {no:520,name:'개울 물장구',goal:6,action:'물장구치기',tip:'여섯 번 물을 튀겨 꽃을 피워요.'}
]
export const picnicWords=picnics.map(p=>words[p.no-1])
export function accompany(s:Adventure,i:number){
 if(!awake(s,i))return false
 s.pet=i;s.kept=true
 return true
}
// A heart belongs to one travelling companion, never to all unlocked animals.
export function befriend(s:Adventure,how:'stroke'|'quest'|'play',n=-1){
 const id=s.pet
 if(!awake(s,id)||how==='quest'&&(!tasks[s.q]||s.phase!=='word')||
    how==='play'&&(!Number.isInteger(n)||!picnics[n]))return false
 const b=((s.bonds??={})[id]??={hearts:0,played:0})
 if(how==='stroke'){
  if(b.stroke===s.q)return false
  b.stroke=s.q
 }else if(how==='quest'){
  if(b.quest===s.q)return false
  b.quest=s.q
 }else{
  if(played(s,id,n))return false
  b.played|=1<<n
  useWord(s,picnics[n].no,picnics[n].name)
 }
 if(b.hearts>=5)return false
 b.hearts++
 if(b.hearts===5)useWord(s,541,'친구 키우기')
 if(how==='quest')s.thanks={at:s.q+1,pet:id,hearts:b.hearts}
 return true
}
export const signs=[
 {no:622,ink:'#ffad86',icon:'sword',gift:'공격력 +2',full:'직업 재주 위력 +15%'},
 {no:618,ink:'#99e7b9',icon:'shield',gift:'최대 체력 +6',full:'받는 피해 −3'},
 {no:525,ink:'#9ddfff',icon:'bolt',gift:'이동 속도 +4',full:'구르기 기다림 1초 줄이기'}
]
export const emptyTies=()=>[-1,-1,-1,-1,-1]
const tieNumber=(v:number)=>Number.isInteger(v)&&v>=-1&&v<signs.length
export const validTies=(a:unknown):a is number[]=>Array.isArray(a)&&a.length===5&&a.every(tieNumber)
export function pattern(s:Adventure){
 const n=[0,0,0]
 if(s.ties)for(let k=0;k<5;k++){
  const number=s.ties[k]
  if(s.gear[k]>=0&&signs[number])n[number]++
 }
 return {n,full:n.findIndex(i=>i>=3)}
}
export function tie(s:Adventure,k:number,v:number){
 if(!Number.isInteger(k)||k<0||k>4||!tieNumber(v)||s.gear[k]<0||!s.inventory[s.gear[k]]||items[s.gear[k]]?.slot!==k)return false
 const arr=s.ties??=emptyTies()
 if(arr[k]===v)return false
 arr[k]=v;return true
}
export const wornSet=(s:Adventure):Outfit=>({gear:[...s.gear],ties:[...(s.ties??emptyTies())]})
export function validOutfit(s:Adventure,a?:Outfit|null):a is Outfit{
 return !!a&&Array.isArray(a.gear)&&a.gear.length===5&&validTies(a.ties)&&
 a.gear.every((id:number,k:number)=>id===-1||Number.isInteger(id)&&items[id]?.slot===k&&s.inventory[id]>0)
}
export function rememberOutfit(s:Adventure,n:number){
 if(n!==0&&n!==1)return false
 const o=wornSet(s)
 if(!validOutfit(s,o))return false
 ;(s.outfits??=[null,null])[n]=o
 return true
}
export function putOn(s:Adventure,n:number){
 if(n!==0&&n!==1)return false
 const a=s.outfits?.[n]
 if(!validOutfit(s,a))return false
 s.gear=a.gear.slice();s.ties=a.ties.slice()
 return true
}
// Discard only unreadable additions. Older saves do not acquire any new fields on load.
export function checkCompany(s:Adventure){
 if(s.kept!==undefined&&typeof s.kept!=='boolean')delete s.kept
 if(!validTies(s.ties))delete s.ties
 if(s.outfits!==undefined){
  if(!Array.isArray(s.outfits))delete s.outfits
  else s.outfits=s.outfits.slice(0,2).map(o=>validOutfit(s,o)?o:null)
 }
 if(s.bonds!==undefined){
  if(!s.bonds||Array.isArray(s.bonds)||typeof s.bonds!=='object')delete s.bonds
  else for(const [key,b] of Object.entries(s.bonds)){
   if(String(+key)!==key||!pets[+key]||!b||!Number.isInteger(b.hearts)||b.hearts<0||b.hearts>5||
    !Number.isInteger(b.played)||b.played<0||b.played>15)Reflect.deleteProperty(s.bonds,key)
  }
 }
 const t=s.thanks
 if(!t||!Number.isInteger(t.pet)||!pets[t.pet]||!Number.isInteger(t.hearts)||t.hearts<1||t.hearts>5||t.at!==s.q)delete s.thanks
 return s
}

// Time advances only while the play area is open. Missing a turn never takes a heart.
export class Picnic{
 score=0;time=0;cycle=0;rest=0;misses=0;hint=0;motion=0;lane=0
 constructor(public kind:number,public easy:boolean,public calm:boolean,public pet:number){
  this.lane=(pet+1)%3
 }
 get game(){return picnics[this.kind]}
 get won(){return this.score>=this.game.goal}
 get ready(){return !this.won&&this.rest<=0}
 get inside(){
  if(this.kind>=2||this.calm||this.misses>=2)return true
  return this.kind===0?this.cycle>=.45&&this.cycle<=.86:this.cycle>=.37&&this.cycle<.94
 }
 tick(dt:number){
  if(this.won)return
  dt=Math.max(0,Math.min(.1,dt))
  this.time+=dt;this.hint=Math.max(0,this.hint-dt);this.motion=Math.max(0,this.motion-dt)
  if(this.rest>0){this.rest=Math.max(0,this.rest-dt);return}
  if(this.misses>=2||this.calm)this.cycle=.64
  else this.cycle=(this.cycle+dt/(this.easy?3.5:2.6))%1
 }
 act(lane=-1){
  if(!this.ready)return 'wait'
  const ok=this.kind===2?lane===this.lane:this.inside
  if(!ok){
   this.misses++;this.hint=.82;this.rest=.19
   if(this.misses>=2)this.cycle=.64
   return 'miss'
  }
  this.hint=0;this.motion=.45;this.rest=this.kind===3?.14:.47
  this.cycle=0;this.misses=0;this.score++
  this.lane=(this.lane+1+(this.score+this.pet)%2)%3
  return this.won?'won':'hit'
 }
}
