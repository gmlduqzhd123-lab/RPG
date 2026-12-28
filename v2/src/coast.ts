import {opponent,slopes} from './winter'

export type Track={i:number,won:number,points:number,chain:number,peak:number,miss:number,fire:number,word?:number,warm:number,guard?:boolean}
export const newTrack=(i:number):Track=>({i,won:0,points:0,chain:0,peak:0,miss:0,fire:1,warm:0})
export const validTrack=(d:Track,i:number)=>!!d&&d.i===i&&!!slopes[i]&&[d.won,d.points,d.chain,d.peak,d.miss,d.fire].every(n=>Number.isSafeInteger(n)&&n>=0)&&d.won<=slopes[i].count&&Number.isFinite(d.warm)&&d.warm>=0&&d.warm<=7
export type Move='jump'|'duck'|'throw'
export type Snow={x:number,h:number,speed:number,kind:'seed'|'wood'|'bell'|'bud'|'rabbit'|'branch'|'spike'|'gust'|'feather',high:boolean}
export const rider=91,ground=187
type Shot={x:number,h:number,homing:boolean}
type Notice=(kind:'point'|'bump'|'throw'|'jump'|'ward',msg:string)=>void
// Distances are in scene pixels. Height is measured up from the snow.
export class Coast{
 path=0
 t=0
 h=0
 v=0
 crouch=0
 hops=0
 daze=0
 cooldown=0
 respawn=0
 flash=0
 prize=0
 get guard(){return this.d.guard===true}
 set guard(v:boolean){this.d.guard=v}
 freed?:Snow
 count=0
 elapsed=0
 hint=''
 until=0
 waiting=true
 shots:Shot[]=[]
 target?:Snow
 bond=0
 constructor(public d:Track,public job:number,public easy:boolean,public bird:boolean,private say:Notice=()=>{}){
  this.count=Math.max(0,d.won-1)
  if(this.fight&&this.guard)this.respawn=.8
  if(!this.over&&!this.fight)this.spawn()
 }
 get i(){return this.d.i}
 get stage(){return slopes[this.i]}
 get foe(){return opponent(this.i)}
 get fight(){return this.foe>=0}
 get over(){return this.d.won>=this.stage.count}
 get helped(){return this.easy||this.d.miss>=2}
 get warm(){return this.d.warm>0}
 get low(){return this.h<5&&this.crouch>0}
 get high(){return this.foe===1||this.foe===3&&[1,2,4,7].includes(this.d.won)}
 get enemyH(){return (this.high?100:31)+Math.sin(this.t*3)*(this.high?8:3)}
 get enemyX(){return (this.foe===0&&this.guard?345:391)+Math.cos(this.t*2)*10}
 get speed(){return (this.helped?.8:1)*(this.warm?.88:1)}
 whiffs=0
 get radius(){return 27+(this.bird?6+4*this.bond:0)+(this.helped?13:0)}
 get danger(){return this.target?.kind==='gust'||this.target?.kind==='feather'||this.target?.kind==='spike'||this.target?.kind==='branch'}
 // The trail gives an explicit cue, never an answer selection.
 get cue(){
  const a=this.target
  if(this.over)return '꽃이 피었어요!'
  if(this.waiting)return '아무 동작으로 출발해요'
  if(this.daze>0)return '괜찮아요. 이어서 가요!'
  if(this.fight&&!this.guard){
   if(this.high&&this.h<38&&!this.warm)return '뛰면서 던져요!'
   return this.foe===2?'지금 던져요!':'눈덩이를 던져요!'
  }
  if(!a)return this.fight?'다음 공격을 살펴요':'다음 길을 살펴요'
  if(a.kind==='rabbit'||a.kind==='bud')return a.high&&this.h<40&&!this.warm?'뛰면서 던져요!':'눈덩이를 던져요!'
  const close=(a.x-rider)/(a.speed*this.speed)<.66
  const up=this.danger?!a.high:a.high
  return (close?'지금 ':'가까이 오면 ')+(up?'뛰어요!':'숙여요!')
 }
 spawn(){
  const n=this.d.won,i=this.i
  let kind:Snow['kind']='seed',high=true
  if(i===1){kind='rabbit';high=false}
  if(i===2){kind='wood';high=false}
  if(i===4){kind='bell';high=n%2===0}
  if(i===6){high=[1,3,4].includes(n);kind=high?'branch':'spike'}
  if(i===8){kind='bud';high=[1,3,5].includes(n)}
  if(this.fight){
   high=this.foe===1||this.foe===3&&[1,3,4,6].includes(this.count%8)
   kind=this.foe===1?'feather':this.foe===3?'gust':'spike'
   this.count++
  }
  const speed=this.fight?[146,155,175,183][this.foe]:120+i*6
  this.target={x:this.fight?341:441,h:high?(this.fight||kind==='branch'?47:93):kind==='wood'?10:24,kind,high,speed}
 }
 boost(no:number){
  if(this.d.fire<=0||this.warm||this.over)return false
  this.d.fire--;this.d.warm=this.job===2?7:5;this.d.word=no
  this.daze=0;this.waiting=false
  return true
 }
 act(move:Move){
  if(this.over||this.daze>0)return
  this.waiting=false
  if(move==='jump'){
   if(this.hops>=2||this.h>100)return
   this.crouch=0;this.v=this.hops?213:315;this.hops++;this.say('jump','')
  }else if(move==='duck'){
   this.v=-480;this.crouch=1.06
  }else if(!this.cooldown){
   this.cooldown=this.job===1?.26:.39
   this.shots.push({x:rider+21,h:this.h+23,homing:this.warm||this.d.miss>=2||this.whiffs>=3})
   this.say('throw','')
  }
 }
 private point(){
  const d=this.d
  this.whiffs=0;d.won++;d.miss=0;d.chain++;d.peak=Math.max(d.peak,d.chain)
  this.prize=90+Math.min(5,d.chain)*10
  d.points+=this.prize
  if(d.won%2===0)d.fire=Math.min(3,d.fire+1)
  this.freed=this.target
  this.target=undefined;this.shots=[];this.respawn=this.fight?.8:.46;this.flash=.62
  this.guard=this.fight
  const msg=['씨앗을 품었어요','토끼가 폴짝!','땔감 한 묶음','금이 갔어요!','딸랑딸랑!','날개가 가벼워져요','잘 피했어요!','쩍!','활짝!','봄이 다가와요'][this.i]
  this.hint=msg+' +'+this.prize;this.until=this.t+.84
  this.say('point',msg)
 }
 private bump(){
  const d=this.d
  d.chain=0;d.miss++;this.target=undefined;this.shots=[]
  this.respawn=.5;this.daze=this.job===0?.21:.4
  if(d.miss>=2){d.fire=Math.max(d.fire,1);this.guard=false}
  this.hint=d.miss>=2?'길이 느려졌어요. 다시 해 봐요!':'하나 더 와요. 다시 해 봐요!'
  this.until=this.t+1.15;this.say('bump',this.hint)
 }
 tick(dt:number){
  if(this.over){this.elapsed+=dt;return}
  if(this.waiting)return
  while(dt>0&&!this.over){const t=Math.min(dt,1/90);this.step(t);dt-=t}
 }
 private step(dt:number){
  this.t+=dt;this.path+=dt*(125+this.i*5)*this.speed*(this.daze>0?.24:1)
  this.crouch=Math.max(0,this.crouch-dt);this.cooldown=Math.max(0,this.cooldown-dt)
  this.daze=Math.max(0,this.daze-dt);this.flash=Math.max(0,this.flash-dt)
  this.respawn=Math.max(0,this.respawn-dt);this.d.warm=Math.max(0,this.d.warm-dt)
  this.v-=563*dt;this.h+=this.v*dt
  if(this.h<=0){this.h=this.v=this.hops=0}
  if(this.h>125){this.h=125;this.v=0}
  if(!this.target&&!this.respawn&&(!this.fight||this.guard))this.spawn()
  const a=this.target
  if(a)a.x-=a.speed*this.speed*dt
  const hitIce=a&&(a.kind==='rabbit'||a.kind==='bud')
  for(const p of this.shots){
   p.x+=dt*405
   const tx=hitIce?a.x:this.enemyX,th=hitIce?a.h:this.enemyH
   if(p.homing)p.h+=Math.max(-280*dt,Math.min(280*dt,th-p.h))
   if((hitIce||this.fight)&&Math.abs(p.x-tx)<(this.fight?32:18)&&Math.abs(p.h-th)<this.radius){
    if(this.guard){p.x=999;continue}
    this.point();return
   }
   if(this.fight&&!this.guard&&p.x>tx+40&&p.x<500){
    p.x=999;this.whiffs++
    if(this.whiffs>=3)this.hint='이제 눈덩이가 따라가요!'
    else if(this.high)this.hint='높이 뛰며 던져요!'
    else this.hint='땅에 닿을 때 던져요!'
    this.until=this.t+.7
   }
  }
  this.shots=this.shots.filter(p=>p.x<500)
  if(!a)return
  const dx=a.x-rider
  if(this.danger&&dx<15){
   const avoid=a.high?this.low:this.h>31
   if(!avoid&&!this.warm&&!(this.d.miss>=2&&this.fight)){this.bump();return}
   if(!this.fight){this.point();return}
   this.target=undefined;this.guard=false
   this.hint=avoid?'잘 피했어요!':'막아 냈어요!';this.until=this.t+.68;this.say('ward',this.hint);return
  }
  if(!hitIce&&Math.abs(dx)<this.radius&&(this.warm||(a.high?this.h>44:this.low))){this.point();return}
  if(dx< -this.radius)this.bump()
 }
}
