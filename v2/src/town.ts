import type {Adventure} from './game'
import {region,useWord} from './bloom'
import {prizeCount} from './hollow'
import {pets} from './data'
import {awake} from './companions'

export const needs=['나무','돌','씨앗']
export const sets=['집','나무와 꽃','쉼터','놀이터']
export const starts=['햇살','달빛','별빛','바람꽃','노을','새싹','무지개','솔바람']
export const ends=['마을','고을','동산','골짜기']
export const siteName=(v:Town)=>starts[v.first]+' '+ends[v.last]
const design=(name:string,wood:number,stone:number,seed:number,no:number,say:string)=>({name,cost:[wood,stone,seed],no,say})
export const plans=[
 design('초가집',3,1,1,544,'짚으로 지붕을 얹으니 방이 포근포근해요.'),
 design('기와집',4,4,0,618,'기와를 얹어도 끄떡없어요. 기둥이 참 단단하다!'),
 design('눈꽃집',5,2,1,510,'지붕 위에 흰 눈이 소복이 쌓였어요.'),
 design('과일 가게',3,1,3,495,'아롱다롱 고운 과일을 한데 모았어요.'),
 design('느티나무',0,0,2,541,'어린 느티나무가 무럭무럭 자라요.'),
 design('벚나무',0,1,2,486,'봄바람에 벚꽃이 눈처럼 날려요.'),
 design('단풍나무',0,0,3,543,'울긋불긋 물든 잎을 주워 책에 꽂아요.'),
 design('꽃밭',1,0,1,542,'알록달록 꽃 사이로 나비가 찾아와요.'),
 design('정자',3,3,1,475,'시원한 그늘에 모여 도란도란 이야기해요.'),
 design('연못',0,3,2,518,'졸졸 흐르는 물이 연못에 모여요.'),
 design('돌우물',1,3,0,609,'우물 속이 다 보여요. 물이 참 맑다!'),
 design('종각',2,4,0,960,'종소리가 마을에 평화를 전해요.'),
 design('그네',2,1,0,489,'그네를 타고 산들바람을 맞아요.'),
 design('널뛰기판',3,1,0,521,'친구와 번갈아 폴짝폴짝 뛰어요.'),
 design('미끄럼틀',3,2,0,532,'미끄러져 내려오며 까르르 웃어요.'),
 design('바람개비',1,0,1,513,'살랑살랑 부는 바람에 날개가 돌아요.')
]
export type Town={
 first:number,last:number,night:boolean,plots:number[],collected:number[],picked:number,
 catches:number,festival:boolean,here?:boolean,guest:number
}
export const freshTown=():Town=>({first:0,last:0,night:false,plots:Array(15).fill(-1),collected:[0,0,0],picked:0,catches:0,festival:false,guest:-1})
export const townOf=(s:Adventure)=>s.town??=freshTown()
export const guests=(s:Adventure)=>pets.map((_,i)=>i).filter(i=>awake(s,i))
export const visitor=(s:Adventure)=>{
 const requested=s.town?.guest??-1
 return awake(s,requested)?requested:awake(s,s.pet)?s.pet:guests(s)[0]??-1
}
const valid=(n:number,length:number)=>Number.isInteger(n)&&n>=0&&n<length
export const basePlan=(id:number)=>id%plans.length
export const improved=(id:number)=>id>=plans.length
export const extra=[1,1,1]
export const costOf=(id:number)=>plans[basePlan(id)].cost.map((n,k)=>n+(improved(id)?extra[k]:0))
// Earlier saves have no town. Derive the adventure contribution instead of paying on every load.
export function supplies(s:Adventure){
 const q=Math.max(0,s.q-region(s)*10),chests=new Set(s.opened).size,jewels=prizeCount(s)
 const out=[10+2*q+chests+2*jewels,7+q+2*chests+2*jewels,7+q+chests+3*jewels]
 if(s.town){
  for(let k=0;k<3;k++)out[k]+=s.town.collected[k]+Math.floor(s.town.catches/3)
  for(const id of s.town.plots)if(id>=0)costOf(id).forEach((n,k)=>out[k]-=n)
 }
 return out
}
export const canPay=(s:Adventure,cost:number[])=>{
 const stock=supplies(s)
 return cost.every((n,k)=>n<=stock[k])
}
export function buildAt(s:Adventure,slot:number,id:number){
 const v=townOf(s)
 if(!valid(slot,15)||v.plots[slot]!==-1||!valid(id,plans.length)||!canPay(s,costOf(id)))return false
 v.plots[slot]=id
 useWord(s,plans[id].no,plans[id].name+' 놓기','town')
 return true
}
export function improve(s:Adventure,slot:number){
 const v=townOf(s)
 if(!valid(slot,15)||!valid(v.plots[slot],plans.length)||!canPay(s,extra))return false
 v.plots[slot]+=plans.length
 useWord(s,454,'함께 마을 가꾸기','town')
 return true
}
export function relocate(s:Adventure,from:number,to:number){
 const v=townOf(s)
 if(!valid(from,15)||!valid(to,15)||from===to||v.plots[from]<0)return false
 const old=v.plots[from]
 v.plots[from]=v.plots[to];v.plots[to]=old
 return true
}
export function removeAt(s:Adventure,n:number){
 const v=townOf(s)
 if(!valid(n,15)||v.plots[n]<0)return false
 v.plots[n]=-1
 return true
}
export const finds=[0,2,4,10,12,14]
export const gatherType=(slot:number)=>finds.indexOf(slot)%3
export function gather(s:Adventure,slot:number){
 const v=townOf(s),k=gatherType(slot)
 if(k<0||v.picked&1<<slot)return false
 v.picked|=1<<slot;v.collected[k]+=2
 return true
}
export const gathered=(v:Town)=>finds.filter(n=>v.picked&1<<n).length
export function refill(s:Adventure){
 const v=townOf(s)
 if(gathered(v)<finds.length)return false
 v.picked=0;return true
}
const rings=[6,3,12,9,1,13,2,5,14,8,0,11,4,7,10]
export const hoop=(v:Town)=>rings[v.catches%rings.length]
export function toss(s:Adventure,n:number){
 const v=townOf(s)
 if(n!==hoop(v))return false
 v.catches++
 if(v.catches%3===0)useWord(s,643,'친구와 공놀이','town')
 return true
}
export const wishes=['집 한 채 짓기','나무나 꽃 심기','놀이터 꾸미기','꽃고리에 공 세 번 넣기']
export function goals(v:Town){
 const has=(a:number,b:number)=>v.plots.some(x=>x>=0&&basePlan(x)>=a&&basePlan(x)<b)
 return [has(0,3),has(4,8),has(12,16),v.catches>=3]
}
export function celebrate(s:Adventure){
 const v=townOf(s)
 if(!v.festival&&(!goals(v).every(Boolean)||!s.life?.residents))return false
 v.festival=true;v.night=true;useWord(s,956,'마을 잔치','town')
 return true
}
export function checkTown(s:Adventure){
 const v=s.town
 if(v===undefined)return s
 if(!v||typeof v!=='object'||Array.isArray(v)){delete s.town;return s}
 const clean=s.town=freshTown()
 if(valid(v.first,starts.length))clean.first=v.first
 if(valid(v.last,ends.length))clean.last=v.last
 if(awake(s,v.guest))clean.guest=v.guest
 for(let k=0;k<3;k++)if(valid(v.collected?.[k],100000000))clean.collected[k]=v.collected[k]
 if(valid(v.catches,100000000))clean.catches=v.catches
 if(valid(v.picked,32768))for(const n of finds)clean.picked|=v.picked&1<<n
 clean.night=v.night===true;clean.festival=v.festival===true
 if(v.here===true&&s.phase==='field'&&s.hunt?.active===undefined)clean.here=true
 if(Array.isArray(v.plots))for(let n=0;n<15;n++){
  const id=v.plots[n]
  if(valid(id,plans.length*2)&&canPay(s,costOf(id)))clean.plots[n]=id
 }
 return s
}
