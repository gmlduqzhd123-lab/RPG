import type {Adventure} from './game'
import {story,words,tasks} from './data'
export const chapters=['종달새 마을','달여울 고을','바람꽃 하늘섬','고래별 바다','도깨비 장터','눈꽃 산맥']
export const region=(s:Adventure)=>s.winter?5:s.festival?4:s.sea?3:s.sky?2:s.shore?1:0
export const gifts=['은방울','달빛 자개','제비깃','고래 조개','도깨비 탈','눈꽃 수정']
export const titles=['새싹 모험가','종소리 지킴이','달빛 뱃사공','하늘 길잡이','고래의 벗','장터의 별','봄을 부른 이']
export const steps=[10,50,100,200,300,500,700,1000]
export const growth=['첫 꽃','나비 떼','작은 연못','친구의 집','커다란 나무','무지개다리','별빛 폭포','황금빛 우리말 나무']
export type Plot={leaves?:number,uses?:Record<number,string>,front?:number[],first:Record<number,[number,number,number]>,again:number[],dye:number,treasures:number[],outfit:number,seed:number}
export const count=(s:Adventure)=>Object.keys(garden(s).first).length
export const cleared=(s:Adventure,i:number)=>Math.max(0,Math.min(10,s.q-i*10))*(region(s)<=i?1:0)
export const honours=(s:Adventure)=>chapters.map((_,i)=>i).filter(i=>cleared(s,i)===10)
export const title=(s:Adventure)=>titles[(honours(s).at(-1)??-1)+1]
export const list=(s:Adventure)=>{
 const a=garden(s),front=(a.front||[]).filter(id=>a.first[id])
 return [...front,...Object.keys(a.first).map(Number).filter(i=>!front.includes(i))]
}
export function plant(s:Adventure,no:number){
 const a=garden(s)
 if(!a.first[no])return
 a.front=[no,...(a.front||[]).filter(n=>n!==no)].slice(0,12)
}
export function seed(s:Adventure){
 const a=garden(s)
 const fresh=words.filter(w=>!a.first[w.no])
 if(!fresh.length)return 0
 const no=fresh[Math.floor(Math.random()*fresh.length)].no
 meet(s,no,5,-2,-1)
 plant(s,no)
 return no
}
// A distinct encounter, never a repaint of the same scene, counts as a repeat.
export function meet(s:Adventure,no:number,source=0,zone=s.zone,quest=s.q){
 if(!Number.isInteger(no)||!words[no-1])return
 const a=garden(s),t=a.first[no]
 if(!t){
  a.first[no]=[zone,quest,source]
  if(source===19||source===5||source===3)a.leaves=(a.leaves||0)+1
 }
 else if((t[0]!==zone||t[1]!==quest||t[2]!==source)&&!a.again.includes(no))a.again.push(no)
}
export function garden(s:Adventure):Plot{
 const old=s.garden
 if(old&&old.first&&Array.isArray(old.again)&&Array.isArray(old.treasures))return old
 const a=s.garden={first:{},again:[],dye:0,treasures:[],outfit:0,seed:0} as Plot
 // Do not award earlier chapters skipped on a direct start.
 for(let q=region(s)*10;q<s.q;q++)for(const i of story[q])meet(s,i+1,0,tasks[q].zone,q)
 for(const [index,ids] of [s.met,s.stamps,s.flakes].entries())
  for(const no of ids||[])if(!a.first[no])meet(s,no,6,15+index*5,-1)
 for(const id of new Set([...s.rewarded,...s.mastered,...s.mistakes]))if(!a.first[+id])meet(s,+id,7,-1,-1)
 return a
}

// 한 가지 행동을 여러 번 되풀이해도 다른 상황에서 써 보기 전에는 한 번으로 친다.
export function useWord(s:Adventure,no:number,scene:string,den?:{i:number,land:number}|'town'){
 const w=words[no-1]
 if(!w||!scene)return 0
 const uses=garden(s).uses??={}
 if(uses[no]===scene)return 0
 if(den==='town')meet(s,no,18,0,-1)
 else if(den)meet(s,no,11+den.i,den.land*5,-1)
 else meet(s,no,9)
 if(!uses[no]){uses[no]=scene;return 1}
 if(s.mastered.includes(w.id))return 0
 s.mastered.push(w.id)
 s.mistakes=s.mistakes.filter(id=>id!==w.id)
 const again=garden(s).again
 if(!again.includes(no))again.push(no)
 return 2
}
