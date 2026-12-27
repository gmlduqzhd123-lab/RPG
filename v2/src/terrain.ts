import {brush} from './pixels.js'
import {W,H,rand} from './world'
export type Can=HTMLCanvasElement
export const newCanvas=(w:number,h:number)=>{const a=document.createElement('canvas');a.width=w;a.height=h;return a}
export function terrain(z:number,festival=false){
 const out=newCanvas(W,H)
 const {c,rect:R,disk:D,plus:P}=brush(out,W,H)
 const random=rand(384+z),rn=(n:number)=>Math.floor(random()*n)
 const [base,shade,mid,lit,grass,deep]=[
 ['#84be56','#62a855','#93c950','#b6d956','#539649','#3c8346'],
 ['#9ccb55','#7cb54d','#abd153','#d4e460','#68a24a','#498c46'],
 ['#64b87b','#56ae72','#7ac873','#aada68','#40996a','#258166'],
 ['#daab4c','#c38d4e','#eabc59','#ffdc74','#aa7840','#93604a'],
 ['#363454','#2c2c50','#403c60','#514c70','#262440','#1e203e']][z]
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
 const sand=z===4?['#24223e','#454062','#4f496e','#50476c']:['#a88e49','#d49a54','#e7b769','#f2cb7d']
 const tracks=[[[0,325],[141,328],[265,316],[370,340],[450,356],[535,341],[650,313],[745,307],[960,320]]]
 if(z===0)tracks.push([[284,270],[293,319]],[[461,219],[456,348],[434,420],[452,521],[485,640]],[[666,252],[674,323]],[[314,449],[358,463],[442,430],[532,482],[600,531]],[[750,420],[715,386],[674,323]])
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
   const flower=festival?['#fff4bb','#ff7c9a','#ffcf41','#d79bff']:['#fff4c6','#fff695','#ff8c6d','#fed34b']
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
 return out
}
export function scenery(kind:string,n:number,z:number,active=false){
 const out=newCanvas(160,142),{c,rect:r,disk:d,plus:p,draw}=brush(out,160,142)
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
 const leaves=z===3?['#793e3f','#aa4c36','#db7435','#f4a237','#ffdb60']:active?['#853851','#c04a64','#eb7586','#ffa59e','#ffe2b6']:greens[n%3]
 if(kind==='tree'||kind==='shrine'){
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
