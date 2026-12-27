// All poses share a 48 by 48 cell and the same point under the feet.
// 0..3 walk, 4 blink, 5 flinch, 6..8 strike, 9 dodge, 10 cheer, 11 rest, 12 sneak, 13 guard, 14 lift, 15 fall.
type C=CanvasRenderingContext2D
const ink='#201834',edge='#462745',gold='#ffb635',honey='#ed7a32',sun='#ffe978',light='#fff9db'
const kit=['#93dcff','#9cf577','#69faff','#fba0ff','#ffce51']
const cloth=[
 ['#892039','#cd3040','#ff5350','#ffae66','#434071','#7b89bf','#c1def5'],
 ['#401963','#6428aa','#a450ec','#e29aff','#462059','#803454','#f07851'],
 ['#143d56','#047570','#10c784','#8ff693','#98463f','#eb8742','#ffd764']
]
export function pencil(c:C){
 function r(x:number,y:number,w:number,h:number,p:string){
  c.fillStyle=p;c.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))
 }
 function d(x:number,y:number,w:number,h:number,p:string){
  for(let i=-h;i<=h;i++){
   const half=Math.round(w*Math.sqrt(1-i*i/((h+.26)**2)))
   r(x-half,y+i,half*2+1,1,p)
  }
 }
 function line(x:number,y:number,X:number,Y:number,col:string,n=1){
  const steps=Math.max(1,Math.abs(X-x),Math.abs(Y-y)),off=n>>1
  for(let i=0;i<=steps;i++)r(x+(X-x)*i/steps-off,y+(Y-y)*i/steps-off,n,n,col)
 }
 function star(x:number,y:number,p:string,n=2){
  r(x-n,y,n*2+1,1,p);r(x,y-n,1,n*2+1,p)
  if(n>2)r(x-1,y-1,3,3,p)
  r(x,y,1,1,light)
 }
 return {r,d,line,star}
}
export function drawHero(c:C,j:number,f:number,dir:number,gear:number[]){
 const {r,d,line,star}=pencil(c)
 const [dark,base,bright,high,lo,mid,hi]=cloth[j]
 const side=dir===1||dir===3,back=dir===2,rank=gear[6]||0
 const stride=f===1?1:f===3?-1:0,rest=f===11,hit=f===5,prep=f===6,strike=f===7,follow=f===8,slide=f===9,joy=f===10
 const rise=f===14,fall=f===15,air=rise||fall
 const bend=rise?-1:slide?4:f===12?3:hit||prep?2:rest?1:stride||joy?-1:0
 const lean=(strike?2:rise?1:fall?-1:slide?3:prep||hit?-2:0)+(side?1:0)
 const sash=['','#72fbd3','#ff9ebf','#ffdc5a'][gear[5]||0]||bright
 const stone=gear[1]>=0?kit[gear[1]%5]:sash
 const trim=gear[2]>10?kit[gear[2]%5]:j===0?hi:j===1?bright:light
 const glow=gear[0]>0?kit[gear[0]%5]:j===1?'#70efff':j===2?'#9eff99':'#a8f0ff'
 const hem=41+Math.min(bend,2),flick=fall?5:stride||rest?2:0
 // Two separately lifted boots with a gilded band.
 for(const k of [-1,1]){
  const x=24+k*(air?7:slide||strike?7:side?4+2*stride:4),y=46-(stride===k?3:0)-(rise?(k<0?5:2):fall?(k<0?0:3):joy?2:0)
  r(x-3,y-8,7,8,ink);r(x-3,y-3,8,4,ink)
  r(x-2,y-6,5,6,edge);r(x-1,y-3,5,2,'#ae5050')
  r(x-2,y-5,5,2,gear[3]>=0?kit[gear[3]%5]:honey);r(x,y-3,3,1,'#ffb07b')
 }
 // Cloak and wind-blown tails.
 for(let k=0;k<=11;k++){
  const x=18+lean-Math.floor(k*(side?.92:.58)),y=hem-11+k
  r(x,y,31+lean-x+(side?0:k*.55),1,ink)
  if(k<11)r(x+2,y,28+lean-x+(side?0:k*.55),1,k===9?sash:dark)
 }
 line(21+lean,30+bend,side?6:10,34+bend-flick,ink,5)
 line(21+lean,30+bend,side?6:10,34+bend-flick,sash,3)
 line(side?6:10,34+bend-flick,side?3:7,32+bend-flick,base,2)
 // Surcoat, belt, pauldron and embroidered edge.
 const x=24+lean,b=30+bend
 d(x,b+4,8,7,ink);r(x-7,b,15,hem-b, j===2?'#c1e1d8':j?base:lo)
 r(x-5,b,9,hem-b-1,trim);r(x-3,b,3,7,light)
 r(x-8,hem-6,16,3,edge);r(x-2,hem-6,4,3,gold);r(x-1,hem-6,2,2,sun)
 r(x-7,hem-1,14,1,rank>=2?sun:gold)
 if(back){r(x-7,b,15,hem-b,base);r(x-4,b,6,hem-b-1,bright);star(x,hem-6,sun,3)}
 for(const k of [-1,1]){
  const ax=x+k*(air?10:8),ay=b+(rise?-3+k*2:fall?0:joy?-4:2+k*stride)
  d(ax,ay,4,4,ink);d(ax,ay,3,3,j?base:mid);r(ax-2,ay-2,5,2,j?high:hi)
  d(ax+1,ay+3,3,3,ink);d(ax+1,ay+3,2,2,j?'#ffb675':hi)
 }
 // Hood, hair and helmet share the lower face line.
 const X=x+(side?1:0),Y=20+bend,F=X+(side?4:0)
 c.save();c.translate(X,Y)
 if(j===0){
  // A curling horsehair plume.
  const end=-9-flick
  line(0,-10,-2,-15,ink,6);line(-2,-15,end+2,-15,ink,6);line(end+2,-15,end,-11,ink,5)
  line(0,-10,-2,-15,base,4);line(-2,-15,end+2,-15,bright,4);line(end+2,-15,end,-11,bright,3)
  r(end+1,-17,6,1,high);r(-2,-13,5,4,gold)
 }
 if(j===2){
  line(0,-9,-6,-14,ink,6);d(-9,-13,5,3,ink);d(-9,-13,4,2,bright)
  line(-11,-14,-4,-11,high,2);d(3,-13,4,4,ink);d(3,-13,3,3,bright)
  line(0,-10,4,-14,high,2)
 }
 d(0,0,13,11,ink);d(0,-1,12,10,j?dark:lo)
 d(-1,-2,11,9,j?base:mid);d(-3,-4,8,6,j?bright:hi)
 d(-5,-7,3,1,j?high:light);r(-9,-5,2,2,light)
 if(j===1){
  // Pointed violet hat with a bent tip, contrasting welt and a star pin.
  for(let k=0;k<13;k++){
   const a=Math.floor(8*(1-k/12)**2),w=2+Math.floor(k*.78)
   r(a-w-2,k-17,2*w+5,1,ink)
   if(k)r(a-w,k-17,2*w+1,1,k>=10?gold:base)
   if(k>1)r(a-w,k-17,w,1,k>=10?sun:bright)
   if(k>2)r(a-w+1,k-17,2,1,k>=10?light:high)
  }
  d(0,-3,17,4,ink);d(0,-4,16,3,dark)
  r(-14,-5,27,2,bright);r(-11,-5,9,1,high)
  r(-9,-7,18,1,gold);star(-6,-10,light,1);star(8,-7,gold,3)
 }
 if(j===0){
  r(-12,-3,25,4,lo);r(-12,-3,25,2,hi);r(-10,-3,9,1,light)
  r(side?5:-2,-10,5,9,honey);r(side?5:-2,-10,3,9,sun)
  r(side?5:-2,-9,1,7,light)
 }
 if(!back){
  const a=F-X
  if(j===0){
   d(a,4,10,6,ink);r(a-10,0,21,5,ink)
   r(a-9,0,18,1,'#3a325a');r(a-7,8,14,1,lo)
   r(a-1,6,3,4,mid);r(a-1,6,1,3,hi)
   for(const k of [-1,1]){r(a+k*6-1,7,2,2,lo);r(a+k*3-1,7,1,2,lo)}
  }else{
   d(a,4,10,6,lo);d(a,4,9,5,mid);d(a,4,8,5,'#ffb77d');d(a,5,8,4,'#ffe3b0')
   for(const k of [-1,1]){
    line(a+k*9,1,a+k*8,7,lo,4);line(a+k*9,1,a+k*8,6,hi,2)
    r(a+k*6-1,6,3,1,'#fb8276')
   }
   r(a-6,0,12,2,mid);line(a-3,0,a-6,3,hi,2);line(a+1,0,a+3,2,hi,2)
   if(joy){r(a-2,6,5,2,edge);r(a-1,7,3,1,'#ff7175')}
   else r(a-1,7,3,1,'#b54b52')
   if(j===2){r(-8,-5,16,2,high);d(-9,-2,4,4,base);star(-9,-3,light,3);r(-10,-4,3,3,gold)}
  }
  for(const k of [-1,1]){
   if(side&&k>0)continue
   const ex=side?a+2:k*4,col=j?ink:sun
   if(hit||joy){r(ex-1,3,3,1,col);r(ex-k*2,joy?4:2,1,1,col)}
   else if(f===4)r(ex-1,5,3,1,col)
   else {r(ex-1,2,3,4,col);r(ex-1,2,1,1,light);r(ex,5,2,1,j?'#71354a':honey)}
  }
  if(side){
   d(-7,4,5,5,ink);d(-7,3,4,4,j?base:mid);r(-10,1,6,2,j?bright:hi);star(-7,3,stone)
  }
 }
 if(gear[1]>=0||rank>0){d(side?7:0,-3,3,3,edge);star(side?7:0,-3,stone,2)}
 c.restore()
 r(x-7,b,14,3,dark);r(x-6,b,12,2,sash);r(x-3,b+1,6,1,high)
 const pin=x+(side?3:0)
 d(pin,b+1,2,2,edge);star(pin,b+1,gear[4]>=0?kit[gear[4]%5]:sun)
 if(rank>1)for(let i=0;i<Math.min(3,rank-1);i++)r(x-7+i*2,b+1,1,2,light)
 // Weapons move around the hand. The shoulder stays inside the collision footprint.
 const atk=prep||strike||follow,raised=joy||prep
 const hx=strike?36:follow?35:j===0&&!side&&!atk&&!raised?13:34,hy=raised?24:strike?30:follow?36:f===13?36:34+stride
 if(j===0){
  const tip=strike?[44,30]:follow?[43,40]:raised?[36,9]:side?[43,19]:[4,19]
  const [u,v]=tip
  const dx=Math.round((u-hx)*.26),dy=Math.round((v-hy)*.26)
  line(hx,hy,u,v,ink,6);line(hx,hy,u,v,glow,4)
  line(hx,hy-1,u,v-1,light,2);r(u-1,v-2,2,2,light)
  line(hx+dx-dy,hy+dy+dx,hx+dx+dy,hy+dy-dx,edge,4)
  line(hx+dx-dy,hy+dy+dx,hx+dx+dy,hy+dy-dx,gold,2)
  if(rank>=3||atk)star(u,v,'#fffec4')
  const sx=f===13?27:side||atk?16:34,sy=f===13?31:36-stride
  for(let k=-7;k<=8;k++){
   const a=Math.min(7,5+Math.floor((k+7)*.8),Math.floor((9-k)*1.1))
   r(sx-a,sy+k,a*2+1,1,ink)
   if(k>-7&&a>1)r(sx-a+1,sy+k,a*2-1,1,k>5||k===-6?gold:sun)
   if(k>-5&&a>3){r(sx-a+2,sy+k,a*2-3,1,base);r(sx-a+2,sy+k,a-2,1,bright)}
  }
  star(sx,sy-1,rank>=4?glow:light,3)
 }else{
  const u=strike||follow?41:39,v=strike?26:follow?30:hy-14
  line(hx-2,Math.min(44,hy+8),u,v,ink,4);line(hx-2,Math.min(44,hy+8),u,v,gold,2)
  d(u,v,5,5,ink);d(u,v,4,4,honey);d(u,v-1,4,3,sun);d(u,v-1,3,3,base)
  if(j===1){d(u,v-1,2,3,glow);r(u-1,v-3,2,2,light)}
  else{star(u,v-1,light,3);r(u-1,v-2,3,3,glow);r(u,v-1,1,1,light)}
  if(rank>2||atk){star(u-5,v-4,light);star(u+3,v-6,glow,1)}
 }
 d(hx,hy,3,3,ink);d(hx,hy,2,2,j?'#ffb375':mid);r(hx-1,hy-1,3,2,j?'#ffe1a9':hi)
 if(!j&&rank>=3)star(10,16,glow,1)
 if(joy||gear[5]||rank>=5)star(9,12+(f%2),sun)
 if(rank>=6||joy)star(38,6,light)
}
