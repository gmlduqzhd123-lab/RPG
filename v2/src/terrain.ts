import {valley,coldProp} from './frost'
import {brush} from './pixels.js'
import {highland} from './air'
import {festArt,grounds} from './market'
import {reefArt,seaFloor} from './ocean'
import {W,H,rand} from './world'
export type Can=HTMLCanvasElement
export const newCanvas=(w:number,h:number)=>{const a=document.createElement('canvas');a.width=w;a.height=h;return a}
export function terrain(z:number,festival=false){
 const out=newCanvas(W,H)
 if(z>=25)return valley(out,z,festival)
 if(z>=20)return grounds(out,z,festival)
 if(z>=15)return seaFloor(out,z,festival)
 if(z>=10)return highland(out,z,festival)
 const {c,rect:R,disk:D,plus:P}=brush(out,W,H)
 const random=rand(384+z),rn=(n:number)=>Math.floor(random()*n)
 const [base,shade,mid,lit,grass,deep]=[
 ['#84be56','#62a855','#93c950','#b6d956','#539649','#3c8346'],
 ['#9ccb55','#7cb54d','#abd153','#d4e460','#68a24a','#498c46'],
 ['#64b87b','#56ae72','#7ac873','#aada68','#40996a','#258166'],
 ['#daab4c','#c38d4e','#eabc59','#ffdc74','#aa7840','#93604a'],
 ['#363454','#2c2c50','#403c60','#514c70','#262440','#1e203e'],
 ['#206770','#1a5564','#28797b','#57a991','#1b515b','#113750'],
 ['#2d7c72','#1f6160','#418c75','#78b879','#295551','#173e50'],
 ['#214564','#1d3855','#265575','#427c85','#174259','#14263f'],
 ['#337982','#2b6276','#408c8f','#72b99c','#28596c','#164357'],
 ['#3b4470','#323661','#484d7d','#736093','#32406b','#282b54']][z]
 R(0,0,W,H,base)
 for(let i=0;i<2300;i++){
  const x=rn(W),y=rn(H),color=[shade,mid,mid,base][rn(4)]
  for(let t=0;t<6;t++)D(x+rn(27)-13,y+rn(14)-7,4+rn(13),2+rn(6),color)
 }
 for(let i=0;i<7250;i++){
  let x=rn(W),y=rn(H),col=rn(2)?lit:grass
  R(x,y,1+rn(3),1,col)
  if(rn(3)===0){
   R(x+2,y-2,1,3,col);R(x+4,y-1,1,1,col)
   R(x,y+1,4,1,shade)
  }
 }
 if(z===1||z===3){
  for(const [x,y] of [[108,190],[393,110],[782,490],[467,457],[645,201]]){
   for(let i=0;i<340;i++){
    const a=x+rn(83),b=y+rn(49)
    R(a,b,1,4,deep);R(a+1,b-2,1,4,'#fedc50');R(a,b-4,1,4,'#fff39b')
   }
  }
 }
 // Curved tracks through a 60 by 40 grid of grass tiles.
 const track=(x:number,y:number,w:number,col:string)=>D(x,y,w,Math.round(w*.7),col)
 const sand=z>=5?(z===9?['#23213e','#615576','#8f7492','#bc9bb0']:['#244057','#776466','#be8763','#eab677']):z===4?['#24223e','#454062','#4f496e','#50476c']:['#a88e49','#d49a54','#e7b769','#f2cb7d']
 const tracks=[[[0,325],[141,328],[265,316],[370,340],[450,356],[535,341],[650,313],[745,307],[960,320]]]
 if(z===0)tracks.push([[284,270],[293,319]],[[461,219],[456,348],[434,420],[452,521],[485,640]],[[666,252],[674,323]],[[314,449],[358,463],[442,430],[532,482],[600,531]],[[750,420],[715,386],[674,323]])
 if(z===5)tracks.push([[238,248],[256,328],[421,393],[490,328],[508,217]],[[590,227],[659,318],[768,417]])
 if(z===6)tracks.push([[165,314],[279,256],[369,235],[418,308]])
 if(z===7)tracks.push([[214,263],[295,339],[372,364],[528,246]])
 if(z===8)tracks.push([[278,322],[343,386],[400,337]])
 if(z===9)tracks.push([[200,361],[299,265],[335,250],[463,315]])
 if(z===1)tracks.push([[300,312],[324,257],[388,186]],[[539,335],[626,423],[596,576]])
 if(z===3)tracks.push([[195,312],[331,252],[500,301],[621,317]])
 if(z===4)tracks.push([[200,323],[325,244],[452,336]])
 tracks[0]=z===2?[[0,320],[200,307],[418,320],[546,320],[720,340],[960,320]]:tracks[0]
 for(let k=0;k<4;k++)tracks.forEach((pts,index)=>{
  for(let j=1;j<pts.length;j++){
   const [x0,y0]=pts[j-1],[x1,y1]=pts[j],l=Math.ceil(Math.hypot(x1-x0,y1-y0))
   for(let m=0;m<=l;m+=3){
    const x=Math.round(x0+(x1-x0)*m/l),y=Math.round(y0+(y1-y0)*m/l)
    const w=(index?21:35)+[5,3,0,-5][k]+rn(4)
    track(x,y,w,sand[k])
    if(k===3){
     const a=x+rn(11)-6,b=y+rn(w)-w/2
     R(a,b,2+rn(4),1,rn(2)?sand[2]:z===4?'#63597e':'#ffdf9b')
    }
   }
  }
 })
 if(z===0){
  for(let k=0;k<4;k++)D(459,346,94-k*4,61-k*2,sand[k])
  for(let j=-4;j<=4;j++)for(let i=-5;i<=5;i++){
   const x=456+i*15+(j%2)*7,y=352+j*10
   if((x-455)**2/69**2+(y-349)**2/45**2<1){
    R(x,y,14,8,'#dcaa6a');R(x+1,y,12,7,'#f6d492');R(x+1,y,12,1,'#ffe3a8')
   }
  }
 }
 const pix=c.getImageData(0,0,W,H).data
 const colorAt=(x:number,y:number)=>'#'+[...pix.slice((y*W+x)*4,(y*W+x)*4+3)].map(i=>i.toString(16).padStart(2,'0')).join('')
 for(let i=0;i<16800;i++){
  const x=rn(W),y=rn(H),a=colorAt(x,y)
  if(sand.includes(a)){
   if(rn(4)===0)R(x,y,1+rn(4),1,sand[2])
   if(rn(23)===0){R(x,y,4,2,sand[1]);R(x+1,y-1,3,2,z===4?'#696082':'#ffe1a6')}
  }
  else if(z!==4&&rn(9)===0){
   const flower=z>=5?['#ffad90','#ffb9d3','#75ecdd','#fee497']:festival?['#fff4bb','#ff7c9a','#ffcf41','#d79bff']:['#fff4c6','#fff695','#ff8c6d','#fed34b']
   const color=flower[rn(4)]
   R(x,y,1,4,grass);R(x-2,y+3,5,1,deep)
   if(rn(3)){R(x,y-1,2,2,color);R(x-1,y,1,1,lit)}
   else {P(x,y,1,color);R(x,y,1,1,'#e79132')}
  }
 }
 if(z===2){
  for(let y=0;y<H;y++){
   const d=Math.round(Math.sin(y/14)*3+Math.sin(y/32)*3)
   R(407+d,y,145-2*d,1,'#3c7762');R(410+d,y,140-2*d,1,'#b7e8b8')
   R(413+d,y,134-2*d,1,'#55cace');R(421+d,y,116-2*d,1,'#3cabce');R(438+d,y,85-2*d,1,'#369ac6')
   if(rn(3)===0)R(417+d+rn(115),y,3+rn(8),1,rn(2)?'#75dadd':'#5ebad0')
  }
  for(let i=0;i<24;i++){
   const x=432+rn(87),y=rn(H);D(x,y,5,3,'#2c84af');D(x,y-1,5,3,'#60af6a');R(x,y-3,4,1,'#98da73')
  }
 }
 if(z===4){
  for(let i=0;i<20;i++){
   let x=rn(W),y=rn(2)?rn(86):H-rn(46);D(x,y,74,31,'#211f3a');D(x,y,61,21,'#1d1831')
  }
  for(let j=0;j<5;j++){
   c.strokeStyle=j%2?'#a0769a':'#62507a';c.lineWidth=2;c.beginPath();c.ellipse(714,330,124-j*5,106-j*4,0,0,Math.PI*2);c.stroke()
  }
  D(714,330,100,87,'#454060')
  for(let i=0;i<12;i++){const a=2*Math.PI*i/12;P(714+119*Math.cos(a),330+102*Math.sin(a),3,'#c092c1')}
 }
 if(z>=5){
  // Shore and river edges follow the actual walkable boundaries.
  const water=(x:number,y:number,w:number,h:number)=>{
   R(x,y,w,h,'#112e53')
   for(let j=0;j<h;j++){
    const a=Math.floor(3*Math.sin(j/17)+2*Math.cos(j/3))
    const inset=w>200?0:4+a
    R(x+inset,y+j,w-2*inset,1,'#236d90')
    R(x+inset+5,y+j,w-2*inset-10,1,'#185786')
    if(w<200){
     R(x+a,y+j,4,1,'#76d2c3');R(x+w-a-5,y+j,4,1,'#62acb4')
    }
    for(let k=0;k<w/90;k++){
     const u=rn(w-24)+8
     R(x+u,y+j,4+rn(10),1,['#1983a3','#194a7d','#246c9a'][rn(3)])
    }
   }
   for(let i=0;i<w*h/2200;i++){
    const a=x+rn(w-30)+14,b=y+rn(h-4)
    D(a,b,7,4,'#163f62');D(a,b-2,6,3,'#319687');R(a-3,b-4,5,1,'#68c587')
    if(!rn(2)){D(a,b-5,3,2,'#f594a9');P(a,b-6,1,'#fff8ca')}
   }
  }
  if(z===5||z===8||z===6){
   let y=z===5?437:504
   for(let i=0;i<960;i+=14){
    const a=rn(4)
    R(i,y-4,14,14,'#493d51');R(i+1,y-3,12,10,'#8d675a');R(i+1,y-4,12,2,'#d5a674');R(i+2,y+1,4,5,'#65505e')
    if(i%3)D(i,y-4,6,2,'#3c876d')
   }
   water(0,y+9,W,H-y)
   R(0,y+9,W,2,'#75c7bb')
   if(z===5){
    R(367,423,123,90,'#322c47')
    for(let j=424;j<509;j+=8){
     R(369,j,118,7,j%3?'#b97953':'#98594c')
     R(369,j,118,1,'#ffc67a')
     for(let x of [374,477])R(x,j+2,2,2,'#553245')
    }
    for(let x of [367,482])for(let j of [440,477,510]){
     R(x-4,j-20,9,27,'#412b40');R(x-2,j-17,4,19,'#99634c')
     D(x,j-20,5,3,'#eab169');R(x-5,j-11,11,3,'#ffd78e')
    }
   }else{
    const x=z===6?425:380,w=z===6?115:141
    water(x,0,w,515)
    for(let i=0;i<18;i++){
     const pos=x+3+i*(w-6)/17,b=321+Math.sin(i*.45)*6
     D(pos,b,11,32,'#112c48')
     D(pos,b-2,10,31,z===6?'#32725d':'#546583')
     D(pos,b-6,9,29,z===6?'#67ac79':'#a8b2c7')
     R(pos-4,b-22,4,1,'#c6f0c9')
    }
   }
  }
  if(z===6||z===7){
   for(let [a,b] of [[107,111],[388,410],[280,474],[620,153],[690,448],[862,392],[570,256]]){
    for(let k=0;k<68;k++){
     const x=a+rn(60),y=b+rn(23),h=8+rn(13)
     if(z===6&&x>=418&&x<=545)continue
     R(x,y-h,1,h,'#325953');R(x+1,y-h,1,h,z===6?'#d6b15d':'#54a78a')
     R(x+1,y-h-5,3,7,z===6?'#e39651':'#429890');R(x+1,y-h-6,2,5,z===6?'#ffe79c':'#88edd2')
    }
   }
  }
  if(z===9){
   D(711,343,165,126,'#272949');D(711,343,162,123,'#a67686')
   D(711,343,158,119,'#353561');D(711,343,150,112,'#665787')
   D(711,343,138,105,'#4d4c81')
   for(let i=0;i<32;i++){
    let a=i*Math.PI/16,x=711+145*Math.cos(a),y=343+109*Math.sin(a)
    P(x,y,i%4?2:5,i%4?'#e6a69a':'#ffdb90')
   }
   for(let j=0;j<2;j++){
    D(711,343+(j?-9:9),43,34,j?'#cb747f':'#5c9ac8')
    D(711+(j?21:-21),343,21,19,j?'#cb747f':'#5c9ac8')
   }
  }
 }
 return out
}
export function scenery(kind:string,n:number,z:number,active=false){
 const out=newCanvas(160,142),brushes=brush(out,160,142),{c,rect:r,disk:d,plus:p,draw}=brushes
 const random=rand(453+n*4+z),rn=(m:number)=>Math.floor(random()*m)
 c.translate(80,132)
 const ink='#3b2634',wood='#935035',warm='#c67739',gold='#ffca52',sun='#fff5ae',plank='#ecad63',stone='#776074'
 const shadow=(w:number,h:number)=>d(0,0,w,h,'#21362752')
 function beam(x:number,y:number,w:number,h:number){
  r(x,y,w,h,ink);r(x+1,y+1,w-2,h-2,wood);r(x+1,y+1,w-2,2,plank);r(x+1,y+3,1,h-4,warm)
 }
 function pane(x:number,y:number,w=14,h=14){
  r(x-2,y-2,w+4,h+4,wood);r(x,y,w,h,ink)
  r(x+1,y+1,w-2,h-2,active?sun:'#427485');r(x+2,y+2,w-4,4,active?gold:'#2c5364')
  r(x+Math.floor(w/2)-1,y,2,h,wood);r(x,y+Math.floor(h/2),w,2,wood)
  r(x-4,y+h+1,w+8,3,ink);r(x-3,y+h+1,w+6,1,plank)
 }
 function petals(x:number,y:number,len:number){
  for(let k=0;k<len;k+=3){
   d(x+k,y+rn(3),3,2,'#387343')
   p(x+k,y-rn(3),1,[sun,'#ff7067','#f9cad5'][rn(3)])
  }
 }
 function branch(x:number,y:number,size:number,colors:string[]){
  d(x,y,size,size-2,colors[0]);d(x,y-2,size-1,size-3,colors[1])
  d(x-1,y-4,size-2,size-4,colors[2])
  for(let k=0;k<35;k++){
   let j=rn(2*size-3)-size+2,f=rn(2*size-3)-size
   if(j*j+f*f>size*size)continue
   let a=f<0?(rn(3)?3:4):rn(2)+1
   d(x+j,y+f-2,2,1,colors[a]);r(x+j-1,y+f-4,2,1,colors[a])
  }
 }
 const greens=[
  ['#174b42','#236d46','#3d9247','#6abc45','#a5da51'],
  ['#184345','#24754d','#369b61','#58b65b','#90d763'],
  ['#29523d','#488242','#78a93c','#aed347','#d2e95d']
 ]
 const night=[
 ['#102c47','#153e55','#215d68','#298b85','#57c9a3'],
 ['#1e2752','#363669','#5b4780','#96588b','#ed999d'],
 ['#152952','#214674','#315e97','#4785b0','#63bcce']]
 const flora=[
 ['#943955','#c84f72','#ed6c84','#ff9e9c','#ffe1be'],
 ['#2f5771','#397982','#43a894','#65d3a8','#b3efac'],
 ['#ad5e4d','#e38357','#efac62','#ffce71','#fff6a8']]
 const leaves=z>=10?flora[(z+n)%3]:z>=5?night[(n+z)%3]:z===3?['#793e3f','#aa4c36','#db7435','#f4a237','#ffdb60']:active?['#853851','#c04a64','#eb7586','#ffa59e','#ffe2b6']:greens[n%3]
 if(['snowgate','lodge','fir','snowman'].includes(kind)){
  coldProp(brushes,kind,n);return out
 }
 if(['storefront','silk','bullseye','fairgate'].includes(kind)){
  festArt(brushes,kind,n);return out
 }
 if(['conch','reef','kelp','boulder','beacon','arch'].includes(kind)){
  reefArt(brushes,kind,n,active);return out
 }
 if(kind==='swallow'){
  shadow(12,3)
  for(const s of [-1,1])for(let i=0;i<16;i++){
   const y=-21-i+Math.round(4*Math.sin(i*.35))
   r(s*(i+3),y,1,13-Math.floor(i*.74),ink)
   if(i<11)r(s*(i+3),y+1,1,6-Math.floor(i*.47),'#556291')
  }
  d(0,-18,7,9,ink);d(0,-16,5,6,'#fff4d5')
  d(-1,-25,7,6,ink);r(-6,-27,3,3,'#fff6d3');r(-5,-26,2,2,ink);r(-10,-24,4,2,gold);r(-6,-22,8,3,'#ff7669')
  for(let i=0;i<10;i++)for(let s of [-1,1])r(s*Math.round(i*.53),-11+i,2,1,ink)
 }else if(kind==='pennant'||kind==='kite'||kind==='windgate'){
  const tall=kind==='pennant',gate=kind==='windgate'
  shadow(13,4)
  if(tall)beam(-2,-51,5,51)
  const tint=['#ff5173','#32bed1','#ba71ff'][n%3],cy=tall?-40:gate?-32:-23
  const w=tall?11:gate?20:13
  for(let j=0;j<15;j++){
   const x=Math.sin(j*.44)*3
   r(x,cy+w+j,1,2,wood);if(j%5===2)r(x-3,cy+w+j,7,2,tint)
  }
  for(let j=-w;j<=w;j++){
   const b=Math.round((w-Math.abs(j))*.88)
   r(-b,cy+j,b*2+1,1,ink)
   if(b>0){r(-b+1,cy+j,2*b-1,1,j<0?tint:gold);r(0,cy+j,b,1,j<0?gold:tint)}
  }
  d(0,cy,4,4,sun);p(0,cy,2,active?'#288eb4':'#ea5043')
 }else if(kind==='wheel'){
  shadow(14,3);beam(-2,-25,5,25)
  for(let i=0;i<4;i++){
   c.save();c.translate(0,-23);c.rotate(Math.PI*.5*i)
   for(let j=0;j<14;j++)r(-j*.86,-j,Math.max(1,j),1,['#f93862','#fcbe2d','#40bbd9','#8255bc'][i])
   c.restore()
  }
  d(0,-23,4,4,ink);d(0,-23,3,3,sun)
 }else if(kind==='loom'||kind==='reel'){
  const large=kind==='loom',w=large?49:13,h=large?78:30
  shadow(w+6,5);beam(-w,-h,w*2,6);beam(-w,-6,w*2,6)
  if(large){beam(-w,-h,6,h);beam(w-6,-h,6,h)}
  for(let j=-w+4;j<w-3;j+=3){
   r(j,-h+6,3,h-12,['#ff5767',gold,'#6cdaba','#b490ff',sun][Math.floor((j+w)/(w*.4))])
  }
  for(let j=8;j<h-10;j+=5)r(-w+4,-j,w*2-8,1,'#703f5240')
  if(large){beam(-w-4,-37,w*2+8,6);p(0,-56,9,sun);p(0,-56,5,wood)}
 }else if(kind==='flowerBud'||kind==='cloudGem'||kind==='nest'||kind==='drum'||kind==='skyMirror'){
  shadow(14,4);d(0,-5,15,5,ink);d(0,-7,14,4,kind==='drum'?'#bc4559':warm)
  if(kind==='flowerBud'){
   r(-1,-19,3,13,'#338067');d(4,-10,5,3,'#7ce977')
   for(let a=0;a<6;a++)d(Math.cos(a*1.05)*7,-20+Math.sin(a*1.05)*7,5,5,active?sun:'#ff7797')
   d(0,-20,5,5,wood);d(0,-21,4,4,gold)
  }else if(kind==='skyMirror'){
   d(0,-20,13,17,ink);d(0,-20,12,16,gold);d(0,-20,10,14,'#5796df');d(-2,-23,7,9,'#a1eaff');p(-5,-26,3,sun)
  }else if(kind==='drum'){
   r(-15,-22,30,17,ink);r(-13,-21,26,14,'#cf3657');r(-8,-21,16,14,'#fa6a62')
   d(0,-21,15,6,wood);d(0,-22,14,5,sun);p(0,-22,3,warm)
   for(let j=-12;j<=12;j+=4)r(j,-13,2,2,gold)
  }else{
   if(kind==='nest'){d(0,-12,16,7,wood);d(0,-14,15,5,gold);d(0,-15,13,4,wood)}
   for(let i=-1;i<=1;i++)d(i*8,-17-(i===0?4:0),5,7,i===0?'#fffcdf':'#afe9ff')
   p(0,-27,3,sun)
  }
 }else if(kind==='tree'||kind==='shrine'){
  shadow(29,9)
  const big=kind==='shrine'
  if(big)c.scale(1.35,1.35)
  for(let j=0;j<29;j++){
   const w=6+Math.floor(10*Math.exp(-j/4)),x=Math.floor(2*Math.sin(j*.18))
   r(x-w,-j,w*2,1,ink);r(x-w+2,-j,w*2-4,1,wood);r(x-w+2,-j,3,1,warm);r(x+1,-j,2,1,'#65333a')
  }
  branch(-13,-29,15,leaves);branch(14,-28,14,leaves);branch(-3,-33,17,leaves)
  branch(-12,-42,13,leaves);branch(11,-43,14,leaves);branch(1,-54,14,leaves)
  if(big){
   r(-14,-29,28,2,wood);r(-1,-29,2,10,ink)
   c.save();c.scale(1.4,1.4);draw('....oo.... ...oyyo... ..oylllo.. ..oyilyo.. ..oyilyo.. ..oyllyo.. .oyyyyyyo. olllllllly ....oo....',-5,-16);c.restore()
   for(let i=-18;i<=18;i+=6)p(i,-28+Math.floor(Math.cos(i*.12)*5),1,sun)
   petals(-20,0,15);petals(10,0,15)
  }
  }else if(kind==='pavilion'||kind==='gate'){
  const gate=kind==='gate'
  shadow(61,12)
  const roof=(y:number,width:number,height:number)=>{
   for(let i=0;i<width;i++){
    const lift=Math.floor(14*(i/width)**5)
    const rise=Math.floor(height*Math.max(0,1-i/width)**1.55)
    for(const sign of [-1,1]){
     const x=i*sign
     r(x,y-height+4+rise*.15+Math.max(0,i-width*.45)*.72-lift,1,Math.max(4,height-rise*.15-Math.max(0,i-width*.45)*.72),'#202746')
     r(x,y-height+5+rise*.15+Math.max(0,i-width*.45)*.72-lift,1,Math.max(3,height-5-rise*.15-Math.max(0,i-width*.45)*.72),i%5?'#315079':'#608bb0')
     r(x,y-lift,1,4,'#15253d');r(x,y-lift,1,1,'#9bd2d0')
     if(i%6===0)r(x,y-lift+3,2,2,'#f3bc62')
    }
   }
   r(-width*.48,y-height,Math.floor(width*.96),4,'#132542')
   r(-width*.48,y-height,Math.floor(width*.96),1,'#85b5ce')
   for(let i of [-1,1]){r(i*width*.46-2,y-height-4,4,5,'#253c5f');p(i*width*.46,y-height-4,2,gold)}
  }
  if(!gate){
   r(-48,-60,96,63,'#291f40');r(-44,-49,88,42,'#edb171')
   for(let k=0;k<3;k++){
    const x=-41+29*k
    r(x,-39,24,32,'#783448');r(x+2,-37,20,27,'#ffdb8d')
    for(let j=0;j<3;j++){r(x+4+j*6,-37,2,27,'#b3644d');r(x+2,-33+j*9,20,1,'#ae5540')}
   }
   for(let k=0;k<3;k++){r(-50-k*2,-6+k*4,100+k*4,4,ink);r(-49-k*2,-6+k*4,98+k*4,3,'#b99885')}
  }else if(!active){
   r(-37,-56,75,57,'#472c57');for(let j=-34;j<=34;j+=7)r(j,-53,6,53,'#984451')
   for(let y of [-40,-13])r(-37,y,74,4,'#4d2944')
   d(0,-26,12,12,ink);d(0,-26,10,10,gold);d(0,-26,7,7,'#dc8053')
  }
  for(let x of [-43,38]){
   beam(x,-64,7,66);r(x+1,-60,4,49,'#de503b');r(x-1,-8,9,8,'#b8978a')
  }
  for(let j=0;j<3;j++){
   r(-48-j*3,-48-j*5,96+j*6,5,'#143844')
   r(-48-j*3,-47-j*5,96+j*6,2,'#4bba99')
   for(let x=-43;x<=43;x+=8)r(x,-49-j*5,3,3,'#ffb248')
  }
  roof(-63,64,33)
  if(n===2)roof(-93,38,24)
  r(-16,-58,32,12,ink);r(-15,-57,30,10,'#224867')
  for(const x of [-9,0,9])p(x,-52,2,gold)
  for(const x of [-48,48]){
   r(x,-56,1,23,ink);d(x,-38,6,9,ink);d(x,-38,5,8,'#ff5e47')
   r(x-2,-44,5,11,'#ffb74e');r(x-1,-42,2,8,sun);r(x-2,-30,5,3,gold)
  }
 }else if(kind==='ferry'||kind==='boat'||kind==='passage'){
  const small=kind!=='ferry'
  if(small)c.scale(.53,.53)
  d(0,0,47,6,'#15354a')
  for(let k=0;k<15;k++){const a=48-k;r(-a,-16+k,a*2,1,k%4?'#b56338':'#65354a')}
  beam(-50,-20,100,6)
  for(let x of [-45,45]){r(x,-25,4,10,wood);r(x,-25,3,2,plank)}
  beam(-18,-49,4,32);beam(20,-49,4,32)
  for(let y=-51;y<-22;y++){const h=Math.min(19,(y+55)*1.8);r(-16,y,h*2,1,y%6?'#fcd59a':'#a34539')}
  r(-22,-53,49,6,'#413458');r(-23,-53,51,2,'#41ada4');r(-3,-68,2,16,ink);r(-1,-68,14,9,'#fc7055')
  d(29,-35,5,6,gold);r(27,-39,4,8,sun);r(29,-48,1,8,ink)
 }else if(kind==='lantern'||kind==='light'){
  shadow(12,4);beam(-3,-43,6,44);beam(-10,-12,20,7)
  r(-7,-39,14,20,ink);r(-5,-38,10,17,!active?'#437392':n?'#71edff':'#ff7957')
  if(active){r(-3,-36,6,13,gold);r(-1,-34,2,10,sun)}
  for(let i=0;i<4;i++)r(-4-i*2,-47+i*2,9+i*4,2,i%2?'#243652':'#496386')
  r(-1,-50,3,5,gold);r(-7,-21,14,3,gold)
 }else if(kind==='bundle'){
  shadow(16,4);beam(-14,-19,28,21);r(-11,-17,23,16,'#58377e')
  r(-2,-19,5,20,gold);r(-13,-10,27,3,gold)
  for(let x of [-4,4])d(x,-21,5,4,'#a888f5')
  d(0,-19,3,3,plank)
 }else if(kind==='stake'||kind==='reed'){
  shadow(11,4)
  if(kind==='stake'){beam(-6,-24,13,25);for(let i=0;i<4;i++)r(-9,-19+i*4,19,2,'#fff2b0')}
  else for(let i=0;i<7;i++){const x=i*4-12,y=-15-rn(19);r(x,y,2,-y,'#73bd65');d(x,y,2,6,gold);r(x-1,y-5,2,8,sun)}
 }else if(kind==='post'||kind==='box'||kind==='paper'){
  shadow(14,5);beam(-2,-21,5,22);beam(-15,-31,30,22)
  r(-12,-27,24,14,'#fff0bf')
  if(kind==='post'){for(let i=0;i<3;i++)r(-9,-24+i*4,18-i*4,2,wood)}
  else {for(let i=0;i<11;i++)for(let u of [-1,1])r(-i*u,-19-i*.65,2,2,wood);d(0,-19,3,3,'#d23c4d')}
 }else if(kind==='spring'||kind==='pad'){
  d(0,-3,18,7,'#195371');d(0,-5,17,6,'#52bad6')
  if(kind==='pad'){d(0,-7,13,5,'#55b271');d(0,-11,6,6,'#ff99c0');d(0,-14,4,3,sun)}
  else for(let i=0;i<6;i++){const x=rn(15)-8,y=-rn(17)-7;r(x,y,2,-y-4,'#99efff');p(x,y+1,2,sun)}
 }else if(kind==='jar'){
  d(0,-12,12,13,ink);d(0,-12,10,11,wood);d(-3,-15,4,8,warm);beam(-10,-24,20,6);d(0,-24,8,2,'#72bdce')
 }else if(kind==='stone'||kind==='tablet'||kind==='mirror'){
  shadow(15,4);r(-12,-28,24,29,'#34304d');r(-10,-27,20,24,'#6e7c9b');r(-9,-27,15,23,'#94a8b8');r(-9,-27,16,2,'#cfecda')
  if(kind==='mirror'){d(0,-20,11,11,ink);d(0,-20,9,9,'#77ecee')}
  p(0,-15,6,active?'#fff9a1':'#354366');r(-14,-4,28,5,'#525772')
 }else if(kind==='house'){
  const roofs=[['#772d38','#a33436','#cb4933','#ea6442','#ff9662'],['#273957','#2c5273','#39769c','#4499b7','#79cbcb'],['#593761','#804686','#9959a3','#b875b6','#edb4c5']][n]
  shadow(64,8)
  r(-52,-62,104,64,ink);r(-49,-61,98,60,'#f1be7e');r(-47,-48,93,40,'#ffe2a0')
  for(let i=0;i<55;i++)r(rn(93)-47,-9-rn(35),3,2,'#f6c78e')
  for(let x of [-49,-18,14,45])beam(x,-53,6,51)
  beam(-52,-10,104,7);beam(-54,-47,108,6)
  for(let i=-52;i<50;i+=11){r(i,-4,12,6,ink);r(i+1,-4,10,4,'#918087');r(i+2,-4,7,1,'#beb2ae')}
  r(23,-98,15,35,ink);r(25,-97,11,35,'#a9593e');beam(21,-100,19,7)
  for(let j=0;j<13;j++)r(24+rn(8),-92+rn(18),3,2,'#da8553')
  for(let k=0;k<8;k++){
   const w=36+k*3,y=-88+k*6
   r(-w-2,y-2,w*2+4,11,ink)
   for(let x=-w;x<w;x+=7){
    let s=rn(4)===0?1:2
    r(x,y,Math.min(w-x,7),7,roofs[s]);r(x,y,Math.min(w-x,6),5,roofs[s+1]);r(x,y+5,Math.min(w-x,5),1,roofs[0])
    r(x,y+1,Math.min(w-x,3),1,roofs[s+2])
   }
  }
  beam(-59,-40,118,5);beam(-38,-92,76,5)
  for(let j=0;j<25;j++){
   r(-j-2,-81+j,2*j+5,1,ink)
   r(-j,-81+j,2*j+1,1,'#f1bd75')
   r(-j-2,-81+j,4,1,roofs[3]);r(j-2,-81+j,4,1,roofs[1])
  }
  pane(-5,-69,11,11);beam(-24,-56,49,4)
  for(const x of [-38,23]){pane(x,-30);petals(x-2,-13,18)}
  d(0,-21,12,11,ink);r(-12,-21,25,23,ink)
  d(0,-21,9,8,wood);r(-9,-21,19,21,wood)
  for(let x=-8;x<10;x+=4)r(x,-23,1,22,warm)
  pane(-4,-21,8,8);d(6,-7,1,1,gold)
  r(-16,0,32,4,ink);r(-15,0,30,2,'#cab6a1')
  r(-18,4,36,2,stone);r(-17,3,34,2,'#dfcbb4')
  if(!n){beam(-62,-33,19,18);d(-53,-24,7,4,plank);r(-57,-27,1,3,sun);r(-53,-27,1,3,sun)}
 }else if(kind==='market'){
  shadow(50,8)
  for(let i of [-37,32])beam(i,-53,5,52)
  beam(-42,-19,84,21);beam(-45,-18,90,6)
  for(let i=0;i<9;i++){
   let x=i*9-40
   r(x,-50,10,20,ink);r(x+1,-49,9,16,i%2?'#fff4c0':'#e34438')
   r(x+1,-47,9,3,i%2?'#ffffff':'#ff7457');r(x+1,-35,9,6,i%2?'#ecbe90':'#ae3540')
   if(i%3===0)for(let j=0;j<12;j++)d(x+rn(18),-20-rn(5),2,2,['#f64f39','#97d33d',gold][i/3])
  }
  beam(-41,-53,82,4);beam(-12,-66,24,20);draw('...oooo... .ooyllloo. .oyyyiyyo. oyllgoyyyo oyligoyyyo oyllgoyyyo oyyygoyyyo .oyloyyyo. .ooyyyooo. ...oooo...',-5,-61)
 }else if(kind==='mill'){
  shadow(37,7)
  for(let i=0;i<75;i++){
   let w=15+Math.floor(i/7)
   r(-w,-75+i,w*2,1,ink);r(2-w,-75+i,w*2-4,1,'#ffe2a2');r(w-11,-75+i,9,1,'#d49b76')
  }
  for(let i=0;i<25;i++){r(-i,-100+i,i*2,1,'#913741');r(-i,-100+i,i+2,1,'#de4d35')}
  beam(-25,-75,50,6);pane(-7,-44);beam(-7,-21,15,22)
 }else if(kind==='fence'){beam(-12,-14,24,5);beam(-12,-7,24,4);beam(-11,-19,6,20)}
 else if(kind==='bush'){shadow(17,4);branch(-6,-6,9,leaves);branch(6,-7,10,leaves);petals(-14,-3,27)}
 else if(kind==='well'){
  shadow(23,5);d(0,-5,20,9,ink);d(0,-9,19,8,'#ad9093');d(0,-11,14,5,'#325977')
  beam(-16,-35,4,27);beam(13,-35,4,27);beam(-20,-35,40,6)
 }else if(kind==='crystal'){
  shadow(22,5)
  for(let j=-1;j<=1;j++){
   const h=14+rn(24),x=j*10
   for(let i=0;i<h;i++){
    const w=Math.min(7,Math.round(i/1.5)+1)
    r(x-w,-h+i,w*2,1,'#252040');r(x-w+1,-h+i,w*2-2,1,['#6453af','#486fbb','#9e549d'][n%3]);r(x-w+2,-h+i,w-1,1,['#8b8cfb','#60d9ea','#d594ed'][n%3])
   }
   r(x-3,3-h,2,h/2,'#bee5ff')
  }
 }else if(kind==='flag'||kind==='lamp'){
  shadow(8,3);beam(-2,-38,5,39)
  if(kind==='flag'){
   const a=n?'#4889bd':'#c94143';d(0,-40,3,3,gold)
   for(let i=0;i<17;i++){const h=19-Math.abs(9-i)*.48;r(i+2,-37,i===16?2:1,h,a)}
   p(10,-29,4,sun)
  }else{r(-6,-42,13,17,ink);r(-4,-39,9,12,gold);r(-3,-37,6,8,sun);r(-7,-42,15,3,warm);r(-2,-46,5,4,ink)}
 }else if(kind==='chest'){
  shadow(14,4);beam(-12,-15,24,16);beam(-12,-19,24,9)
  for(let i of [-10,7])r(i,-17,3,16,gold)
  r(-4,-13,8,7,ink);r(-3,-12,6,5,gold);r(-1,-11,2,3,ink)
  if(active)r(-10,-14,20,7,'#35273e')
 }else if(kind==='cart'||kind==='crate'){
  shadow(18,3);beam(-13,-16,26,17);beam(-14,-16,28,5)
  if(kind==='cart'){petals(-17,-18,36);for(let i of [-10,10]){d(i,-2,6,6,ink);d(i,-2,4,4,warm);d(i,-2,2,2,wood)}}
 }else if(kind==='east'||kind==='west'){
  shadow(15,4);beam(-2,-37,5,38);beam(-15,-32,30,14)
  let t=kind==='east'?1:-1
  for(let i=0;i<5;i++){r(t*(i+2),-30+i,2,2,sun);r(t*(i+2),-21-i,2,2,sun)}
  r(-6,-26,12,2,sun)
 }
 return out
}
