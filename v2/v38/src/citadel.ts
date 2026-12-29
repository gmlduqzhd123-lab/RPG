import {pencil} from './figures'
import {rand} from './world'

export function panorama(a:HTMLCanvasElement,p:string[],area:number,mid:number,stage:number,foot:number,small:boolean){
 const c=a.getContext('2d')!,{r,d,line,star}=pencil(c),W=a.width,H=a.height
 const rng=rand(1884+area),rn=(m:number)=>Math.floor(rng()*m)
 const moon=[1,4,5].includes(area),snow=area===5
 const sun=mid+Math.min(78,Math.floor(W*.31)),alt=stage-(small?45:92)
 const cloud=moon?['#806cb1','#b392cd','#ecbad3']:['#b7d9f8','#ffedd3','#fffce4']
 const blossom=['#ff7c94','#a9f9fb','#fe8e9b','#8affdd','#ff9760','#ffffff'][area]
 const sky=c.createLinearGradient(0,0,0,stage)
 sky.addColorStop(0,p[0]);sky.addColorStop(.52,p[1]);sky.addColorStop(.92,p[2])
 c.fillStyle=sky;c.fillRect(0,0,W,H)
 const glare=c.createRadialGradient(sun,alt,14,sun,alt,115)
 glare.addColorStop(0,moon?'#d0eaffaa':'#fffbd5');glare.addColorStop(.48,moon?'#b6cdff44':'#ffe5985c');glare.addColorStop(1,'#ffead800')
 c.fillStyle=glare;c.fillRect(0,0,W,H)
 if(!moon)for(let j=0;j<8;j++){
  const delta=(j-4)*35
  for(let y=1;y<125;y++){
   const w=Math.floor(y/9)
   r(sun+delta*y/80-w,alt+y,w*2,1,'#fff8ba18')
  }
 }
 d(sun,alt,moon?18:15,moon?18:15,'#fff8c8')
 d(sun,alt,moon?16:14,moon?16:14,'#fffdeb')
 if(moon)for(const [x,y,w] of [[-8,6,4],[-3,11,2],[9,-6,3]])d(sun+x,alt+y,w,w,'#ffe9b1')
 for(let i=0;i<W*.4;i++){
  const x=rn(W),y=rn(stage*.78)
  if(moon||i%8===0)r(x,y,1,1,'#ffffffae')
  if(i%15===0)star(x,y,'#fff5be',1)
 }
 // Sunlit banks of cumulus. A flat lower edge keeps the clouds distinct from the mountains.
 for(let i=0;i<13;i++){
  const x=rn(W),y=stage-26-rn(85)
  if(Math.abs(x-sun)<37&&Math.abs(y-alt)<34)continue
  const w=rn(23)+19,wx=rn(w)-w/2
  const lumps=[[-w*.81,4,10,5],[-w*.51,0,14,9],[wx,-6,13+rn(8),9+rn(7)],[w*.37,1,14,9],[w*.79,5,10,5]]
  for(let h=0;h<3;h++){
   c.globalAlpha=moon?.28:.64
   for(const [dx,dy,u,v] of lumps){
    d(x+dx-h,y+dy-2*h,u,v,cloud[h])
   }
   r(x-w-4,y+7-h*2,2*w+12,4,cloud[h])
  }
  r(x-w-12,y+3,w*1.6,1,cloud[2]);r(x+14,y-6,27,1,cloud[2])
 }
 c.globalAlpha=1
 function fir(x:number,y:number,h:number,base:string,light:string){
  r(x-1,y-h,2,h,base)
  for(let j=0;j<h-2;j++){
   const k=Math.round((j*.19+1)*(j%6<3?.82:1.17))
   r(x-k,y-h+j,2*k+1,1,base);r(x-k,y-h+j,k,1,light)
  }
 }
 for(let j=0;j<3;j++){
  for(let x=0;x<W;x++){
   const h=stage-29+j*16-21*Math.abs(Math.sin(x*.029+j*3.7))+12*Math.sin(x*.066+j*7)+7*Math.sin(x*.135+j*3)+rn(3)
   r(x,h,1,85,p[3+j])
   if(j===0&&h<stage-52)r(x,h,1,Math.min(7,stage-h-50),'#fff1eb')
   if(j===2&&x%4===0)fir(x,h+3,6+rn(11),p[5],p[5])
  }
 }
 const lake=c.createLinearGradient(0,stage,0,foot)
 lake.addColorStop(0,p[3]);lake.addColorStop(.4,p[8]);lake.addColorStop(1,moon?'#344b7d':'#39acbb')
 c.fillStyle=lake;c.fillRect(0,stage+7,W,foot-stage)
 for(let i=0;i<W*2;i++){
  const y=rn(62),x=rn(W)
  r(x,stage+y+7,1+rn(13),1,Math.abs(x-sun)<(y+7)*.52?'#fff0baab':'#a3efff55')
 }
 const edge='#3d3557',shadow='#a37588',wall='#ffd7a1',ivory='#fff3bf',hot='#ffb341'
 const roof=['#da3a41','#744bd4','#ed5e71','#00a4b2','#ec4e31','#3388dc'][area]
 const shade=['#88264b','#422c98','#ac3562','#305fa5','#9a2847','#434691'][area]
 const base=stage-12,cx=mid-7
 function bridge(x:number,y:number){
  r(x,y,27,6,edge);r(x,y,27,2,wall);r(x,y+2,25,2,shadow)
  for(let k=-13;k<=13;k++){
   const w=Math.floor(Math.sqrt(169-k*k))
   r(x+13+k,y+5,1,14-w,'#635475');r(x+13+k,y+5,1,12-w,shadow)
  }
  r(x-3,y,6,43,edge);r(x-3,y,2,42,wall);r(x-5,y+32,10,7,'#665076')
  r(x-6,y+38,12,4,p[5])
  for(let i=0;i<27;i+=6){r(x+i,y-3,3,4,shadow);r(x+i,y-3,3,1,ivory)}
 }
 for(let k=-6;k<=7;k++)bridge(cx+k*27,base+12)
 function shrub(x:number,y:number,sz:number){
  d(x,y,sz,Math.ceil(sz*.69),p[5]);d(x-1,y-2,sz-1,Math.ceil(sz*.48),p[6])
  for(let k=0;k<sz*2;k++){
   const u=rn(sz*2)-sz,h=rn(sz*.52)
   r(x+u,y-h-1,2,1,h>sz*.25?p[7]:p[6])
  }
 }
 function isle(x:number,y:number,w:number,h:number){
  for(let i=-w;i<=w;i++){
   const top=y+Math.floor((i/w)**2*9)+Math.floor(1.6*Math.sin(i*.22)+rng()*1.65)
   const depth=y+h-top-Math.floor(9*(i/w)**2)+rn(3)
   const tone=Math.sin(i*.21)+Math.sin(i*.49)+Math.sin(i*.73)
   r(x+i,top,1,depth,'#393c63')
   r(x+i,top+3,1,depth*.84,tone<-.45?'#51486d':tone>.85?'#9d7281':'#705879')
   if(i%4===0)r(x+i,top+12,1,rn(14),'#413758')
   r(x+i,top,1,6+rn(5)+4*Math.sin(.29*i),p[5]);r(x+i,top,1,5+rn(4),p[6])
   r(x+i,top,1,2+rn(2),p[7])
   if(i%5===0)r(x+i,top+5,1,rn(17),p[6])
   if(i%7===0)shrub(x+i,top+6+rn(7),rn(4)+3)
  }
  for(let j=0;j<22;j++)r(x+rn(w*2)-w,y+h+rn(6)-1,rn(12)+2,1,'#9ae3eb88')
 }
 function cottage(x:number,y:number,k:number){
  r(x-7,y-11,14,12,edge);r(x-6,y-10,12,10,wall);r(x+2,y-10,4,10,shadow)
  for(let i=0;i<8;i++){
   r(x-i-2,y-17+i,i*2+4,1,shade);r(x-i-2,y-17+i,i+4,1,roof)
  }
  r(x-2,y-7,4,7,edge);r(x-5,y-8,2,3,hot);r(x+3,y-8,2,3,ivory)
  if(k%2)r(x+3,y-17,2,6,edge)
 }
 for(const dir of [-1,1]){
  const q=cx+dir*126
  isle(q,base+5,37,34)
  for(let j=0;j<12;j++)fir(q+rn(62)-31,base+9,11+rn(33),p[5],p[6])
  for(let j=-1;j<=1;j++)cottage(q+j*18,base+8+rn(5),j)
 }
 isle(cx,base-1,69,49)
 for(let k=0;k<22;k++){
  const x=cx+(k%2?1:-1)*(25+rn(39))
  fir(x,base+3,10+rn(24),p[5],p[6])
 }
 for(const dx of [-46,32]){
  const x=cx+dx
  for(let k=-5;k<=6;k++){
   const top=base+6+rn(3),col=['#3a95cf','#63d2ef','#9becff','#e8ffff'][rn(4)]
   r(x+k,top,1,base+50-top,col)
   r(x+k,top,1,3+rn(3),'#e8ffff');r(x+k,top+rn(30),1,rn(18),'#e4ffff94')
  }
  for(let i=0;i<10;i++){const X=x+rn(18)-9;d(X,base+49-rn(4),5,2,'#b6f6ff');r(X,base+49+rn(5),5,1,ivory)}
 }
 // Far towers are lower and cooler. The front gate casts a shadow on the steps.
 c.save();c.translate(cx,base)
 const scale=small?.64:1;c.scale(scale,scale)
 function spire(x:number,y:number,w:number,h:number,cap:number,k:number){
  const top=y-h,rd=k?roof:'#52649c',dk=k?shade:'#393b6c'
  r(x-w-1,top,w*2+3,h+1,edge);r(x-w,top,w*2+1,h,wall)
  r(x+1,top,w,h,shadow);r(x-w,top,2,h,ivory)
  for(let j=top+5;j<y-7;j+=11){
   for(let i=-w+2;i<w-2;i+=4){
    r(x+i,j,2,6,edge);r(x+i,j+2,1,3,moon?'#ffdb63':hot);r(x+i,j+3,1,1,ivory)
   }
   r(x-w-1,j+7,w*2+3,1,edge);r(x-w-1,j+6,w*2+2,1,ivory)
  }
  r(x-w-2,top-4,2*w+5,6,edge);r(x-w-2,top-3,2*w+4,3,wall);r(x-w-3,top-3,2*w+6,1,ivory)
  for(let j=0;j<cap;j++){
   const z=Math.floor((j/cap)**1.45*(w+5)),Y=top-cap-4+j
   r(x-z-1,Y,z*2+3,1,edge);r(x-z,Y,z+2,1,rd);r(x+1,Y,z,1,dk)
   r(x-z,Y,1,1,k?'#ffa456':'#9ec2e2')
   if(j%6===4){r(x-z-1,Y,z+2,1,k?'#ff8860':'#b1cee2');r(x+1,Y,z+1,1,rd)}
  }
  const fy=top-cap-4
  r(x,fy-7,1,8,edge);d(x,fy-8,1,1,hot)
  if(k&&h>27){
   r(x+1,fy-7,8,4,roof);r(x+6,fy-6,6,3,roof);r(x+1,fy-7,8,1,hot);r(x+3,fy-6,2,2,ivory)
  }
 }
 spire(-31,-4,4,32,17,0);spire(29,-6,4,42,15,0)
 spire(-17,-12,7,39,21,1);spire(15,-14,6,44,23,1)
 spire(-3,-18,8,51,28,1);spire(-11,-14,4,27,15,0)
 r(-33,-24,67,25,edge);r(-32,-23,65,23,wall)
 for(let i=-32;i<33;i+=5){
  r(i,-27,4,5,edge);r(i,-26,3,6,ivory);r(i,-19,2,5,shadow)
  r(i,-9,3,4,shadow);r(i,-8,2,3,hot)
 }
 spire(-26,1,6,25,16,1);spire(25,1,6,24,17,1)
 r(-12,-29,25,31,edge);r(-11,-29,22,30,wall);r(7,-29,4,30,shadow)
 for(let j=0;j<13;j++){
  r(-j-1,-42+j,2*j+3,1,edge);r(-j,-42+j,j+1,1,roof);r(1,-42+j,j,1,shade)
 }
 for(const v of [-1,1]){
  r(v*10,-26,3,12,shade);r(v*10,-26,2,9,roof);r(v*10,-23,2,2,hot)
 }
 d(0,-23,6,6,edge);d(0,-23,5,5,hot);d(0,-23,4,4,'#5e3862');star(0,-23,ivory,3)
 d(0,-8,7,7,shadow);r(-7,-8,15,8,shadow);d(0,-8,5,6,edge);r(-5,-8,11,8,edge)
 for(let k=0;k<5;k++)r(-7-k,k*2,15+2*k,2,k%2?shadow:ivory)
 c.restore()
 for(const sign of [-1,1]){
  for(let i=0;i<12;i++)shrub(cx+sign*(15+rn(44)),base+2+rn(4),3+rn(5))
  if(!small)cottage(cx+sign*42,base+3,sign)
 }
 // A near bank fringed by flowering boughs, then the trail where the party stands.
 for(const side of [-1,1]){
  const end=side<0?0:W-1
  for(let j=0;j<12;j++)fir(end-side*rn(small?15:44),foot-16,26+rn(68),p[5],p[6])
  for(let j=0;j<36;j++)shrub(end-side*rn(91),foot-14-rn(10),5+rn(8))
 }
 for(let x=0;x<W;x++){
  const y=Math.round(foot-24+Math.sin(x*.046)*3+rn(3))
  r(x,y,1,H-y,p[5]);r(x,y,1,19+rn(32),p[6]);r(x,y,1,11+rn(11),p[7])
  const dy=Math.round(Math.sin(x*.044)*2)
  r(x,foot-7+dy-rn(2),1,19+rn(5),snow?'#bddff7':'#c27d55')
  r(x,foot-7+dy,1,14+rn(5),snow?'#def9ff':'#f7be77')
  if(rng()<.38)r(x,foot-6+dy+rn(11),rn(6)+1,1,'#fff4bb95')
 }
 for(let i=0;i<W*1.4;i++){
  const x=rn(W),y=foot-24+rn(75)
  if(y>foot-12&&y<foot+15)continue
  r(x,y,1,6,p[5]);r(x-2,y+3,3,2,p[6]);r(x+1,y+2,3,2,p[7])
  if(i%3===0){
   const q=y>foot+26?2:1
   d(x,y,q+1,q,[blossom,'#fffce1','#ffcf3e','#c899ff'][i%4])
   r(x,y-1,1,2,'#fff6aa')
  }
 }
 for(const sign of [-1,1]){
  const x=sign===1?W:0
  line(x,48,x-sign*25,6,edge,7)
  line(x-sign*18,18,x-sign*54,10,edge,4)
  for(let i=0;i<28;i++){
   const u=rn(small?38:83),y=rn(12)+Math.floor(28*Math.exp(-u/22))
   shrub(x-sign*u,y-9,7+rn(6))
   if(i%3===0){
    const h=rn(14)+8
    r(x-sign*u,y,1,h,p[5])
    for(let j=0;j<h;j+=3)r(x-sign*u+(j%2?-1:1),y+j,2,3,p[6])
    d(x-sign*u,y+h,2,2,blossom);r(x-sign*u,y+h,1,1,ivory)
   }
  }
 }
}
