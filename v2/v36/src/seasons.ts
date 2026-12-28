import {ink as details} from './ink'
import {pencil} from './figures'
import {rand,W,H,Region,Point} from './world'
type C=CanvasRenderingContext2D
const ink='#352440',gold='#ffb63e',hot='#ffe36f',white='#fff8d8',red='#ea4250'
const flowers=[['#ff7b80','#fff1bf','#ffbc32'],['#ff88bc','#4ee8d0','#ffe9a7'],['#fb6696','#ffac41','#fffcec'],['#ff706a','#ffcf70','#a7fcf4'],['#ffda68','#ff797f','#ffb35d'],['#eafcff','#fff','#b2eeff']]
function light(c:C,x:number,y:number,r:number,col:string){
 const g=c.createRadialGradient(x,y,0,x,y,r)
 g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00');c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2)
}
function floret(c:C,x:number,y:number,a:string,size=1){
 const {r}=pencil(c)
 r(x-size,y-2*size,size*2,size*4,a);r(x-size*2,y-size,4*size,2*size,a)
 r(x-1,y-1,2,2,gold);r(x-1,y-1,1,1,white)
}
function posy(c:C,x:number,y:number,area:number,k:number){
 const {d,r}=pencil(c)
 const leaf=area===1?'#183c57':area===5?'#689bba':'#1b5b48'
 d(x,y,8,3,leaf);d(x-2,y-2,6,3,area===1?'#278286':area===5?'#bbf7ff':'#469547')
 r(x-5,y-5,3,5,area===1?'#3fb9aa':'#a2d354')
 for(let j=0;j<3;j++)floret(c,x-5+5*j,y-4-((k+j*2)%3),flowers[area][(j+k)%3])
}
// Every permanent embellishment is painted only on entering an area or after it blooms.
export function dressGround(canvas:HTMLCanvasElement,world:Region,won:boolean){
 const c=canvas.getContext('2d')!,{r,d,star,line}=pencil(c)
 const z=world.id,area=Math.floor(z/5),rng=rand(z*335+508),rn=(n:number)=>Math.floor(rng()*n)
 if(area<3){
  const pix=c.getImageData(0,0,W,H).data
  for(let j=0;j<940;j++){
   const x=rn(W-30)+15,y=rn(H-60)+30,k=(y*W+x)*4,R=pix[k],G=pix[k+1],B=pix[k+2]
   if(R>205&&G>153&&R>B+60&&z!==3&&!(z>=10&&z!==10&&x>561)){
    const w=rn(5)+3
    d(x,y,w,2,'#a668514d');d(x,y-1,w,2,'#fff9cd59');r(x-w+1,y-3,w,1,'#fff4ca7f')
   }else if(j%5===0&&z!==4&&(G>R+15&&G>B||area===1&&G>B-10&&G<138&&R<70)){
    if(area===2&&(x<120||x>840||y>477||y<150))continue
    if(area===1&&y>432)continue
    if(z===2&&x>407&&x<552)continue
    if(area===1&&j%2){
     for(let i=0;i<4;i++){
      const v=y-rn(11)-6
      r(x+i*3,v,1,y-v,'#13445a');r(x+i*3,v,2,5,i%2?'#56cfcb':'#ffc1a9')
     }
    }else posy(c,x,y,area,j)
   }
  }
 }
 if(z===0){
  // Blossom inlaid in the cobbles of the village square.
  const x=459,y=348
  d(x,y+2,86,54,'#a86c47');d(x,y,86,54,'#ffe5a5');d(x,y,83,52,'#d28c4d')
  d(x,y,81,51,'#dfac69');d(x,y,75,46,'#ffdc94');d(x,y,74,45,'#b78054')
  d(x,y,72,44,'#f4bd75')
  for(let k=0;k<48;k++){
   const a=k*Math.PI/24
   line(x+76*Math.cos(a),y+47*Math.sin(a),x+82*Math.cos(a),y+51*Math.sin(a),'#ac7150')
   if(k%3===0){
    const X=x+79*Math.cos(a),Y=y+49*Math.sin(a)
    d(X,Y,4,3,'#995a44');d(X,Y-1,3,2,k%2?'#f57a49':'#519d8a');r(X-1,Y-2,2,1,white)
   }
  }
  for(let k=0;k<8;k++){
   const a=k*Math.PI/4
   for(let i=0;i<48;i++){
    const w=1+Math.ceil(10*Math.sin(i*.067))
    const u=x+Math.cos(a)*(i+11),v=y+Math.sin(a)*(i+11)*.64
    d(u,v,w,Math.ceil(w*.61),'#da9859')
   }
   for(let i=1;i<46;i++){
    const w=1+Math.ceil(8*Math.sin(i*.067))
    d(x+Math.cos(a)*(i+11),y+Math.sin(a)*(i+11)*.64,w,Math.ceil(w*.61),won?'#ffc69f':k%2?'#ffcf85':'#ffdf97')
   }
   star(x+Math.cos(a)*63,y+Math.sin(a)*39,'#fff7c3',2)
  }
  d(x,y,22,14,'#d59a51');d(x,y,20,12,'#ffdf9b')
  for(let k=0;k<12;k++){
   const X=x+Math.cos(k*Math.PI/6)*97,Y=y+Math.sin(k*Math.PI/6)*62
   if(Math.abs(X-x)>23&&Math.abs(Y-y)>20)posy(c,X,Y,0,k)
  }
 }
 if(area===1){
  const y=z===5?446:513
  if([5,6,8].includes(z))for(let i=0;i<520;i++){
   const X=rn(950),Y=rn(H-y)
   if(z===5&&X>350&&X<490)continue
   r(X,y+Y,rn(12)+1,1,Math.abs(575-X)<22+Y*.32?'#ffe7a876':'#7afaff45')
   if(i%35===0){
    d(X,y+Y,9,4,'#18416a');d(X,y+Y-1,8,3,'#269278')
    d(X-2,y+Y-2,5,1,'#72d697');floret(c,X,y+Y-5,'#ff95bd',2)
   }
  }
  for(const [x,y] of [[250,189],[686,250],[484,418],[817,326]])light(c,x,y,130,'#59e7fb3d')
 }
 if(area===2){
  // Broken cloud banks underneath the edges of the floating islands.
  for(const side of [-1,1])for(let j=0;j<8;j++){
   const x=side===1?W-rn(97):rn(97),y=j%2?185+rn(66):408+rn(77)
   for(let i=-22;i<20;i+=9){d(x+i,y,14,4+rn(7),'#b9edff');d(x+i,y-4,13,5+rn(6),'#ffffff')}
  }
  for(let i=0;i<160;i++){
   const x=107+rn(751),y=320+(i%2?-1:1)*(22+rn(7))
   if(x>548&&z>10||x>415&&x<510&&z===11)continue
   r(x,y,3,3,'#67bf81');r(x+1,y-2,1,4,'#277766')
   if(i%3===0)floret(c,x,y-3,i%2?'#fff9e0':'#ff8996')
  }
 }
 if(area===3){
  for(let i=0;i<500;i++){
   const x=rn(920)+20,y=rn(265)+193
   if(Math.abs(y-320-Math.sin(x/70)*19)<40){
    if(i%11===0){
     d(x,y,4,2,'#ca956c');d(x,y-1,4,2,'#ffddae');r(x-2,y-3,4,2,'#fff7c2');r(x,y-3,1,3,'#e5a482')
    }
   }else if(i%5===0){
    d(x,y,7,2,'#127c9480')
    for(let k=0;k<6;k++){const u=x+k*2-6,h=rn(9)+4;line(u,y,u-2,y-h,'#2b8887',2);r(u-2,y-h-1,2,4,k%3?'#63ddae':'#efd768')}
   }
  }
  for(let i=0;i<12;i++){
   const x=rn(W+200),w=rn(38)+8
   for(let y=0;y<482;y++)r(x-y*.4,y,w+y*.12,1,y<210?'#c7fff92a':y<320?'#c7fff91a':'#c7fff90f')
  }
 }
 if(area===4){
  for(const y of [291,352]){
   for(let x=0;x<W;x+=14){
    d(x,y,6,4,'#83334d');d(x,y,5,3,'#de714b');d(x,y,3,2,'#9e4252')
    if(x%3===0)star(x,y,'#ffb849',1)
   }
  }
  for(let x=12;x<W;x+=80){
   for(let j=0;j<8;j++){
    const a=j*Math.PI/4
    d(x+Math.cos(a)*10,321+Math.sin(a)*8,5,4,'#ff97452e')
   }
   star(x,321,'#ffaf5659',4)
  }
 }
 if(area===5){
  for(let j=0;j<91;j++){
   const x=rn(927)+10,y=j%2?208+rn(46):401+rn(48)
   d(x,y,13,4,'#507ec73d');d(x,y-2,11,4,won?'#c2fac5':'#eafaff');r(x-6,y-6,9,2,'#fff')
   if(j%4===0){
    for(let k=0;k<3;k++){
     const h=rn(8)+5,u=x-4+k*4
     r(u-1,y-h-3,4,h,won?'#6ab788':'#7fabd7');r(u-1,y-h-4,2,h-1,'#b1f3fd');r(u,y-h-5,1,3,'#fff')
    }
    if(won)floret(c,x,y-12,'#ff9aa2',2)
   }
  }
  for(let j=0;j<110;j++){
   const x=rn(W),y=rn(70)+284
   line(x,y,x+12,y-6,'#fffaff8a',2);line(x+4,y+1,x+16,y-5,'#f9ffff')
  }
 }
 for(const a of world.props){
  const {x,y,kind}=a
  if(['lamp','lantern','pavilion','lodge','storefront','fire'].includes(kind))light(c,x,y-4,kind==='lamp'?28:69,area===5?'#ffdc8f92':'#ffd35652')
  if(['house','tree','mill','pavilion','market','lodge','fir','conch','storefront','shrine','reef'].includes(kind)){
   const w=kind==='tree'||kind==='fir'||kind==='reef'?24:46
   d(x-4,y+3,w+8,10,'#1327531c');d(x-6,y,w,9,'#14215029')
   if(area<3&&z!==4&&kind!=='mill')for(const i of [-1,1])posy(c,x+i*w,y+2,area,rn(3))
  }
 }
 if([0,1,2,3,10,12,25].includes(z)){
  for(let k=0;k<13;k++){
   const x=80*k+rn(47)
   for(let y=0;y<500;y++)r(x-y*.52,y,22+y*.066,1,'#fff9c517')
  }
 }
 const shade=c.createLinearGradient(0,95,0,525)
 shade.addColorStop(0,'#0f153c36');shade.addColorStop(.42,'#35345700');shade.addColorStop(.63,'#38204a00');shade.addColorStop(1,'#1925503a')
 c.fillStyle=shade;c.fillRect(0,0,W,H)
}

// Scenery uses the same anchor as the original buildings. Draw into a cached transparent cell.
export function adorn(a:HTMLCanvasElement,kind:string,n:number,z:number,active:boolean){
 const c=a.getContext('2d')!
 c.save();c.setTransform(1,0,0,1,80,132)
 const {r,d,line,star}=pencil(c),area=Math.floor(z/5)
 const rng=rand(n*173+z),rn=(v:number)=>Math.floor(rng()*v)
 const wood='#76403a',oak='#b9643a',pine='#175455'
 function vine(x:number,y:number,h:number,night=false){
  for(let i=0;i<h;i++){
   const X=x+Math.round(Math.sin(i*.25)*1.8)
   r(X,y+i,1,1,pine)
   if(i%4===0){
    const u=X+(i%8===0?-2:2)
    d(u,y+i,2,2,night?'#254365':pine);r(u-1,y+i-1,3,2,night?'#46c4ac':'#8ec64b')
    if(i%8===0)floret(c,u,y+i+1,flowers[area][i%3])
   }
  }
 }
 function windowBox(x:number,y:number){
  r(x-10,y,21,5,ink);r(x-9,y,19,4,oak);r(x-9,y+1,19,1,'#ffaa66')
  posy(c,x-3,y,area,0);posy(c,x+5,y+1,area,1)
 }
 function lantern(x:number,y:number,k:number){
  r(x,y-9,1,16,ink);d(x,y,5,6,ink);d(x,y,4,5,k?'#e44b46':'#f28640')
  r(x-2,y-4,5,9,gold);r(x-1,y-3,2,7,white)
  for(const dy of [-6,5]){r(x-3,y+dy,7,2,ink);r(x-2,y+dy,5,1,gold)}
  r(x-1,y+7,3,4,red);r(x-2,y+10,5,1,gold)
  light(c,x,y,14,'#ffc44849')
 }
 function shutters(x:number,y:number){
  for(const k of [-1,1]){
   r(x+k*11-2,y,5,15,wood);r(x+k*11-1,y+1,3,13,oak)
   for(let j=0;j<4;j++)r(x+k*11-1,y+2+j*3,3,1,'#ed9c54')
   r(x+k*4-2,y+2,4,1,white)
  }
 }
 if(kind==='house'){
  for(const i of [-1,1]){
   const x=i*31
   shutters(x,-30);windowBox(x,-12)
   vine(i*51,-60,22+rn(21));vine(i*45,-39,14)
   line(i*40,-36,i*20,-24,wood,3);line(i*40,-36,i*20,-24,'#d78454')
   r(i*48,-6,4,2,'#c79577')
  }
  r(-22,-38,46,4,'#673438')
  for(let i=-4;i<=4;i++){
   const h=7-Math.abs(i)
   r(i*5-2,-37,5,h,i%2?white:[red,'#3695b4','#a55aaf'][n])
   r(i*5-2,-37+h,5,2,i%2?'#d6946c':wood)
  }
  lantern(-15,-22,1);lantern(15,-22,0)
  star(0,-17,hot)
  for(let j=0;j<6;j++){r(-11+j*4,-76+Math.abs(j-3)*3,3,2,wood);r(-11+j*4,-77+Math.abs(j-3)*3,3,1,gold)}
  if(n===2){vine(17,-80,26);vine(23,-77,13)}
 }else if(kind==='shrine'||kind==='tree'){
  const big=kind==='shrine'
  if(z>=5&&z<10)for(let j=0;j<3;j++)vine((j-1)*18,-37-rn(9),rn(17)+17,true)
  for(let j=0;j<(big?24:12);j++){
   const dx=rn(39)-19,dy=-22-rn(34)+Math.floor(Math.abs(dx)*.45)
   const x=big?dx*1.35:dx,y=big?dy*1.45:dy
   if(n===1&&!active&&area===0){d(x,y,2,2,'#a82745');r(x-1,y-2,3,2,red);r(x-1,y-2,1,1,white)}
   else if(area===1)star(x,y,'#99efef',1)
   else floret(c,x,y,flowers[area][(j+n)%3],j%7?1:2)
  }
  if(big){
   for(const X of [-31,31]){r(X,-45,1,21,ink);lantern(X,-23,1)}
   line(-19,-2,-5,-11,oak,3);line(19,-2,5,-11,oak,3)
   for(let i=-3;i<=3;i++)r(i*4-2,-6+Math.abs(i),4,1,'#ffce7d')
  }
 }else if(kind==='market'||kind==='storefront'){
  const fair=kind==='storefront'
  for(let i=-3;i<=3;i++){
   const x=i*10,y=fair?-16:-20
   r(x-6,y,12,6,ink);r(x-5,y,10,5,oak);r(x-5,y+1,10,1,gold)
   for(let j=0;j<3;j++){
    const k=x-3+j*3,v=y-2-(j%2)*3
    const fruit=[red,'#98c845',gold,'#864787','#ec8032',white,'#ff88a2'][(n+i+3)%7]
    d(k,v,2,2,fruit);r(k-1,v-1,1,1,white);r(k+1,v-3,2,1,pine)
   }
   r(x-4,-8,9,6,fair?'#5f3851':wood);r(x-4,-8,9,1,'#e49259')
   star(x,-5,hot,1)
  }
  for(let i=-4;i<=4;i++)d(i*9,(fair?-32:-34),4,3,i%2?white:fair?'#d45958':'#ee4a48')
  if(!fair){lantern(-40,-29,0);lantern(40,-29,0)}
  else for(let i=-2;i<=2;i++)r(i*12-2,-51,5,3,gold)
 }else if(kind==='pavilion'||kind==='gate'){
  for(const k of [-1,1]){
   vine(k*55,-64,20+rn(19),area===1)
   line(k*20,-43,k*36,-39,'#9d4640',3)
   r(k*41-4,-16,9,3,'#85304b');r(k*41-4,-14,9,1,gold)
   r(k*48-1,-29,3,12,red);r(k*48-2,-23,5,2,gold)
   if(kind!=='gate'){d(k*39,-2,8,4,pine);posy(c,k*40,-4,area,1)}
   r(k*43,-72,3,4,'#85d9d4')
  }
  if(kind!=='gate'){
   for(let i=-1;i<=1;i++){
    const x=i*29
    d(x,-25,7,7,'#c7754c');d(x,-25,6,6,'#ffedae')
    star(x,-25,i?red:'#df913d',3)
    r(x-10,-12,21,2,'#7f494b')
   }
   for(const j of [-1,1]){r(j*8,-22,1,8,wood);d(j*8,-18,1,1,gold)}
  }
  if(area===2){
   for(const j of [-1,1]){
    d(j*48,-43,6,6,'#8dedee');star(j*48,-43,white,4)
    for(let i=0;i<14;i++)r(j*48+Math.floor(Math.sin(i*.49)*2),-36+i,2,1,'#5f9cce')
   }
  }
 }else if(kind==='lamp'||kind==='lantern'){
  if(kind==='lamp'){
   for(let k=0;k<5;k++){r(-k-3,-47+k,7+k*2,1,wood);r(-k-3,-47+k,k+4,1,oak)}
   r(-6,-41,13,2,gold);r(-6,-27,13,2,oak);d(0,-47,2,2,gold)
   r(-4,-4,9,5,wood);r(-4,-4,9,2,gold)
  }else{r(-10,-43,20,1,gold);r(-6,-32,12,1,'#ffffb27d')}
  posy(c,-4,1,area,1)
 }else if(kind==='flag'){
  const col=n?'#235484':'#8d2438'
  r(3,-36,16,1,hot);r(3,-36,2,16,col);r(18,-36,2,16,col)
  for(let j=0;j<8;j++){r(j+3,-21+j*.69,2,2,gold);r(18-j,-21+j*.69,2,2,gold)}
  star(11,-28,hot,3);d(0,-41,2,2,white)
 }else if(kind==='mill'){
  for(let y=-63;y<-20;y+=7)r(rn(31)-16,y,5,2,'#eab47e')
  windowBox(0,-27)
  for(let k=-1;k<=1;k+=2){vine(k*20,-51,29);posy(c,k*20,0,area,2)}
 }else if(kind==='conch'){
  for(let i=-3;i<=3;i++){
   line(i*6,-57+Math.abs(i)*2,i*10,-24,'#9d426783',3)
   line(i*6+1,-57+Math.abs(i)*2,i*10+1,-24,'#ffde9c',1)
  }
  d(0,-43,11,11,'#334670');d(0,-43,9,9,'#3dbdcb');d(0,-43,6,6,'#8fe9e2')
  star(-2,-44,white,4)
  for(const k of [-1,1]){
   for(let i=0;i<4;i++){
    const x=k*(33+i*3),y=-5-rn(11)
    r(x-1,y,3,-y,'#18818a');d(x,y,2,4,i%2?'#86eaaa':'#ff8980')
   }
   for(let i=0;i<5;i++)d(k*(12+i*4),-1,2,2,i%2?white:'#ffb2b1')
  }
 }else if(kind==='reef'||kind==='kelp'){
  for(let j=0;j<18;j++){
   const x=rn(46)-23,y=-rn(9)
   d(x,y,4,3,'#244979');d(x,y-1,3,3,['#cc6385','#1cb7b5','#e69a68','#7064bd'][j%4])
   r(x-1,y-3,3,1,'#fef4bc')
  }
 }else if(kind==='snowman'){
  for(const k of [-1,1]){
   line(k*9,-15,k*17,-20,wood,2);line(k*14,-18,k*14,-23,wood)
   r(k*5-1,-26,3,1,'#ffa899')
  }
  for(let i=0;i<3;i++)d(0,-15+i*4,1,1,ink)
  r(-10,-19,19,1,'#ffeb8a');floret(c,-4,-39,'#ff7767')
 }else if(kind==='lodge'){
  d(0,-16,6,6,pine);d(0,-16,3,3,'#fead4e')
  for(let j=0;j<7;j++)d(5*Math.sin(j),-16+5*Math.cos(j),1,1,j%2?red:hot)
  for(const i of [-1,1]){
   lantern(i*34,-19,1)
   r(i*22-9,-7,18,3,white)
   for(let k=0;k<4;k++){const x=i*(12+k*5);r(x,-29,2,rn(7)+6,'#8cdafa');r(x,-29,1,7,white)}
   for(let k=0;k<4;k++){d(i*17+k*5,0,5,3,'#9bc7e5');d(i*17+k*5,-2,4,2,'#f6ffff')}
  }
  r(-12,0,24,3,'#a36859');r(-15,3,30,3,'#764557');r(-15,3,30,1,white)
 }else if(kind==='fir'){
  for(let j=0;j<7;j++)d((j%2?-1:1)*(3+rn(9)),-12-j*6,2,2,[red,'#38bdcb',hot][j%3])
  star(0,-66-n*9,hot,3)
 }else if(kind==='chest'){
  for(const j of [-1,1]){r(j*9-1,-18,2,18,gold);r(j*9-2,-17,1,15,white)}
  r(-12,-15,24,1,'#fffbc296');r(-12,-4,24,2,wood)
  if(!active){d(0,-9,4,4,ink);star(0,-9,hot,3)}
 }
 c.restore()
}

// Short-lived marks belong to the painter, never to an adventure record.
export class Weather{
 private steps:(Point&{when:number,side:number,dir:number})[]=[]
 private zone=-1
 private stride=1
 paint(c:C,z:number,s:Point,t:number,moving:boolean,dir:number,quiet:boolean){
  const brush=details(c),area=Math.floor(z/5)
  const r=(x:number,y:number,w:number,h:number,p:string)=>brush.rect(x,y,w,h,.5,p)
  const d=brush.oval,line=brush.line,star=(x:number,y:number,p:string,s=1)=>brush.star(x,y,s*1.5,p,'',4)
  if(quiet||z!==this.zone){this.steps.length=0;this.zone=z}
  if(quiet)return
  const duration=[.55,.83,.61,1.05,.65,3.8][area]
  while(this.steps.length&&t-this.steps[0].when>duration)this.steps.shift()
  const last=this.steps[this.steps.length-1]
  if(moving&&(!last||Math.hypot(last.x-s.x,last.y-s.y)>=12)){
   this.steps.push({x:s.x,y:s.y,when:t,side:this.stride,dir})
   if(this.steps.length>22)this.steps.shift()
   this.stride*=-1
  }
  c.save()
  for(const p of this.steps){
   const f=(t-p.when)/duration,side=p.side,h=p.dir%2===1,x=p.x+(h?0:side*4),y=p.y+(h?side*2:0)
   c.globalAlpha=Math.max(0,.93-f)
   if(area===5){
    d(x,y,h?4:2,h?2:3,'#83a7d6');r(x-2,y+2,h?7:4,1,'#fff')
    if(f<.14)r(x+side*7,y-30*f,3,3,'#edfbff')
   }else if(area===3){
    for(let k=0;k<2;k++){
     const u=x+(4+k*6)*Math.sin(t*4+k+p.when*4),v=y-f*(22+25*k)
     d(u,v,3,3,'#d8ffff');d(u,v,2,2,'#52c9cf');r(u-1,v-2,2,1,'#fff')
    }
   }else if(area===1||area===4){
    star(x+side*f*9,y-f*11,area===1?'#8dffef':'#ffdd51',2)
    r(x-side*f*5,y-5*f,2,2,'#ffefa1')
   }else{
    d(x+side*5*f,y-5*f,3,2,area===2?'#fff6d5':'#fff1be')
    r(x+side*8*f,y-8*f,2,2,area===2?'#ffa6bf':'#efbf80')
   }
  }
  c.restore()
  // Flowers, gliding birds and shoals give way as the traveller comes close.
  for(let j=0;j<16;j++){
   const a=j*37.5+t,bx=40+j*59,by=(j%2?245:405)+Math.sin(j*4.9)*24
   const push=Math.max(0,1-Math.hypot(bx-s.x,by-s.y)/83)
   const x=bx+Math.sin(a*.43)*22+push*(s.x>bx?-21:21),y=by+Math.cos(a)*9-34*push
   if(area===0&&z!==4){
    d(x,y+5,4,1,'#1849424f')
    const u=1.8+Math.sin(t*12+j)
    for(const k of [-1,1]){
     d(x+k*u,y-3,u,3.4,j%2?'#ffad42':'#ff8aa2','#783859',.4,k*.33)
     d(x+k*u,y-4,.64,.9,white)
     d(x+k*1.45,y,1.55,1.1,'#ffe5ad','#783859',.41)
    }
    line(x,y-4,x,y+1,ink,.85)
   }else if(area===1||z===4){
    const X=x+Math.cos(a*1.6)*8,Y=y-9+Math.sin(a*1.7)*7
    if(Math.sin(t*1.6+j)>-.65){
     light(c,X,Y,9,j%2?'#a7fff8b1':'#fff5b494');star(X,Y,j%2?'#a6ffec':'#fff7a0',1)
    }
   }else if(area===2&&j%3){
    const u=(bx+t*16)%W,v=by+Math.sin(t*1.8+j)*7
    const h=Math.round(Math.sin(t*6+j)*4)
    for(const k of [-1,1]){
     line(u,v,u+k*4,v-h-1,'#57747b',2);line(u,v-1,u+k*4,v-h-2,'#fffbea',2)
    }
    r(u+1,v,3,1,'#ee8a52')
   }else if(area===3&&j%3){
    const X=x+Math.sin(t*.63+j)*31,Y=y-4
    const col=j%2?'#fcb560':'#86fbec'
    d(X,Y+6,6,2,'#1360934a')
    d(X,Y,6,3,'#166584');d(X,Y-1,5,2,col)
    r(X-2,Y-3,2,5,white);r(X-4,Y-2,1,2,ink)
    r(X+5,Y-1,3,2,col);r(X+8,Y-2,1,4,col)
   }else if(area===4&&j%2){
    const X=x+Math.sin(t*2)*6,Y=by-((t*10+12*j)%38)
    r(X,Y,2,4,'#fe8057');star(X,Y,hot,1)
   }
  }
 }
}
