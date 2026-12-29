import type {Adventure,Expedition} from './game'
import {words} from './data'
import {count,garden,meet,plant,useWord,region} from './bloom'
import {dist,type Point} from './world'

export type Voices={choice:number,used:number,giant:number,wins:number,first?:number,fast?:number[]}
export const spells=[
 {no:527,name:'사뿐사뿐',line:'발소리를 숨겨요',say:'발소리를 죽이면 적이 나를 놓쳐요.',hue:'#90edca',time:6},
 {no:521,name:'폴짝폴짝',line:'두 번 뛰어 착지해요',say:'두 번 뛰고 내려와 가까운 적을 쳐요.',hue:'#ffd36a',time:1.2},
 {no:514,name:'쌩쌩',line:'바람처럼 달려요',say:'바람을 타고 먼 길도 빨리 달려가요.',hue:'#8de5ff',time:6},
 {no:528,name:'쿵쿵',line:'땅을 울려요',say:'땅을 울려 둘레의 적을 멈춰 세워요.',hue:'#ffad76',time:2},
 {no:516,name:'반짝반짝',line:'보물을 찾아요',say:'빛나는 길을 따라 상자나 말씨앗을 찾아요.',hue:'#fff18d',time:9},
 {no:522,name:'엉금엉금',line:'몸을 낮춰요',say:'몸을 낮춰 적의 공격을 피하고 낮은 울타리를 지나요.',hue:'#b4ee81',time:5},
 {no:519,name:'콸콸',line:'물줄기로 밀어요',say:'물살이 적을 밀고 날아오는 방울을 되쳐요.',hue:'#66deff',time:2.4},
 {no:544,name:'포근포근',line:'상처를 돌봐요',say:'따뜻한 빛이 체력을 채우고 나를 지켜요.',hue:'#ffb0c3',time:3},
 {no:541,name:'무럭무럭',line:'덩굴을 키워요',say:'쑥쑥 자라는 덩굴이 다가오는 적을 붙들어요.',hue:'#c2ee73',time:6}
]
export const milestones=[10,50,100,250,500,750,1000]
export const treeNames=['작은 씨앗','첫 새싹','꽃이 피는 나무','나비가 찾아오는 숲','친구들이 사는 숲','무지개 폭포','하늘에 닿은 나무','황금빛 우리말 왕국']
// Archive trees keep every previous branch. Words picked since 4.1 feed the first sprout, then need use.
export function sap(s:Adventure){
 const a=garden(s),n=count(s),leaves=Number.isInteger(a.leaves)?Math.min(n,Math.max(0,a.leaves!)):0
 return Math.min(n,Math.max(n-leaves,10+4*Object.keys(a.uses||{}).length+10*s.mastered.length))
}
export const treeLevel=(s:Adventure)=>{const points=sap(s);return milestones.filter(n=>points>=n).length}
export const titles=[
 ['새싹 전사','숲의 검사','강철 수호자','햇살 기사','별빛 기사','왕실 기사','왕국 수호 기사'],
 ['새싹 마법사','불꽃 술사','얼음 술사','번개 술사','하늘 술사','별빛 현자','대마법사'],
 ['새싹 치유사','풀잎 돌보미','꽃의 벗','숲의 지킴이','햇살의 벗','생명의 길잡이','생명의 수호자']
]
export const talents=['방패로 막은 뒤 땅을 울리면 더 힘차게 되받아쳐요.','얼어붙은 적에게 물을 뿜으면 번개가 내려쳐요.','포근포근 감싸면 친구도 힘을 보태 빛을 쏴요.']
export const laurel=(lv:number)=>Math.min(6,Math.floor(lv/10))
export const voices=(s:Adventure)=>s.voices??={choice:-1,used:0,giant:0,wins:0}
export function checkVoices(s:Adventure){
 const a=s.voices
 if(a===undefined)return s
 if(!a||typeof a!=='object'||Array.isArray(a)){delete s.voices;return s}
 const ok=(n:number,m:number)=>Number.isInteger(n)&&n>=0&&n<=m
 const v=s.voices={choice:ok(a.choice,8)?a.choice:-1,used:ok(a.used,511)?a.used:0,giant:ok(a.giant,3)?a.giant:0,wins:ok(a.wins,9999)?a.wins:0} as Voices
 if(Array.isArray(a.fast))v.fast=[...new Set(a.fast.filter(n=>ok(n,8)))].slice(0,3)
 if(ok(a.first!,1000)&&a.first)v.first=a.first
 return s
}
export function known(s:Adventure){return spells.filter((_,i)=>(s.voices?.used||0)&1<<i).length}
export const hint=(s:Adventure)=>s.q===2&&s.done.length===3?'양을 다 모았어요! 솔아에게 가요':s.q===4&&s.done.length===3?'널빤지를 다 모았어요! 다리로 가요':''
export function recommend(g:Expedition){
 const s=g.s
 if(s.hp<g.a.hp*.44)return 7
 if(g.inSea)return 6
 if(g.block>0)return 3
 if(s.job===1&&g.monsters.some(m=>m.hp>0&&m.ice&&m.ice>0))return 6
 if(g.bellStage===1)return 4
 if(hint(s))return 2
 if(s.q<10)return [0,2,0,1,5,4,2,3,4,1][s.q]
 if(g.nearest(144))return [3,6,8][s.job]
 return [4,2,5,8,1,0,7,3,6][(s.q+s.done.length)%9]
}
export const preferred=(g:Expedition)=>g.s.voices?.choice!=null&&g.s.voices.choice>=0?g.s.voices.choice:recommend(g)
export const stageGift=['새싹 등불','물결 등불','바람 등불','산호 등불','오색 등불','눈꽃 등불']
export const unlocked=(s:Adventure,i:number)=>i>=region(s)&&s.q>=(i+1)*10
export const victory=(s:Adventure)=>!!s.voices?.wins
export const wordResult=(s:Adventure,i:number,scene:string)=>{
 const v=voices(s)
 v.used|=1<<i
 return useWord(s,spells[i].no,scene)
}
// Each strength draws vocabulary from a relevant setting. Keep the separate mail review queue intact.
const pools=[
 [480,520,519,518,537,538,517,482,516,513,485,495,494,529,530,523,514,526,488,502],
 [553,532,521,528,529,530,531,552,524,495,542,498,551,511,540,541,490,546,557,549],
 [510,514,634,521,516,522,526,525,523,528,530,544,517,547,550,509,502,65,66,557]
]
export function localWord(s:Adventure,k:number){
 if(s.mail!=null&&words[s.mail])return s.mail
 const due=s.mistakes.map(id=>Number(id)-1).filter(i=>i!==s.lastMail&&words[i])
 if(due.length)return due[Math.floor(Math.random()*due.length)]
 const set=pools[k],prior=k===0?s.met:k===1?s.stamps:s.flakes
 const fresh=set.filter(n=>n!==1+(s.lastMail??-1)&&!prior?.includes(n)&&!s.mastered.includes(String(n)))
 const ids=fresh.length?fresh:set.filter(n=>n!==1+(s.lastMail??-1))
 return ids[Math.floor(Math.random()*ids.length)]-1
}
// A fruit opens a different entry. Looking at it is an encounter, never evidence of mastery.
export function fruit(s:Adventure){
 const v=voices(s),previous=v.first||0
 for(let i=1;i<=1000;i++){
  const no=((previous+137*i-1)%1000)+1
  if(s.garden?.first[no])continue
  meet(s,no,19,-2,-1);plant(s,no);v.first=no;return no
 }
 return 0
}
export function beacon(g:Expedition):Point|undefined{
 if(g.bellStage===1)return g.bellSpot
 const chests=g.world.props.filter(p=>p.kind==='chest'&&!g.s.opened.includes(p.n))
 return chests.sort((a,b)=>dist(a,g.s)-dist(b,g.s))[0]??(g.seedHere?g.bud:g.goal())
}
export class VoiceField{
 index=-1
 remaining=0
 wait=0
 since=0
 active(i:number){return this.remaining>0&&this.index===i}
 origin:Point={x:0,y:0}
 safe:Point={x:0,y:0}
 rebounding=false
 protected=0
 tick(dt:number){
  this.wait=Math.max(0,this.wait-dt)
  this.remaining=Math.max(0,this.remaining-dt)
  this.protected=Math.max(0,this.protected-dt)
  this.since+=dt
 }
}
export const challenge=[
 {i:1,call:'땅이 갈라져요!',tip:'폴짝폴짝 뛰어 돌물결을 넘어요.',scene:'돌물결 넘기'},
 {i:4,call:'이끼에 가려졌어요!',tip:'반짝반짝 밝혀 가슴의 별을 찾아요.',scene:'돌거인의 별 찾기'},
 {i:2,call:'바람이 불어요!',tip:'쌩쌩 달려 돌거인 가까이 가요.',scene:'맞바람 가르기'},
 {i:3,call:'가슴의 별이 보여요!',tip:'쿵쿵 북을 울려 잠든 소리를 깨워요.',scene:'돌거인의 북 울리기'}
]
export function finishBeat(s:Adventure,stage:number,skill:number){
 const v=voices(s)
 if(stage!==v.giant||!challenge[stage]||challenge[stage].i!==skill)return false
 wordResult(s,skill,challenge[stage].scene)
 v.giant++
 if(v.giant===challenge.length){
  v.giant=0
  if(!v.wins)s.gold+=80
  v.wins=Math.min(9999,v.wins+1)
 }
 return true
}
export const shortcuts=(s:Adventure)=>[...new Set([...(s.voices?.fast||[]),2,4,7])].slice(0,3)
export function favor(s:Adventure,i:number){
 if(Number.isInteger(i)&&spells[i])voices(s).fast=[i,...shortcuts(s).filter(n=>n!==i)].slice(0,3)
}
