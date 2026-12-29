import {ink,Brush} from './ink'

const gems=['#7ce4fa','#ff8490','#88ed8b','#c192ff','#ffc14d','#fd91d9','#84f7d6']
const outline='#412843',gold='#ffcc53',rim='#975229',light='#fffad4'
export function drawPlayer(c:Brush,j:number,f:number,dir:number,gear:number[],npc=-1){
 const {path,oval,line,star,flower,wash}=ink(c)
 const local=npc>=0,back=dir===2,side=dir%2!==0
 // Poses 16–31 are a distance-sampled gait. The next cycle keeps the shoulders low.
 const walking=f>=16&&f<48,low=walking&&f>=32
 const theta=(f%16)*Math.PI/8,swing=walking?Math.cos(theta):0
 const step=walking?Math.sin(theta):f===1?1:f===3?-1:0,high=f===14,fall=f===15,shield=f===13,joy=f===10,roll=f===9
 const attack=f>=6&&f<=8,lift=high||joy||f===6
 const bob=walking?(low?.42:.82)*Math.cos(theta*2):0
 const dy=walking?bob+(low?2.1:-.16):roll?4:f===12?3:f===5||f===6?2:f===11?1:f===2?.48:step||high||joy?-1:0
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
 if(dir===1){c.translate(48,0);c.scale(-1,1)}
 if(local){c.translate(24,47);c.scale(.79,.79);c.translate(-24,-47)}
 // Feet and the trailing edge of the cloak have separate hinges.
 for(const i of [-1,1]){
  const forward=step*i
  const x=24+(side?1.6:4)*i+(walking?side?forward*(low?3.8:5.8):step*.68:forward*2.35)+(high||fall?i*2:0)
  const raised=Math.max(0,swing*i)
  const y=walking?45.9-(low?1.8:3.05)*raised-(side?0:1.15*(1-forward*(back?-1:1))):
   46-(roll?3:high&&i===-1||fall&&i===1?4:Math.max(0,forward*2.6))
  line(24+i*3,37+dy,x,y-2,outline,5)
  oval(x+(side?1:i*.5),y-1.4,3.25,1.95,'#854932',outline,.9)
  line(x-1.75,y-3.5,x+1.9,y-3.5,jewel(3,gold),1.3)
 }
 c.translate(24,32+dy)
 const tilt=walking?side?(low?.083:.038)+step*.021:step*.035:step*(side?.085:.043)
 c.rotate(tilt+(f===5?-.19:f===7?.21:f===8?.11:roll?.32:f===6?-.12:0))
 c.translate(-24,-32)
 if(braid){
  // Each group of three knots gives the cloak a different silhouette.
  const offset=side?-3:0
  c.save();c.translate(offset,0)
  if(sign===1)path('M14 30 Q5 38 9 45 L16 41 L24 46 L31 41 L39 45 Q40 38 33 30Z','#e95b3e',outline,.86)
  if(sign===2)for(const d of [-1,1])oval(24+d*13,37,4.7,8.7,'#65ad6b',shade,.92,-d*.64)
  if(sign===3)for(const d of [-1,1]){
   c.save();c.translate(24,32);c.scale(d,1)
   path('M9 3 Q13 0 21 -6 Q21 -1 17 2 L20 1 Q18 6 11 9Z','#bcefff',outline,.75);c.restore()
  }
  c.restore()
 }
 const mantle=()=>{
  c.save();c.translate(side?-3:0,-1);if(walking){c.translate(24,30);c.rotate((side?.12:0)+swing*.048);c.translate(-24,-30)}
  path('M17 30 Q14 36 9 41 Q21 46 35 41 L31 29Z',wash(30,44,shade,cape),outline,.85)
  path('M11 40 Q20 44 34 40','',braid||gold,braid?1.7:.72);c.restore()
 }
 if(!back)mantle()
 path('M17 30 Q24 27 31 30 L33 40 Q24 44 15 40Z',wash(28,42,'#fffdf2',coat,coat),outline,.95)
 path('M17 31 L24 36 L31 31 M24 35 L24 41 M16 39 Q24 42 32 39','',trim,1.25)
 line(17,37,31,37,shade,1.7);oval(24,37,1.9,1.3,gold,rim,.5)
 if(!local&&j===0){
  path('M21 31 Q13 30 7 28 L11 32 L8 34 Q15 36 23 32','#ce2b39',outline,.8)
 }
 if(back)mantle()
 function hand(s:number){
  const armed=s===1&&!local
  const x=24+s*(f===7?13:lift||fall?12:9.5)+(walking?side?-step*s*2.5:swing*.7:step*s*1.4)
  const y=walking?36.3+(side?-.95*step*s:1.9*step*s*(back?-1:1))-.45*Math.abs(step):joy?26:local?37+step*s:armed?f===6?28:f===7?32:f===8?39:lift?30:36:high?31:shield?33:37+step
  line(24+s*6,31,x,y,outline,5.9);line(24+s*6,31,x,y,coat,4.4)
  if(armed){
   c.save();c.translate(x,y);c.rotate(f===6?-.38:f===7?1.12:f===8?1.98:joy?.52:step*.08+.28)
   line(0,4,0,-14,outline,2.9);line(0,4,0,-14,'#c57e42',1.55)
   const gem=braid||jewel(0,'#bcfaff')
   if(j===0){
    path('M-1.8 -4 L-2 -16 L0 -21 L2 -16 L1.8 -4Z',wash(-19,-4,'#fff',gem,'#82a3c9'),outline,.85)
    line(0,-19,0,-5,'white',.8);path('M-4 -6 Q0 -4 4 -6 L3 -3 L-3 -3Z',gold,rim,.8)
   }else{
    oval(0,-14,4.2,4.2,gold,rim,.9);oval(0,-14,3.25,3.25,j===1?'#8361ce':'#369c69',light,.5)
    if(j===2){flower(0,-14,3.6,'#fffde7','#be8035');oval(3,-10,2.6,1.1,'#89d336',shade,.6,-.75)}
    else {star(0,-14,3.25,light,rim);star(3,-18,1.7,gold,'',4)}
   }
   oval(0,-3,1.6,1.6,gem,rim,.65);c.restore()
  }
  oval(x,y,2.5,2.42,j===0&&!local?'#c9e0f2':'#ffcca1',outline,.9)
  if(!local&&!armed&&j===0){
   c.save();c.translate(shield?22:x,y);c.rotate(shield?.05:-.19);if(shield)c.scale(1.33,1.23)
   path('M-5 -4 L0 -6 L5 -4 Q5 4 0 6 Q-5 4 -5 -4Z',gold,outline,.95)
   path('M-3.8 -3 L0 -4.8 L3.8 -3 Q4 3 0 4.6 Q-4 3 -3.8 -3Z','#df3842',rim,.6)
   star(0,-.35,3.5,light,rim,4);c.restore()
  }
 }
 if(!back){
  path('M16 28 Q24 30 32 28 Q34 35 24 34 Q14 34 16 28Z',local?light:j===0?'#ef3c3b':cape,outline,.72)
  oval(24,33,2.3,2.3,jewel(4,gold),rim,.6);star(24,33,1.8,light,'',4)
 }
 hand(-1)
 // Head turns independently of the shoulders.
 c.save();c.translate(side?1.25:0,0)
 if(walking){c.translate(24,28-bob*.35);c.rotate(-tilt*.62);c.translate(-24,-28)}
 if(local&&npc%4===0)for(const s of [-1,1])oval(24+s*11.5,24,4.2,8,hair,outline,.7,-s*.22)
 if(local&&npc%3)oval(24,9,6.4,5.1,hair,outline,1)
 oval(24,19.4,13.6,12.7,wash(6,31,hair,shade),outline,1.1)
 if(!local&&j===1)for(const i of [-1,1])oval(24+i*10,26,3.6,7,hair,shade,.8,-i*.21)
 if(!back){
  const look=side?3.1:0
  oval(24+look*.65,21.8,11.35,9.87,skin,outline,.8)
  oval(12.8+look,24,2,2.2,'#ffc293',shade,.6)
  c.save();c.translate(look,0)
  for(const i of [-1,1]){
   const x=24+i*(side?4.2:5)
   oval(x+i*1.62,26,2.1,1.02,'#f58a818b')
   if(f===4||joy||f===5){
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
   for(const x of [19,29])oval(x,23.6,3.95,3.55,'#ffffff12','#825339',.73)
   line(23,23,25,23,'#825339',.7)
  }
 }else path('M17 21 Q17 25 19 27 M24 21 Q22 27 23 29 M33 20 Q33 24 30 27','','#fff4cf55',.72)
 if(!local&&j===0){
  path('M23 7 C24 -1 36 -1 38 10 Q32 6 27 10Z',wash(1,10,'#ff6344','#ab1334'),outline,.91)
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
 c.restore();hand(1)
 if(braid){oval(10,12,3,3,braid,rim,.7);star(10,12,2,light,'',4)}
 if(!local&&(joy||gear[5]||gear[6]>2))star(6,14+step,3.2,light,'#e29e36',4)
 c.restore()
}
