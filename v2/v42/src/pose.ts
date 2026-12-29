// Shared by the village and the snow course. These poses never change equipment.
export const activity={sled:48,duck:49,swing:50,seat:51,jump:52,sleep:53} as const
// All joints are in the same 48-unit cell. (24,47) is the ground contact.
export function figurePose(f:number,dir:number){
 const back=dir===2,side=dir%2===1,walk=f>=16&&f<activity.sled
 const low=f===12||walk&&f>=32,tuck=f===activity.duck,seated=f>=activity.sled&&f<=activity.seat,atPlay=f>=activity.sled&&f<=activity.sleep
 const rise=f===14||f===activity.jump,land=f===15,joy=f===10,roll=f===9,guard=f===13
 const phase=f%16*Math.PI/8,step=walk?Math.sin(phase):f===1?1:f===3?-1:0
 const swing=walk?Math.cos(phase):0
 const bob=walk?(low?.38:.63)*Math.cos(phase*2):0
 const dy=low?2+bob:tuck?4.25:seated?2.45:roll?3.15:f===5||f===6?1.35:f===11||guard?.65:f===2?.44:rise||joy?-.72:bob-.34*Math.abs(step)
 const tilt=tuck?.24:seated?-.095:roll?.2:f===5?-.16:f===6?-.14:f===7?.16:f===8?.09:
  (side?(low?.087:walk?.049:0):0)+step*(side?.02:.036)
 // Let the neck absorb some of the lean. Keep the eyes level between footfalls.
 const headX=24+(side?1.2:0)+tilt*10,headY=17.3+dy-bob*.32+(tuck?2.5:0)
 function foot(i:number){
  const front=step*i,air=rise||land
  const x=24+i*(side?1.28:3.65)+(side?front*(low?3.65:5.75):step*.42)+
   (air?i*1.7:0)+(seated?(side?7.4+i*1.72:1.27*i):0)
  const raised=Math.max(0,swing*i)*(low?1.65:3.16)
  const depth=side?0:(back?1:-1)*front
  const y=46.35-(seated?.65:0)-raised-Math.max(0,depth)*2.2-(roll?3:rise&&i===-1||land&&i===1?3.9:0)
  return {x,y,front}
 }
 function arm(i:number,armed:boolean){
  // A shoulder socket follows the collar. The wrist aims independently of the head.
  const sx=24+i*(side?5.67:6.28),sy=30.48+dy+tilt*(sx-24)
  const forward=-step*i*(back?-1:1)
  let x=24+i*(armed?10.72:9.91),y=armed?35.43:36.81
  if(side){
   x+=armed?-1.24+forward*1.94:.95+forward*2.31
   y-=Math.abs(forward)*1.28+forward*.46
  }else{
   x+=i*(.56*forward-.37*swing)
   y-=forward*1.54+.4*Math.abs(step)
  }
  if(joy){x=24+i*13.9;y=25.9}
  else if(rise||land){x=24+i*(rise?12.65:13.4);y=rise?30.6:33}
  else if(f===5){x=24+i*10.55;y=33.1}
  else if(f===6){x=24+i*(armed?12.75:7.2);y=armed?28.95:34.95}
  else if(f===7){x=24+i*(armed?12.9:10.5);y=armed?32.4:35.35}
  else if(f===8){x=24+i*(armed?10.85:8.6);y=armed?36.25:35.7}
  else if(guard||roll){x=24+i*(armed?8.65:4.3);y=armed?34.45:33.75}
  else if(f===11){x=24+i*(armed?10.35:7.15);y=35.65}
  else if(low){y-=.8}
  else if(seated){x=24+i*(f===activity.swing?14.55:7.5)+(side&&f!==activity.swing?2.1:0);y=f===activity.swing?30.8:35.6}
  y+=dy
  // Bend the elbow outward beside the ribs, then under the hand when raised.
  const dx=x-sx,dyArm=y-sy,len=Math.hypot(dx,dyArm)
  const bend=Math.sqrt(Math.max(.65**2,Math.min(3.15**2,4.22**2-len*len*.25)))
  const raised=joy||rise||land||f===6&&armed||f===7&&armed||f===activity.swing
  const inward=(raised?-i:i)*bend/len
  const ex=sx+dx*.49+inward*dyArm
  const ey=sy+dyArm*.49-inward*dx
  return {i,sx,sy,ex,ey,x,y}
 }
 return {side,back,walk,step,swing,low,seated,atPlay,tuck,joy,guard,roll,tilt,dy,headX,headY,arm,foot}
}
export type Figure=ReturnType<typeof figurePose>
export type Limb=ReturnType<Figure['arm']>
