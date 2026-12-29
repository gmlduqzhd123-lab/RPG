import {Brush,ink,hq,sheet,tau} from './ink'
const hues=['#c9fa71','#54e3fa','#84f6d7','#ffc9f6','#ff9365','#cbe9ff','#ffd568']
// The same miniature is used on the collection page, in the reveal and in the field.
export function jewel(c:Brush,i:number,x:number,y:number,r:number){
 if(!hues[i])return
 const {rect,oval,path,star,wash,line}=ink(c),edge='#482941',gold='#ffe082'
 c.save();c.translate(x,y);c.scale(r/24,r/24)
 const sun=wash(-20,16,'#fff7a8','#ffb234','#ce5e24'),a=hues[i]
 if(i===0){
  oval(0,-11,5,9,'',edge,4);oval(0,-11,5,9,'',gold,2.3)
  path('M-14 -8Q0 -17 14 -8L10 14Q0 22 -10 14Z',wash(-8,16,'#fffda0','#ffbd23','#f26826'),edge,2)
  path('M-13 -10Q-20 -22 -4 -19L0 -14Q7 -26 19 -18Q12 -6 1 -9L-1 -4Z',wash(-21,-6,a,'#4ac45c'),edge,1.6)
  rect(-13,12,26,5,2,sun,edge,1.6);oval(0,20,3,3,gold,edge,1)
  star(0,1,8,'#fffde5','#df8b19',4)
 }else if(i===1){
  path('M0 -23C-5 -12 -18 -4 -17 5A17 17 0 1 0 17 5C18 -3 6 -13 0 -23Z',sun,edge,2)
  path('M0 -17C-5 -8 -14 0 -13 6A13 13 0 1 0 13 6C14 0 5 -9 0 -17Z',wash(-15,15,'#fff',a,'#3672e5'),edge,1.3)
  path('M-9 7Q-3 0 0 7T12 6Q2 23 -9 7','#85ffea')
  oval(-6,0,2.6,4.5,'#fff','',1,.6)
 }else if(i===2){
  path('M-12 15Q-20 -19 19 -22L18 -7L10 -4L17 -3Q16 4 10 7L2 6L8 10Q2 17 -12 15Z',wash(-20,18,'#fff8cf',a,'#4886ce'),edge,2)
  line(-16,20,10,-12,edge,4.2);line(-16,20,10,-12,gold,2.3);star(-9,12,6,gold,edge)
 }else if(i===3){
  path('M-14 12Q-32 -3 -15 -14Q-12 -23 -4 -18Q2 -26 9 -17Q19 -19 18 -9Q29 -5 13 13Z',wash(-18,12,'#fffae5',a,'#b074dd'),edge,2)
  for(let k=-2;k<=2;k++)line(k,7,8*k,-11+Math.abs(k)*3,'#b160a9',1.6)
  oval(0,0,12,12,wash(-11,11,'#fff','#99f2ff','#ab85ff'),edge,1.6)
  oval(-4,-5,3,3,'white')
  path('M-21 7Q-13 28 0 18Q12 28 21 7Q0 15 -21 7',sun,edge,2)
 }else if(i===4){
  path('M-10 -11Q-11 -2 -4 -7Q4 -13 0 -23Q16 -17 15 -5L19 -10Q25 17 2 21Q-24 22 -15 -3Z',wash(-19,21,'#ffce5c','#f5523f','#982467'),edge,2)
  path('M-8 8Q-3 11 3 -6Q17 12 2 18Q-12 20 -8 8','#ffe559')
  star(2,10,6,'#fff')
 }else if(i===5){
  for(let j=0;j<6;j++){
   c.rotate(tau/6)
   path('M0 -23L4 -15L2 -12L7 -14L8 -9L2 -6L0 1L-3 -7L-8 -9L-7 -14L-2 -12L-4 -16Z',a,'#2d548f',1.4)
  }
  star(0,0,12,gold,edge,6);oval(0,0,5,5,'#52caff',edge,1.4)
 }else{
  path('M-21 -10L-10 -2L0 -18L10 -2L21 -10L16 15Q0 22 -16 15Z',sun,edge,2)
  for(const x of [-20,0,20])oval(x,x?-11:-18,3.7,3.7,gold,edge,1.6)
  rect(-18,9,36,7,3,gold,edge,1.7)
  star(0,0,9,'#ff6085',edge,4);oval(0,-2,2,2,'#fff')
 }
 star(15,-16,5,'#fff9ba','#ad5d26',4);c.restore()
}
const images=new Map<number,string>()
export function jewelArt(i:number){
 if(!images.has(i)){
  const el=sheet(180),c=hq(el,60,60)
  jewel(c,i,30,30,24);images.set(i,el.toDataURL())
 }
 return '<img class="gleam" alt="" src="'+images.get(i)+'">'
}
export function orbit(c:Brush,i:number,x:number,y:number,t:number){
 if(!hues[i])return
 const {oval,star}=ink(c)
 c.save()
 const a=x-16+2*Math.sin(t*1.9),b=y-33+2*Math.cos(t*2.5)
 oval(a,b,9,9,hues[i]+'42');jewel(c,i,a,b,6.5)
 for(let j=0;j<3;j++)star(a-4*Math.sin(t*2+j),b+j*4+8,1.5-j*.24,hues[i],'',4)
 c.restore()
}
