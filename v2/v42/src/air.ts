import {brush} from './pixels.js'
import {rand,W,H} from './world'
type C=CanvasRenderingContext2D
const silk=['#fa5e72','#ffca49','#39d8bf','#ad77f7','#fff5ce']
const ink='#32213f'
function puff(c:C,x:number,y:number,w:number,tone=0){
 const rows=[['#81b4ee','#bee4ff','#fff9ec'],['#999edb','#e1ceff','#fff3dd'],['#597ebd','#a6ccff','#ffdcae']][tone]
 for(let j=0;j<3;j++){
  c.fillStyle=rows[j]
  for(let a=-w;a<w;a++){
   const t=a/w,u=Math.max(0,1-t*t)
   const h=Math.floor(u*(.23+.11*Math.sin(t*8)+.053*Math.cos(t*23))*w)
   c.fillRect(x+a,y-h,1,Math.max(0,h+Math.floor(u*(.14-j*.098)*w)))
  }
 }
}
export function sunrise(canvas:HTMLCanvasElement){
 const {c,rect:r,disk:d,plus:p}=brush(canvas,432,110)
 const rng=rand(9125),rn=(n:number)=>Math.floor(rng()*n)
 const bg=c.createLinearGradient(0,0,0,103)
 for(const [i,col] of ['#20479c','#3c88dc','#79dffe','#ffeaa7','#ff9b77'].entries())bg.addColorStop(i/4,col)
 r(0,0,432,110,bg)
 const sx=351,sy=40
 const glow=c.createRadialGradient(sx,sy,10,sx,sy,48)
 glow.addColorStop(0,'#fff6bb');glow.addColorStop(1,'#ffefbb00')
 r(298,0,107,96,glow);d(sx,sy,16,16,'#fff9cd')
 for(let i=0;i<55;i++)r(rn(430),2+rn(74),rn(31)+2,1,'#edfcff5e')
 for(let j=0;j<22;j++)puff(c,rn(432),67+rn(27),25+rn(60))
 function island(x:number,y:number,w:number,floors:number){
  for(let a=-w;a<=w;a++){
   const len=Math.floor((w-Math.abs(a))*(1+.17*Math.sin(a*.8)))+rn(4)
   r(x+a,y,1,len,ink);r(x+a,y,1,len-2,a<0?'#4e4472':'#756595')
   r(x+a,y,1,2+rn(5),'#296267');r(x+a,y-1,1,2+rn(3),'#61b875');r(x+a,y-1,1,1,'#dbec85')
  }
  for(let i=0;i<3;i++)r(x-w*.7+i,y+4,1,w*1.26,i===2?'#a5edff':'#ffffff')
  for(let k=0;k<floors;k++){
   const a=Math.floor(w*.61)-k*2,b=y-11-k*12
   r(x-a+3,b,a*2-5,10,ink);r(x-a+5,b,2*a-9,9,'#ac4653')
   for(let i=-a+6;i<=a-6;i+=5){
    r(x+i,b+1,3,6,'#ffb270');r(x+i,b+2,3,3,'#fff0a4')
   }
   for(let i=-a-4;i<=a+4;i++){
    let dy=Math.round(6*Math.abs(i)/a-6*Math.pow(Math.abs(i)/(a+4),5))
    r(x+i,b-6+dy,1,6,ink);r(x+i,b-6+dy,1,4,i%4===0?'#5c7d9b':'#2c4169');r(x+i,b-1+dy,1,1,'#e98c48')
   }
   if(k===floors-1){r(x,b-11,1,8,ink);p(x,b-11,1,'#fff682')}
  }
  for(const a of [-1,1]){
   const tx=x+a*(w-6)
   r(tx,y-12,2,11,'#594055')
   for(let i=0;i<16;i++)d(tx+rn(10)-5,y-7-rn(8),2+rn(3),2+rn(2),i<7?'#ba4978':i<13?'#ff8791':'#ffd6ae')
  }
 }
 island(51,71,28,2);island(111,85,13,1);island(368,78,29,2);island(296,86,15,1)
 for(let i=0;i<320;i++){
  const x=47+i,y=75+Math.sin(i/46)*4+10*Math.sin(i/101)
  r(x,y,1,2,'#583354')
  if(i%6===0)r(x,y-1,4,2,'#e19762')
 }
 for(let j=0;j<26;j++)puff(c,rn(432),100+rn(23),25+rn(58),1)
 for(const [x,y,a] of [[90,31,6],[325,21,5],[311,42,4],[403,56,8],[16,50,5]]){
  for(let i=0;i<21;i++)r(x+Math.sin(i*.29)*i*.36,y+a+i,1,1,i%7===0?'#ffea85':'#d64959')
  for(let i=-a;i<=a;i++){
   const h=Math.ceil((a-Math.abs(i))*.8)
   r(x-h,y+i,h*2+1,1,ink);r(x-h+1,y+i,2*h-1,1,i<0?'#ff4767':'#ffe688')
  }
  p(x,y,1,'#fffed1')
 }
 for(let i=0;i<100;i++){const x=rn(432),y=rn(108);if(i%4===0)p(x,y,1,'#fff8be');else r(x,y,2,1,'#fffef8')}
}
export function highland(out:HTMLCanvasElement,z:number,festival:boolean){
 const {c,rect:r,disk:d,plus:p}=brush(out,W,H)
 const rng=rand(712+z),rn=(n:number)=>Math.floor(rng()*n)
 const style=z-10
 const [deep,low,grass,hi,flower,border]=[
  ['#26508b','#3d9e89','#63bd87','#95d977','#ff83a2','#2e7d77'],
  ['#2980b8','#4994ab','#64bcb8','#95dac0','#ffcf68','#2b7a8f'],
  ['#468398','#72b35b','#a5d165','#dded86','#f55b99','#528651'],
  ['#474494','#6669ad','#9586cb','#c8b4dc','#99f9fa','#3d508c'],
  ['#3e5d95','#54939b','#78c2aa','#aed69f','#ff9878','#3e7886']
 ][style]
 const bg=c.createLinearGradient(0,0,0,H)
 bg.addColorStop(0,deep);bg.addColorStop(.55,style===3?'#ce9bee':'#84ceff');bg.addColorStop(1,'#ffcfb9')
 r(0,0,W,H,bg)
 for(let j=0;j<50;j++)puff(c,rn(W),rn(H),45+rn(89),style===3?1:j%3)
 for(let j=0;j<20;j++){
  const x=rn(W),y=j%2?42+rn(66):532+rn(90),w=8+rn(24)
  for(let i=-w;i<=w;i++){
   r(x+i,y,1,w-Math.abs(i)+rn(7),'#4c618e');r(x+i,y-2,1,3+rn(4),low);r(x+i,y-2,1,2,hi)
  }
  r(x,y-13,3,12,ink);d(x,y-15,10,8,border);d(x,y-18,8,7,grass)
 }
 const ends=(x:number)=>{
  const q=x<102||x>860
  const wiggle=8*Math.sin(x*.035)+6*Math.cos(x*.052)
  return [q?268:109+wiggle,q?373:500+wiggle]
 }
 for(let i=0;i<W;i+=3){
  const [a,b]=ends(i),h=31+rn(24)+22*Math.sin(i*.06)
  r(i,a,3,b-a+h+3,'#433755');r(i,b,3,h,i%4===0?'#635376':'#796789')
  r(i,b-2,3,10+rn(17),'#3f5867');r(i,b-3,3,9+rn(8),border)
  r(i,a,3,b-a,grass);r(i,a,3,5,border);r(i,a+3,3,3,hi);r(i,b-6,3,6,low)
 }
 for(let j=0;j<3600;j++){
  const x=110+rn(743),y=133+rn(344)
  const col=j%7===1?hi:j%3===0?low:grass
  for(let i=0;i<4;i++)d(x+rn(17)-8,y+rn(8),3+rn(6),2+rn(3),col)
 }
 for(let j=0;j<5800;j++){
  const x=107+rn(750),y=134+rn(344)
  r(x,y,1+rn(4),1,j%3===0?hi:low)
  if(j%8===0||style===2&&j%4===1){
   r(x,y-3,1,4,border);p(x,y-4,1,[flower,'#ffed97','#fff6ea'][j%3]);r(x,y-4,1,1,'#ffae62')
  }
 }
 // Stone ribbons lead onto a circular arena in each garden.
 function path(x1:number,y1:number,x2:number,y2:number,w:number,top:boolean){
  const m=Math.ceil(Math.hypot(x2-x1,y2-y1)/3)
  for(let k=0;k<=m;k++){
   const x=x1+(x2-x1)*k/m,y=y1+(y2-y1)*k/m
   if(top)d(x,y-1,w-2,w-7,style===3?'#bcb6e4':'#f9d590')
   else d(x,y,w,w-4,style===3?'#70619c':'#c88961')
  }
 }
 for(const top of [false,true]){
  path(0,320,W,320,25,top)
  for(const [x,y] of [[260,202],[355,395],[580,218],[751,402]])path(x,y,x+42,320,19,top)
 }
 for(let x=0;x<W;x+=16){
  const y=308+rn(21),w=rn(10)+3;r(x,y,w,2,style===3?'#9086bb':'#dfaa73');r(x+1,y-2,w,2,'#ffefd093')
 }
 if(style!==0){
  const cx=713,cy=326,fc=style===3?'#554f88':style===4?'#4c7f8b':'#72a8ab'
  for(const [j,col] of [ink,'#fee8ab','#b57764','#f9dfa0',fc].entries())d(cx,cy,124-j*3,85-j*2,col)
  for(let j=0;j<40;j++){
   const a=j*Math.PI/20
   d(cx+115*Math.cos(a),cy+79*Math.sin(a),3,2,j%5===0?silk[(j/5)%5]:'#fff0bd')
   if(j%5===0)p(cx+85*Math.cos(a),cy+58*Math.sin(a),3,'#f0ecd6')
  }
  d(cx,cy,43,31,'#ffe6a7');d(cx,cy,40,28,fc)
  for(let j=0;j<5;j++){const a=j*Math.PI*.4;d(cx+Math.sin(a)*20,cy-Math.cos(a)*13,10,8,silk[j])}
  d(cx,cy,6,5,'#fff1b0')
 }
 if(z===11){
  r(415,0,95,H,bg)
  for(let i=0;i<16;i++)puff(c,446+rn(31),rn(635),29+rn(20),0)
  // Planks are drawn as the player restores the crossing.
 }
 if(festival)for(let i=0;i<5;i++)for(let x=0;x<W;x++)r(x,90+i*5+42*Math.sin(x/174),1,5,silk[i])
 return out
}
