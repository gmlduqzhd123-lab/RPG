import {activity,figurePose,Limb} from './pose'
import {ink,Brush} from './ink'

const gems=['#7ce4fa','#ff8490','#88ed8b','#c192ff','#ffc14d','#fd91d9','#84f7d6']
const outline='#412843',gold='#ffcc53',rim='#975229',light='#fffad4'
export function drawPlayer(c:Brush,j:number,f:number,dir:number,gear:number[],npc=-1){
 const {path,oval,line,star,flower,wash}=ink(c)
 const stance=figurePose(f,dir)
 const {side,back,walk,dy,step,swing,tilt,joy,guard,roll,headX,headY,seated,atPlay}=stance
 const local=npc>=0,warrior=!local&&j===0,attack=f>=6&&f<=8
 const jewel=(slot:number,def:string)=>!local&&gear[slot]>=0?gems[gear[slot]%7]:def
 const coat=local?['#6e93ba','#2da387','#e68944','#cc5366','#7666af','#9db743','#e48198','#4984b8'][npc%8]:['#3872aa','#8051ad','#70b98b'][j]
 const sign=local?0:gear[7]||0
 const braid=['','#ff8150','#87dc7e','#76dafa'][sign]
 const cape=['','#81deb0','#ed71a7','#faac36'][gear[5]]||coat
 const hair=local?['#492838','#924e35','#554252','#b9b6cc','#3b3140'][npc%5]:['#753819','#633487','#265975'][j]
 const shade=local?'#342438':['#3d1e1f','#402050','#173044'][j]
 const trim=gear[2]>10?jewel(2,light):j===2?'#fffce1':gold
 const metal=wash(8,20,'#fbfdff','#a0b7d1','#eff7fe','#849abc')
 const skin=wash(16,32,'#f6ab7f','#ffdcad','#ffe4c4')
 c.save()
 if(dir===1||back){c.translate(48,0);c.scale(-1,1)}
 if(local){c.translate(24,47);c.scale(.79,.79);c.translate(-24,-47)}
 const cloth=wash(27+dy,37+dy,light,coat,coat,shade)
 const leather=wash(-5,0,'#bb6443','#854333','#582e31')
 const left=stance.arm(-1,false),right=stance.arm(1,!local&&!atPlay)
 function boot(i:number){
  const {x,y,front}=stance.foot(i)
  const hip=24+i*3,top=(seated?37.3:36.3)+dy,knee=hip+(x-hip)*.46+(side?1.3:0)
  const height=seated?40.6:(top+y-2)*.5
  for(const [color,width] of [[outline,5],[seated?coat:shade,3.35]] as const){
   line(hip,top,knee,height,color,width);line(knee,height,x,y-3,color,width)
  }
  c.save();c.translate(x,y);c.scale(side?1:i,1)
  if(seated)c.rotate(side?-.28:i*.17)
  c.rotate(side?front*-.116:0)
  path('M-2.48 -4.6 L2.04 -4.6 L2.14 -3.4 Q4.31 -3.14 3.68 -1 Q3.31 .21 -1.78 -.34 Q-3.13 -.54 -2.48 -4.6Z',leather,outline,.86)
  path('M-2.21 -1.43 Q.23 -.69 3.49 -1.48','',outline,.62)
  path('M-2.6 -4.88 Q-.42 -4.26 2.37 -4.88 L2.25 -3.49 Q.15 -2.98 -2.66 -3.56Z',jewel(3,gold),outline,.56)
  oval(1.57,-2.48,.88,.37,'#ffbe7f');c.restore()
 }
 const rear=side?1:step*(back?-1:1)>0?-1:1
 if(!seated){boot(rear);boot(-rear)}
 function mantle(){
  c.save()
  c.translate(24,30+dy);c.rotate(tilt*.44+(side?.12:0)+swing*.04);c.translate(-24,-30)
  const hem=42-Math.max(0,dy-1)*.67
  c.save();c.translate(0,-Math.max(0,dy-1.1)*1.12)
  if(sign===1)path('M18 30 Q8 32 8 43 L15 40 L23 44 L31 40 L38 43 Q39 35 30 30Z','#e95b3e',outline,.84)
  if(sign===2)for(const i of [-1,1])oval(24+i*12,36,4.2,7.6,'#65ad6b',shade,.86,-i*.73)
  if(sign===3)for(const i of [-1,1]){
   c.save();c.translate(24,32);c.scale(i,1)
   path('M8 3 Q13 0 20 -6 Q20 -1 16 2 L19 1 Q17 6 9 9Z','#bcefff',outline,.75);c.restore()
  }
  c.restore()
  c.translate(side?-2:0,0)
  path(`M17 29 Q14 34 10 ${hem-2} Q21 ${hem+3} 37 ${hem-2} Q33 35 31 29Z`,wash(29,hem,shade,cape),outline,.94)
  path(`M12 ${hem-3} Q22 ${hem+1} 35 ${hem-3}`,'',braid||gold,braid?1.43:.78)
  if(back){
   path('M19 30 L16 38 Q20 37 21 32 M28 31 L32 38 L30 32','#ffffff48')
   star(24,35,3.5,braid||gold,rim,4);star(24,35,1.7,light,'',4)
  }
  c.restore()
 }
 function tunic(){
  c.save();c.translate(24,30+dy);c.rotate(tilt);c.translate(-24,-30)
  const mid=side?26:24
  path('M18 29 Q24 26 30 29 Q30 34 32.9 39 Q24 42 15.1 39 Q18 34 18 29Z',wash(28,40,light,coat,coat),outline,.94)
  path('M18 37 L17.24 39.29 L19.75 39.51 L20 37 M28 37 L28.5 39.6 L31 39 L29.78 37','#271d5055')
  path('M16.4 38 Q24 40.44 31.6 38','',trim,1.06)
  path(`M18 30 L${mid} 34.9 L30 30 M${mid} 34.5 L${mid} 39.1`,'',trim,1.05)
  path('M17.14 35 Q24 36.35 30.86 35 L31.33 36.9 Q24 38.11 16.67 36.9Z','#784336',outline,.5)
  oval(mid,36.44,1.7,1.19,gold,rim,.5);oval(mid,36.4,.79,.6,rim)
  if(!back){
   if(warrior&&!atPlay)path('M21 30 Q14 31 7 27 L10 31 L7 33 Q15 35 22 32','#ce2b39',outline,.8)
   path(`M17.1 29 Q24 26 30.9 29 Q31 32 ${mid} 33.2 Q17 32 17.1 29Z`,local?light:warrior?'#ef3c3b':cape,outline,.72)
   path(`M18 29.7 Q${mid} 33.8 30 29.7`,'',trim,.9)
   oval(mid,32.5,1.96,1.96,jewel(4,gold),outline,.56);star(mid,32.4,1.53,light,'',4)
  }
  c.restore()
 }
 function sleeve({sx,sy,ex,ey,x,y}:Limb){
  // One silhouette from the shoulder seam to the wrist. Round the change of
  // direction at the elbow before fitting a cuff perpendicular to the forearm.
  const midX=(sx+ex)/2,midY=(sy+ey)/2
  const shape=`M${sx} ${sy} L${midX} ${midY} Q${ex} ${ey} ${(ex+x)/2} ${(ey+y)/2} L${x} ${y}`
  path(shape,'',outline,6.02);path(shape,'',cloth,4.34)
  c.save();c.translate(sx*.72+ex*.28,sy*.72+ey*.28+.28);c.rotate(Math.atan2(sx-x,y-sy))
  path('M-2.77 1.39 Q-2.94 -2.34 -.12 -2.36 Q2.83 -2.24 2.76 1.39 Q.18 2.65 -2.77 1.39Z',
   warrior?wash(-2,2,'#ffffff','#8aaacd'):wash(-2.4,2.2,'#fff9e8',coat,coat),outline,.71)
  path('M-2.36 .69 Q0 1.76 2.38 .69','',trim,.79)
  c.restore()
  c.save();c.translate(x,y);c.rotate(Math.atan2(ex-x,y-ey))
  path('M-2.12 -3.87 Q0 -3.21 2.12 -3.87 L2.48 -1.81 Q0 -.63 -2.48 -1.81Z',trim,outline,.63)
  path('M-1.71 -3.32 Q-.99 -3.04 -.35 -3.06','',light,.55)
  c.restore()
 }
 function palm({x,y,i}:Limb,grip=false){
  c.save();c.translate(x,y);c.scale(i,1)
  const fill=warrior?wash(-2,2.4,'#ffffff','#c5ddf6','#88a6c7'):wash(-2,2.4,'#ffebcd','#ffd0a0','#e58c67')
  path('M-1.62 -1.39 Q-.51 -2.64 1.14 -1.98 Q2.65 -1.23 2.17 .74 Q1.89 2.37 .13 2.28 Q-1.79 2.34 -2.12 .69 Q-2.44 -.51 -1.62 -1.39Z',fill,outline,.8)
  if(!back)path(grip?'M-.55 .48 Q-1.69 1 -2.27 -.08 Q-2.99 -1.37 -1.52 -1.59 L.14 -1.53 Q1.09 -1.14 .45 -.37':
   'M-1.87 .71 Q-2.91 -.14 -1.88 -1.04 Q-1.33 -1.5 -.49 -.63',fill,outline,.59)
  c.restore()
 }
 function weapon({x,y}:Limb){
  // Aim the tip in screen space and draw the foreshortened blade or shaft
  // from the actual grip. The flower stays outside the face throughout a strike.
  const tipX=f===6?40.4:f===7?43.12:f===8?42.25:joy?42.1:Math.min(42.7,Math.max(41.6,headX+16.39)+step*.43)
  const tipY=f===6?12.85:f===7?28.4:f===8?40.65:joy?11.5:roll?25.5:(j===1?22.45:20.24)+dy+.5*step
  const angle=Math.atan2(tipX-x,y-tipY),length=Math.hypot(x-tipX,y-tipY)
  const gem=braid||jewel(0,'#bcfaff')
  c.save();c.translate(x,y);c.rotate(angle)
  line(0,3.6,0,-length,outline,2.58);line(0,3.6,0,-length,'#b66237',1.23)
  line(-.27,-2.73,-.27,-length+.5,'#ffd987',.52)
  oval(0,3.46,1.21,1.01,gold,outline,.62)
  if(warrior){
   const tip=length+3.43
   path(`M-1.79 -3.92 L-1.88 ${4-tip} L0 ${-tip} L1.88 ${4-tip} L1.79 -3.92Z`,wash(-tip,-4,light,gem,'#7d98bf'),outline,.88)
   path(`M-1.16 -4.8 L0 ${2.1-tip} L.4 -4.8Z`,'#ffffff')
   path('M-3.84 -5.86 Q0 -3.73 3.84 -5.86 L3.11 -3.43 Q0 -2.1 -3.11 -3.43Z',gold,outline,.69)
  }else{
   c.save();c.translate(0,-length)
   oval(0,0,3.67,3.67,gold,outline,.82);oval(0,0,2.92,2.92,j===1?'#7253bf':'#25835c',rim,.38)
   if(j===2){
    flower(0,0,3.11,'#fffde7','#be8035')
    path('M.46 5.95 Q.22 3.25 3.63 2.31 Q3.8 5.12 .46 5.95Z','#9cdd52','#39563a',.53)
   }else{star(0,0,3.17,light,rim);star(-2.39,-3.33,1.29,gold,rim,4)}
   c.restore()
  }
  oval(0,warrior?-3.91:-3.24,1.32,1.32,gem,rim,.52)
  c.restore()
 }
 function shield({x,y}:Limb){
  c.save();c.translate(x,y);c.rotate(guard?.05:-.16+step*.084)
  if(guard)c.scale(1.24,1.24)
  path('M-4.86 -3.9 L0 -5.9 L4.86 -3.9 Q5 4 0 6 Q-5 4 -4.86 -3.9Z',gold,outline,.95)
  path('M-3.8 -3 L0 -4.8 L3.8 -3 Q4 3 0 4.6 Q-4 3 -3.8 -3Z','#df3842',rim,.6)
  star(0,-.35,3.5,light,rim,4);c.restore()
 }
 function hand(a:Limb){
  const armed=!local&&!atPlay&&a===right
  if(armed)weapon(a)
  palm(a,armed||f===activity.swing)
  if(warrior&&!atPlay&&a===left)shield(a)
 }
 if(!back)mantle()
 tunic()
 if(seated){boot(rear);boot(-rear)}
 sleeve(left);hand(left)
 sleeve(right)
 if(back){hand(right);mantle()}

 // Both shoulder caps sit under the chin. Only the hand and its implement
 // pass in front. Turning the face carries the ears and spectacles with it.
 c.save();c.translate(headX,headY);c.rotate(tilt*(walk?.32:.53));c.scale(.91,.91);c.translate(-24,-19)
 if(local&&npc%4===0)for(const s of [-1,1])oval(24+s*11.5,24,4.2,8,hair,outline,.7,-s*.22)
 if(local&&npc%3)oval(24,9,6.4,5.1,hair,outline,1)
 oval(24,19.4,13.6,12.7,wash(6,31,hair,shade),outline,1.1)
 if(!local&&j===1)for(const i of [-1,1])oval(24+i*10,26,3.6,7,hair,shade,.8,-i*.21)
 if(!back){
  const look=side?3.1:0
  for(const i of side?[-1]:[-1,1]){
   const x=24+look*.65+i*11
   oval(x,24.13,1.79,2.08,'#ffcda3',outline,.73)
   oval(x+i*.48,24.29,.71,1.02,'#dc866a')
  }
  oval(24+look*.65,21.8,11.35,9.87,skin,outline,.79)
  c.save();c.translate(look,0)
  for(const i of [-1,1]){
   const x=24+i*(side?4.2:5)
   oval(x+i*1.62,26,2.1,1.02,'#f58a818b')
   if(f===4||f===activity.sleep||joy||f===5){
    c.beginPath();c.moveTo(x-1.65,24.4);c.quadraticCurveTo(x,joy?20:23,x+1.65,24.4);c.strokeStyle=outline;c.lineWidth=1.25;c.stroke()
   }else{
    oval(x,23.5,2.15,2.83,wash(21,26,'#27152a','#49242d','#a95c33'),shade,.45)
    oval(x-.65,22.38,.84,.97,'white');oval(x+.69,24.86,.47,.49,light)
   }
   line(x-i*1.3,attack?20.9:19.6,x+i*1.4,19,shade,.76)
  }
  path(joy?'M22 26 Q24 31 26 26Z':f===5?'M23 28 Q24 26 25 28':'M22.65 26.9 Q24 28.45 25.35 26.9',joy?'#ff8e82':'',outline,.76)
  c.restore()
  path('M12 23 Q9 10 22 9 Q35 6 37 23 Q32 21 31 15 Q29 19 25 19 L26 15 Q22 20 19 20 L20 16 Q17 20 12 23Z',wash(9,21,hair,hair,shade),outline,.8)
  path('M16 15 Q19 11 24 12 M28 12 L31 13','','#ffffff49',1.16)
  if(local&&[3,9,11,18,26,31,34,37].includes(npc)){
   c.save();c.translate(look,0);if(side){c.translate(24,0);c.scale(.87,1);c.translate(-24,0)}
   for(const x of [19,29])oval(x,23.6,3.95,3.55,'#ffffff12','#825339',.73)
   line(23,23,25,23,'#825339',.7);c.restore()
  }
 }else path('M17 21 Q17 25 19 27 M24 21 Q22 27 23 29 M33 20 Q33 24 30 27','','#fff4cf55',.72)
 if(!local&&j===0){
  path('M23 7 C24 1.35 36 1.35 38 10 Q32 6 27 10Z',wash(1,10,'#ff6344','#ab1334'),outline,.91)
  path(back?'M10 20 Q8 6 24 5 Q40 6 38 20 Q24 24 10 20Z':'M10 20 Q8 6 24 5 Q40 6 38 20 Q24 8 10 20Z',metal,outline,1.1)
  path(back?'M10 20 Q24 24 38 20':'M11 19 Q24 7 37 19','',gold,1.35)
  if(!back)for(const x of [14,17,20,28,31,34]){const y=9+Math.abs(24-x)*.32;line(x,y,x,y+1.7,outline,1.3)}
  for(const x of [11,37])oval(x,19.5,1.9,2.8,gold,outline,.75)
 }else if(!local&&j===1){
  path('M10 15 Q17 -4 33 4 L40 11 L30 9 L35 16Z',wash(2,16,'#af79e5','#54368f'),outline,1)
  path('M12 12 Q26 7 34 12 L35 15 L11 16Z',gold,rim,.75)
  path('M5 20 Q17 5 35 14 Q43 17 43 21 Q25 13 5 20Z',wash(10,20,'#a16ad3','#56358d'),outline,.98)
  star(33,12,4.8,gold,rim)
 }else if(local&&npc%5===0){
  path('M10 18 C9 3 23 1 30 6 Q38 7 38 19 Q24 12 10 18Z',coat,shade,.8)
  path('M9 17 Q23 10 39 17 L37 20 Q24 16 11 20Z',light,outline,.7);oval(24,5,3,3,light,outline)
 }else if(!local||npc%3===1){
  for(const x of [13,33]){oval(x,12,4.2,1.95,'#86bf4b','#346044',.67,.85);oval(x+1,10,1.75,3.5,'#a2db51','#346044',.63,.46)}
  flower(34,12,4.9,'#fffce7','#a86d4b')
 }else if(npc%3===2){
  path('M14 13 L17 4 Q24 1 31 4 L34 13Z','#263451',outline,1)
  oval(24,13,17,2,'#2c4055',outline,.9);line(16,10,32,10,gold,1.43)
 }else path('M11 14 Q24 6 37 14 L37 17 Q24 10 11 17Z',coat,shade,.8)
 if(!local&&(j===0||gear[1]>=0||gear[6]))star(side?29:24,11,3.42,jewel(1,gold),rim,4)
 if(braid){oval(11,13.5,2.73,2.73,braid,rim,.7);star(11,13.5,1.97,light,'',4)}
 c.restore()
 if(!back)hand(right)
 if(!local&&!atPlay&&(joy||gear[5]||gear[6]>2))star(6.25,14.5+step+dy,2.92,light,'#e29e36',4)
 c.restore()
}
