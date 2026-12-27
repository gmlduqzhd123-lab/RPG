import {brush} from './pixels.js'
import {rand,W,H} from './world'
type Tools=ReturnType<typeof brush>
const ink='#251932',lit='#fff0a7',saffron='#ffb741',cloth=['#e94848','#327fae','#359783','#a9487b','#e27838']
function glow(b:Tools,x:number,y:number,w:number){
 const g=b.c.createRadialGradient(x,y,1,x,y,w)
 g.addColorStop(0,'#ffe18ec4');g.addColorStop(.42,'#ff9d3a58');g.addColorStop(1,'#ff7a4200')
 b.rect(x-w,y-w,w*2,w*2,g)
}
function lamp(b:Tools,x:number,y:number,v:number,s=1){
 const {c,disk:d,rect:r}=b
 c.save();c.translate(Math.round(x),Math.round(y));c.scale(s,s)
 glow(b,0,1,19)
 r(-4,-8,9,17,ink);d(0,0,6,6,ink);d(0,0,5,5,cloth[v%5]);r(-3,-5,7,11,v%2?'#ffd277':'#ff743e')
 r(-1,-5,3,11,v%2?'#fffbd4':'#ffe477')
 for(const i of [-3,3])r(-5,i,11,1,'#9430449e')
 r(-1,8,3,3,saffron);r(0,10,1,4,'#ff5447')
 c.restore()
}
function roof(b:Tools,x:number,y:number,w:number,tint=0){
 const {rect:r,disk:d}=b
 for(let i=-w;i<=w;i++){
  const t=Math.abs(i)/w,h=y-Math.floor(11*(1-t*t)+7*t**10)
  r(x+i,h,1,13,ink);r(x+i,h+2,1,7,i%5===0?'#76718f':tint?'#276269':'#413756')
  r(x+i,h+10,1,2,tint?'#72c2a6':'#dd6262')
  if(i%4===0)d(x+i,h+10,1,1,'#fff0ad')
 }
 for(let i=-1;i<=1;i+=2){r(x+i*w-1,y-10,3,8,ink);r(x+i*w,y-12,1,3,saffron)}
}
export function twilight(b:Tools,w:number,h:number,variant:number){
 const {rect:r,disk:d,plus:p,c}=b
 const rng=rand(951+variant),rn=(max:number)=>Math.floor(rng()*max)
 const g=c.createLinearGradient(0,0,0,h)
 const sky=[['#361c65','#a03d75','#fa7962','#ffcb72'],['#182461','#784691','#e88675','#ffb477'],['#49215f','#d8485f','#ff9459','#ffd876'],['#16194b','#523381','#bd5788','#ef926f'],['#10183d','#303886','#7654a0','#d67588']][variant%5]
 for(let i=0;i<4;i++)g.addColorStop(i/3,sky[i])
 r(0,0,w,h,g)
 const x=Math.floor(w*.82),y=Math.floor(h*.38),size=Math.floor(h*.184)
 glow(b,x,y,size*2.3);d(x,y,size,size,'#fff1ad');d(x-1,y-1,size-1,size-1,'#fff7cb')
 for(let j=0;j<w/6;j++){const a=rn(w),k=rn(h*.65);if(j%7===0)p(a,k,1,lit);else r(a,k,1,1,'#ffe8b6')}
 for(let i=0;i<15;i++){
  const a=rn(w),k=h*.2+rn(h*.54)
  r(a,k,7+rn(52),2,'#ffce9878');r(a+22,k-2,14,2,'#ffeec770')
 }
 for(let layer=0;layer<3;layer++)for(let i=0;i<w;i+=2){
  const t=h*(.67+.086*layer+.094*Math.sin(i*.037+layer*5)+.027*Math.sin(i*.122)+.032*Math.cos(i*.069))
  r(i,t,2,h-t,['#994467','#65375c','#452751'][layer])
 }
 for(let x=0;x<w;x+=38){
  const y=h*.86+rn(h*.16)
  r(x-15,y-7,32,h-y+8,'#442747')
  for(let j=-12;j<12;j+=6)r(x+j,y-6,3,6,j%4?'#ffac52':'#ffeb8f')
  roof(b,x,y-9,23)
 }
}
export function fairTitle(out:HTMLCanvasElement){
 const b=brush(out,432,114),{rect:r,disk:d,plus:p}=b
 twilight(b,432,114,1)
 for(const [x,y] of [[47,49],[104,28],[263,17],[397,28]]){
  for(let i=0;i<12;i++)for(let a=0;a<3;a++){
   const t=i*Math.PI/6,h=7+a*3.2
   r(x+Math.cos(t)*h,y+Math.sin(t)*h+a,1,2,i%2?'#fff399':'#ff9e69')
  }
 }
 for(let h=0;h<2;h++){
  const x=h?382:66
  for(let i=0;i<2;i++){
   const y=86-i*23,w=34-8*i
   r(x-w+6,y,w*2-12,25,ink);r(x-w+9,y,w*2-18,22,'#af494a')
   for(let j=-w+12;j<w-10;j+=7){r(x+j,y+3,5,12,'#ffab55');r(x+j,y+3,3,9,lit);r(x+j,y+8,5,1,'#be5747')}
   roof(b,x,y,w,i)
  }
  for(let j=-1;j<=1;j+=2)lamp(b,x+j*27,82,0,.8)
 }
 for(let x=0;x<433;x++)r(x,1+10*Math.sin(x/51)**2,1,1,ink)
 for(let x=10;x<433;x+=25)lamp(b,x,9+10*Math.sin(x/51)**2,x%4,.7)
 for(let x=5;x<440;x+=35){
  const y=93+Math.sin(x/55)*4
  r(x,y,3,23,ink);r(x+29,y,3,23,ink)
  for(let j=0;j<6;j++){r(x-1+j*6,y,6,6,j%2?cloth[x%4]:'#ffe6aa');d(x+1+j*6,y+6,3,3,j%2?cloth[x%4]:'#ffe6aa')}
  lamp(b,x+11,y+13,1,.65)
 }
}
export function grounds(out:HTMLCanvasElement,z:number,won:boolean){
 const b=brush(out,W,H),{rect:r,disk:d,plus:p}=b,i=z-20
 const rng=rand(412+z),rn=(n:number)=>Math.floor(rng()*n)
 twilight(b,W,156,i)
 const [floor,edge,brick,light]=[
  ['#c88058','#8c4852','#d89063','#f1ad6f'],['#8c6b59','#593e46','#9b795d','#d49b64'],
  ['#c66656','#81415a','#d77457','#f39e63'],['#756082','#4b3c6c','#876889','#c38783'],['#4b4472','#332755','#5d537f','#967b94']
 ][i]
 r(0,151,W,H,floor)
 for(let j=0;j<24;j++)for(let k=-1;k<22;k++){
  const x=k*48+(j%2)*24,y=151+j*22
  r(x,y,47,21,j%3===1?brick:floor);r(x,y,47,1,light);r(x,y+21,48,1,edge+'77');r(x+47,y+1,1,20,edge+'88')
  for(let a=0;a<4;a++)r(x+rn(39),y+4+rn(15),rn(7)+1,1,light+'80')
 }
 r(0,276,W,92,edge);r(0,280,W,84,i===4?'#93405f':'#ad4343')
 for(const y of [282,361]){
  r(0,y,W,2,saffron)
  for(let a=0;a<W;a+=18){d(a,y+(y===282?6:-6),3,3,'#e37f48');r(a-3,y+(y===282?6:-6),7,1,lit)}
 }
 for(let x=20;x<W;x+=44){
  for(let j=-14;j<=14;j++)r(x-Math.abs(j),320+j,2*Math.abs(j)+1,1,'#c2464c47')
  p(x,320,3,'#f992664e')
 }
 for(let j=0;j<380;j++){
  const x=rn(W),y=164+rn(315)
  if(Math.abs(y-320)<47&&j%6)continue
  r(x,y,4,2,j%3?'#ffab67':'#ffcc8c');r(x+1,y-1,2,4,'#ffe18f')
 }
 for(const y of [158,457]){
  for(let j=0;j<W;j++)r(j,y+12*Math.sin(j*Math.PI/155)**2,1,2,ink)
  for(let x=23;x<W;x+=55)lamp(b,x,y+10+12*Math.sin(x*Math.PI/155)**2,(x+i)%4,1.13)
 }
 for(let j=0;j<265;j++){
  const x=rn(W),y=525+rn(160)
  d(x,y,59,37,ink);d(x,y-3,53,33,i<3?'#4d2c4a':'#2a244c')
  if(j%3===0)lamp(b,x,y,1,.95)
 }
 if(won)for(let j=0;j<112;j++)p(rn(W),166+rn(305),2,lit)
 return out
}
export function festArt(b:Tools,kind:string,n:number){
 const {rect:r,disk:d,plus:p}=b
 const col=cloth[n%5]
 if(kind==='silk'){
  d(0,0,9,3,'#281a4177');r(-2,-48,4,48,ink);r(-1,-43,1,43,'#de9358')
  r(-9,-49,19,4,ink);r(-7,-45,15,31,ink);r(-5,-45,11,29,col)
  r(-5,-20,11,2,saffron);p(0,-31,4,lit);d(0,-51,3,3,saffron);return
 }
 if(kind==='bullseye'){
  r(-2,-25,5,25,ink)
  for(let j=0;j<5;j++)d(0,-26,16-j*3,16-j*3,[ink,lit,'#376789','#fc634d',saffron][j])
  return
 }
 if(kind==='fairgate'){
  for(let s=-1;s<=1;s+=2){
   r(s*29-5,-69,11,69,ink);r(s*29-3,-67,7,65,'#d84c41');r(s*29-5,-8,11,9,'#738faf')
   lamp(b,s*18,-39,s+1)
  }
  r(-34,-63,68,12,ink);r(-33,-60,66,5,saffron);roof(b,0,-70,43,1)
  p(0,-56,6,lit);return
 }
 d(0,0,49,9,'#31162955')
 r(-39,-44,78,42,ink);r(-36,-38,72,35,'#733445');r(-33,-35,66,21,'#ffc365')
 for(let j=0;j<8;j++)r(j*8-31,-34,5,20,lit)
 r(-35,-27,69,1,'#d28048')
 for(const i of [-41,37]){r(i,-43,5,40,ink);r(i+1,-42,2,39,'#cf6245')}
 r(-42,-14,84,15,ink);r(-40,-10,80,9,col)
 for(let i=-3;i<4;i++){
  const x=i*10
  d(x,-17,5,4,ink);d(x,-18,4,3,i%2?lit:saffron);r(x-3,-20,3,2,'white')
 }
 roof(b,0,-52,52,n%2)
 for(let a=-4;a<5;a++){
  r(a*10-5,-43,10,11,a%2?'#ffe1a0':col)
  d(a*10,-32,5,4,a%2?'#ffe1a0':col)
 }
 lamp(b,-39,-24,0);lamp(b,39,-24,2)
}
