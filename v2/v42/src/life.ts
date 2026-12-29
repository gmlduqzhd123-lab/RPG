import type {Adventure} from './game'
import {region,useWord} from './bloom'
import {basePlan,plans,townOf} from './town'
import {words,items} from './data'
import type {Point} from './world'

export type Life=Point&{
 dir:number,clock:number,edit?:boolean,residents:number,helped:number,used:number,nest:number,
 water:number,garden:number,well:boolean,rested:number,picked:number,fed:number,
 furniture:number[],rug:number,display:number,look:number,ride:number,visits:number
}
export const startLife=():Life=>({x:440,y:580,dir:2,clock:1,residents:0,helped:0,used:0,nest:0,
 water:0,garden:0,well:false,rested:-1,picked:-1,fed:-1,furniture:[1,5,3],rug:0,display:0,look:0,ride:0,visits:0})
export const life=(s:Adventure)=>s.life??={...startLife(),clock:s.town?.night?3:1}
export const seasons=['아침','한낮','노을','밤']
export const villageNames=['작은 터전','새싹 마을','정다운 마을','활기찬 마을','풍요로운 마을','아름다운 고을','별빛 고을','우리말 왕국']
export const gifts=['우체통','꽃길','나비 무리','오색 깃발','물레방아','돌다리','반딧불이','산마루 궁궐']
export const levels=[0,2,5,9,14,19,24,30]
export const people=[
 {at:1,id:1,name:'보리',invite:'모리를 찾아 줘서 고마워! 너희 마을에 이사 가서 새들과 놀고 싶어.',job:0,ask:'초가집에 이불을 펴 줄래?',reply:'포근포근한 이불이 꼭 구름 같아.'},
 {at:3,id:2,name:'솔아',invite:'양 세 마리를 찾아 줘서 고마워. 너희 마을에서 함께 양을 키워도 될까?',job:19,ask:'양 우리에 가서 풀을 줄래?',reply:'양들이 오물오물 정말 잘 먹네!'},
 {at:7,id:6,name:'바람',invite:'내가 바람을 불러올게. 함께 바람개비를 돌려 보자!',job:15,ask:'바람개비에 바람을 불어 줘.',reply:'살랑살랑 바람이 찾아왔네.'},
 {at:11,id:10,name:'여울',invite:'강을 건너 네 마을로 가고 싶어. 물고기랑 친구가 되어 볼까?',job:9,ask:'연못의 물고기를 불러 줘.',reply:'우리 친구들이 첨벙첨벙 헤엄치네!'},
 {at:21,id:16,name:'새하',invite:'하늘섬의 꽃씨를 가져왔어. 네 마을에도 꽃을 피워 보자.',job:7,ask:'꽃밭에 꽃을 피워 줘.',reply:'알록달록 꽃이 피니 향기가 가득해.'},
 {at:31,id:22,name:'윤슬',invite:'고래별 바다 이야기를 들려주고 싶어. 네 마을에 가도 될까?',job:10,ask:'돌우물에서 물 한 바가지를 길어 줘.',reply:'콸콸 흐르는 물소리가 참 시원해!'},
 {at:41,id:30,name:'다정',invite:'장터에서 맛본 떡이 생각나니? 너희 마을에서 같이 먹고 싶어.',job:8,ask:'정자에 앉아 내 이야기를 들어 줘.',reply:'도란도란 이야기를 나누니 즐겁다.'},
 {at:51,id:34,name:'겨울이',invite:'첫눈 마을에서 썰매를 가져왔어. 함께 놀자!',job:14,ask:'미끄럼틀에서 신나게 내려와 봐.',reply:'까르르 웃다 보니 여기가 내 집 같아!'}
]
const bit=(i:number)=>1<<i
export const total=(n:number)=>{let t=0;for(let j=n;j>0;j>>>=1)t+=j&1;return t}
export const eligible=(s:Adventure,i:number)=>!!people[i]&&people[i].at>region(s)*10&&people[i].at<=s.q
export const resident=(s:Adventure,i:number)=>!!((s.life?.residents||0)&bit(i))
export const letters=(s:Adventure)=>people.map((v,i)=>i).filter(i=>eligible(s,i)&&!resident(s,i))
export const settled=(s:Adventure)=>people.map((v,i)=>i).filter(i=>resident(s,i))
export const firstLetter=(s:Adventure)=>people.find(p=>p.at>Math.max(s.q,region(s)*10))
export const played=(s:Adventure,i:number)=>!!((s.life?.used||0)&bit(i))
export const points=(s:Adventure)=>{
 const v=life(s)
 return total(v.used)+2*total(v.residents)+2*total(v.helped)+Math.min(10,Math.max(0,s.q-region(s)*10))+
  (s.town?.festival?3:0)+(s.voices?.wins?1:0)+v.nest
}
export const grade=(s:Adventure)=>levels.filter(n=>n<=points(s)).length-1
export const goalName=(i:number)=>i===19?'양 우리':plans[i]?.name||'빈터'
export const birdWords=[527,541,521]
export const birdSteps=['사뿐사뿐 다가가기','무럭무럭 가지 키우기','폴짝폴짝 둥지로 가기']
export function recordVisit(s:Adventure,no:number,scene:string){
 const n=useWord(s,no,scene,'town')
 return n===2?'　✦ '+words[no-1].word+' 익힘!':''
}
export function welcome(s:Adventure,i:number){
 if(!Number.isInteger(i)||!eligible(s,i)||resident(s,i))return false
 life(s).residents|=bit(i);return true
}
function done(s:Adventure,id:number){
 const v=life(s)
 if(id<16)v.used|=bit(id)
 let text=''
 people.forEach((p,i)=>{
  if(p.job!==id||!resident(s,i)||v.helped&bit(i))return
  v.helped|=bit(i);text+='　'+p.name+'의 부탁을 이뤘어요! ★ 둘'
 })
 return text
}
export function nest(s:Adventure,step:number){
 const v=life(s)
 if(step!==v.nest||!birdSteps[step])return ''
 v.nest++
 const note=recordVisit(s,birdWords[step],birdSteps[step])
 return ['작은 새가 고개를 내밀어요.','가지가 둥지까지 자라요!','새가 둥지로 돌아갔어요!'][step]+note
}
export const actionNames=['이불 펴고 쉬기','옷 갈아입기','눈꽃 밝히기','과일과 간식 사기','열매 따기','꽃비 내리기','단풍 모으기','씨앗 심기','이야기 나누기','물고기 부르기','물 긷기','종 울리기','그네 타기','널뛰기','미끄럼틀 타기','바람 불기']
export const actions=[544,516,510,535,541,513,550,542,475,520,519,528,513,521,532,514]
export const notes=[
 '포근포근 이불을 덮고 푹 쉬었어요.','새 옷이 반짝반짝 빛나요!','흰 눈이 소복소복 쌓여요.','와작와작 싱싱한 과일이에요.',
 '무럭무럭 자란 나무에 사과가 열렸어요.','살랑살랑 꽃비가 내려요.','바스락바스락 낙엽을 주웠어요!','알록달록 꽃이 피었어요!',
 '도란도란 이야기를 나눠요.','물고기가 첨벙첨벙 뛰어올라요!','콸콸 솟는 물을 길었어요.','쿵쿵 종소리가 마을에 울려요.',
 '살랑살랑 바람에 그네가 흔들려요!','친구와 폴짝폴짝 뛰었어요!','까르르 웃음이 터졌어요!','쌩쌩 바람에 날개가 돌아요.'
]
export const atPlot=(s:Adventure,i:number)=>i>=0&&i<15&&townOf(s).plots[i]>=0?basePlan(townOf(s).plots[i]):-1
export function visit(s:Adventure,slot:number){
 const v=life(s),id=atPlot(s,slot)
 if(id<0)return ''
 v.visits=Math.min(99999,v.visits+1)
 return notes[id]+recordVisit(s,actions[id],plans[id].name+'에서 '+actionNames[id])+done(s,id)
}
export function feed(s:Adventure){
 const v=life(s)
 if(!resident(s,1))return ''
 v.fed=s.q
 return '오물오물 양들이 풀을 먹어요.'+recordVisit(s,536,'솔아의 양 돌보기')+done(s,19)
}
export function arrange(s:Adventure,item:number,pos:number){
 if(!Number.isInteger(item)||!Number.isInteger(pos)||item<0||item>2||pos<0||pos>5)return false
 const a=life(s).furniture,k=a.indexOf(pos)
 if(k>=0)a[k]=a[item]
 a[item]=pos;return true
}
export function sell(s:Adventure,id:number){
 if(!Number.isInteger(id)||id<25||id>29||!(s.inventory[id]>0))return false
 s.inventory[id]--;s.gold+=Math.floor(items[id].cost/2);return true
}
export function water(s:Adventure,slot:number){
 const v=life(s)
 if(atPlot(s,slot)!==7)return ''
 if(v.garden===0||v.garden===3){v.garden=1;return '흙을 살포시 덮었어요. 이제 물을 줘요.'}
 if(v.garden===1){
  const full=v.water>0
  if(full)v.water--
  v.garden=2;return (full?'콸콸 물을 넉넉히 줬어요.':'졸졸 작은 물길을 냈어요.')+recordVisit(s,full?519:518,'꽃밭 물주기')
 }
 v.garden=3;return visit(s,slot)
}
export function checkLife(s:Adventure){
 const a=s.life
 if(a===undefined)return s
 if(!a||typeof a!=='object'||Array.isArray(a)){delete s.life;return s}
 const v=s.life=startLife()
 const num=(n:number,m:number,def=0)=>Number.isInteger(n)&&n>=0&&n<=m?n:def
 v.dir=num(a.dir,3);v.clock=num(a.clock,3,1)
 v.x=num(Math.round(a.x),835,440);v.y=num(Math.round(a.y),620,580)
 if(v.x<45||v.y<176){v.x=440;v.y=580}
 if(a.edit&&s.town?.here)v.edit=true
 v.used=num(a.used,65535);v.nest=num(a.nest,3)
 for(let i=0;i<people.length;i++)if(eligible(s,i)&&(num(a.residents,255)&bit(i)))v.residents|=bit(i)
 v.helped=num(a.helped,255)&v.residents
 v.well=!!a.well;v.water=num(a.water,3);v.garden=num(a.garden,3)
 v.rug=num(a.rug,2);v.display=num(a.display,2);v.look=num(a.look,3);v.ride=num(a.ride,99999);v.visits=num(a.visits,99999)
 v.rested=num(a.rested,s.q,-1);v.picked=num(a.picked,s.q,-1);v.fed=num(a.fed,s.q,-1)
 if(Array.isArray(a.furniture)&&a.furniture.length===3&&new Set(a.furniture).size===3&&a.furniture.every(n=>num(n,5,-1)===n))v.furniture=[...a.furniture]
 return s
}
export const landW=880,landH=650,spawn={x:440,y:580}
export const landmarks=['편지함','새 둥지','마을 회관','양 우리']
export const spot=(i:number):Point=>i<15?{x:180+i%5*130,y:282+113*Math.floor(i/5)}:{x:[144,340,545,742][i-15],y:158}
export const door=(i:number):Point=>{const a=spot(i);return {x:a.x,y:a.y+28}}
export type PlotBlock=Point&{w:number,h:number}
export function blocks(s:Adventure){
 const a:PlotBlock[]=[]
 for(let i=0;i<15;i++){
  const id=atPlot(s,i)
  if(id>=0)a.push({...spot(i),w:id===10?32:42,h:id===7||id===9?23:35})
 }
 return a
}
export const open=(b:PlotBlock[],x:number,y:number)=>x>=51&&x<=829&&y>=176&&
 (y<=555||y<=620&&x>=394&&x<=486)&&!b.some(k=>Math.abs(x-k.x)<k.w&&y>k.y-k.h&&y<k.y+8)
export function place(s:Adventure){
 const v=life(s)
 if(!open(blocks(s),v.x,v.y))Object.assign(v,spawn)
 return v
}
// Walk on the same corridors with both the arrow keys and a chosen destination.
export function pathTo(b:PlotBlock[],a:Point,d:Point){
 const w=89,h=66
 const index=(p:Point)=>Math.round(p.y/10)*w+Math.round(p.x/10)
 const start=index(a),end=index(d),at=(i:number)=>({x:i%w*10,y:Math.floor(i/w)*10})
 const prev=new Int32Array(w*h);prev.fill(-1);prev[start]=start
 const q=[start];let pos=0,closest=start,best=Infinity
 while(pos<q.length){
  const n=q[pos++],p=at(n),dist=(p.x-d.x)**2+(p.y-d.y)**2
  if(dist<best){closest=n;best=dist}
  if(n===end)break
  for(const k of [n+1,n-1,n-w,n+w]){
   if(prev[k]!==-1)continue
   const z=at(k)
   if(!open(b,z.x,z.y))continue
   prev[k]=n;q.push(k)
  }
 }
 const out:Point[]=[]
 if(best<=64&&open(b,d.x,d.y))out.push({...d})
 for(let j=closest;j!==start;j=prev[j])out.push(at(j))
 return out.reverse()
}
