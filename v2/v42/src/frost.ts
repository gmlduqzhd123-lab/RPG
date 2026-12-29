import {brush} from './pixels.js'
import {rand,W,H} from './world'
type Pen=ReturnType<typeof brush>
const night='#192045',snow='#fffaff',ice='#a9e7ff',blue='#708ec6',honey='#ffba43'
// Five valleys, from clear twilight to the first light of spring.
const skies=[
 ['#151c56','#397fc4','#fea6bb','#5d6cb2','#40588e','#2b4377','#d2f3ff'],
 ['#10204b','#1f827f','#8ff3cf','#347c91','#26547b','#163862','#c3ffe5'],
 ['#221451','#6246a6','#f2a7ed','#8061b0','#594190','#2b305f','#e4cdff'],
 ['#102853','#287eba','#bbf4ff','#4787bc','#2e5a95','#164074','#f1feff'],
 ['#502570','#ef697d','#ffdc8c','#ac5a87','#763e77','#343361','#ffedd4']
]
export function fir(b:Pen,x:number,y:number,h:number,tone=0,lit=false){
 const {rect:r,disk:d}=b
 const dark=['#111c41','#172449','#1c3559'][tone%3],a=['#204472','#236373','#364875'][tone%3]
 const k=h/64
 r(x-3*k,y-h*.7,6*k,h*.7,dark);r(x-k,y-h*.35,2*k,h*.32,'#9b5c55')
 for(let j=3;j>=0;j--){
  const top=y-h+j*10*k,n=Math.ceil((j?24:21)*k)
  for(let i=0;i<n;i++){
   const w=Math.round((.48+j*.12)*i)
   r(x-w,top+i,w*2+1,2,dark)
   if(i>1&&w>1)r(x-w+1,top+i,w*2-1,1,a)
   if(i>2&&w>3)r(x+1,top+i,w-2,1,dark)
   if(i<n*.62||i<n*.74&&i%4<2){
    r(x-w,top+i,2*w+1,1,i<n*.48?ice:blue)
    r(x-w,top+i,w+1,1,snow)
   }
  }
  if(lit&&j>0)for(let i=-1;i<2;i++)d(x+(j+1)*3*k*i,top+n-3-(Math.abs(i)?2:0),1,1,i?'#ff7387':'#ffe475')
 }
}
export function lodge(b:Pen,x:number,y:number,k:number,v:number){
 const {c,rect:r,disk:d}=b
 c.save();c.translate(Math.round(x),Math.round(y));c.scale(k,k)
 const roof=['#d7495e','#257f8f','#8046a8','#316fbd','#d66c37'][v%5]
 d(0,2,48,6,'#5171a774');r(-38,-33,76,35,night)
 r(-35,-31,70,30,'#773951')
 for(let i=-29;i<0;i+=5)r(-34,i,68,3,'#ae6253')
 for(const side of [-1,1]){
  const q=side*22
  r(q-9,-22,18,16,night);r(q-7,-20,14,12,'#fe8f35')
  r(q-6,-19,12,9,'#ffef99');r(q-6,-15,12,2,'#bc5d41');r(q-1,-20,2,12,'#bc5d41')
  r(q-10,-7,20,2,snow)
 }
 r(-9,-24,18,26,night);r(-7,-22,14,22,'#513148');r(-5,-19,10,9,honey);r(3,-8,2,2,'#fff597')
 r(-25,-59,10,29,night);r(-23,-56,6,22,'#b86963');r(-26,-59,12,4,snow)
 for(let j=0;j<31;j++){
  const w=4+Math.floor(j*1.45)
  r(-w,j-59,2*w+1,3,night)
  r(-w+3,j-58,w*2-5,2,j<22?ice:roof)
  if(j<17)r(-w+2,j-59,w+4,2,snow)
 }
 for(let i=-42;i<=42;i+=6){r(i,-28,4,3+Math.abs(i)%5,ice);r(i,-28,3,3,snow)}
 d(0,-36,10,10,night);d(0,-36,8,8,'#ef7550');d(0,-36,6,6,'#fff3ac')
 r(-1,-43,2,15,'#cc663b');r(-7,-37,15,2,'#cc663b')
 d(-33,1,11,3,snow);d(24,0,16,3,snow);c.restore()
}
export function skyline(b:Pen,w:number,h:number,v:number,seed:number){
 const {rect:r,disk:d,plus:p,c}=b,colors=skies[v%5],rng=rand(seed)
 const g=c.createLinearGradient(0,0,0,h)
 g.addColorStop(0,colors[0]);g.addColorStop(.58,colors[1]);g.addColorStop(1,colors[2])
 r(0,0,w,h,g)
 for(let x=0;x<w;x+=2){
  const y=h*(.13+Math.cos(x*.021)*.073+.09*Math.sin(x/31+2))
  const length=h*(.17+.13*Math.sin(x*.038+1)**2)
  for(let j=0;j<9;j++){
   c.globalAlpha=.028*(j+1)
   r(x,y+j*length/9,2,length/9+1,j>6?'#82ffd3':'#7cdbfa')
  }
 }
 c.globalAlpha=1
 for(let i=0;i<w*.42;i++){
  const x=rng()*w,y=rng()*.61*h
  if(i%10===0)p(x,y,2,i%3?ice:'#fff6b6')
  else r(x,y,1,1,snow)
 }
 const moonX=w*.802,moonY=h*.302,R=Math.round(h*.13)
 const halo=c.createRadialGradient(moonX,moonY,R,moonX,moonY,R*2.6)
 halo.addColorStop(0,'#ffdaad75');halo.addColorStop(1,'#ffdeb700')
 r(moonX-3*R,moonY-3*R,6*R,6*R,halo)
 d(moonX,moonY,R,R,'#fff0c2');d(moonX-1,moonY-1,R-2,R-2,'#fffde6')
 if(v===2)d(moonX-5,moonY-4,R-2,R-2,colors[1])
 for(let i=0;i<14;i++){
  const x=rng()*w,y=(.32+rng()*.33)*h
  r(x-22,y,41,2,'#ffefe060');r(x-15,y-2,17,2,'#ffe2e65e')
 }
 for(let i=0;i<3;i++){
  const count=w/h*1.6+i*1.5
  for(let j=-1;j<count+1;j++){
   const cx=w*j/count+rng()*h*.17,top=(.32+i*.177+rng()*.17)*h
   for(let a=0;a<=h-top;a+=2){
    const l=Math.floor(a*1.29+Math.sin(a*.33)*2),q=Math.floor(a*1.07+Math.cos(a*.51)*2)
    const cut=Math.max(0,Math.floor(a*(.15+.17*Math.sin(.11*a))))
    r(cx-l,top+a,l+q,3,colors[3+i]);r(cx-l,top+a,l+cut,3,'#cbe7ff35')
    if(i<2&&a<h*.16){
     r(cx-l,top+a,l+cut,2,colors[6]);r(cx+cut,top+a,q-cut,2,'#c4d8f7')
    }else if(i<2&&a<h*.26){
     r(cx-l,top+a,Math.max(1,h*.26-a),2,colors[6])
     r(cx+cut-4,top+a,Math.max(1,h*.26-a),2,'#c8d8fa')
    }
   }
  }
 }
 for(let i=0;i<w;i+=4){
  const h1=3+Math.floor(13*rng())
  for(let j=0;j<=h1;j+=2)r(i-j*.41,h-h1+j,1+j*.85,3,colors[5])
 }
}
export function winterTitle(out:HTMLCanvasElement){
 const b=brush(out,432,114),{rect:r,disk:d,plus:p}=b
 skyline(b,432,112,0,210)
 d(36,117,185,29,ice);d(406,119,175,34,snow)
 for(const [x,y,h] of [[17,96,68],[91,105,45],[365,91,51],[411,93,76],[310,102,28]])fir(b,x,y,h,1,true)
 lodge(b,65,101,.72,0);lodge(b,384,103,.68,1)
 for(let i=0;i<10;i++){d(i*50,114,31,7,ice);d(i*50+3,114,30,5,snow)}
 for(let i=1;i<72;i++)p((i*79)%431,(i*51)%113,i%6?1:2,snow)
 r(0,110,432,1,'#f3ffffab')
}
export function valley(out:HTMLCanvasElement,z:number,bloom:boolean){
 const b=brush(out,W,H),{rect:r,disk:d,plus:p}=b
 const i=z-25,rng=rand(3391+i),colors=skies[i]
 skyline(b,W,175,i,15+i);r(0,163,W,H,colors[5])
 const base=bloom?'#aff2c4':['#b9e4fc','#b8eae7','#c5c9fe','#aadcf6','#ffdbe6'][i]
 for(let j=0;j<43;j++)fir(b,j*24,193+rng()*15,22+Math.floor(62*rng()),i%3)
 for(let x=0;x<W;x+=3){
  const a=179+Math.cos(x/35)*8,bottom=471+7*Math.sin(x*.04)
  r(x,a,3,bottom-a+31,blue);r(x,a,3,bottom-a+16,snow);r(x,a+8,3,bottom-a,base)
  if(i===3)r(x,251+Math.sin(x*.04)*11,3,148,'#8ec9fe')
  const trail=305+13*Math.sin(x*.012+i)
  r(x,trail-31,3,93,'#6b98d23a');r(x,trail-29,3,86,'#ffffffad')
  for(const dy of [1,28]){r(x,trail+dy,3,4,'#72add680');r(x,trail+dy+4,3,2,snow)}
 }
 for(let k=0;k<1400;k++){
  const x=rng()*W,y=198+rng()*277
  if(k%18===0)p(x,y,2,bloom?'#f886a7':snow)
  else r(x,y,1+rng()*5,1+rng()*2,k%2?'#4d74b137':'#ffffff88')
 }
 for(let j=0;j<13;j++){d(j*80,469+Math.sin(j)*7,58,11,snow);fir(b,j*83,551,77+rng()*28,1,bloom)}
 for(let k=0;k<160;k++)r(rng()*W,511+rng()*129,2,2,'#c3f6ff55')
 return out
}
export const sledPaint=['#f45948','#21ad94','#8373f1','#ea6497','#ff943a','#eab230']
export function sleigh(b:Pen,x:number,y:number,color:string){
 const {rect:r,disk:d}=b
 for(const k of [-15,12]){r(x+k-2,y-11,7,10,night);r(x+k,y-11,3,8,honey)}
 r(x-26,y-4,55,5,night);r(x-25,y-3,53,2,'#ffd974')
 r(x+26,y-7,6,6,night);r(x+29,y-11,5,7,night);r(x+28,y-6,2,3,honey);r(x+30,y-9,2,5,honey)
 r(x-26,y-14,52,8,night);r(x-24,y-12,48,4,color);r(x-22,y-12,44,1,'#fff2c9')
 for(let i=-2;i<=2;i++)d(x+i*9,y-10,1,1,'#fff9b5')
}
export function coldProp(b:Pen,k:string,n:number){
 const {rect:r,disk:d,plus:p}=b
 if(k==='fir'){fir(b,0,0,66+n*9,n,true);return}
 if(k==='lodge'){lodge(b,0,0,1,n);return}
 if(k==='snowgate'){
  for(let i=-48;i<=48;i++){
   const h=Math.round(Math.sqrt(2304-i*i))
   r(i,-h-24,1,h+26,'#152d65');r(i,-h-22,1,12,ice);r(i,-h-22,1,6,snow)
   if(Math.abs(i)>38)r(i,-h-16,1,h+18,ice)
   else if(i%6===0)r(i,-h-11,1,h+6,'#52b4e673')
  }
  for(let i=0;i<7;i++)p(-26+i*9,-18-(i*29)%30,3,snow)
  sleigh(b,0,-4,'#ff6c51');return
 }
 d(0,0,17,4,'#5b7fc988');d(0,-11,12,12,blue);d(0,-12,11,11,snow)
 d(0,-27,10,10,blue);d(0,-28,9,9,snow)
 for(const side of [-1,1])r(side*4-1,-30,2,3,night)
 r(0,-26,5,2,'#ff8c37');r(-10,-21,20,4,sledPaint[n]);r(4,-19,4,8,sledPaint[n])
 r(-8,-38,16,4,night);r(-6,-44,12,8,night);r(-6,-39,12,2,honey)
}
