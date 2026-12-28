import {sheet,art,hq,ink} from './ink'
export function prop(k:string,n:number,z:number,active:boolean){
 const el=sheet(480,432),c=hq(el,160,144)
 const {oval,path,line,star,flower,rect,wash}=ink(c)
 const edge='#5a3835',wood='#bb6938',gold='#ffcb50',honey='#fffcca'
 const mark=['#e74e44','#1fb5ab','#8161cf','#dd5f99'][n%4]
 const area=Math.floor(z/5)
 c.translate(80,132)
 const bright=active?'#8bffdf':'#fff297'
 const beam=(x:number,y:number,w:number,h:number)=>rect(x,y,w,h,1,wash(y,y+h,'#ffce78','#ac5d35','#85432f'),edge,.95)
 const card=(i:number,w:number,h=w,x=0,y=0)=>{
  const pic=art('props')
  if(pic)c.drawImage(pic,i%4*362+2,Math.floor(i/4)*362+2,358,358,x-w/2,y-h,w,h)
 }
 const building=['house','pavilion','mill','lodge','storefront','market','shrine','loom'].includes(k)
 const shadow=building?46:k==='fence'?10:k==='tree'||k==='fir'?23:16
 for(let j=0;j<3;j++)oval(0,0,shadow*(1.2-j*.16),shadow*(.29-j*.055),'#24202b27')
 switch(k){
 case 'house':card([4,5,4][n%3],130,118,0,7);break
 case 'conch':card(5,79,69,0,4);card(10,32,28,-27,3);break
 case 'pavilion':card(6,119,99,0,6);break
 case 'lodge':card(8,104,86,0,6);break
 case 'shrine':card(9,97,96,0,6);break
 case 'storefront':case 'market':
  card(7,102,89,0,6)
  if(k==='storefront'){
   for(let j=0;j<6;j++)oval(-32+j*13,-45,5,6,j%2?gold:mark,edge,.7)
  }
  break
 case 'tree':case 'fir':
  card(k==='fir'?2:area===4?3:area===2?1:n%3===2||area===1&&n%3===0?1:0,83+n%3*7,85+n%3*8,0,5)
  break
 case 'reef':card(10,67,58);break
 case 'chest':
  if(active){
   rect(-15,-25,30,25,4,wood,edge,1.2);oval(0,-13,15,6,edge,gold,2)
   line(-13,-3,13,-3,gold,1.3)
  }else card(11,37,35,0,3)
  break
 case 'bush':for(let i=-1;i<=1;i++){
  oval(i*9,-6,10,7,wash(-13,1,'#a9dd42','#266f36'),'#38723d')
  flower(i*9,-8,i?2.5:4,i?'#ff929c':honey)
 }break
 case 'fence':beam(-12,-14,25,5);beam(-12,-6,25,4);beam(-11,-18,6,19);break
 case 'mill':
  card(4,88,87);rect(-7,-76,14,19,4,'#cc8743',edge,1.6);break
 case 'snowman':
  oval(0,-10,13,12,'#f1fcff','#72b3dc',1.2);oval(0,-28,10,10,'#f1fcff','#72b3dc',1.2)
  for(const i of [-1,1]){oval(4*i,-29,1.4,1.6,edge);line(9*i,-14,19*i,-20,edge,1.8)}
  rect(-11,-22,22,5,2,mark);rect(-9,-42,18,8,3,mark);line(-8,-36,9,-36,honey,2);line(0,-26,4,-25,'#ff7f3b',2)
  break
 case 'east':case 'west':case 'post':case 'tablet':
  c.scale(k==='west'?-1:1,1);beam(-3,-41,6,41)
  path('M-18 -36 H10 L21 -28 L10 -20 H-18Z',wash(-36,-20,'#ffd478','#bc6138'),edge,1.5)
  path('M-9 -28 H8 M3 -33 L9 -28 L3 -23','',honey,2.3);break
 case 'beacon':case 'lamp':case 'light':case 'lantern':
  beam(-2,-43,4,43);beam(-6,-5,12,5)
  oval(0,-32,7,9,wash(-42,-23,'#ff693e',bright,'#f09425'),edge,1.2)
  path('M-10 -39 L0 -46 L10 -39Z','#294657',edge,1)
  line(-5,-24,5,-24,edge,2);star(0,-32,5,honey,'',4);break
 case 'silk':case 'flag':case 'pennant':
  beam(-1.6,-46,3.2,46);oval(0,-48,3,3,gold,edge)
  path('M1 -44 Q12 -49 24 -43 L19 -34 L23 -26 Q11 -31 1 -25Z',mark,edge,1.1);star(11,-36,6,honey,'',4)
  break
 case 'paper':case 'box':case 'crate':case 'stake':case 'bundle':case 'cart':
  for(let i=0;i<3;i++)beam(-15,-7-i*6,30,7)
  if(k==='cart')for(const i of [-1,1]){
   oval(i*10,-1,7,7,wood,edge,2);oval(i*10,-1,3,3,gold,edge)
   flower(i*8,-21,7,i>0?'#ee7662':honey,edge)
  }else {line(-12,-17,12,-2,gold,2);line(12,-17,-12,-2,gold,2)}
  if(k==='paper'||k==='box'){rect(-10,-22,21,15,2,honey,edge);path('M-10 -22 L1 -14 L11 -22','',wood,1);oval(0,-14,2,2,mark)}
  break
 case 'millwheel':case 'wheel':case 'kite':
  line(0,0,0,-24,wood,2)
  c.translate(0,-25)
  for(let i=0;i<4;i++){c.rotate(Math.PI/2);path('M0 0 L0 -16 L12 -9Z',[mark,gold,'#77cfb5',honey][i],edge,.7)}
  oval(0,0,3,3,gold,edge);break
 case 'loom':case 'reel':
  for(const s of [-1,1])beam(s*22-2,-49,5,49)
  for(let i=0;i<12;i++)line(-21,-42+i*3,21,-42+i*3,[gold,honey,mark][i%3],3)
  beam(-29,-51,58,6);beam(-29,-10,58,6);star(0,-26,11,bright,edge,4);break
 case 'gate':case 'arch':case 'fairgate':case 'snowgate':case 'passage':case 'windgate':
  c.scale(k==='passage'?.67:.9,k==='passage'?.61:k==='windgate'?.88:1.17)
  oval(0,-23,24,27,wash(-49,4,'#3872c0c8','#49edffc7','#efffef92'),'#fff3a6',1.4)
  path('M-25 1 V-31 A25 25 0 0 1 25 -31 V1','',edge,10)
  path('M-25 1 V-31 A25 25 0 0 1 25 -31 V1','',area===5?'#abe0ff':'#ca7241',7)
  for(const i of [-1,1]){beam(i*25-7,-7,14,8);flower(22*i,-39,6.2,k==='fairgate'?'#ff8585':honey);star(i*25,-13,6,gold,edge)}
  star(0,-57,11,gold,edge,4);star(0,-57,6,honey,'',4)
  star(0,-23,11,'#fffde2','',4);star(11,-14,4,'#fffde2','',4);break
 case 'boat':case 'ferry':
  path('M-38 -20 Q-28 3 -12 2 H13 Q25 1 38 -20 Q2 -11 -38 -20Z',wash(-20,2,'#ffce73','#9c503c'),edge,1.5)
  line(-2,-14,-2,-44,wood,2.3);path('M0 -44 Q27 -43 23 -24 L0 -20Z',honey,edge,1);star(10,-32,6,mark);break
 case 'jar':case 'well':case 'drum':case 'bullseye':
  rect(-17,-20,34,21,7,k==='well'?'#8f9698':mark,edge,1.5)
  oval(0,-18,17,7,k==='well'?'#56bed3':honey,edge,2);oval(0,-20,17,7,'',gold,1.8)
  if(k==='well'){for(const i of [-1,1])beam(i*14-2,-40,5,29);path('M-23 -34 L0 -52 L23 -34Z','#385271',edge,1.8);line(-23,-34,23,-34,gold,2)}
  if(k==='bullseye')for(let i=0;i<4;i++)oval(0,-22,18-i*5,18-i*5,i%2?'#ed4e44':honey,edge,.6)
  break
 case 'kelp':case 'reed':
  for(let i=-3;i<=3;i++){
   c.save();c.translate(i*4,0);c.rotate(i*.19)
   path('M0 1 Q-10 -18 1 -36 Q6 -45 5 -55 Q12 -43 6 -29 Q-2 -13 0 1Z',wash(-53,1,i%2?'#b4ed62':'#66f2da','#128878'),'#095979',.8)
   c.restore()
  }break
 case 'crystal':case 'cloudGem':
  for(const i of [-1,1,0]){
   c.save();c.rotate(.47*i);c.scale(i?.67:1,i?.65:1)
   path('M-12 -8 L-14 -44 L0 -63 L14 -43 L12 -8 L0 0Z',wash(-62,0,'#aaffff','#7883ff','#7645bf'),'#48387b',1.4)
   path('M0 -62 L-6 -45 L-4 -11 L0 -3 L6 -46Z','#ffffff8c');star(-6,-45,5,honey,'',4);c.restore()
  }break
 case 'swallow':
  path('M0 -18 Q-13 -36 -23 -27 Q-14 -26 0 -9 Q9 -21 23 -26 Q11 -32 0 -18Z','#416489',edge,1);oval(0,-14,6,4,honey,edge);break
 default:
  oval(0,-5,16,6,'#43837b',edge,1)
  if(k==='mirror'||k==='skyMirror'||k==='stone'){oval(0,-16,12,14,'#83e4ea',gold,2);star(-4,-21,6,honey,'',4)}
  else flower(0,-12,11,active?honey:'#ffacc5','#d8615b')
 }
 return el
}
