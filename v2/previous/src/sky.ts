
import {brush} from './pixels.js'
import {rand} from './world'
// Distant roofs, willow silhouettes, stars and broken reflections on the river.
export function moonrise(canvas:HTMLCanvasElement){
 const {c,rect:r,plus:p,disk:d}=brush(canvas,432,110)
 const f=rand(721),rn=(n:number)=>Math.floor(f()*n)
 const fade=c.createLinearGradient(0,0,0,92)
 for(const [n,v] of ['#15174a','#344296','#ab65a2','#ff957e','#fdb275'].entries())fade.addColorStop(n/4,v)
 r(0,0,432,110,fade)
 const ink='#121838',amber='#ffba67',light='#fff3bd'
 for(let i=0;i<140;i++){
  const x=rn(432),y=rn(55)
  if(i%12)p(x,y,0,light)
  else p(x,y,1,light)
 }
 const mx=345,my=35,glow=c.createRadialGradient(mx,my,8,mx,my,40)
 glow.addColorStop(0,'#ffdc88');glow.addColorStop(1,'#ffab6d00')
 r(mx-44,my-44,88,88,glow)
 d(mx,my,16,16,'#ffdf93');d(mx,my-1,15,15,'#fff5c9')
 for(let i=0;i<20;i++){
  const x=rn(430),y=18+rn(46)
  r(x,y,rn(28)+4,2,'#ffbc9c45');r(x-9,y+3,rn(21)+6,1,'#ffc6ab60')
 }
 for(let i=0;i<3;i++){
  const color=['#664284','#3a356f','#232954'][i]
  for(let x=0;x<432;x++){
   const y=56+i*11-10*Math.cos(x*.043+i*4)-Math.abs(Math.sin(.12*x+i*3))*5-rn(2)
   r(x,y,1,84-y,color)
   if(i===2&&x%4===0)for(let k=0;k<7;k++)r(x-Math.floor(k*.45),y+k-6,k*.85+1,1,color)
  }
 }
 r(0,82,432,28,'#263777')
 for(let i=0;i<625;i++){
  const x=rn(432),y=83+rn(26)
  r(x,y,1+rn(8),1,Math.abs(x-mx)<rn(25)?['#ffb477','#ffe7a5','#ffdc9e'][rn(3)]:['#435899','#6873b7','#563d80','#212e64'][rn(4)])
 }
 function hall(cx:number,b:number,w:number,n:number){
  for(let i=0;i<n;i++){
   const a=w-i*4,h=b-16*i
   r(cx-a+4,h-14,2*a-8,15,ink)
   for(let x=cx-a+7;x<cx+a-6;x+=4){
    r(x,h-10,3,7,'#b25055')
    r(x,h-10,2,5,rn(3)?amber:light)
   }
   r(cx-a,h-2,2*a,1,'#9b4b52')
   for(let x=-a-3;x<=a+3;x++){
    let y=h-14-4*Math.pow(Math.abs(x)/(a+2),4)
    const u=Math.min(7,Math.abs(x)*.57)
    r(cx+x,y-8+u,1,10-u,ink)
    r(cx+x,y-8+u,1,1,'#6f86b1')
    r(cx+x,y-1,1,1,'#bb6467')
   }
   r(cx-1,h-27,3,5,ink)
   if(i===n-1)p(cx,h-28,1,amber)
  }
 }
 hall(74,85,21,3);hall(34,88,23,1);hall(386,86,26,2);hall(313,84,13,1)
 for(const [x,y] of [[116,92],[360,98],[250,90]]){
  r(x-8,y,17,2,ink);r(x-10,y-1,21,1,ink);r(x-3,y-7,8,6,ink);r(x-2,y-5,5,4,amber);r(x-5,y-7,12,1,ink);r(x+6,y-10,1,9,ink);p(x+7,y-9,1,light)
 }
 for(let j=0;j<17;j++){
  const x=rn(432),y=29+rn(44)
  r(x,y,4,6,'#f48062');r(x+1,y+1,2,4,'#ffdb88');r(x+1,y+6,2,1,'#8a466c')
 }
 for(let j=0;j<2;j++)for(let x=0;x<70;x++){
  const a=j?431-x:x
  r(a,105-x*.02-rn(4),1,10,ink)
  if(x<25)r(a,0,1,45-x+rn(25),ink)
  if(x<20||x%6===0){
   const h=23+rn(47)-x*.64
   if(h>12)for(let y=0;y<h;y++)r(a-y*.085,90-h+y,1+y*.22,1,ink)
  }
 }
 for(let i=0;i<196;i++){
  const x=rn(432),y=107-rn(5)
  r(x,y,2,8,ink)
  if(i%4===0)p(x,y-1,1,i%3?'#7376bd':amber)
 }
}
