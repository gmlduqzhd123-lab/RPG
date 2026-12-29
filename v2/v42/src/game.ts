import {advance,facing,follow,pace,slide,Stride} from './motion'
import {checkLife,type Life} from './life'
import {type Voices,VoiceField,spells,wordResult,checkVoices,localWord,preferred,laurel,treeLevel,hint,beacon} from './voice'
import {Town,checkTown} from './town'
import {Hunt,checkHunt} from './hollow'
import {Company,pattern,signs,befriend,rank,hearts,checkCompany,tie,putOn} from './companions'
import {Plot,garden,meet,useWord} from './bloom'
import {Track,newTrack,validTrack} from './coast'
import {winterWords,slopes,sceneIndex} from './winter'
import {stalls,tokens,phraseAt,badge} from './folk'
import {FairRecord,fresh} from './match'
import {deep,seaBoss,swimRace,raceTime,volley} from './deep'
import {isKeeper} from './wind'
import {keepers,sail} from './tide'
import {areas,minQuest,items,mobs,tasks,story,words,jobs,pets,kinds} from './data'
import {Leap} from './leap'
import {buds,walkable,dist,route,entry,worlds,home,Point,Prop,rand,clamp} from './world'
export type Phase='sled'|'fair'|'scene'|'field'|'word'|'prize'|'ending'
export type Adventure=Company&{
 life?:Life,voices?:Voices,town?:Town,hunt?:Hunt,
 assist?:boolean,priorAuto?:boolean,bell?:number, garden?:Plot,unread?:number[],airSeeds?:number[]
 winter?:boolean,flakes?:number[],track?:Track,records?:number[],lastHeat?:number,runPoints?:number,runGold?:number,paint?:number,
 festival?:boolean,stamps?:number[],charm?:number,booth?:FairRecord,scores?:number[],take?:number,cheer?:number,bonus?:number,
 highScore?:number,sea?:boolean,short?:boolean,met?:number[],rush?:number,trophies?:number[],returns?:number,
 sky?:boolean,thread?:{step:number,picks:number[],errors:number[],gaps:number[],show:boolean},shore?:boolean,rivalHP?:number,mail?:number,lastMail?:number,
 job:number,zone:number,x:number,y:number,hp:number,xp:number,gold:number,
 inventory:number[],gear:number[],pet:number,q:number,done:number[],opened:number[],visited:number[],
 phase:Phase,auto:boolean,easy:boolean,rewarded:string[],wordLog:Record<string,number>,mistakes:string[],mastered:string[],
 seen:number[],boost:number,lastSaved:number,loss:number,found:number[],attackCount:number
}
export function createSave(job:number):Adventure{
 const inventory=new Array(items.length).fill(0)
 inventory[0]=1;inventory[10]=1;inventory[25]=5;inventory[26]=2
 return {short:true,job,zone:0,...home,hp:jobs[job].hp,xp:0,gold:35,inventory,gear:[0,-1,10,-1,-1],pet:-1,q:0,done:[],opened:[],visited:[0],phase:'field',auto:false,easy:false,rewarded:[],wordLog:{},mistakes:[],mastered:[],seen:[],boost:0,lastSaved:0,loss:0,found:[0,10,25,26],attackCount:0}
}
export function newVoyage(job:number){
 const s=createSave(job)
 Object.assign(s,{shore:true,...entry(5),zone:5,q:10,visited:[0,5],xp:900,gold:98,pet:0})
 for(const n of [4,7,13,16,21,27])acquire(s,n)
 best(s);s.hp=attributes(s).hp
 return s
}
export function newFlight(job:number){
 const s=createSave(job)
 Object.assign(s,{sky:true,...entry(10),zone:10,q:20,visited:[0,5,10],xp:1900,gold:198,pet:3})
 for(const n of [35,36,37,38,39,27,28,29])acquire(s,n)
 best(s);s.hp=attributes(s).hp
 return s
}
export function newDive(job:number){
 const s=createSave(job)
 Object.assign(s,{sea:true,...entry(15),zone:15,q:30,visited:[0,5,10,15],xp:2900,gold:288,pet:4})
 for(const n of [45,46,47,48,49,27,28,29])acquire(s,n)
 best(s);s.hp=attributes(s).hp
 return s
}
export function newFestival(job:number){
 const s=createSave(job)
 Object.assign(s,{festival:true,...entry(20),zone:20,q:40,visited:[0,5,10,15,20],xp:3900,gold:380,pet:5})
 for(const n of [55,56,57,58,59,27,28,29])acquire(s,n)
 best(s);s.hp=attributes(s).hp
 return s
}
export function newWinter(job:number){
 const s=createSave(job)
 Object.assign(s,{winter:true,...entry(25),zone:25,q:50,visited:[0,5,10,15,20,25],xp:4900,gold:510,pet:6})
 for(const n of [65,66,67,68,69,27,28,29])acquire(s,n)
 best(s);s.hp=attributes(s).hp
 return s
}
export function upgrade(data:any,job:number):Adventure|null{
 if(Array.isArray(data?.inventory)&&[30,40,50,60].includes(data.inventory.length))data.inventory=data.inventory.concat(Array(items.length-data.inventory.length).fill(0))
 if(data?.phase==='sled'&&slopes[data.q-50]&&(!validTrack(data.track,data.q-50)||data.track.won!==data.done?.length)){
  const d=newTrack(data.q-50)
  d.won=Math.min(Array.isArray(data.done)?data.done.length:0,slopes[d.i].count-1)
  data.done=[]
  for(let n=0;n<d.won;n++)data.done.push(winterWords[d.i][sceneIndex(d.i,n)])
  data.track=d;data.phase='field'
 }
 if(!valid(data,job))return null
 return checkLife(checkVoices(checkTown(checkHunt(checkCompany(data)))))
}
export function valid(s:any,job:number):s is Adventure{
 return !!s&&s.job===job&&Number.isInteger(s.q)&&s.q>=0&&s.q<=tasks.length&&!!worlds[s.zone]&&Number.isFinite(s.x)&&Number.isFinite(s.y)&&Number.isFinite(s.hp)&&
 s.inventory?.length===items.length&&s.gear?.length===5&&s.gear.every((id:number,i:number)=>id===-1||items[id]?.slot===i)&&
 ['field','word','prize','ending','scene','fair','sled'].includes(s.phase)&&
  (s.phase!=='sled'||s.q>=50&&s.q<60&&validTrack(s.track,s.q-50)&&s.done?.length===s.track.won)&&
 (s.phase!=='fair'||s.q>=40&&s.q<50&&s.booth?.stage===s.q-40&&s.booth.wins>=0&&s.booth.wins<=stalls[s.q-40].count)&&
 (s.phase!=='scene'||!!sail(s.q)?.[s.done?.length])&&(s.phase!=='word'||s.q<10)&&Array.isArray(s.rewarded)&&Array.isArray(s.done)&&Array.isArray(s.seen)&&Array.isArray(s.mastered)&&Array.isArray(s.mistakes)&&Array.isArray(s.found)&&Array.isArray(s.visited)&&Array.isArray(s.opened)&&s.wordLog!=null
}
export const limit=(s:Adventure)=>s.q<10?10:s.q<20?20:s.q<30?30:s.q<40?40:s.q<50?50:60
export const level=(s:Adventure)=>Math.min(limit(s),1+Math.floor(s.xp/100))
export function attributes(s:Adventure){
 const [a,h,d,feet,bonus]=s.gear.map(id=>items[id]?.value||0),lv=level(s)-1,j=jobs[s.job]
 const {n,full}=pattern(s)
 return {hp:j.hp+lv*10+h+6*n[1],atk:j.atk+lv*2+a+(s.boost===s.q+1?6:0)+2*n[0],
  def:d+(full===1?3:0),speed:99+feet+(s.boost===s.q+1?20:0)+(s.pet===1?25+rank(s)*5:0)+4*n[2],
  special:1+(bonus+(full===0?15:0))*.01}
}
export function setTie(s:Adventure,k:number,v:number){
 if(!tie(s,k,v))return false
 s.hp=Math.min(s.hp,attributes(s).hp);return true
}
export function recall(s:Adventure,n:number){
 if(!putOn(s,n))return false
 s.hp=Math.min(s.hp,attributes(s).hp);return true
}
export function experience(s:Adventure,n:number){const lv=level(s);s.xp=Math.min((limit(s)-1)*100,s.xp+n);if(level(s)>lv)s.hp=attributes(s).hp}
export function acquire(s:Adventure,id:number,amount=1){
 if(!Number.isInteger(id)||!items[id]||!Number.isSafeInteger(amount)||amount<1)return
 if(items[id].slot!==5&&s.inventory[id]){s.gold+=Math.floor(items[id].cost/2);return}
 s.inventory[id]+=amount
 if(!s.found.includes(id)){s.found.push(id);(s.unread??=[]).push(id)}
}
export function wear(s:Adventure,id:number){
 if(!Number.isInteger(id)||!items[id]||!s.inventory[id]||items[id].slot===5)return
 if(items[id].slot===6){s.charm=s.charm===id?undefined:id;return}
 const k=items[id].slot
 s.gear[k]=s.gear[k]===id?-1:id
 s.hp=Math.min(s.hp,attributes(s).hp)
}
export function best(s:Adventure){
 for(let k=0;k<5;k++){
  const it=items.filter(i=>i.slot===k&&s.inventory[i.id]).at(-1)
  if(it&&s.gear[k]!==it.id)wear(s,it.id)
 }
}
export function buy(s:Adventure,id:number){
 const it=items[id]
 if(!it||it.slot===6||s.gold<it.cost||items[id].slot<5&&s.inventory[id])return false
 s.gold-=it.cost;acquire(s,id);return true
}
export const taskOf=(s:Adventure)=>tasks[s.q]
export function learn(s:Adventure,id:number,ok:boolean){
 meet(s,id+1,2)
 const w=words[id].id
 if(!ok){
  if(!s.mistakes.includes(w))s.mistakes.push(w)
  s.wordLog[w]=0;s.mastered=s.mastered.filter(v=>v!==w);return
 }
 if(!s.rewarded.includes(w)){
  s.rewarded.push(w);s.gold+=2
  if(s.rewarded.length%10===0){acquire(s,27);s.hp=attributes(s).hp}
 }
 s.wordLog[w]=(s.wordLog[w]||0)+1
 if(!s.mastered.includes(w))s.mastered.push(w)
 s.mistakes=s.mistakes.filter(v=>v!==w)
}
export function earn(s:Adventure){
 if(s.phase!=='word'||!taskOf(s))return
 const q=taskOf(s)
 s.thanks=undefined
 befriend(s,'quest')
 for(const i of story[s.q])meet(s,i+1,0,q.zone)
 acquire(s,q.reward);s.gold+=24+2*s.q
 const item=items[q.reward]
 if(item.slot<5&&q.reward>s.gear[item.slot])wear(s,q.reward)
 experience(s,100);s.hp=attributes(s).hp;s.q++
 if(s.q===1)s.pet=0
 if(!s.kept){
  if(s.q===13)s.pet=3
  if(s.q===22)s.pet=4
  if(s.q===33)s.pet=5
  if(s.q===48)s.pet=6
  if(s.q===52)s.pet=7
 }
 s.rush=undefined
 s.rivalHP=undefined;s.bell=undefined
 s.phase='prize';s.done=[];s.loss=0
}
type Enemy=Point&{ice?:number,origin:Point,uid:number,n:number,hp:number,wind:number,wait:number,target:Point,radius:number,dead:number,flash:number,phase:number,hue:number,summoned:boolean}
type Foam=Point&{source:Enemy,angle:number,speed:number,bend:number,delay:number,life:number,back:boolean}
type Ball=Point&{enemy:Enemy,damage:number,col:string,ttl:number,skill:boolean}
type Drop=Point&{amount:number,item:number,ttl:number}
export type Target=Point&{kind:string,n:number,name:string}
type Effect=Point&{kind:string,color:string,str:string,t:number,max:number,rad:number,angle:number}
export type Notice=(type:string,msg?:string,n?:number)=>void
export const alive=(e:Enemy)=>e.hp>0
export const hname=(e:Enemy)=>mobs[e.n].name
const near=(p:Point,arr:Target[])=>arr.slice().sort((a,b)=>dist(p,a)-dist(p,b))[0]
const enemyMark=(e:Enemy):Target=>({kind:'enemy',name:hname(e),n:e.uid,x:e.x,y:e.y})
export const danger=(n:number,phase:number)=>n===20?['ring','lane','cross','ring'][phase%4]:n===17?'ring':n===18?'lane':n===19?'cross':'spot'
export function threatened(shape:string,x:number,y:number,r:number){
 if(shape==='lane')return Math.abs(x)<r&&Math.abs(y)<138
 if(shape==='cross')return Math.abs(x)<r&&Math.abs(y)<118||Math.abs(y)<r&&Math.abs(x)<118
 const d=Math.hypot(x,y)
 return d<r&&(shape!=='ring'||d>r*.47)
}
export class Expedition {
 s:Adventure
 notify:Notice
 monsters:Enemy[]=[]
 foam:Foam[]=[]
 wave=0
 bounce=0
 surgeTime=0
 surgeWait=0
 balls:Ball[]=[]
 drops:Drop[]=[]
 effects:Effect[]=[]
 chain=0
 lastBlow=-3
 slow=0
 block=0
 clock=0
 seq=0
 cd=[0,0,0,0,0]
 walk:Point[]=[]
 tracking:Target|undefined
 following=false
 partner:Point={...home}
 invuln=0
 shine=0
 petTimer=0
 moving=false
 stride=new Stride()
 buddy=new Stride()
 buddyLeft=false
 direction=0
 attackAt=0
 attackAngle=0
 trail:Point[]=[]
 startled=0
 sneaking=false
 lastTarget:Enemy|undefined
 stopped=false
 held=false
 private guided=false
 private approach=0
 private comboUntil=0
 swings=0
 charge=0
 gardenLight?:Point&{until:number,next:number}
 private ringTime=0
 private ringing=false
 get bellStage(){return this.s.q===9&&this.zone===4&&!this.s.assist?this.s.bell||0:0}
 get mouthOpen(){return this.bellStage===2&&this.ringTime>0}
 get bellSpot():Target|undefined{
  const stage=this.bellStage,boss=this.boss
  if(!boss||!stage)return
  if(stage===1)return {kind:'bell',name:'소리 종 줍기',n:0,x:626,y:232}
  return {kind:'bell',name:this.mouthOpen?'지금 종 울리기':'입이 열리길 기다려요',n:1,x:boss.x,y:boss.y}
 }
 get bellHint(){
  return this.bellStage===1?'떨어진 종을 주워요':this.mouthOpen?'지금! 가까이에서 종을 울려요':this.bellStage===2?'빨간 원을 피해요 · 곧 입이 열려요':''
 }
 private apply(no:number,scene:string){
  if(this.guided)return
  const n=useWord(this.s,no,scene)
  if(!n)return
  const word=words[no-1].word
  if(!this.approach)this.float({x:this.s.x,y:this.s.y-27},(n===2?'익혔어요 · ':'')+word,n===2?'#ffdf67':'#abffe7')
  if(n===2)this.sound('plant')
  this.hear(no)
 }
 private useBell(){
  const s=this.s,m=this.boss
  if(!m||!this.bellStage||s.phase!=='field')return
  if(this.bellStage===1){
   s.bell=2;this.sound('coin');this.apply(557,'소리 종 찾기')
   this.invuln=1.6;this.ringTime=0
   m.wind=0;m.wait=.25
   this.msg('꿀꺽이가 뛰어내리면 입을 벌려요. 곁에서 종을 울려요!')
   this.mark();return
  }
  if(!this.mouthOpen){this.msg('쿵! 뛰어내릴 때까지 기다려요.');return}
  this.apply(967,'종 울리기');this.sound('ring')
  this.effect('ring',m.x,m.y-18,'#ffe377','',146,1.1)
  this.ringing=true
  this.hit(m,m.hp)
  this.ringing=false
 }
 voice=new VoiceField()
 get returning(){return this.voice.protected>0&&!!hint(this.s)&&this.zone===this.task?.zone}
 get reading(){return this.voice.protected>0}
 get suggested(){return preferred(this)}
 get safeGround(){return this.voice.active(5)?this.voice.safe:this.leap.last}
 private pulse(i:number,range:number,power:number){
  const s=this.s,v=this.voice,color=spells[i].hue,a=this.a
  const parry=s.job===0&&this.block>0&&i===3
  this.effect('ring',s.x,s.y-3,color,'',range,.46)
  this.effect('burst',s.x,s.y-5,color,'',range*.8,.51)
  for(const m of this.monsters.slice()){
   if(this.stopped||s.phase!=='field')break
   if(!alive(m)||dist(s,m)>range)continue
   const normal=m.n!==8&&!isKeeper(m.n)&&m.n<24
   const storm=i===6&&s.job===1&&(m.ice??0)>0
   if(i===3&&normal){m.wind=0;m.wait=.7;m.ice=1.6}
   if(i===6){
    const angle=Math.atan2(m.y-s.y,m.x-s.x)
    this.effect('arc',s.x,s.y-14,color,'',dist(s,m),.43,angle)
    if(normal)for(let r=0;r<16;r++)this.move(m,Math.cos(angle)*2.5,Math.sin(angle)*2.5)
    if(storm){
     this.effect('arc',m.x,m.y-102,'#ffe569','',95,.5,Math.PI/2)
     this.float(m,'번개!','#fff69c');this.sound('meteor')
    }
   }
   this.hit(m,Math.ceil(a.atk*(power+(storm?1.6:0)+(parry?1.2:0))*(1+laurel(level(s))*.06)))
  }
  if(parry)this.float(s,'방패 울림!',color)
 }
 perform(i=this.suggested){
  const v=this.voice,s=this.s,p=spells[i]
  if(!Number.isInteger(i)||!p||v.wait>0||this.stopped||s.phase!=='field'||this.roll>0)return false
  if(v.active(5)&&!walkable(s.zone,s.x,s.y,s.q)){this.msg('울타리를 지나서 써요.');return false}
  if(i===1&&(!this.leap.ready||!this.jump()))return false
  if(i===5&&this.leap.up)return false
  if(i===4&&!beacon(this)){this.msg('이곳의 보물을 다 찾았어요.');return false}
  const mori=i===0&&s.q===0&&this.adjacent()?.kind==='npc'&&this.adjacent()?.n===0
  const n=wordResult(s,i,[mori?'모리에게 다가가기':'기척 숨기기','두 번 뛰어 착지하기','바람길 달리기','땅 울리기','빛으로 찾기','몸 낮추기','물줄기 뿜기','온기로 감싸기','덩굴 키우기'][i])
  const strong=s.mastered.includes(String(p.no))
  v.index=i;v.since=0;v.remaining=p.time
  v.origin={x:s.x,y:s.y};v.safe={...v.origin};v.rebounding=i===1
  v.wait=Math.max(2.5,6-treeLevel(s)*.32-(strong?.8:0))
  const extra=laurel(level(s))
  this.sound(['soft','jump','wing','spin','coin','soft','splash','heal','plant'][i]);this.hear(p.no)
  this.effect('burst',s.x,s.y-8,p.hue,'',38,.38)
  this.float({x:s.x,y:s.y-25},p.name,p.hue)
  if(n===2)this.msg('익힌 말 · '+p.name+'  다음부터 더 빨리 쓸 수 있어요!')
  if(i===0){
   for(const m of this.monsters)if(m.n!==8&&m.n<24&&!isKeeper(m.n))m.wind=0
   if(mori)this.interact()
  }
  if(i===1)this.invuln=Math.max(this.invuln,1.14)
  if(i===2)this.invuln=Math.max(this.invuln,1.25)
  if(i===3)this.pulse(i,108+extra*3,1.7)
  if(i===4)this.sound('plant')
  if(i===6){this.bounce=v.remaining;this.pulse(i,149+extra*4,1.38)}
  if(i===7){
   this.heal(Math.ceil(this.a.hp*(s.job===2?.48:.32)))
   this.shield=Math.max(this.shield,v.remaining+extra*.15)
   if(s.job===2&&s.pet>=0){
    this.giftTime=1.45
    for(const m of this.monsters.filter(e=>alive(e)&&dist(e,s)<190).slice(0,3))
     this.balls.push({...this.partner,enemy:m,damage:Math.ceil(this.a.atk*1.65),col:'#ffc7ef',ttl:1.45,skill:true})
   }
  }
  if(i===8)this.effect('ring',s.x,s.y,'#b3ff99','',108,.55)
  this.mark();return true
 }
 private livingWords(dt:number){
  const v=this.voice,s=this.s
  const crawl=v.active(5)
  if(crawl&&walkable(s.zone,s.x,s.y,s.q))v.safe={x:s.x,y:s.y}
  v.tick(dt)
  if(crawl&&!v.active(5)&&!walkable(s.zone,s.x,s.y,s.q))Object.assign(s,v.safe)
 }
 leap=new Leap()
 roll=0
 rollAngle=0
 strideAngle=0
 private footDistance=0
 private sound(name:string){this.notify('fx',name)}
 private hear(n:number){if(n>=511&&n<=560)this.notify('listen',undefined,n)}
 petJoy=0
 giftTime=0
 private walked=0
 private tieUse=[-1,-1,-1]
 get friendship(){return rank(this.s)}
 private useTie(i:number,scene:string){
  const s=this.s
  if(this.guided||!s.ties||this.tieUse[i]===s.q||!pattern(s).n[i])return
  this.tieUse[i]=s.q
  this.apply(signs[i].no,scene)
 }
 get bud(){return buds[this.zone]}
 get seedHere(){return !this.s.airSeeds?.includes(this.zone)}
 get landing(){
  const s=this.s
  return (this.leap.up||this.voice.active(5))&&!walkable(s.zone,s.x,s.y,s.q)?{s,...this.safeGround}:undefined
 }
 jump(){
  if(this.stopped||this.s.phase!=='field'||this.roll>0||this.voice.active(5)||!this.leap.start(this.s))return false
  this.effect('dust',this.s.x,this.s.y,this.inSea?'#aeffff':'#ffe1a6','',13,.19)
  this.sound(this.inSea?'splash':'jump')
  return true
 }
 fieldStep(dt:number){
  const s=this.s
  this.petJoy=Math.max(0,this.petJoy-dt)
  this.giftTime=Math.max(0,this.giftTime-dt)
  if(this.leap.step(dt,s)){
   this.sound(this.inSea?'splash':this.zone>=25?'foot5':'land')
   this.footDistance=0
   if(this.voice.rebounding){
    this.voice.rebounding=false;this.leap.reset();this.jump()
   }else if(this.voice.index===1&&this.voice.since<1.4){
    this.sound('spin');this.pulse(1,112,2.3)
    this.voice.remaining=0;this.voice.index=-1
   }
   this.effect('dust',s.x,s.y,this.inSea?'#a2fcff':'#fff1c2','',22,.27)
  }
  if(this.leap.queued&&this.leap.ready)this.jump()
  if(this.leap.high<19||!this.seedHere||dist(s,this.bud)>25)return
  const w=words[story[this.zone*2][0]]
  ;(s.airSeeds??=[]).push(this.zone)
  meet(s,w.no,8)
  this.apply(521,'말씨앗 뛰어넘기')
  this.effect('burst',s.x,s.y-39,'#c4ff8b','',28)
  this.float({x:s.x,y:s.y-42},w.word,'#fff59c')
  this.sound('plant');this.hear(w.no);this.notify('wave','말씨앗 · '+w.word+'　'+w.meaning)
  this.mark()
 }
 constructor(s:Adventure,notify:Notice){
  this.s=s;this.notify=notify;garden(s)
  this.initZone()
 }
 get world(){return worlds[this.s.zone]}
 get boss(){return this.monsters.find(e=>(e.n===8||isKeeper(e.n))&&alive(e))}
 get inSea(){return this.zone>=15&&this.zone<20&&this.task?.zone===this.zone}
 get beat(){return deep[this.s.q-30]?.[this.s.done.length]}
 get racing(){return this.inSea&&swimRace(this.s.q)}
 get step(){return sail(this.s.q)?.[this.s.done.length]}
 get duel(){return this.zone>=5&&this.zone===this.task?.zone&&keepers[this.s.q]!==undefined}
 hush=0
 mailTime=0
 get a(){return attributes(this.s)}
 get job(){return jobs[this.s.job]}
 get zone(){return this.s.zone}
 get fight(){return [3,7,9].includes(this.s.q)&&taskOf(this.s).zone===this.zone}
 get task(){return taskOf(this.s)}
 spawn(n:number,x:number,y:number,summoned=false){
  const e:Enemy={n,x,y,uid:++this.seq,origin:{x,y},hp:mobs[n].hp,dead:0,wind:0,wait:.8,target:{x,y},radius:0,phase:0,hue:Math.random()*10,flash:0,summoned}
  this.monsters.push(e);return e
 }
 cancel(){this.walk=[];this.tracking=undefined;this.following=false}
 initZone(){
  const s=this.s
  this.voice=new VoiceField()
  if(hint(s)&&this.zone===this.task?.zone)this.voice.protected=16
  this.charge=0;this.swings=0;this.block=0;this.gardenLight=undefined;this.approach=0;this.ringTime=0
  this.leap.reset();this.roll=0;this.petJoy=0;this.giftTime=0;this.walked=0
  // A save made in an older edition may be exactly on the new low stone.
  if(!walkable(s.zone,s.x,s.y,s.q)&&walkable(s.zone,s.x,s.y,s.q,true)){
   for(let d=1;d<=40;d++){
    const p=[-d,d].find(dy=>walkable(s.zone,s.x,s.y+dy,s.q))
    if(p!==undefined){s.y+=p;break}
   }
  }
  this.cancel();this.drops=[];this.effects=[];this.balls=[];this.monsters=[]
  this.foam=[];this.wave=0;this.bounce=0
  this.seq=0;this.lastTarget=undefined;this.held=false;this.shine=0;this.sneaking=false
  for(const a of this.world.spawns){
   if(a.n===8&&(s.q!==9||s.phase==='word'))continue
   if(isKeeper(a.n)&&a.n!==keepers[s.q])continue
   const foe=this.spawn(a.n,a.x,a.y)
   if(a.n===8&&s.bell){foe.phase=2;foe.hp=Math.ceil(mobs[8].hp*.46)}
   if(isKeeper(a.n)){
    foe.hp=s.rivalHP||foe.hp;foe.phase=s.done.length
    if(s.phase==='scene'){foe.x=s.x+(s.x>720?-48:48);foe.y=s.y-12}
   }
  }
  this.partner={x:s.x-19,y:s.y+7};this.invuln=1.2;this.trail=[]
  this.stride.stop();this.buddy.stop();this.moving=false;this.buddyLeft=false;this.footDistance=0
 }
 travel(z:number,fast=false){
  const s=this.s
  if(z<0||z>=areas.length)return
  if(s.q<minQuest[z]){this.msg('지금 임무를 마치면 '+areas[z]+'에 갈 수 있어요.');return}
  if(fast&&!s.visited.includes(z))return
  const next=entry(z,fast||z>this.zone||z===this.zone-5)
  s.x=next.x;s.y=next.y;s.zone=z
  if(!s.visited.includes(z))s.visited.push(z)
  if(z%5===0)s.hp=this.a.hp
  this.initZone()
  this.footDistance=0;this.sound('route');this.notify('zone',areas[z]);this.mark()
 }
 mark(){this.notify('save')}
 msg(m:string){this.notify('message',m)}
 effect(kind:string,x:number,y:number,color:string,str='',rad=20,duration=.55,angle=0){
  this.effects.push({kind,x,y,color,str,rad,t:duration,max:duration,angle})
 }
 float(p:Point,str:string,color='#fff4b8'){this.effect('text',p.x,p.y-26,color,str,0,.8)}
 // Targets are resolved from the same geometry used for collision and guide paths.
 visible(p:Prop){
  const s=this.s
  switch(p.kind){
   case 'passage':return s.q>=minQuest[p.n]
   case 'sled':case 'stall':return p.n===s.q
   case 'dive':return s.q===Math.floor(p.n/10)&&(p.n%10>=s.done.length||s.q===36&&p.n%10%2===1)
   case 'boulder':return s.q===34&&s.done.length<=p.n
   case 'point':return s.q===Math.floor(p.n/10)
   case 'sheep':case 'bread':case 'wood':case 'fairy':
    return s.q==={sheep:2,bread:1,wood:4,fairy:5}[p.kind]&&!s.done.includes(p.n)
   case 'npc':return !(p.n===7&&s.zone===0&&s.q>1)&&!(p.n===0&&s.pet===0)
   default:return true
  }
 }
 pointOf(p:Prop):Target{
  let {x,y,kind,n,name}=p
  if(kind==='dive'&&[30,36,38].includes(this.s.q)&&(this.s.q!==36||n%2===0)){
   x+=Math.cos(this.clock*2+n)*6;y+=Math.sin(this.clock*1.7+n)*8
  }
  if(kind==='bread'||kind==='sheep'){
   const t=this.clock*(kind==='bread'?1.6:.69)+n*1.44
   x+=Math.sin(t)*(kind==='bread'?17:7);y+=Math.cos(t)*9
  }
  if(kind==='bridge'){x=394;y=320;name='다리 고치기'}
  return {x,y,kind,n,name}
 }
 interactables(){
  const s=this.s
  return this.world.props.filter(p=>this.visible(p)&&p.name&&
  (p.kind!=='dive'||p.n%10===s.done.length)&&
  (p.kind!=='bridge'||s.q===4)&&
  (p.kind!=='switch'||s.q===6)&&(p.kind!=='echo'||s.q===8)&&
  (p.kind!=='point'||p.n%10>=s.done.length)).map(p=>this.pointOf(p))
 }
 goal():Target|undefined{
  const s=this.s,q=this.task
  if(!q||s.phase!=='field')return
  const list=this.interactables()
  if(Math.floor(q.zone/5)>Math.floor(this.zone/5))return list.find(p=>p.kind===(this.zone%5===0?'passage':'west'))
  if(q.zone!==this.zone)return list.find(p=>p.kind===(this.zone<q.zone?'east':'west'))
  if(s.q>=50)return list.find(p=>p.kind==='sled')
  if(s.q>=40)return list.find(p=>p.kind==='stall')
  if(s.q>=10){
   if(this.duel)return this.boss?enemyMark(this.boss):undefined
   return list.find(p=>p.kind===(s.q>=30?'dive':'point')&&p.n===s.q*10+s.done.length)
  }
  if(this.bellSpot)return this.bellSpot
  if(this.fight){
   const enemy=this.monsters.filter(m=>alive(m)&&(s.q!==9||m.n===8)).map(enemyMark)
   return near(s,enemy)
  }
  const kind=['npc','bread','sheep','enemy','wood','fairy','switch','enemy','echo','enemy'][s.q]
  if(s.q===2&&s.done.length>=q.count)return list.find(p=>p.kind==='npc'&&p.n===2)
  if(s.q===4&&s.done.length>=q.count)return list.find(p=>p.kind==='bridge')
  return near(s,list.filter(p=>p.kind===kind&&(s.q!==0||p.n===0)&&(!['echo','switch'].includes(kind)||p.n===s.done.length)))
 }
 adjacent(){
  const t=this.goal(),s=this.s
  if(t?.kind==='bell'&&t.n===1&&dist(s,t)<118)return t
  if(t&&t.kind!=='enemy'&&dist(s,t)<(t.kind==='bread'||t.kind==='dive'?48:40))return t
  const obj=near(s,this.interactables().filter(p=>dist(p,s)<40))
  if(obj)return obj
  const gift=this.drops.find(d=>dist(s,d)<96)
  if(gift)return {kind:'gift',n:0,name:'물건 줍기',x:gift.x,y:gift.y}
  if(s.pet>=0&&!this.moving&&dist(s,this.partner)<39&&!this.nearest(155))return {kind:'friend',n:s.pet,name:'쓰다듬기',...this.partner}
  return undefined
 }
 guide(){
  if(this.following){this.cancel();return}
  const t=this.goal()
  if(t)this.headFor(t,true)
  else if(this.s.q===tasks.length)this.travel(25,true)
  else this.msg('잠시 뒤 새 괴물이 나타나요.')
 }
 headFor(t:Target,following=false){
  this.walk=route(this.zone,this.s,t,this.s.q)
  this.tracking=t;this.following=following
  if(this.s.assist&&this.s.q===0&&t.kind==='npc'&&t.n===0)this.sneaking=true
 }
 tap(p:Point){
  const list=this.interactables(),m=near(p,this.monsters.filter(alive).map(enemyMark))
  const hit=list.filter(o=>Math.abs(o.x-p.x)<23&&p.y>o.y-39&&p.y<o.y+13).sort((a,b)=>dist(a,p)-dist(b,p))[0]
  this.cancel()
  const bell=this.bellSpot
  if(bell&&dist(p,bell)<48)this.headFor(bell)
  else if(hit)this.headFor(hit)
  else if(this.s.pet>=0&&dist(p,{x:this.partner.x,y:this.partner.y-12})<16&&dist(this.s,this.partner)<40)this.interact({kind:"friend",n:this.s.pet,name:"쓰다듬기",...this.partner})
  else if(m&&Math.abs(m.x-p.x)<24&&p.y>=m.y-48&&p.y<=m.y+12)this.headFor(m)
  else{
   this.walk=route(this.zone,this.s,p,this.s.q)
   const a=this.walk.at(-1)
   if(a)this.effect('ring',a.x,a.y,'#fff8b2','',12,.45)
  }
 }
 next(){
  const s=this.s
  if(s.phase!=='prize')return
  if(s.q%10===0){s.phase='ending';this.travel(s.q/2-5,true);this.notify('ending')}
  else{
   s.phase='field';this.voice.protected=4
   if(s.q===9&&this.zone===4&&!this.boss)this.spawn(8,711,329)
   if(this.duel&&!this.boss){
    const a=this.world.spawns.find(m=>m.n===keepers[s.q])!
    this.spawn(a.n,a.x,a.y)
   }
   this.notify('field');this.mark()
  }
 }
 complete(){
  if(!this.task||this.s.phase!=='field')return
  this.cancel();this.sneaking=false;this.s.phase='word'
  if(this.s.short){earn(this.s);this.notify('prize')}
  else this.notify('word')
  this.mark()
 }
 // Field encounters use the same persisted word numbers as the book.
 encounter(){
  if(!this.step||this.s.phase!=='field')return
  this.cancel();this.s.phase='scene'
  if(this.s.short&&this.s.done.length+1<this.task.count){
   if(!this.duel&&!this.guided)useWord(this.s,this.step.no,this.task.title)
   this.resolve()
  }
  else this.notify('scene')
  this.mark()
 }
 resolve(){
  const s=this.s,step=this.step
  if(s.phase!=='scene'||!step)return
  const e=this.duel?this.boss:null
  const p=e??step
  s.thread=undefined
  meet(s,step.no)
  s.done.push(step.no)
  if(s.q>=20&&e){
   this.effect('bolt',s.x,s.y-19,'#fff8aa','',dist(e,s),.32,Math.atan2(e.y-s.y,e.x-s.x))
   this.effect('ring',s.x,s.y-9,'#83ffff','',60,.35)
  }
  this.effect('ring',p.x,p.y-14,'#73ffef','',56,.83)
  this.effect('burst',p.x,p.y-14,'#ffe981','',42,1.2)
  this.float(p,words[step.no-1].word,'#fff2a1')
  this.invuln=Math.max(this.invuln,2.1);this.hush=Math.max(1.25,this.hush)
  this.heal(Math.round(this.a.hp*(s.pet===3?.25+.05*this.friendship:.11)))
  if(e){
   e.phase=s.done.length;e.wind=0;e.wait=1.5;e.flash=.3
   e.hp=Math.ceil(mobs[e.n].hp*(1-s.done.length/this.task.count))
   s.rivalHP=e.hp
   if(!e.hp){
    if(!s.seen.includes(e.n))s.seen.push(e.n)
    this.collectAll()
   }
  }
  if(s.done.length===this.task.count){
   s.phase='word';earn(s);this.notify('prize')
  }else{
   s.phase='field';this.notify('continue',step.result)
  }
  this.mark()
 }
 letter(){
  const s=this.s
  if(s.mail!=null&&words[s.mail])return s.mail
  const due=s.mistakes.map(k=>Number(k)-1).filter(i=>i!==s.lastMail&&words[i])
  const fresh=words.filter(w=>!s.mastered.includes(w.id)&&w.no-1!==s.lastMail)
  const pick=(from:number[])=>from[Math.floor(Math.random()*from.length)]
  const yet=s.q>=30?fresh.filter(w=>!s.met?.includes(w.no)&&!s.stamps?.includes(w.no)&&!s.flakes?.includes(w.no)):[]
  const unseen=yet.length?yet:fresh
  const local=unseen.filter(w=>w.vol===s.zone%5+1)
  const pool=local.length&&Math.random()<.65?local:unseen
  const pickAll=()=>Math.floor(Math.random()*words.length)
  s.mail=due.length?pick(due):pool.length?pick(pool.map(w=>w.no-1)):pickAll()
  this.mark()
  return s.mail
 }
 snowWord(no:number){
  meet(this.s,no,this.s.track?.word===no?1:0)
  const a=this.s.flakes??=[]
  if(!a.includes(no))a.push(no)
 }
 spark(t?:Track){
  const s=this.s,i=localWord(s,2)
  s.lastMail=i;s.mail=undefined
  if(t)t.word=i+1
  useWord(s,i+1,'낱말 불씨');this.snowWord(i+1);this.sound('fire');this.hear(i+1);this.mark()
  return words[i]
 }
 trailPoint(){
  const s=this.s,d=s.track
  if(s.phase!=='sled'||!d||s.q!==50+d.i||s.done.length>=d.won)return
  const ids=winterWords[d.i]
  const used=ids[sceneIndex(d.i,d.won-1)]
  useWord(s,used,this.task.title)
  s.done.push(used)
  this.snowWord(ids[sceneIndex(d.i,d.won)])
  this.mark()
 }
 land(d:Track,replay=false){
  const s=this.s,i=d.i
  if(!validTrack(d,i)||d.won!==slopes[i].count)return false
  if(replay){
   if(s.phase!=='field'||s.q<=50+i)return false
  }else if(s.phase!=='sled'||s.track!==d||s.q!==50+i)return false
  const a=s.records??=Array(10).fill(0)
  a[i]=Math.max(a[i],d.points)
  if(replay){this.mark();return true}
  s.runPoints=d.points;s.runGold=3*d.peak;s.gold+=s.runGold
  s.lastHeat=d.word;s.track=undefined
  winterWords[i].forEach(n=>this.snowWord(n))
  this.shorePrize()
  return true
 }
 remember(n:number){
  meet(this.s,n,this.s.booth?.cheer===n-1?1:0)
  const list=this.s.stamps??=[]
  if(!list.includes(n))list.push(n)
 }
 fan(round?:FairRecord){
  const s=this.s,i=localWord(s,1)
  s.lastMail=i;s.mail=undefined
  if(round)round.cheer=i
  useWord(s,i+1,'낱말 부채');this.remember(i+1);this.sound('fan');this.hear(i+1);this.mark()
  return words[i]
 }
 breeze(){
  if(this.s.q<40||this.surgeWait>0||this.stopped)return
  const w=this.s.q>=50?this.spark():this.fan()
  this.surgeWait=8;this.surgeTime=5;this.shield=Math.max(5,this.shield)
  this.effect('burst',this.s.x,this.s.y-12,'#ffac66','',60,1)
  this.notify('wave',w.word+'　·　'+w.meaning)
 }
 fairPoint(){
  const s=this.s,d=s.booth
  if(s.phase!=='fair'||!d||d.stage!==s.q-40||d.wins<=s.done.length)return
  const n=tokens[d.stage][phraseAt(d.stage,d.wins)]
  useWord(s,n,this.task.title)
  this.remember(n);s.done.push(n);this.mark()
 }
 finishFair(d:FairRecord,replay=false){
  const s=this.s,i=d.stage
  if(!stalls[i]||d.wins!==stalls[i].count)return false
  if(replay){
   if(s.phase!=='field'||i+40>=s.q)return false
  }else if(s.phase!=='fair'||s.booth!==d||i!==s.q-40)return false
  const scores=s.scores??=Array(10).fill(0)
  scores[i]=Math.max(scores[i],d.points)
  s.bonus=(badge(s.charm)===1?12:0)+Math.min(18,Math.floor(d.points/60))
  s.gold+=s.bonus
  if(!replay){
   tokens[i].forEach((id,j)=>{this.remember(id);acquire(s,70+i*5+j)})
   if(i===0&&s.charm==null)s.charm=70
   s.take=d.points;s.cheer=d.cheer;s.booth=undefined
   this.shorePrize()
  }else this.mark()
  return true
 }
 record(id:number){
  meet(this.s,id,this.beat?.id===id?0:1)
  const met=this.s.met??=[]
  if(!met.includes(id))met.push(id)
 }
 seaLine(){
  const a=this.beat
  if(!a)return
  if(!this.duel&&!this.s.assist)useWord(this.s,a.id,this.task.title)
  this.record(a.id);this.hear(a.id);this.s.done.push(a.id)
  this.float(this.s,words[a.id-1].word,'#aefffa')
  this.msg(a.line)
 }
 shorePrize(){
  this.cancel()
  this.foam=[];this.balls=[]
  this.s.phase='word';earn(this.s);this.notify('prize');this.mark()
 }
 diveStep(t:Target){
  const s=this.s,a=this.beat
  if(!this.inSea||s.phase!=='field'||!a?.kind||t.n!==s.q*10+s.done.length)return
  if(this.tracking?.kind==='dive')this.cancel()
  if(this.racing&&s.rush===undefined)s.rush=0
  if(a.kind==='net')this.effect('slash',t.x,t.y-8,'#fff1a1','',44,.33,-.6)
  if(a.kind==='spout'){
   for(const rock of this.world.props.filter(o=>o.kind==='boulder'&&o.n===s.done.length)){
    this.effect('bolt',t.x,t.y-12,'#97fffe','',dist(t,rock),.48,Math.atan2(rock.y-t.y,rock.x-t.x))
    this.effect('burst',rock.x,rock.y-12,'#ffcd88','',52,.75)
    for(const foe of this.monsters)if(alive(foe)&&dist(foe,rock)<128)this.hit(foe,980)
   }
  }
  this.effect('burst',t.x,t.y-14,'#78fff2','',36,.63)
  this.effect('ring',t.x,t.y-12,'#ffdf8f','',53,.6)
  this.heal(35);this.invuln=1.6;this.seaLine();this.sound('splash')
  if(s.done.length===this.task.count){
   if(this.racing&&(s.rush??Infinity)<=raceTime(s.q)){
    const medals=s.trophies??=[]
    if(!medals.includes(s.q)){medals.push(s.q);s.gold+=15}
   }
   this.shorePrize()
  }else{
    this.mark()
  }
 }
 surge(){
  const s=this.s
  if(s.q<30||this.surgeWait>0||this.stopped||s.phase!=='field')return
  const i=localWord(s,0),w=words[i]
  s.lastMail=i;s.mail=undefined
  useWord(s,w.no,'낱말 파도');this.record(w.no)
  this.surgeWait=11;this.surgeTime=6;this.shield=Math.max(this.shield,6)
  this.heal(Math.round(this.a.hp*.32))
  this.effect('ring',s.x,s.y-12,'#6affec','',156,.55)
  this.effect('burst',s.x,s.y-12,'#ffda91','',53,.8)
  this.sound('surge');this.hear(w.no)
  this.notify('wave',w.word+'　·　'+w.meaning,i);this.mark()
 }
 bubbles(dt:number){
  const s=this.s
  if(!this.foam.length)return
  const flying:Foam[]=[]
  for(const p of this.foam){
   const m=p.source
   if(!alive(m)||(p.life-=dt)<=0||(p.delay-=dt)>0){
    if(alive(m)&&p.life>0)flying.push(p)
    continue
   }
   if(!p.back&&dist(p,s)<76&&(this.bounce>0||this.surgeTime>0||this.held)){
    p.back=true;p.speed=328;p.life=1.9
    if(this.held&&this.beat)this.apply(this.beat.id,'물방울 되치기')
    s.returns=(s.returns||0)+1
    this.effect('burst',p.x,p.y-8,'#feff90','',25,.32)
    this.float(s,'되치기!','#fff994');this.sound('rebound')
   }
   if(p.back)p.angle=Math.atan2(m.y-p.y,m.x-p.x)
   else p.angle+=dt*p.bend
   p.x+=Math.cos(p.angle)*dt*p.speed;p.y+=Math.sin(p.angle)*dt*p.speed
   if(p.back&&dist(p,m)<24){
    this.hit(m,Math.ceil(mobs[m.n].hp*.095))
    if(s.phase!=='field')return
   }else if(!p.back&&dist(p,s)<15){
    this.effect('burst',p.x,p.y-8,'#ff969d','',19,.27);if(!this.leap.dodge)this.hurt(mobs[m.n].atk)
    if(this.stopped||!this.boss)return
   }else flying.push(p)
  }
  this.foam=flying
 }
 seaTurn(m:Enemy,dt:number){
  const s=this.s,d=dist(m,s),a=Math.atan2(s.y-m.y,s.x-m.x)
  if(d>243&&m.hp===mobs[m.n].hp)return
  if(d>94){
   const speed=mobs[m.n].speed*dt
   this.move(m,Math.cos(a)*speed,Math.sin(a)*speed)
  }
  if(m.wait>0||d>250)return
  m.wait=(s.easy?3.1:2.25)-m.phase*.12
  for(const ray of volley(m.n,this.wave++)){
   this.foam.push({...ray,x:m.x,y:m.y,angle:a+ray.angle,source:m,life:3.95,back:false,speed:ray.speed*(s.easy?.76:1)})
  }
  this.effect('ring',m.x,m.y-12,'#ff97bc','',35,.38)
 }
 kiteTime=0
 shield=0
 cast(guard:boolean){
  const s=this.s
  if(s.mail!=null)useWord(s,s.mail+1,guard?'바람 방패':'벼락 되치기')
  s.lastMail=s.mail;s.mail=undefined
  this.kiteTime=9;this.sound(guard?'shield':'thunder')
  if(guard){
   this.shield=8;this.heal(Math.ceil(this.a.hp*.55))
   this.effect('ring',s.x,s.y-10,'#afffec','',50,.8)
   this.float(s,'바람 방패!','#aeffde')
  }else{
   this.hush=3.5;this.invuln=Math.max(this.invuln,3.5)
   this.effect('ring',s.x,s.y,'#ffca7b','',205,.63)
   this.float(s,'벼락 되치기!','#ffea90')
   for(const m of this.monsters.filter(e=>alive(e)&&dist(e,s)<235)){
    m.wind=0
    this.effect('meteor',m.x,m.y,'#fff694','',50,.52)
    this.hit(m,Math.ceil(this.a.atk*3.9))
    if(this.stopped||s.phase!=='field')break
   }
  }
  this.mark()
 }
 light(){
  const s=this.s
  if(s.mail!=null)useWord(s,s.mail+1,'달빛 편지')
  s.lastMail=s.mail;s.mail=undefined
  this.sound('letter');s.boost=s.q+1;this.hush=4;this.invuln=4;this.mailTime=10
  this.heal(Math.round(this.a.hp*(s.pet===3?.75+.05*this.friendship:.50)))
  for(const m of this.monsters)if(alive(m)){m.wind=0;m.wait=1}
  this.effect('ring',s.x,s.y-10,'#fff593','',180,1.15)
  this.effect('burst',s.x,s.y-14,'#91fdff','',98,1.2)
  this.float(s,'달빛의 힘!','#c0fdff');this.mark()
 }
 interact(t=this.adjacent()){
  const s=this.s,q=this.task
  if(!t){this.msg('가까이 가서 말을 걸어 보세요.');return}
  if(t.kind==='gift'){
   const i=this.drops.findIndex(d=>dist(s,d)<96)
   if(i>=0){
    const [d]=this.drops.splice(i,1)
    s.gold+=d.amount;if(d.item>=0)acquire(s,d.item)
    this.float(s,'금화 +'+d.amount,'#ffe15e');this.sound('coin');this.mark()
   }
   return
  }
  if(t.kind==='friend'){
   if(this.petJoy>0||s.pet<0)return
   this.cancel();this.petJoy=1.1;this.sound('friend')
   const gained=befriend(s,'stroke')
   this.float(this.partner,gained?'마음 +1':'좋아해!','#ffdfed')
   if(gained){
    const h=hearts(s)
    this.msg(pets[s.pet].name+' · 마음 '+h+'/5'+(h===5?' · 둘도 없는 벗!':h===2?' · 단짝이 됐어요!':''))
    this.mark()
   }
   return
  }
  if(t.kind==='bell'&&dist(s,t)<(t.n===1?118:44)){this.cancel();this.useBell();return}
  if(dist(s,t)>48){this.headFor(t);return}
  this.cancel()
  const {kind,n}=t
  if(kind==='east'||kind==='west'||kind==='passage'){this.travel(n);return}
  if(kind==='sled'&&s.q===n&&s.phase==='field'){
   const i=n-50
   if(!s.track||!validTrack(s.track,i)){s.track=newTrack(i);s.done=[]}
   s.phase='sled'
   this.snowWord(winterWords[i][sceneIndex(i,s.track.won)])
   this.notify('sled');this.mark();return
  }
  if(kind==='stall'&&s.q===n&&s.phase==='field'){
   s.phase='fair'
   if(s.booth?.stage!==n-40)s.booth=fresh(n-40,s.charm)
   this.remember(tokens[n-40][0])
   this.notify('fair');this.mark();return
  }
  if(kind==='dive'){
   if(s.q===32)this.attackAt=this.clock
   this.diveStep(t);return
  }
  if(kind==='point'){
   if(t.n%10!==s.done.length){this.msg('먼저 '+this.step.name+' 쪽으로 가 봐요.');return}
   this.encounter();return
  }
  if(kind==='npc'){
   this.sound('talk')
   if(s.q===0&&n===0){
    if(!s.assist&&!this.sneaking){this.sneaking=true;this.approach=.72;this.apply(527,'모리에게 다가가기');return}
    if(this.approach>0)return
    if(!this.sneaking){this.notify('sneak');return}
    this.complete();return
   }
   if(s.q===2&&n===2&&s.done.length>=3){this.complete();return}
   this.notify(n===3?'shop':n===9?'book':'talk',undefined,n);return
  }
  if(kind==='lesson'){this.notify('lesson',undefined,n);return}
  if(kind==='chest'){
   if(s.opened.includes(n)){
    if(s.phase==='field')this.notify('hollow',undefined,Math.floor(s.zone/5))
    return
   }
   s.opened.push(n);s.gold+=18
   const gift=[5,15,20,12,17,23,28,29,29,28,29,28,29,29,29,29,28,29,27,28,29,28,27,29,28,29,26,28,27,29,29][n];acquire(s,gift);this.notify('loot','금화 18개 · '+items[gift].name);this.mark();return
  }
  if(!q||s.phase!=='field')return
  if(kind==='bridge'){
   if(s.done.length<3)this.msg('강가에서 널빤지 세 개를 먼저 찾아요.')
   else {this.apply(618,'다리 고치기');this.complete()}
   return
  }
  if(kind==='echo'||kind==='switch'){
   if(n!==s.done.length){
    this.msg((kind==='echo'?'해 → 달 → 별':'1 → 2 → 3')+' 순서예요. 켠 곳은 그대로예요.');return
   }
  }
  if(['bread','sheep','wood','fairy','echo','switch'].includes(kind)&&!s.done.includes(n)){
   const uses:Record<string,[number,string]>={bread:[540,'떡 잡기'],sheep:[557,'양 찾기'],wood:[618,'널빤지 고르기'],fairy:[516,'반딧불이 모으기'],switch:[959,'당김줄 당기기'],echo:[967,'수정 울리기']}
   this.apply(...uses[kind])
   s.done.push(n)
   this.effect('burst',t.x,t.y-13,'#ffeb7d','',20);this.notify('ping')
   if(s.done.length>=q.count){
    if(kind==='sheep'||kind==='wood')this.voice.protected=16
    if(kind==='sheep')this.msg('이제 양치기 솔아에게 데려가요!')
    else if(kind==='wood')this.msg('널빤지 세 개를 모았어요. 다리로 가요!')
    else this.complete()
   }else this.msg(t.name+' · '+s.done.length+' / '+q.count)
   this.mark()
  }
 }
 move(p:Point,dx:number,dy:number){
  const air=p===this.s&&(this.leap.high>4||this.voice.active(5))
  if(walkable(this.zone,p.x+dx,p.y,this.s.q,air))p.x+=dx
  if(walkable(this.zone,p.x,p.y+dy,this.s.q,air))p.y+=dy
 }
 navigate(dt:number,vx:number,vy:number){
  const s=this.s
  this.moving=false
  if(this.roll>0){
   const time=Math.min(this.roll,dt)
   this.roll=Math.max(0,this.roll-dt)
   const reach=level(s)<5?54:76
   this.move(s,Math.cos(this.rollAngle)*reach*time/.26,Math.sin(this.rollAngle)*reach*time/.26)
   this.moving=true
   return
  }
  if(this.approach>0){
   const t=this.goal()
   this.approach=Math.max(0,this.approach-dt)
   this.moving=!!t&&dist(s,t)>15
   if(t&&this.moving){
    const a=Math.atan2(t.y-s.y,t.x-s.x)
    const step=Math.min(dist(s,t)-15,36*pace*dt)
    this.move(s,Math.cos(a)*step,Math.sin(a)*step)
    this.direction=facing(Math.cos(a),Math.sin(a),this.direction)
   }
   if(!this.approach&&t){this.moving=false;this.interact(t)}
   return
  }
  if(vx||vy)this.cancel()
  let focus=this.tracking
  if(focus){
   const m=focus.kind==='enemy'?this.monsters.find(e=>e.uid===focus!.n&&alive(e)):null
   const obj=m?enemyMark(m):focus.kind==='bell'?this.bellSpot:this.interactables().find(p=>p.kind===focus!.kind&&p.n===focus!.n)
   if(!obj){this.cancel();return}
   const range=m?this.job.reach*.78:obj.kind==='bell'&&obj.n===1?88:obj.kind==='bread'?12:obj.kind==='sheep'?19:28
   if(dist(s,obj)<range){
    const crossing=this.following&&['east','west','passage'].includes(obj.kind)
    const from=this.zone,byGuide=this.following
    this.cancel();this.moving=false
    if(byGuide&&!s.assist&&!crossing){
     this.effect('ring',obj.x,obj.y,'#ffdc72','',23,.58)
     if(m)this.direction=m.x>s.x?3:1
     return
    }
    this.guided=byGuide
    try{if(m)this.attack(0,m)
    else this.interact(obj)}finally{this.guided=false}
    if(crossing&&this.zone!==from)this.guide()
    return
   }
   if(!this.walk.length||dist(obj,focus)>14){
    this.walk=route(this.zone,s,obj,s.q);this.tracking=obj
    if(!this.walk.length){this.cancel();return}
   }
  }
  const next=this.walk[0]
  const len=Math.hypot(vx,vy)
  if(!next&&len<.05)return
  const factor=this.voice.active(2)?1.65:this.voice.active(5)?.63:this.leap.up?1.15:this.sneaking?.51:this.racing?1.26+.09*s.done.length:this.surgeTime>0?1.53:1
  const speed=this.stride.budget(dt,this.a.speed*pace*factor)
  const before={x:s.x,y:s.y}
  const air=this.leap.high>4||this.voice.active(5)
  const free=(x:number,y:number)=>walkable(this.zone,x,y,s.q,air)
  if(next){
   if(!advance(s,this.walk,speed,free)){
    this.cancel();this.msg('조금 옆으로 움직인 뒤 다시 길을 찾아요.')
   }
  }else{
   const magnitude=speed/Math.max(1,len)
   slide(s,vx*magnitude,vy*magnitude,free)
  }
  const dx=s.x-before.x,dy=s.y-before.y
  this.moving=Math.hypot(dx,dy)>.0001
  if(this.moving){
   this.strideAngle=Math.atan2(dy,dx)
   this.direction=facing(dx,dy,this.direction)
  }else if(!next)this.direction=facing(vx,vy,this.direction)
  if(this.moving&&!this.leap.up){
   this.footDistance+=dist(s,before)
   if(this.footDistance>=26){
    this.footDistance%=26
    this.sound(this.sneaking?'soft':'foot'+Math.floor(this.zone/5))
   }
  }
  if(this.sneaking&&!this.tracking&&this.s.q!==0)this.sneaking=false
 }
 nearest(range:number){
  return this.monsters.filter(e=>alive(e)&&dist(this.s,e)<=range).sort((a,b)=>dist(this.s,a)-dist(this.s,b))[0]
 }
 attack(index=0,aim?:Enemy){
  const s=this.s,j=this.job
  if(s.phase!=='field'||this.stopped)return
  if(!index&&this.inSea){
   if(!aim||this.held)this.bounce=.42
   if(s.q===32&&(!aim||this.held||s.assist)){
    const t=this.goal()
    if(t&&dist(s,t)<58){this.diveStep(t);return}
   }
  }
  if(this.cd[index]>0)return
  if(index===4){this.eat();return}
  if(this.roll>0||index===2&&this.leap.up||index>0&&level(s)<[0,3,1,7][index])return
  const target=aim??this.nearest(index?211:j.reach+7)
  const theta=target?Math.atan2(target.y-s.y,target.x-s.x):[Math.PI/2,Math.PI,-Math.PI/2,0][this.direction]
  const a=this.a
  const lift=this.leap.high
  if(!index&&lift>=10){
   a.atk=Math.ceil(a.atk*1.25)
   if(target){
    this.float({x:s.x,y:s.y-lift-16},'공중 공격!','#a8ffff')
    if(!aim||this.held)this.apply(521,'뛰어 공격하기')
   }
  }
  this.attackAt=this.clock;this.attackAngle=theta;s.attackCount++
  if(target){this.lastTarget=target;this.direction=Math.cos(theta)<0?1:3}
  this.cd[index]=index===0?j.cool*(s.pet===1?.84-this.friendship*.04:1):[0,4,pattern(s).full===2?2.5:3.5,9][index]
  if(target&&(!aim||this.held)&&index!==2)this.useTie(0,'힘껏 공격하기')
  this.sound(index===0?(lift>=10?'high':['swing','bolt','ray'][s.job]):
    index===1?['spin','meteor','sun'][s.job]:index===2?'roll':'ring')
  if(index===0){
   if(s.job===0){
    if(!this.guided&&(!aim||!s.auto||this.held)&&target){
     this.swings=this.comboUntil>this.clock?this.swings+1:1;this.comboUntil=this.clock+1.28
     if(this.swings===3){
      this.swings=0
      this.effect('slash',s.x,s.y-lift-9,'#ffd258','',89,.36,theta+Math.PI)
      this.effect('ring',s.x,s.y,'#ffcd66','',85,.44)
      this.float(s,'세 번 베기!','#fff0a0');this.sound('spin')
      for(const m of this.monsters.slice())if(alive(m)&&dist(s,m)<85)this.hit(m,Math.ceil(a.atk*1.85))
      return
     }
    }
    this.effect('slash',s.x,s.y-lift-9,lift>=10?'#8efff8':'#fff1a1','',55,.22,theta)
    for(const m of this.monsters.slice())if(alive(m)&&dist(s,m)<j.reach+7&&Math.cos(Math.atan2(m.y-s.y,m.x-s.x)-theta)>-.38)this.hit(m,a.atk)
   }else if(target){
    this.balls.push({x:s.x,y:s.y-lift-12,enemy:target,damage:a.atk,col:s.job===1?'#db97ff':'#9bffb1',ttl:1.4,skill:false})
   }else this.effect('bolt',s.x,s.y-lift-15,j.hex,'',j.reach,.38,theta)
   return
  }
  if(index===2){
   if(this.monsters.some(m=>alive(m)&&m.wind>0&&m.wind<.46&&threatened(danger(m.n,m.phase),s.x-m.target.x,s.y-m.target.y,m.radius))){
    this.sound('dodge');this.float(s,'아슬아슬!','#ffef8d');this.slow=.26;this.effect('ring',s.x,s.y,'#bbffff','',46,.48)
   }
   this.rollAngle=this.moving?this.strideAngle:target?theta+Math.PI:theta
   this.roll=.26;this.cancel()
   this.effect('dust',s.x,s.y,'#acf3ff','',18,.27)
   this.invuln=level(s)<5?.45:1;return
  }
  let radius=index===3?171:s.job===0?94:s.job===1?84:122
  const center=index===1&&s.job===1&&target?target:s
  if(index===1&&s.job===0){this.invuln=2;this.block=2}
  if(index===1&&s.job===2&&s.pet>=0){
   this.effect('ring',this.partner.x,this.partner.y-5,'#a9ff92','',62,.45)
   this.float(this.partner,'함께!','#ffec99')
   if(target)this.balls.push({...this.partner,enemy:target,damage:a.atk,col:'#fff2a6',ttl:1.3,skill:true})
  }
  if(index===1&&s.job===2){
   this.gardenLight={x:s.x,y:s.y,until:this.clock+5.05,next:this.clock+1}
   this.heal(Math.round(a.hp*.35))
   if(s.pet>=0&&target)this.apply(454,'햇살 뜰')
  }
  if(index===1&&s.pet>=0&&this.friendship===2){
   this.giftTime=1.2;this.sound('friend')
   this.effect('ring',this.partner.x,this.partner.y,'#fff5ae','',58,.53)
   if(target){
    this.balls.push({...this.partner,enemy:target,damage:Math.ceil(a.atk*.85),col:'#ffd879',ttl:1.6,skill:true})
    if(s.job!==2)this.apply(454,'친구와 별빛 쏘기')
   }
  }
  if(index===3){this.invuln=1.4;this.heal(Math.round(a.hp*.16))}
  const color=index===3?'#ffe170':j.hex
  this.effect('ring',center.x,center.y-8,color,'',radius,.56)
  this.effect('burst',center.x,center.y-8,color,'',radius,.52)
  if(index===1&&s.job===1){
   let prev=center
   for(const m of this.monsters.filter(e=>alive(e)&&dist(center,e)<radius+40).slice(0,4)){
    this.effect('arc',prev.x,prev.y-10,'#dbbdff','',dist(prev,m),.34,Math.atan2(m.y-prev.y,m.x-prev.x))
    if(dist(center,m)>radius)this.hit(m,a.atk)
    prev=m
   }
  }
  if(s.job===1)this.effect('meteor',center.x,center.y-8,color,'',radius,.48)
  if(s.job===0)this.effect('slash',s.x,s.y-9,'#fff8b7','',radius,.32,theta+Math.PI)
  for(let m of this.monsters.slice())if(alive(m)&&dist(center,m)<=radius)this.hit(m,Math.ceil(a.atk*a.special*(index===3?3.6:[2.3,2.9,1.9][s.job])))
 }
 eat(id=-1){
  const s=this.s
  if(this.cd[4]>0){this.msg('간식은 잠시 뒤에 먹을 수 있어요.');return false}
  if(s.hp>=this.a.hp){this.msg('체력이 가득 찼어요.');return false}
  if(id<0)id=items.find(it=>it.slot===5&&s.inventory[it.id])?.id??-1
  if(items[id]?.slot!==5||!s.inventory[id]){this.msg('봇짐에 간식이 없어요. 마을 상점을 찾아가요.');return false}
  s.inventory[id]--;this.sound('snack');this.heal(items[id].value);this.cd[4]=1.5;this.mark();return true
 }
 heal(n:number){
  const s=this.s,gain=Math.min(this.a.hp-s.hp,n)
  if(gain<=0)return
  if(gain>4)this.sound('heal')
  s.hp+=gain;this.float(s,'+'+gain,'#adff9b')
 }
 private special(dt:number){
  const s=this.s
  if(this.comboUntil<=this.clock)this.swings=0
  if(this.held&&s.job===1&&!this.roll){
   this.charge+=dt
   if(this.charge>=1.02){
    this.charge=0
    const target=this.nearest(this.job.reach+26)
    if(target){
     this.sound('meteor')
     this.effect('burst',target.x,target.y-12,'#b6ffff','',82,.48)
     this.effect('ring',target.x,target.y-10,'#72deff','',86,.6)
     this.float(target,'꽁꽁!','#beffff')
     this.apply(128,'얼음꽃')
     for(const m of this.monsters.slice())if(alive(m)&&dist(target,m)<86){
      if(m.n!==8&&!isKeeper(m.n))m.ice=1.35
      this.hit(m,Math.ceil(this.a.atk*1.85))
     }
    }
   }
  }else this.charge=0
  const light=this.gardenLight
  if(!light)return
  if(light.until<this.clock){this.gardenLight=undefined;return}
  if(light.next<=this.clock){
   light.next+=1
   if(dist(s,light)<=91)this.heal(Math.ceil(this.a.hp*.045))
   this.effect('ring',light.x,light.y,'#fff6a3','',91,.65)
   for(const m of this.monsters.slice())if(alive(m)&&dist(light,m)<91)
    this.hit(m,Math.ceil(this.a.atk*(s.pet>=0?.62:.4)))
  }
 }
 hit(m:Enemy,dmg:number){
  const s=this.s
  if(!alive(m)||s.phase!=='field')return
  if(s.easy)dmg=Math.ceil(dmg*1.25)
  if(m.n===8&&s.q===9&&!s.assist&&!this.ringing){
   if(s.bell)return
   const stop=Math.ceil(mobs[8].hp*.46)
   if(m.hp-dmg<=stop){dmg=Math.max(0,m.hp-stop);s.bell=1;this.mark();this.msg('댕그랑! 노란 빛을 따라 소리 종을 주워요.')}
  }
  if(seaBoss[s.q]===m.n){
   s.rivalHP=Math.max(0,m.hp-dmg)
   const phase=Math.floor((1-s.rivalHP/mobs[m.n].hp)*this.task.count+.00001)
   while(s.done.length<phase&&this.beat){this.seaLine();m.phase++}
  }else if(isKeeper(m.n)){
   const gate=Math.ceil(mobs[m.n].hp*(this.task.count-s.done.length-.62)/this.task.count)
   if(m.hp-dmg<=gate){
    this.float(m,'말의 힘!', '#c1ffff')
    s.rivalHP=m.hp=gate;m.wind=0
    this.encounter()
    return
   }
   s.rivalHP=m.hp-dmg
  }
  m.hp=Math.max(0,m.hp-dmg);m.flash=.12;this.lastTarget=m
  this.chain=this.clock-this.lastBlow<1.65?this.chain+1:1;this.lastBlow=this.clock
  this.sound(this.chain%3===0?'combo':['strike','burst','glow'][s.job])
  if(this.chain>=3&&this.chain%3===0)this.float(s,this.chain+'번 연속!','#ffdf62')
  if(dmg>this.a.atk*1.5)this.effect('burst',m.x,m.y-18,'#ffd24c','',36,.46)
  this.float(m,'−'+dmg,dmg>this.a.atk*1.5?'#ffe36e':'#fff8cf');this.effect('burst',m.x,m.y-12,'#fff5c2','',16,.21)
  if(s.job===2)this.heal(2)
  if(m.n===8&&alive(m)){
   if(m.phase===0&&m.hp<mobs[8].hp*.75){
    m.phase=1;this.msg('꿀꺽이가 작은 말랑이들을 불렀어요!')
    this.spawn(0,626,232,true);this.spawn(0,777,399,true)
   }
   if(m.phase===1&&m.hp<mobs[8].hp*.5){m.phase=2;this.msg(this.bellStage?'댕그랑! 노란 빛을 따라 소리 종을 주워요.':'더 높이 뛰어올라요. 빨간 원 밖으로 피해요!')}
   if(m.phase===2&&m.hp<mobs[8].hp*.25){m.phase=3;this.msg('마지막 힘! 더 빠르게 뛰어올라요.')}
  }
  if(m.hp>0)return
  if(m.n===8||isKeeper(m.n)||seaBoss[s.q]===m.n){
   this.effect('burst',m.x,m.y-20,'#fff6ba','',96,.92)
   this.effect('ring',m.x,m.y-15,'#ffc944','',85,.84)
  }
  m.dead=10;m.wind=0;this.sound('victory')
  if(!s.seen.includes(m.n))s.seen.push(m.n)
  if(seaBoss[s.q]===m.n){this.collectAll();this.shorePrize();return}
  const previous=level(s)
  experience(s,mobs[m.n].xp);if(level(s)!==previous){this.sound('level');this.msg(level(s)+'단계 달성!')}
  const count=3+this.zone*2
  this.drops.push({x:m.x,y:m.y,ttl:13,amount:count,item:Math.random()<.33?25+clamp(this.zone-1,0,4):-1})
  if(this.fight&&(s.q!==9||m.n===8)){
   s.done.push(m.n)
   if(s.done.length>=this.task.count){
    this.collectAll();this.complete()
   }
  }
  this.mark()
 }
 collectAll(){for(let i=0;i<this.drops.length;i++){const d=this.drops[i];this.s.gold+=d.amount;if(d.item>=0)acquire(this.s,d.item)}this.drops=[]}
 hurt(n:number){
  if(this.invuln>0||this.shield>0||this.reading||this.voice.active(5)||this.s.phase!=='field')return
  const s=this.s
  const v=Math.max(1,Math.round(n*(s.easy?.44:1)*(s.loss>=2?.6:1))-this.a.def)
  this.useTie(1,'공격 견디기')
  s.hp=Math.max(0,s.hp-v);this.invuln=.64;this.shine=.25
  this.float(s,'−'+v,'#ff987e');this.notify('hurt')
  if(!s.hp){
   s.loss++;s.hp=this.a.hp
   Object.assign(s,entry(s.zone));this.initZone()
   this.notify('rest');this.mark()
  }
 }
 monsterTick(m:Enemy,dt:number){
  const s=this.s
  if(!alive(m)){
   m.dead-=dt
   if(m.dead<=0&&!m.summoned&&m.n!==8&&!isKeeper(m.n)&&dist(m.origin,s)>70){
    m.hp=mobs[m.n].hp;m.x=m.origin.x;m.y=m.origin.y;m.wait=1
   }
   return
  }
  const v=this.voice
  if(m.n!==8&&!isKeeper(m.n)&&m.n<24&&(v.active(0)||this.returning||v.active(8)&&dist(v.origin,m)<108)){
   m.wind=0;m.flash=0;m.wait=Math.max(m.wait,.65);return
  }
  m.wait-=dt;m.flash-=dt
  if(m.ice&&m.ice>0){m.ice-=dt;return}
  if(m.n===8&&this.mouthOpen){
   this.ringTime=Math.max(0,this.ringTime-dt)
   if(!this.ringTime)m.wait=.28
   return
  }
  if(this.hush>0)return
  const info=mobs[m.n],isBoss=m.n===8||isKeeper(m.n)
  if(m.n>=24&&m.n<=27){this.seaTurn(m,dt);return}
  if(m.wind>0){
   m.wind-=dt
   if(m.wind<=0){
    if(m.n===8||m.n===13||m.n===0){
     if(walkable(this.zone,m.target.x,m.target.y,s.q))Object.assign(m,m.target)
    }
    if(m.n>=14)this.effect('bolt',m.x,m.y-26,'#ef8bc1','',dist(m,m.target),.36,Math.atan2(m.target.y-m.y,m.target.x-m.x))
    this.effect('ring',m.target.x,m.target.y,'#ff8269','',m.radius,.32)
    if(threatened(danger(m.n,m.phase),s.x-m.target.x,s.y-m.target.y,m.radius)){
     if(this.block>0){
      this.block=0;this.sound('parry');this.float(s,'되받기!','#ffef94')
      this.apply(618,'방패로 막기')
      this.effect('ring',s.x,s.y,'#ffe69c','',72,.5)
      this.hit(m,this.a.atk*2)
     }else if(this.leap.dodge){this.apply(527,'공격 피하기');this.float(s,'사뿐!','#b1ffed')}
     else this.hurt(info.atk)
    }
    if(m.n===8&&this.bellStage===2){
     this.ringTime=s.easy?5.2:3.6
     this.effect('burst',m.x,m.y-38,'#ffeda2','',45,.6)
     this.sound('talk')
    }
    m.wait=isBoss?(m.phase===3?.48:1.2):1.29
   }
   return
  }
  const distance=dist(s,m)
  const following=distance<(isBoss?221:125)||m.hp<info.hp||m.summoned
  if(following&&m.wait<=0&&distance<info.reach+(isBoss?75:0)){
   this.sound('warning');m.wind=isBoss?(m.phase===3?.75:1.1):.8;m.radius=isBoss?(m.phase>=2?65:47):info.reach*.69
   const pattern=danger(m.n,m.phase)
   if(pattern!=='spot'){
    m.wind=s.easy?2.15:1.57;m.radius=pattern==='ring'?76:pattern==='lane'?32:24
   }
   m.target={x:s.x+(pattern==='ring'?(s.x>m.x?-50:50):0),y:s.y};return
  }
  const goal=following?s:{x:m.origin.x+Math.cos(this.clock*.75+m.hue)*18,y:m.origin.y+Math.sin(this.clock*.9+m.hue)*11}
  const delta=dist(goal,m)
  const speed=dt*(following?info.speed:10)
  if(delta>(following?info.reach*.56:2))this.move(m,(goal.x-m.x)/delta*speed,(goal.y-m.y)/delta*speed)
 }
 // Keep a spatial trail, independent of refresh rate. Animals follow the bend instead of swapping sides.
 private leaveTracks(x:number,y:number){
  const {s,trail}=this
  if(!trail.length||Math.hypot(x-trail[0].x,y-trail[0].y)>12){
   trail.length=0;trail.push({x,y})
  }
  const p=trail[0],dx=s.x-p.x,dy=s.y-p.y,d=Math.hypot(dx,dy)
  for(let u=4;u<=d;u+=4)trail.unshift({x:p.x+dx*u/d,y:p.y+dy*u/d})
  if(trail.length>42)trail.length=42
 }
 behind(gap:number){
  const {s,trail}=this
  const d=trail.length?dist(s,trail[0]):0
  const units=Math.max(0,(gap-d)/4),j=Math.floor(units)
  if(j>=trail.length-1){
   const a=trail.at(-1)??s,b=Math.max(0,gap-d-4*Math.max(0,trail.length-1))
   return {x:a.x-b*.9,y:a.y+b*.31}
  }
  const a=trail[j],b=trail[j+1],t=units-j
  return {x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t}
 }
 tick(dt:number,vx=0,vy=0){
  if(this.stopped||this.s.phase!=='field')return
  const s=this.s
  this.surgeWait=Math.max(0,this.surgeWait-dt);this.surgeTime=Math.max(0,this.surgeTime-dt)
  this.bounce=Math.max(0,this.bounce-dt)
  if(this.racing&&s.rush!=null)s.rush+=dt
  this.shield=Math.max(0,this.shield-dt);this.kiteTime=Math.max(0,this.kiteTime-dt)
  if(this.slow>0){this.slow-=dt;dt*=.52}
  this.block=Math.max(0,this.block-dt)
  this.hush=Math.max(0,this.hush-dt);this.mailTime=Math.max(0,this.mailTime-dt);this.clock+=dt;this.invuln-=dt;this.shine-=dt;this.petTimer-=dt
  for(let i=0;i<5;i++)this.cd[i]=Math.max(0,this.cd[i]-dt)
  this.effects=this.effects.filter(e=>(e.t-=dt)>0)
  this.livingWords(dt)
  this.fieldStep(dt)
  if(this.stopped||s.phase!=='field')return
  const oldX=s.x,oldY=s.y,zone=s.zone
  this.navigate(dt,vx,vy)
  if(s.zone===zone){
   const distance=Math.hypot(s.x-oldX,s.y-oldY)
   this.moving=this.moving&&distance>.0001
   this.stride.record(this.moving?distance:0,dt)
   if(this.moving)this.leaveTracks(oldX,oldY)
  }
  if(s.ties&&(vx||vy)&&this.moving&&!this.roll&&!this.leap.up){
   this.walked+=Math.min(10,Math.hypot(s.x-oldX,s.y-oldY))
   if(this.walked>68){this.useTie(2,'긴 걸음으로 달리기');this.walked=0}
  }
  if(this.stopped||s.phase!=='field')return
  if(this.inSea&&!this.duel&&s.q!==32&&(s.assist||this.moving&&!this.following&&(vx||vy))){
   const t=this.goal()
   if(t?.kind==='dive'&&dist(t,s)<27)this.diveStep(t)
   if(this.stopped||s.phase!=='field')return
  }
  if(s.pet===5&&this.petTimer<=0){this.bounce=1.8;this.heal(Math.ceil(this.a.hp*.05));this.petTimer=6-this.friendship}
  this.bubbles(dt)
  if(this.stopped||s.phase!=='field')return
  if(s.pet===4&&this.petTimer<=0){this.shield=Math.max(this.shield,1.7);this.petTimer=7-this.friendship}
  if(s.pet===2&&this.petTimer<=0){this.heal(Math.ceil(this.a.hp*.05));this.petTimer=5-this.friendship}
  const target=this.behind(22),p=this.partner
  const amount=follow(10,dt),dx=(target.x-p.x)*amount,dy=(target.y-p.y)*amount
  p.x+=dx;p.y+=dy
  if(Math.abs(dx)>dt*6)this.buddyLeft=dx<0
  const travelled=Math.hypot(dx,dy)
  this.buddy.record(travelled>dt*4?travelled:0,dt,38)
  this.special(dt)
  if(this.stopped||s.phase!=='field')return
  if(this.held)this.attack()
  else if(s.auto){
   const target=this.nearest(this.job.reach)
   if(target)this.attack(0,target)
  }
  if(this.stopped||s.phase!=='field')return
  for(const b of this.balls){
   if(!alive(b.enemy))b.ttl=0
   b.ttl-=dt
   const dx=b.enemy.x-b.x,dy=b.enemy.y-10-b.y,d=Math.hypot(dx,dy)
   if(b.ttl<=0)continue
   if(d<dt*310+5){this.hit(b.enemy,b.damage);b.ttl=0}
   else{b.x+=dx/d*dt*310;b.y+=dy/d*dt*310}
  }
  this.balls=this.balls.filter(b=>b.ttl>0)
  if(s.phase!=='field')return
  for(const e of this.monsters){
   this.monsterTick(e,dt)
   if(this.stopped)return
  }
  this.drops=this.drops.filter(d=>{
   d.ttl-=dt
   if(dist(s,d)<(s.pet===0?89+28*this.friendship:48)||d.ttl<0){
    s.gold+=d.amount;if(d.item>=0)acquire(s,d.item)
    this.sound('coin');this.float(d,'금화 +'+d.amount,'#ffe15e');return false
   }return true
  })
 }
}
