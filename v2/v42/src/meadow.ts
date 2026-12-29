import {art,swatch,hq,sheet,ink,vistaDraw} from './ink'
import {rand,W,H} from './world'

export function ground(z:number,bloom:boolean){
 const el=sheet(W*2,H*2),c=hq(el,W,H,2),rng=rand(2026+53*z)
 const {oval,line,flower,star,rect,wash}=ink(c)
 const area=Math.floor(z/5),cave=z===4,sea=area===3,snow=area===5,moon=area===1
 const [grass,lit,shade,rim,bed,road]=cave?['#4f4974','#767299','#292956','#363457','#686287','#a39eca']:
 [
  ['#92c666','#c8e480','#4c9461','#ac944f','#e8b762','#ffe19b'],
  ['#438483','#73ad8c','#255276','#626481','#aa8e87','#ecd0a1'],
  ['#6fcc90','#cfeb84','#409b91','#95a964','#f7d375','#fff7cb'],
  ['#378fac','#86dbd8','#1b608f','#3da7b9','#8cdcd6','#dcf2cd'],
  ['#ac735e','#d89d61','#654059','#955537','#d9965e','#ffcf8b'],
  ['#a6d2ee','#f9ffff','#79a1d1','#7ca8d8','#c2def5','#fffff8']
 ][area]
 c.fillStyle=wash(65,540,grass,lit,grass,shade);c.fillRect(0,0,W,H)
 for(let i=0;i<500;i++){
  const x=rng()*W,y=rng()*H,w=13+rng()*67,h=w*.57
  const gl=c.createRadialGradient(x,y,0,x,y,w)
  gl.addColorStop(0,(i%3===0?shade:lit)+'7f');gl.addColorStop(1,grass+'00')
  oval(x,y,w,h,gl)
 }
 const turf=swatch(c,snow?2:sea?3:cave||area===4?1:0,242)
 if(turf){
  c.globalAlpha=moon||cave?.23:area===4?.35:.73
  c.fillStyle=turf;c.fillRect(0,0,W,H);c.globalAlpha=1
 }
 for(let i=0;i<(turf?520:1350);i++){
  const x=rng()*W,y=rng()*H,r=rng()*3+1
  if(snow||sea||cave){
   oval(x,y,r,r*.45,i%2?'#ffffff44':shade+'54')
   if(sea&&i%12===0)oval(x,y,r,r,'','#edffff9d',.65)
   if((snow||cave)&&i%11===0)star(x,y,r,'#f5fffdaa','',4)
   continue
  }
  if(i%3===0)oval(x,y,r*2.3,r*.7,shade+'38')
  for(let k=-1;k<=1;k++){
   line(x+k*.6,y,x+k*r,y-r*(1+rng()*.7),k?shade+'99':lit,1.23)
  }
  if(i%(bloom?4:8)===0)flower(x,y-r-1,r*.78,['#ffe157','#fffdec','#ffa0a3','#fffbe3','#ceadff'][i%5])
 }
 if(!cave){
  // A dissolving horizon leaves all paths and interaction points visible.
  const mist=sheet(1920,550),m=hq(mist,960,275,2)
  vistaDraw(m,area,0,0,960,275)
  m.globalCompositeOperation='destination-in'
  m.fillStyle=ink(m).wash(106,263,'#fff','#ffffffcc','#ffffff00')
  m.fillRect(0,0,960,275);c.drawImage(mist,0,0,960,275)
 }
 const tracks=[[[0,325],[141,328],[265,316],[370,340],[450,356],[535,341],[650,313],[745,307],[960,320]]]
 if(z===0)tracks.push([[284,270],[293,319]],[[461,219],[456,348],[434,420],[452,521],[485,640]],[[666,252],[674,323]],[[314,449],[358,463],[442,430],[532,482],[600,531]],[[750,420],[715,386],[674,323]])
 if(z===5)tracks.push([[238,248],[256,328],[421,393],[490,328],[508,217]],[[590,227],[659,318],[768,417]])
 if(z===6)tracks.push([[165,314],[279,256],[369,235],[418,308]])
 if(z===7)tracks.push([[214,263],[295,339],[372,364],[528,246]])
 if(z===8)tracks.push([[278,322],[343,386],[400,337]])
 if(z===9)tracks.push([[200,361],[299,265],[335,250],[463,315]])
 if(z===1)tracks.push([[300,312],[324,257],[388,186]],[[539,335],[626,423],[596,576]])
 if(z===3)tracks.push([[195,312],[331,252],[500,301],[621,317]])
 if(z===4)tracks.push([[200,323],[325,244],[452,336]])
 tracks[0]=z===2?[[0,320],[200,307],[418,320],[546,320],[720,340],[960,320]]:tracks[0]
 if(z>=10){
  const phase=z%5
  tracks[0]=[[0,320],[145,320],[266,294+phase*8],[443,333],[607,283+phase*15],[795,332],[960,320]]
  tracks.push([[236,212],[270,276],[313,330],[352,422],[448,449],[542,401],[670,313],[754,225]],[[533,236],[482,273],[434,338]])
 }
 const paths=tracks.map(pts=>{
  const p=new Path2D();p.moveTo(pts[0][0],pts[0][1])
  for(let i=1;i<pts.length-1;i++){
   const [x,y]=pts[i],[a,b]=pts[i+1];p.quadraticCurveTo(x,y,(a+x)/2,(b+y)/2)
  }
  const [x,y]=pts.at(-1)!;p.lineTo(x,y);return p
 })
 for(let j=0;j<4;j++)paths.forEach((p,i)=>{
  c.lineWidth=(i?33:51)+[11,8,4,0][j]
  c.strokeStyle=[shade+'59',rim+'bc',bed,wash(224,428,bed,road,bed)][j]
  c.stroke(p)
 })
 const pat=swatch(c,snow?2:sea?3:1,223)
 if(pat){
  c.strokeStyle=pat;c.globalAlpha=cave?.18:sea?.35:moon?.52:.72
  paths.forEach((p,i)=>{c.lineWidth=i?34:52;c.stroke(p)});c.globalAlpha=1
 }
 for(let j=0;j<(pat?320:1150);j++){
  const x=rng()*960,y=190+rng()*310
  c.lineWidth=47
  if(!paths.some(p=>c.isPointInStroke(p,2*x,2*y)))continue
  const r=.8+rng()*2.85
  oval(x,y,r*1.55,r*.64,j%2?'#fffbd781':rim+'52')
  if(j%7===0)line(x-r,y,x,y-r*.25,'#fffae5ab',.8)
 }
 if(z===0||z%5===4){
  const x=z===0?450:697,y=z===0?356:324
  for(const r of [62,57,44,40]){
   oval(x,y,r,r*.68,r===62?bed+'cf':r===40?road+'ad':'',rim+'ad',1.45)
  }
  c.save();c.translate(x,y);c.scale(1,.68)
  star(0,0,39,bed,road,8);star(0,0,24,road,rim,4)
  for(let i=0;i<28;i++){c.rotate(Math.PI/14);line(0,45,0,56,rim+'92',1.3)}
  c.restore()
 }
 const river=({2:[414,132,283,74],6:[425,115,281,90],8:[380,141,275,88],11:[415,95,289,66]} as Record<number,number[]>)[z]
 function water(x:number,y:number,w:number,h:number){
  rect(x,y,w,h,0,wash(y,y+h,'#3584b3','#55c7df','#24518f'),shade,3)
  for(let i=0;i<150;i++){
   const a=x+6+rng()*(w-18),b=y+rng()*h
   line(a,b,a+3+rng()*12,b-1,i%2?'#acfdf9ad':'#2085a477',1+rng())
  }
 }
 if(river){
  const [x,w,y,h]=river
  water(x,0,w,H)
  if(z!==2){
   for(let i=0;i<14;i++)rect(x-4+i*(w+8)/14,y,(w+8)/14,h,1,wash(y,y+h,'#8e4d3f','#ffdc94','#c57a46'),'#8b513e',.84)
   for(const v of [y+1,y+h-1])line(x-6,v,x+w+6,v,'#754632',3)
  }
 }
 if(z===5||z===6||z===8){
  const y=z===5?431:500;water(0,y,960,H-y)
  if(z===5)for(let i=0;i<10;i++)rect(368,427+i*8,119,8,2,'#cc8b5b','#733f38',1)
 }
 if(z>=10){
  const h=wash(467,622,'#10255400',shade,shade)
  c.fillStyle=h;c.fillRect(0,467,960,173)
  const pic=art('props')
  if(pic)for(let i=0;i<23;i++){
   const idx=[0,1,1,10,3,2][area],w=56+55*rng()
   c.drawImage(pic,idx%4*362+3,Math.floor(idx/4)*362+3,356,356,i*45-28,491+rng()*16,w,w)
  }
 }
 return el
}
