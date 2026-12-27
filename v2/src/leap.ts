import {Point,walkable} from './world'

// Height is measured above the same footprint throughout the arc.
export const duration=.56,apex=33
export const lift=(age:number)=>age<=0||age>=duration?0:4*apex*(age/duration)*(1-age/duration)
export class Leap {
 age=2
 queued=false
 last:Point={x:0,y:0}
 get high(){return lift(this.age)}
 get friend(){return lift(this.age-.085)*.73}
 get up(){return this.age<duration}
 get dodge(){return this.high>=14}
 get ready(){return this.age>=duration+.1}
 reset(){this.age=2;this.queued=false}
 start(p:Point){
  if(!this.ready){
   if(this.age>=duration-.04)this.queued=true
   return false
  }
  this.last={x:p.x,y:p.y};this.age=0;this.queued=false
  return true
 }
 step(dt:number,s:Point&{zone:number,q:number}){
  const flying=this.up
  if(flying&&walkable(s.zone,s.x,s.y,s.q))this.last={x:s.x,y:s.y}
  this.age=Math.min(2,this.age+dt)
  if(flying&&!this.up){
   if(!walkable(s.zone,s.x,s.y,s.q))Object.assign(s,this.last)
   return true
  }
  return false
 }
}
