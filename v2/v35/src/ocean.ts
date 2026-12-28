import {brush} from './pixels.js'
import {rand,W,H} from './world'
type Brush=ReturnType<typeof brush>
const ink='#142546', shell='#ffeaa4'
function coral(b:Brush,x:number,y:number,size:number,hue:number){
 const {rect:r,disk:d,c}=b
 c.save();c.translate(x,y);c.scale(size,size)
 const [rim,red,pink,shine]=[
  ['#7f355e','#df4867','#ff8a73','#ffcc87'],['#4f438c','#9451b0','#e180d1','#ffc1cc'],
  ['#874166','#dd774b','#ffb550','#fff0a0'],['#276884','#1c9ea4','#50e0ba','#a5ffb9']
 ][hue%4]
 const sticks=[[0,0,0,-27],[0,-10,11,-16],[11,-16,11,-26],[10,-19,17,-20],[17,-20,17,-24],[0,-6,-11,-12],[-11,-12,-11,-20],[-11,-15,-18,-16],[-18,-16,-18,-25],[0,-18,-5,-22],[-5,-22,-5,-32],[0,-24,5,-27],[5,-27,5,-34]]
 for(const [j,co] of [rim,red,pink,shine].entries()){
  const w=[3,2,1,0][j]
  for(const [x0,y0,x1,y1] of sticks){
   const count=Math.max(Math.abs(x1-x0),Math.abs(y1-y0))
   for(let i=0;i<=count;i++){
    const y=y0+(y1-y0)*i/count
    if(j===3&&y>-21)continue
    r(x0+(x1-x0)*i/count-w-(j>1?1:0),y-w-(j>1?1:0),w*2+1,w*2+1,co)
   }
  }
 }
 for(const [dx,dy] of [[-13,0],[5,1],[13,0]]){d(dx,dy,7,5,rim);d(dx,dy-1,5,3,red);r(dx-4,dy-4,6,2,shine)}
 c.restore()
}
function leaves(b:Brush,x:number,y:number,h:number,v:number){
 const {rect:r}=b
 const shades=[['#14396b','#196789','#44b6bc'],['#173e51','#167570','#4fc992'],['#123658','#1e6087','#5d9fa0']][v%3]
 for(let j=-2;j<=2;j++){
  const len=h*(1-Math.abs(j)*.21+.12*Math.cos(x+j))
  for(let i=0;i<len;i++){
   const a=x+j*i*.18+Math.sin(i*.17+j)*3,s=Math.round(Math.sin(i/len*Math.PI)*3.1)
   r(a-s-1,y-i,2*s+3,2,shades[0]);r(a-s,y-i,2*s+1,1,shades[1])
   if(s>1)r(a-s+1,y-i,1,1,shades[2])
  }
 }
}
function shine(b:Brush,w:number,h:number,intensity:number){
 const {c,rect:r}=b
 const glow=c.createLinearGradient(0,0,0,h)
 glow.addColorStop(0,'#dbfffc');glow.addColorStop(1,'#7bffff00')
 c.save();c.globalAlpha=intensity
 for(let i=0;i<10;i++){
  const x=(i*.12+.08)*w
  const a=w*(.025+.018*Math.cos(i*47)),lean=h*.84
  c.beginPath();c.moveTo(x,0);c.lineTo(x+a,0);c.lineTo(x+a*2-lean,h);c.lineTo(x-lean,h);c.fillStyle=glow;c.fill()
 }
 c.restore()
}
function minnow(b:Brush,x:number,y:number,l:number,col:string){
 const {rect:r,disk:d}=b
 d(x,y,l,Math.ceil(.42*l),col)
 for(let i=1;i<=l;i++)r(x+l-2+i,y-Math.floor(i*.62),1,Math.floor(i*.62)*2+1,col)
}
export function oceanTitle(out:HTMLCanvasElement){
 const b=brush(out,432,114),{c,rect:r,disk:d,plus:p,draw}=b
 const rng=rand(317),rn=(n:number)=>Math.floor(rng()*n)
 const bg=c.createLinearGradient(0,0,0,114)
 for(const [i,col] of ['#66f6e8','#0baacc','#1679b6','#184381','#151d55'].entries())bg.addColorStop(i/4,col)
 r(0,0,432,114,bg)
 for(let x=0;x<432;x+=2){
  const a=4+Math.sin(x/8)*1.6+Math.cos(x/16)*1.7
  r(x,0,2,a,'#a1fff4');r(x,a+2,2,1,'#cefff6')
 }
 for(let i=0;i<120;i++)r(rn(432),rn(30),2+rn(18),1,'#ecffff6c')
 shine(b,432,112,.22)
 for(let i=0;i<3;i++)for(let x=0;x<432;x+=2){
  const a=89+i*12-6*Math.sin(x*.04+i)-3*Math.sin(x*.21)-23*Math.cos(x/69)**6+rn(4)
  r(x,a,2,114-a,['#1a639b','#174b88','#143665'][i])
 }
 for(let i=0;i<64;i++){
  const x=rn(432),y=rn(98)+10
  if(i%3===0){d(x,y,2,2,'#62edf888');d(x,y,1,1,'#1886bc');r(x-1,y-1,1,1,'white')}
  else p(x,y,1,'#a5ffff')
 }
 for(let i=0;i<9;i++)minnow(b,69+rn(70),46+rn(22),rn(4)+2,'#144d89')
 for(let i=0;i<35;i++)leaves(b,rn(435),115,11+rn(34),i)
 for(let i=0;i<13;i++)coral(b,i*36+rn(9),119,.48+rng()*.66,i)
 // Baleen whale, looking toward the title.
 c.save();c.translate(309,33)
 for(const [x,y,w,l] of [[80,7,10,8],[88,0,9,6],[95,-2,7,3],[71,2,6,7],[68,-3,4,6],[66,-7,3,3]]){
  d(x,y,w+1,l+1,ink);d(x,y,w,l,'#4379bf');r(x-w+2,y-l,w,2,'#76d3f8')
 }
 for(let x=0;x<82;x++){
  const u=(x-29)/39,tail=x>56
  const arc=Math.sqrt(Math.max(0,1-u*u))
  const middle=tail?30-(x-56)**2*.034:30,dy=tail?15-(x-56)*.42:arc*21.4
  const top=middle-dy,bottom=middle+dy
  r(x,top-2,1,dy*2+4,ink);r(x,top,1,dy*2,'#2c62a7')
  r(x,top,1,dy*1.31,'#509ada');r(x,top,1,3,'#8ae4ff')
  if(x<62)r(x,bottom-12+x*.105,1,12-x*.105,x<24?'#fff5da':'#b8ecfa')
 }
 d(9,31,15,14,ink);d(10,31,14,13,'#509ada');d(10,37,13,8,'#fff5da');d(14,39,11,7,'#fff5da')
 for(let i=0;i<24;i++){const y=34+Math.round(Math.sin(i*.133)*2);r(i-3,y,1,2,ink)}
 for(let i=0;i<15;i++)d(23+rn(42),18+rn(12),rn(2)+1,1,'#a7e8ff')
 d(17,28,4,4,ink);d(18,26,1,1,'#ffffff');d(10,31,4,1,'#ff9a95')
 for(let i=0;i<21;i++){
  const h=Math.round(Math.sqrt(21-i)*2.7)
  r(37+i,34+i*.78,1,h+3,ink);if(i>0)r(37+i,35+i*.78,1,h,'#4389ce')
 }
 p(39,20,3,shell);p(57,25,1,'#ffffff')
 for(let i=0;i<9;i++)d(-10-rn(18),24-rn(22),1+rn(2),1,'#adf5ff')
 c.restore()
 for(let i=0;i<8;i++){
  const x=rn(83),y=41+rn(43)
  minnow(b,x,y,6+i%3,'#94395b');minnow(b,x,y-1,5+i%3,'#ff994b')
  r(x-2,y-3,2,5,'#fff0b8');r(x-4,y-2,2,2,ink)
 }
 coral(b,12,114,1.45,0);coral(b,406,117,1.1,2)
}
export function seaFloor(out:HTMLCanvasElement,z:number,awake:boolean){
 const b=brush(out,W,H),{c,rect:r,disk:d,plus:p}=b
 const i=z-15,rng=rand(1937+z),rn=(n:number)=>Math.floor(rng()*n)
 const [surface,far,ground,spot,sand,grit,low]=[
  ['#8df6e5','#0f849e','#42b9be','#65d6c1','#f1ca83','#c48c6f','#0e466f'],
  ['#80e6ab','#217780','#36938a','#53af8c','#c9b779','#907860','#153756'],
  ['#7addf1','#3c619a','#808fba','#aba5c3','#edb389','#b77577','#362f64'],
  ['#5181a6','#243969','#365583','#436991','#7d869e','#48507d','#181c47'],
  ['#4ea6ce','#30487d','#516da9','#678fc6','#b4b4c8','#787da2','#161f4f']
 ][i]
 const grad=c.createLinearGradient(0,0,0,H)
 ;[surface,far,ground,ground,far,low].forEach((a,k)=>grad.addColorStop([0,.22,.36,.65,.8,1][k],a))
 r(0,0,W,H,grad)
 for(let x=0;x<W;x+=4){
  const y=119+Math.cos(x*.046)*12+Math.sin(x*.012)*16+rn(6)
  r(x,y,4,145-y+24,far);r(x,y-2,4,3,'#d0ffff44')
  const y2=499+Math.sin(x/33)*11+rn(7)
  r(x,y2,4,H-y2,low);r(x,y2,4,3,'#93f3fd44')
 }
 for(let j=0;j<90;j++){
  const x=rn(W),y=129+rn(37)
  d(x,y,17+rn(51),6+rn(13),far)
  leaves(b,x,y,15+rn(39),i)
  if(j%3===0)minnow(b,rn(W),65+rn(43),4+rn(6),far)
 }
 for(let j=0;j<1020;j++)d(rn(W),145+rn(323),rn(16),2+rn(6),rng()<.52?spot+'89':far+'44')
 for(let x=0;x<W;x++){
  const y=320+Math.sin(x/70)*19+Math.sin(x/22)*6,h=33+Math.cos(x/31)*6+rn(6)
  r(x,y-h-9,1,h*2+18,grit+'a6');r(x,y-h,1,h*2,sand)
  for(let j=0;j<2;j++)r(x,y+rn(h*2)-h,rn(5),1,j?'#fffae649':grit+'82')
 }
 for(let j=0;j<790;j++){
  const x=rn(W),y=145+rn(342)
  if(j%9===0&&Math.abs(y-320)>53){
   d(x,y,6,3,far);d(x,y-1,5,3,spot);r(x-3,y-3,4,1,'#e1feee95')
  }else r(x,y,2+rn(6),1,'#c3faff64')
 }
 for(let j=0;j<90;j++){
  const x=rn(W),y=527+rn(122)
  leaves(b,x,y,29+rn(50),j)
  if(j%3===0)coral(b,x,y,1+rng(),(i+j)%4)
 }
 for(let side=0;side<2;side++)for(let j=0;j<15;j++){
  const x=side?W-rn(80):rn(80),y=j<8?153+rn(107):432+rn(87)
  d(x,y,42,23,low);d(x,y-4,40,20,far);coral(b,x,y-14,1+rng(),j%4)
 }
 shine(b,W,505,i===3?.08:.15)
 if(awake||i===4)for(let j=0;j<100;j++)p(rn(W),rn(H),2+rn(2),'#fbf5a8')
 return out
}
export function reefArt(b:Brush,kind:string,n:number,on:boolean){
 const {c,rect:r,disk:d,plus:p}=b
 d(0,0,24,6,'#13274861')
 if(kind==='reef'){coral(b,0,-1,1.2+(n%4)*.26,n);return}
 if(kind==='kelp'){leaves(b,0,1,48+n%5*6,n);return}
 if(kind==='boulder'){
  for(const [x,y,h] of [[-10,-9,9],[4,-16,15],[15,-7,7]]){
   d(x,y,h+3,h+1,ink);d(x,y,h+1,h,'#535079');d(x-2,y-4,h-2,h-4,'#8086ac');r(x-4,y-h+1,6,2,'#a4accd')
  }
  return
 }
 if(kind==='arch'){
  for(const a of [-30,30]){
   r(a-9,-70,18,70,ink);r(a-7,-69,14,68,'#7292ad');r(a-3,-70,3,67,'#c1e2e5')
   r(a-12,-9,24,10,ink);r(a-10,-7,20,5,shell)
  }
  d(0,-69,48,13,ink);d(0,-70,45,10,'#74a4c1');p(0,-70,9,shell)
  return
 }
 if(kind==='beacon'){
  for(let j=0;j<6;j++){r(-14+j,-3-j*7,28-j*2,7,ink);r(-12+j,-2-j*7,24-j*2,5,j%2?'#cc5177':'#ffe2bd')}
  d(0,-44,12,10,ink);d(0,-44,9,7,on?'#ffdd6c':'#3c5985')
  if(on)p(0,-44,5,'#ffffe0')
  return
 }
 const color=['#e85c73','#9f6bdb','#14aca4'][n%3]
 d(0,-24,35,32,ink);d(0,-24,32,30,'#ffedcd')
 r(-32,-22,64,24,ink);r(-29,-23,58,22,'#ffcd94')
 for(let i=0;i<11;i++){
  const x=Math.round(Math.cos(i*.314)*35),y=-35-Math.round(Math.sin(i*.314)*21)
  d(x,y,10,12,ink)
 }
 for(let j=-38;j<39;j++){
  const h=19+Math.floor(Math.sqrt(39*39-j*j)*.65+3*Math.cos(j*.5))
  r(j,-18-h,1,h,color);r(j,-18-h,1,5,'#ffb788');r(j,-20,1,4,shell)
 }
 r(-9,-18,18,21,ink);r(-6,-15,12,18,'#3b5382');r(1,-7,4,3,shell)
 for(const x of [-19,19]){d(x,-9,6,6,ink);d(x,-9,4,4,'#fff199');r(x,-13,1,8,'#a37b63')}
 d(0,-41,10,10,ink);d(0,-41,8,8,'#4dbccc');p(0,-41,5,shell)
}
