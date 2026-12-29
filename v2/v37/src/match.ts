import {badge,match,stalls} from './folk'
export type FairRecord={stage:number,wins:number,points:number,tries:number,boosts:number,stack:number[],misses:number,cheer?:number}
export const fresh=(stage:number,charm?:number):FairRecord=>({stage,wins:0,points:0,tries:0,boosts:badge(charm)===4?2:1,stack:[],misses:0})
type Body={x:number,y:number,vx:number,vy:number}
const body=(x:number,y:number):Body=>({x,y,vx:0,vy:0})
const bound=(n:number,a:number,b:number)=>Math.max(a,Math.min(b,n))
const distance=(a:Body,b:Body)=>Math.hypot(b.x-a.x,b.y-a.y)
type Notice=(kind:'point'|'miss'|'hit'|'settled',text:string)=>void
export class Match{
 elapsed=0
 phase=0
 lock=0
 last=''
 word=''
 message=''
 until=0
 // Faithfully resume at a completed throw or bout. No timer runs while closed.
 state:'ready'|'arc'|'fall'|'us'|'them'|'pause'|'finished'='ready'
 player=body(0,0)
 rival=body(0,0)
 angle=0
 moves=0
 assist=false
 kick=0
 dest=0
 jar=0
 progress=0
 time=0
 used=false
 prize=0
 posts:Body[]=[]
 contact=false
 bond=0
 constructor(public d:FairRecord,public job:number,public easy:boolean,public charm:number|undefined,public cub:boolean,private report:Notice=()=>{}){
  this.reset()
  if(d.wins>=this.stall.count)this.state='finished'
 }
 get i(){return this.d.stage}
 get stall(){return stalls[this.i]}
 get mode(){return this.stall.mode}
 get style(){return match(this.i)}
 get foe(){return this.style===3?(this.d.wins+this.moves)%3:this.style}
 get plus(){return this.easy||this.d.misses>=2}
 get wide(){return (this.plus?13:0)+(this.assist?38:0)}
 get slow(){return (this.plus?.74:1)*(badge(this.charm)===2?.77:1)*(this.assist?.56:1)}
 get active(){return this.state==='ready'}
 get bottom(){return 191-this.d.wins*21}
 get peg(){return this.d.stack.at(-1)??240}
 get reach(){return (this.mode==='cake'?(this.i===8?34:44):26)+this.wide}
 get aimX(){return (this.mode==='cake'?239:301)+(this.mode==='cake'?157:131)*Math.sin(this.phase)}
 get potX(){return this.i===4?320+Math.cos(this.phase*.66)*68:278+this.d.wins*35}
 get fall(){return (1-Math.cos(this.phase))*.5}
 get line(){return this.mode==='jegi'?167-Math.min(73,this.wide):0}
 get jigY(){return 37+this.fall*170}
 get inRange(){
  if(this.mode==='jegi')return this.jigY>=this.line&&this.phase<=Math.PI*1.05
  if(this.mode==='push')return this.aimError<.18
  return Math.abs(this.aimX-(this.mode==='cake'?this.peg:this.potX))<=this.reach
 }
 get aimError(){const a=this.rival,b=this.player;return Math.abs(Math.atan2(Math.sin(this.angle-Math.atan2(a.y-b.y,a.x-b.x)),Math.cos(this.angle-Math.atan2(a.y-b.y,a.x-b.x))))}
 get radii(){
  const shrink=this.style===3?Math.min(16,this.moves*5):0
  return [199-shrink,100-shrink*.5]
 }
 get charge(){return .5+.5*Math.sin(this.phase)}
 get strong(){return this.mode==='push'&&this.charge>=.82}
 get power(){return (452+Math.min(175,this.moves*72+this.d.misses*35))*(this.strong?1.32:1)*(this.job===0?1.065:1)*(this.assist?1.5:1)*(badge(this.charm)===3?1.2:1)}
 reset(){
  const n=this.d.wins,i=this.i
  this.player=body(161,120+((i+3*n)%5-2)*11)
  this.rival=body(300+(n%2)*12,120+Math.sin(n*4+i*2)*30)
  this.posts=this.style>=2?[body(244,60),body(244,180)]:[]
  this.autoAim()
  this.phase=this.mode==='jegi'?0:-Math.PI/2
  this.contact=false;this.state='ready';this.assist=false;this.moves=0;this.time=0
 }
 autoAim(){this.pointAt(this.rival.x,this.rival.y)}
 pointAt(x:number,y:number){
  if(!this.active&&this.state!=='pause'&&this.state!=='us'&&this.state!=='them')return
  this.angle=Math.atan2(y-this.player.y,x-this.player.x)
 }
 steer(n:number){if(this.active)this.angle+=n*.115}
 boost(){
  if(!this.active||this.d.boosts<=0||this.assist)return false
  this.d.boosts--;this.assist=true
  return true
 }
 act(){
  if(!this.active||this.lock>0)return false
  const mode=this.mode
  this.d.tries++
  this.used=this.inRange
  if(mode==='push'){
   if(this.assist||this.job===1&&this.aimError<.25)this.autoAim()
   this.used=this.inRange
   this.launch(this.player,this.angle,this.power)
   if(this.strong)this.report('settled','으랏차! 힘껏 밀었어요!')
   this.state='us';this.contact=false
   return true
  }
  if(mode==='jegi'){
   this.kick=.24
   if(this.used){
    const perfect=Math.abs(this.jigY-187)<12
    this.phase=0;this.success(perfect)
   }else this.fail(this.phase<Math.PI?'조금 이르다! 금빛 띠까지 기다려요.':'다음에 내려올 때 차요.')
   return true
  }
  this.dest=this.aimX;this.jar=this.potX;this.progress=0
  this.state=mode==='cake'?'fall':'arc'
  return true
 }
 private success(perfect:boolean){
  const d=this.d
  const bonus=Math.round((perfect?150:100)*(badge(this.charm)===0?1.2:1)*(this.cub?1.1+.05*this.bond:1))
  this.prize=bonus;d.points+=bonus;d.wins++;d.misses=0
  if(d.wins===2)d.boosts++
  this.assist=false
  this.last=(perfect?'멋져요! +':'성공! +')+bonus;this.until=this.elapsed+.86
  this.lock=.23;this.time=0
  this.state=d.wins>=this.stall.count?'finished':this.mode==='push'?'pause':'ready'
  this.report('point',this.last)
 }
 private fail(line:string){
  this.d.misses++
  if(this.d.misses%2===0&&this.d.boosts===0)this.d.boosts++
  this.last=line;this.until=this.elapsed+1.35;this.lock=.2;this.time=0
  this.state=this.mode==='push'?'pause':'ready'
  this.report('miss',line)
 }
 private launch(a:Body,angle:number,power:number){
  a.vx=Math.cos(angle)*power;a.vy=Math.sin(angle)*power;this.time=0
 }
 private knocked(a:Body){
  const [rx,ry]=this.radii
  return ((a.x-240)/rx)**2+((a.y-120)/ry)**2>1
 }
 private collide(a:Body,b:Body,fixed:boolean){
  const d=distance(a,b),width=fixed?35:43
  if(d>=width||!d)return
  const nx=(b.x-a.x)/d,ny=(b.y-a.y)/d,s=(width-d)*(fixed?1:.5)
  a.x-=s*nx;a.y-=s*ny
  if(!fixed){b.x+=s*nx;b.y+=s*ny}
  const v=(a.vx-b.vx)*nx+(a.vy-b.vy)*ny
  if(v<=0)return
  const impulse=v*(fixed?2.12:.982)
  a.vx-=nx*impulse;a.vy-=ny*impulse
  if(!fixed){
   b.vx+=nx*impulse;b.vy+=ny*impulse
   if(this.state==='us')this.contact=true
  }
  if(v>36)this.report('hit',fixed?'두둥!':'쿵!')
 }
 private physics(dt:number){
  this.time+=dt
  const a=this.player,b=this.rival
  for(const p of [a,b]){
   p.x+=p.vx*dt;p.y+=p.vy*dt
   const drag=Math.exp(-2.05*dt);p.vx*=drag;p.vy*=drag
   for(const post of this.posts)this.collide(p,post,true)
  }
  this.collide(a,b,false)
  if(this.knocked(b)){this.success(this.moves===0);return}
  if(this.knocked(a)){this.fail('밖으로 나갔어요. 이 판만 다시 도전!');return}
  if(this.time<1.37&&Math.hypot(a.vx,a.vy,b.vx,b.vy)>28)return
  a.vx=a.vy=b.vx=b.vy=0
  if(this.state==='us'){
   const foe=this.foe
   if(foe===1)b.y=bound(222-b.y,76,161)
   if(foe===2){b.y=240-b.y;b.x=bound(b.x,248,348)}
   const hit=Math.atan2(a.y-b.y,a.x-b.x)
   this.state='them'
   const strength=(foe===0?326:foe===1?298:284)*(this.plus?.74:1)*(this.job===2?.89:1)
   this.launch(b,hit+(foe===1?.12:0),strength)
   this.report('settled',['멧돼지처럼 돌진!','달토끼의 옆걸음!','여우의 둔갑술!'][foe])
  }else{
   this.state='ready';this.time=0;this.moves++;this.phase=-Math.PI/2;this.autoAim()
   this.report('settled','다시 내 차례!')
  }
 }
 tick(dt:number){
  this.elapsed+=dt;this.lock=Math.max(0,this.lock-dt);this.kick=Math.max(0,this.kick-dt)
  if(this.state==='finished'){this.time+=dt;return}
  if(this.state==='pause'){if((this.time+=dt)>.86)this.reset();return}
  if(this.mode==='push'){
   if(this.active)this.phase+=dt*(this.plus?2.3:2.9)
   // Fixed-size substeps also resolve quick glancing blows at low display rates.
   while(dt>0&&(this.state==='us'||this.state==='them')){
    const step=Math.min(dt,1/120)
    this.physics(step);dt-=step
   }
  }else if(this.active){
   const speed=this.mode==='jegi'?(this.i===6?[2.52,3.56,2.89,3.83,3.08][this.d.wins]:2.5):this.mode==='cake'?(this.i===8?1.84:1.47):this.i===4?1.93:1.68
   this.phase+=speed*this.slow*dt
   if(this.mode==='jegi'&&this.phase>Math.PI*1.05){
    this.phase=0;this.d.tries++;this.fail('놓쳐도 괜찮아요. 다시 톡!')
   }
  }else{
   this.progress=Math.min(1,this.progress+dt*(this.mode==='cake'?2.6:1.67))
   if(this.progress>=1){
    const dx=this.dest-(this.mode==='cake'?this.peg:this.jar)
    if(this.used){
     if(this.mode==='cake')this.d.stack.push(bound(this.peg+dx*.44,165,320))
     this.success(Math.abs(dx)<=11)
    }else this.fail(this.mode==='cake'?'가운데가 겹칠 때 놓아요.':'별이 항아리에 닿을 때 던져요.')
    this.phase=this.dest<235?-Math.PI/2:Math.PI/2
   }
  }
 }
}
