import type {Adventure} from './game'
import {useWord} from './bloom'

// Seven columns, five rows. Each special floor changes one step, never the field map.
export const dens=[
 {name:'반딧불 숲길',prize:'새싹 등불',tip:'반딧불 곁으로 가면 안개가 걷혀요.',land:0,
  rows:['..#..2.','.1..##.','##.#.3.','...#.#.','S.#...C'],
  ids:[550,557,516],lines:['바스락바스락, 낙엽 아래에서 불빛이 새어 나와요.','두리번두리번 둘러보니 숲 너머에 길이 보여요.','반짝반짝 빛나는 반딧불이 길을 밝혀요.']},
 {name:'달그림자 여울',prize:'이슬 방울',tip:'물 위의 발자국을 향해 가면 한 칸을 뛰어넘어요.',land:1,
  rows:['1.=..#C','.##.##.','..#.2=.','#=#.#.#','S.#..3.'],
  ids:[518,520,521],lines:['졸졸 흐르는 물에 달이 비쳐요.','첨벙첨벙, 물고기가 물 밖으로 뛰어올라요.','폴짝폴짝, 젖지 않고 여울을 건넜어요.']},
 {name:'구름다리 뜰',prize:'바람 깃털',tip:'화살표에 올라서면 바람이 밀어 줘요.',land:2,
  rows:['1.##.2.','.#.>>.#','.>.#..C','.#.#.v.','S..<<3.'],
  ids:[489,514,481],lines:['산들바람이 볼을 간질여요.','쌩쌩 부는 바람에 구름이 흩어져요.','구름 사이로 하얀 바람꽃이 피었어요.']},
 {name:'고래의 샘',prize:'일곱 빛 진주',tip:'소용돌이에 들어가면 건너편 샘으로 나와요.',land:3,
  rows:['..1#2..','.#.#.#.','P#.#.#P','.#.#.##','S..#3.C'],
  ids:[538,480,529],lines:['보글보글, 샘에서 물방울이 올라와요.','고래가 꼬리로 물보라를 일으켜요.','고래가 다가오자 가슴이 두근두근 뛰어요.']},
 {name:'도깨비 불빛 골목',prize:'도깨비불',tip:'빨간 등불을 켜면 끊어진 다리가 이어져요.',land:4,
  rows:['1..#..2','.#.#.#.','.L.D...','##.#.##','S..#3.C'],
  ids:[551,542,548],lines:['소곤소곤, 도깨비들이 다리의 비밀을 나눠요.','알록달록 등불이 골목을 환하게 밝혀요.','똑딱똑딱, 보물함 속에서 시계 소리가 들려요.']},
 {name:'달빛 얼음못',prize:'눈꽃별',tip:'얼음 위에서는 마른 땅이나 길 끝까지 미끄러져요.',land:5,
  rows:['1~~.~~2','~##~##~','..~3~~.','~##~##~','S~~.~~C'],
  ids:[510,517,527],lines:['흰 눈 위로 작은 발자국이 이어져요.','반들반들 윤이 나는 얼음에 얼굴이 비쳐요.','사뿐사뿐 눈을 밟으며 뭍에 올랐어요.']},
 {name:'새벽별 섬',prize:'해오름 왕관',tip:'등불로 다리를 잇고 소용돌이와 얼음길을 타요.',land:2,
  rows:['1~~.##2','.##v##.','P#L.D..','##.##.~','S..#P3C'],
  ids:[502,496,507],lines:['하늘 가득 잔별이 빛나요.','동쪽 하늘이 아침놀로 붉게 물들어요.','해오름을 알리는 종이 온 왕국에 울려요.']}
].map(d=>({...d,floor:d.rows.join(''),start:d.rows.join('').indexOf('S')}))

export type Camp={at:number,stars:number,lit:boolean,steps?:number}
export type Hunt={won:number,wear:number,camps:Record<number,Camp>,active?:number,best?:number[]}
export const freshCamp=(i:number):Camp=>({at:dens[i].start,stars:0,lit:false})
export const hasPrize=(s:Adventure,i:number)=>!!((s.hunt?.won??0)&1<<i)
export const availableDen=(s:Adventure,i:number)=>Number.isInteger(i)&&!!dens[i]&&(i===6?((s.hunt?.won??0)&63)===63:s.visited.some(z=>Math.floor(z/5)===i))
export const starCount=(n:number)=>(n&1)+(n>>1&1)+(n>>2&1)
export const prizeCount=(s:Adventure)=>dens.filter((_,i)=>hasPrize(s,i)).length
export const vectors=[-7,-1,1,7]
export const winds='^<>v'
const nearby=(at:number,d:number)=>{
 const n=at+vectors[d]
 return n>=0&&n<35&&Math.abs(n%7-at%7)<=1?n:-1
}
export function trailStep(i:number,c:Camp,d:number){
 if(!Number.isInteger(d)||d<0||d>3)return
 const {floor}=dens[i]
 const path:number[]=[]
 let at=c.at,way=d,kind='walk'
 for(let j=0;j<35;j++){
  const n=nearby(at,way),t=floor[n]
  if(!t||t==='#'||t==='D'&&!c.lit){
   if(path.length&&floor[at]==='~')break
   return
  }
  if(path.includes(n)||n===c.at)return
  at=n;path.push(at)
  if(t==='='){kind='hop';continue}
  if(winds.includes(t)){way=winds.indexOf(t);kind='wind';continue}
  if(t==='~'){kind='ice';continue}
  if(t==='P'){at=at===floor.indexOf('P')?floor.lastIndexOf('P'):floor.indexOf('P');path.push(at);kind='pool'}
  break
 }
 const tile=floor[at],lit=c.lit||tile==='L',k='123'.indexOf(tile)
 const stars=k<0?c.stars:c.stars|1<<k
 return {camp:{at,stars,lit},take:stars===c.stars?-1:k,light:lit&&!c.lit,win:stars===7&&tile==='C',path,kind}
}

// Planning uses exactly the movement rules above. Hints reveal only the next direction.
const stateId=(c:Camp)=>c.at+35*(c.stars+(c.lit?8:0))
export function nextTrail(i:number,c:Camp,target=-1){
 const q=[{c,first:-1}],seen=new Set([stateId(c)])
 for(let j=0;j<q.length;j++){
  const {c:from,first}=q[j]
  for(let d=0;d<4;d++){
   const a=trailStep(i,from,d)
   if(!a)continue
   const key=stateId(a.camp),start=first<0?d:first
   if(target<0?a.win:a.path.includes(target))return start
   if(a.win)continue
   if(!seen.has(key)){seen.add(key);q.push({c:a.camp,first:start})}
  }
 }
 return -1
}

export function checkHunt(s:Adventure){
 const h=s.hunt
 if(!h||!Number.isInteger(h.won)||h.won<0||h.won>127){delete s.hunt;return s}
 if((h.won&63)!==63)h.won&=63
 if(!Number.isInteger(h.wear)||!dens[h.wear]||!hasPrize(s,h.wear))h.wear=-1
 if(h.best!==undefined)h.best=dens.map((_,i)=>{
  const v=h.best?.[i]
  return v&&hasPrize(s,i)&&Number.isSafeInteger(v)&&v>0?v:0
 })
 const camps:Record<number,Camp>={}
 for(let i=0;i<dens.length;i++){
  const c=h.camps?.[i],t=c&&dens[i].floor[c.at]
  if(!availableDen(s,i)||!c||!Number.isInteger(c.at)||!t||'#=^<>v'.includes(t)||!Number.isInteger(c.stars)||c.stars<0||c.stars>7||
   typeof c.lit!=='boolean'||(t==='D'||t==='L')&&!c.lit||t==='C'&&c.stars===7||nextTrail(i,c)<0)continue
  camps[i]={at:c.at,stars:c.stars,lit:c.lit}
  if(c.steps&&Number.isSafeInteger(c.steps)&&c.steps>0)camps[i].steps=c.steps
 }
 h.camps=camps
 if(h.active!==undefined&&(!Number.isInteger(h.active)||!camps[h.active]||s.phase!=='field'))delete h.active
 return s
}
export function enterDen(s:Adventure,i:number){
 if(s.phase!=='field'||!availableDen(s,i))return
 const h:Hunt=s.hunt??={won:0,wear:-1,camps:{}}
 h.active=i
 return h.camps[i]??=freshCamp(i)
}
export function pinPrize(s:Adventure,i:number){
 if(!s.hunt||!Number.isInteger(i)||!dens[i]||!hasPrize(s,i))return false
 s.hunt.wear=s.hunt.wear===i?-1:i
 return true
}
export function walkDen(s:Adventure,i:number,d:number){
 const h=s.hunt
 if(!h||h.active!==i||!h.camps[i]||s.phase!=='field'||!availableDen(s,i))return
 const a=trailStep(i,h.camps[i],d)
 if(!a)return
 const steps=(h.camps[i].steps??0)+1
 h.camps[i]={...a.camp,steps}
 const den=dens[i]
 if(a.take>=0)useWord(s,den.ids[a.take],den.name,{i,land:den.land})
 let gold=0
 if(a.win){
  if(!hasPrize(s,i)){
   h.won|=1<<i;gold=i===6?100:30;s.gold+=gold
  }
  const best=h.best??=dens.map(()=>0)
  if(!best[i]||best[i]>steps)best[i]=steps
  delete h.camps[i];delete h.active
 }
 return {...a,camp:h.camps[i]??{...a.camp,steps},gold}
}
