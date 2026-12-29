import type {Point} from './world'

// Only locomotion is faster. All other clocks, including combat and jumps, run in seconds.
export const pace=1.5
export const cycle=52 // two 26-unit footfalls on the 48-unit hero
export const follow=(rate:number,dt:number)=>-Math.expm1(-rate*dt)
export function facing(dx:number,dy:number,old:number){
 const x=Math.abs(dx),y=Math.abs(dy)
 if(x+y<1e-5)return old
 // Keep the last axis near a diagonal to prevent side/front flicker.
 return x>y*(old%2?.81:1.18)?dx<0?1:3:dy<0?2:0
}
export const walkFrame=(phase:number,low=false)=>16+(low?16:0)+(Math.round(phase*16)&15)

export class Stride{
 private elapsed=0
 phase=0
 moving=false
 stop(){
  this.elapsed=0;this.phase=0;this.moving=false
 }
 // Integrate a short start from 40% to full speed. Releasing input never adds travel.
 budget(dt:number,speed:number){
  const ramp=.044
  const left=ramp-this.elapsed,span=Math.min(left,dt)
  this.elapsed+=span
  return speed*(dt-.6*span*(left-span*.5)/ramp)
 }
 record(distance:number,dt:number,size=48){
  if(distance<.0001){this.stop();return}
  this.moving=true
  this.phase=(this.phase+Math.min(distance*48/(size*cycle),dt*3.65))%1
 }
 frame(low=false){return this.moving?walkFrame(this.phase,low):low?12:0}
}

type Clear=(x:number,y:number)=>boolean
// Skip grid turns only along a visible, walkable corridor. Leave a margin at corners.
export function straighten(start:Point,points:Point[],open:Clear){
 if(points.length<2)return points
 const result:Point[]=[]
 let a=start
 const visible=(b:Point)=>{
  const dx=b.x-a.x,dy=b.y-a.y,n=Math.ceil(Math.hypot(dx,dy)/2)
  for(let i=1;i<n;i++){
   const x=a.x+dx*i/n,y=a.y+dy*i/n
   if(!open(x,y)||!open(x-1,y-1)||!open(x+1,y+1)||!open(x+1,y-1)||!open(x-1,y+1))return false
  }
  return open(b.x,b.y)
 }
 for(let j=0;j<points.length;j++){
  let k=points.length-1
  while(k>j&&!visible(points[k]))k--
  j=k;a=points[j];result.push(a)
 }
 return result
}

// Subdivide fast steps so a thin wall cannot be skipped, and slide on the free axis.
export function slide(p:Point,dx:number,dy:number,open:Clear){
 const pieces=Math.max(1,Math.ceil(Math.max(Math.abs(dx),Math.abs(dy))/2))
 dx/=pieces;dy/=pieces
 for(let i=0;i<pieces;i++){
  if(dx&&open(p.x+dx,p.y))p.x+=dx
  if(dy&&open(p.x,p.y+dy))p.y+=dy
 }
}

// Spend the remaining distance after a waypoint, even on a slow display.
export function advance(p:Point,way:Point[],left:number,open:Clear){
 while(way.length&&left>1e-6){
  const target=way[0],x=target.x-p.x,y=target.y-p.y,d=Math.hypot(x,y)
  if(d<.001){way.shift();continue}
  const len=Math.min(left,d),a=p.x,b=p.y
  slide(p,x*len/d,y*len/d,open)
  if(Math.hypot(target.x-p.x,target.y-p.y)<.001)way.shift()
  else if(Math.hypot(p.x-a,p.y-b)<.001)return false
  left-=len
 }
 return true
}
