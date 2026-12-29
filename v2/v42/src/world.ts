import {straighten} from './motion'
import {slopes} from './winter'
import {stalls} from './folk'
import {deep,deepSites} from './deep'
import {windSites} from './wind'
import {tideSites,sail} from './tide'
import {areas, tasks, mobs, npcNames} from './data'
export type Point={x:number,y:number}
export type Block=Point&{w:number,h:number,low?:boolean}
export type Prop=Point&{key:string,kind:string,n:number,name:string}
export type Region={id:number,props:Prop[],blocks:Block[],spawns:{x:number,y:number,n:number}[]}
export const W=960,H=640,unit=16
export const dist=(a:Point,b:Point)=>Math.hypot(a.x-b.x,a.y-b.y)
export const clamp=(n:number,min:number,max:number)=>Math.max(min,Math.min(n,max))
export const rand=(s:number)=>()=>{s=(Math.imul(1664525,s)+1013904223)>>>0;return s/4294967296}
export const roads=[320,320,320,320,320]
export const home={x:450,y:356}
export function makeWorld(id:number){
 const props:Prop[]=[],blocks:Block[]=[],spawns:Region['spawns']=[]
 const rng=rand(5614+id*134)
 function place(kind:string,x:number,y:number,n=0,name=''){
  props.push({key:id+'-'+kind+'-'+n+'-'+props.length,x,y,n,name,kind})
 }
 function block(x:number,y:number,w:number,h:number){blocks.push({x,y,w,h})}
 function house(x:number,y:number,n:number){
  place('house',x,y,n);block(x-52,y-57,104,62)
 }
 const npc=(x:number,y:number,n:number)=>place('npc',x,y,n,npcNames[n])
 const enemy=(n:number,x:number,y:number)=>spawns.push({x,y,n})
 function grove(x:number,y:number,n:number,len:number,dx=29){
  for(let i=0;i<len;i++) {
   let xx=x+i*dx,yy=y+Math.floor(rng()*14)
   place(id===4?'crystal':'tree',xx,yy,(i+n)%3)
   block(xx-11,yy-12,22,20)
  }
 }
 function fence(x:number,y:number,n:number){
  for(let i=0;i<n;i++)place('fence',x+i*24,y)
  blocks.push({x:x-12,y:y-6,w:n*24,h:11,low:true})
 }
 const prev=id%5===0?id-5:id-1
 if(id>0)place('west',53,320,prev,areas[prev])
 if(id%5<4)place('east',907,320,id+1,areas[id+1])
 if(id>=25){
  const i=id-25
  place('lesson',151,395,i,'우리말 '+(i+1)+'권')
  place('chest',601,422,i+26,'눈꽃 보물함')
  for(let j=i*2;j<i*2+2;j++){
   const a=slopes[j]
   place('sled',j%2?704:330,j%2?345:315,j+50,a.place)
  }
  npc(251,248,34+i)
  if(i===0){npc(424,397,9);npc(785,243,3)}
  for(let j=0;j<8;j++){
   const x=91+j*112,y=175+rng()*24
   place('fir',x,y,j%3);block(x-9,y-11,18,14)
   place('fir',x+32,490-rng()*17,(j+i)%3)
  }
  for(const x of [174,480,799]){
   place('lodge',x,216,i);block(x-39,182,78,37)
  }
  for(let j=0;j<5;j++)place('snowman',218+j*144,424+Math.sin(j)*8,j)
  return {id,props,blocks,spawns}
 }
 if(id>=20){
  const i=id-20
  const stand=(kind:string,x:number,y:number,n:number,w:number,h:number)=>{
   place(kind,x,y,n);block(x-w,y-h,w*2,h+4)
  }
  place('lesson',162,395,i,'우리말 '+(i+1)+'권')
  place('chest',539,411,i+21,'도깨비 보물함')
  for(let j=i*2;j<i*2+2;j++){
   const a=stalls[j]
   place('stall',a.x,a.y,j+40,a.place)
  }
  npc(262,257,i?29+i:28)
  if(i===0){place('passage',475,327,25,'첫눈 마을');npc(754,278,29);npc(613,414,3);npc(334,397,9)}
  else npc(782,407,29+i)
  for(let j=0;j<7;j++){
   stand('tree',98+j*125,164+rng()*10,j%3,10,12)
   stand('tree',135+j*114,474-rng()*8,(j+i)%3,11,12)
  }
  for(let j=0;j<4;j++)stand(i===4&&j===2?'pavilion':'storefront',172+j*204,225+Math.sin(j)*9,(i+j)%5,43,40)
  for(let j=0;j<4;j++)place('silk',196+j*188,421+Math.sin(j)*11,j)
  if(i===1)stand('well',438,379,0,19,15)
  if(i===2)for(let j=0;j<3;j++)place('bullseye',419+53*j,230,j)
  if(i===3)for(let j=0;j<3;j++)place('drum',401+j*58,399,j)
  if(i===4)stand('pavilion',463,442,0,49,39)
  return {id,props,blocks,spawns}
 }
 if(id>=15){
  const i=id-15
  for(const q of deepSites(id))deep[q-30].forEach((a,j)=>place('dive',a.x,a.y,q*10+j,a.label))
  place('lesson',144,387,i,'우리말 '+(i+1)+'권')
  place('chest',i%2?772:560,438,i+16,'진주 보물함')
  function reef(kind:string,x:number,y:number,n:number){
   place(kind,x,y,n);block(x-24,y-29,48,33)
  }
  for(let j=0;j<8;j++){
   reef(i===1?'kelp':j%2?'reef':'kelp',114+j*102,170+11*rng(),i+j)
   reef(j%2?'kelp':'reef',105+j*99,482-8*rng(),i+j)
  }
  if(!i){
   place('passage',373,338,20,'해질녘 장터')
   reef('conch',237,235,0);reef('conch',535,216,1);reef('conch',813,400,2)
   npc(296,258,22);npc(743,246,23);npc(766,406,3);npc(387,395,9)
  }else{
   npc(260,433,23+i)
   enemy(23+i,740,322)
   if(i===1){
    for(let j=0;j<5;j++)reef('kelp',284+j*87,216+Math.sin(j)*10,j)
    reef('reef',454,318,1);reef('reef',642,402,2)
   }
   if(i===2){
    for(const [x,y,n] of [[303,261,0],[497,341,1],[505,389,1],[675,269,2]])place('boulder',x,y,n)
    for(let j=0;j<4;j++)reef('reef',180+j*160,213,j)
   }
   if(i===3){
    for(const [x,y,n] of [[211,218,1],[418,209,2],[618,211,0],[407,440,0],[684,432,1]])reef('conch',x,y,n)
   }
   if(i===4){
    reef('arch',704,234,1)
    for(let j=0;j<4;j++)place('beacon',230+j*190,j%2?452:196,j)
   }
   if(i!==4){
    enemy(i===3?29:28,319,395);enemy(i===3?29:28,536,218);enemy(29,779,402)
   }
  }
  return {id,props,blocks,spawns}
 }
 if(id>=10){
  for(const q of windSites(id))sail(q).forEach((a,i)=>place('point',a.x,a.y,q*10+i,a.name))
  const structure=(kind:string,x:number,y:number,n=0)=>{
   place(kind,x,y,n);block(x-43,y-57,86,60)
  }
  const m=id-10
  grove(122,193,id,4);grove(333,158,id+1,5);grove(783,186,id+1,4)
  grove(90,459,id,3);grove(508,484,id,4);grove(777,463,id+1,3)
  for(const x of [152,358,590,844])place('pennant',x,204+rng()*13,id%3)
  place('lesson',145,379,m,'우리말 '+(m+1)+'권')
  place('chest',m%2?678:427,m%2?230:444,m+11,'구름 보물함')
  place('kite',384,415,id%3)
  if(id===10){
   place('passage',375,353,15,'조개 포구')
   structure('pavilion',270,236);structure('mill',606,218);structure('market',775,405)
   npc(310,287,16);npc(678,340,17);npc(736,412,3);npc(178,260,9)
   place('cart',478,225);place('flowerBud',660,430)
  }else{
   const n=([21,22,23,23])[m-1]
   npc(263,380,16+m+1)
   enemy(n,293,201);enemy(n,m===1?397:468,412);enemy(n,777,423);enemy(16+m,715,325)
   if(id===11){
    structure('pavilion',211,242)
    block(415,0,95,289);block(415,355,95,H-355)
    place('drum',601,239);place('drum',797,242)
   }else if(id===12){
    for(let j=0;j<6;j++)place('flowerBud',327+j*75,195+Math.sin(j)*10)
    structure('mill',692,227)
   }else if(id===13){
    structure('pavilion',652,219);structure('pavilion',800,210)
    for(const x of [198,397,545,870])place('skyMirror',x,400)
   }else{
    structure('loom',720,230)
    place('reel',590,229);place('reel',848,236)
    for(const x of [154,330,497,673,844])place('pennant',x,427,(x+1)%3)
   }
  }
  return {id,props,blocks,spawns}
 }
 if(id>=5){
  const groveMoon=(x:number,y:number,len:number)=>{
   for(let i=0;i<len;i++){
    const tx=x+31*i,ty=y+Math.floor(rng()*12)
    place('tree',tx,ty,(i+id)%3);block(tx-10,ty-12,20,19)
   }
  }
  const pavilion=(x:number,y:number,n:number)=>{
   place('pavilion',x,y,n);block(x-45,y-55,90,59)
  }
  for(let i=0;i<34;i++){
   place('tree',i*30,70+rng()*18,i%3)
   if(id===7||id===9)place('tree',i*30,679+rng()*12,i%3)
  }
  for(let y=87;y<645;y+=32)if(y<276||y>390){
   place('tree',15,y,1);place('tree',946,y,2)
  }
  for(const q of tideSites(id)){
   sail(q).forEach((step,i)=>place('point',step.x,step.y,q*10+i,step.name))
  }
  if(id===5){
   place('passage',334,376,10,'바람꽃 나루');pavilion(244,242,0);pavilion(594,213,1);pavilion(806,392,2)
   groveMoon(344,169,5);groveMoon(710,161,5);groveMoon(85,454,3)
   npc(327,293,10);npc(656,364,11);npc(771,412,3);npc(202,224,9)
   place('chest',457,142,6,'나루 보물함')
   place('ferry',448,445);place('ferry',657,466,1)
   for(const [x,y] of [[171,340],[370,310],[467,394],[529,291],[728,316],[854,281]])place('lantern',x,y)
  }else if(id===6){
   groveMoon(116,183,4);groveMoon(472,146,4);groveMoon(811,196,3)
   block(425,0,115,281);block(425,371,115,H-371)
   npc(278,250,12);place('chest',264,456,7,'갈대 보물함')
   place('lantern',402,306);place('lantern',549,303)
   enemy(9,353,430);enemy(9,579,194);enemy(9,794,477);enemy(13,702,334)
  }else if(id===7){
   groveMoon(123,188,6);groveMoon(375,172,3);groveMoon(760,148,4)
   groveMoon(226,475,5);groveMoon(527,548,6)
   npc(291,335,13);place('chest',454,478,8,'등불 보물함')
   place('lantern',150,334);place('lantern',423,288)
   enemy(10,311,207);enemy(10,514,413);enemy(10,779,501);enemy(14,704,329)
  }else if(id===8){
   groveMoon(93,206,5);groveMoon(422,162,5);groveMoon(692,141,4)
   block(380,0,141,275);block(380,363,141,H-363)
   npc(280,306,14);place('chest',639,206,9,'물빛 보물함')
   place('lantern',371,295);place('lantern',533,358)
   enemy(11,190,430);enemy(11,601,435);enemy(11,817,193);enemy(15,715,325)
  }else{
   pavilion(610,210,2);pavilion(796,217,2)
   groveMoon(148,166,4);groveMoon(384,490,5);groveMoon(758,558,4)
   npc(235,261,15);place('chest',315,516,10,'보름달 보물함')
   for(let x of [163,399,538,876])for(let y of [258,435])place('lantern',x,y,1)
   place('gate',537,326)
   enemy(12,308,413);enemy(12,456,220);enemy(12,766,470);enemy(16,712,347)
  }
  const [bx,by]=[[182,383],[191,390],[166,407],[225,240],[139,253]][id-5]
  place('lesson',bx,by,id-5,'우리말 '+(id-4)+'권')
  return {id,props,blocks,spawns}
 }
 for(let i=0;i<38;i++){
  place(id===4?'crystal':'tree',i*27+Math.floor(rng()*7),56+Math.floor(rng()*26),i%3)
  place(id===4?'crystal':'tree',i*27,H+22+Math.floor(rng()*20),i%3)
 }
 for(let y=60;y<695;y+=31){
  if(y<275||y>386){
   place(id===4?'crystal':'tree',13+Math.round(rng()*8),y,1)
   place(id===4?'crystal':'tree',W-15-rng()*10,y,0)
  }
 }
 if(id===0){
  grove(130,156,0,4);grove(420,142,1,4);grove(764,174,2,5)
  grove(55,457,1,4);grove(636,535,0,3);grove(200,553,1,3)
  house(285,277,0); house(667,255,1);house(570,514,2)
  place('passage',402,407,5,'달여울 나루');place('shrine',462,241);block(427,212,69,31)
  place('market',312,438);block(270,401,82,40)
  place('well',745,434);block(724,410,42,25)
  place('tree',570,270,2);block(559,257,22,17)
  place('bush',554,333);place('bush',572,332)
  fence(159,257,3);fence(739,257,4);fence(356,242,2);fence(553,462,3)
  place('flag',402,274,0);place('flag',518,274,1)
  place('lamp',353,308);place('lamp',588,293);place('lamp',355,444);place('lamp',685,381)
  place('cart',195,374);place('crate',235,285);place('crate',624,268)
  npc(550,337,0);npc(298,302,1);npc(317,456,3);npc(636,280,9);npc(493,442,7)
  place('bread',360,364,0,'달아난 떡');place('bread',440,474,1,'달아난 떡');place('bread',666,352,2,'달아난 떡')
  place('chest',121,195,0,'나무 상자');place('chest',820,513,1,'나무 상자')
 }else if(id===1){
  grove(130,165,1,5);grove(460,147,0,5);grove(741,217,1,5)
  grove(160,495,1,3);grove(550,510,2,4);grove(844,475,1,2)
  fence(213,215,5);fence(370,215,2)
  place('cart',258,194);place('well',364,170)
  npc(323,247,2)
  ;[[179,351],[418,426],[561,257]].forEach(([x,y],i)=>place('sheep',x,y,i,'아기 양'))
  place('chest',295,509,2,'들꽃 상자')
  ;[[495,315],[594,386],[664,267],[730,374],[801,315],[670,485],[565,192],[780,497]].forEach(([x,y],i)=>enemy(i%2,x,y))
 }else if(id===2){
  grove(135,147,0,5);grove(282,486,1,3);grove(620,145,1,5);grove(685,492,2,5)
  block(414,0,132,283);block(414,357,132,H-357)
  place('bridge',480,320,1,'나무다리')
  npc(355,287,4);npc(589,358,5)
  ;[[196,232],[284,402],[314,191]].forEach(([x,y],i)=>place('wood',x,y,i,'널빤지'))
  ;[[617,222],[732,316],[658,434],[835,223]].forEach(([x,y],i)=>place('fairy',x,y,i,'반딧불이'))
  place('chest',849,426,3,'강가 상자')
  ;[[228,516],[132,406],[637,283],[792,210],[763,392],[840,320]].forEach(([x,y],i)=>enemy(i%2+2,x,y))
 }else if(id===3){
  grove(100,482,2,4);grove(634,164,1,4);grove(757,478,1,4);grove(336,540,2,4)
  ;[[167,245],[333,193],[508,242]].forEach(([x,y],i)=>{
   place('mill',x,y,i);block(x-25,y-36,50,39);place('switch',x,y+43,[1,0,2][i],([2,1,3][i])+'번 당김줄')
  })
  npc(235,330,6);npc(517,377,7);place('chest',415,117,4,'풍차 상자')
  ;[[544,454],[639,306],[733,405],[775,251],[678,425],[821,318],[850,191]].forEach(([x,y],i)=>enemy(i%2+4,x,y))
 }else{
  grove(125,163,1,5);grove(184,485,1,5);grove(427,136,0,3);grove(675,158,0,5);grove(572,516,2,4)
  place('lamp',116,267);place('lamp',450,358);place('lamp',534,273)
  npc(144,299,8)
  ;[[243,250],[411,233],[322,403]].forEach(([x,y],i)=>place('echo',x,y,i,['해','달','별'][i]))
  place('chest',819,514,5,'수정 상자')
  ;[[318,291],[430,441],[347,186],[561,205]].forEach(([x,y],i)=>enemy(i%2+6,x,y))
  enemy(8,711,329)
 }
 const [bx,by]=[[387,304],[185,276],[155,293],[162,387],[196,366]][id]
 place('lesson',bx,by,id,'우리말 '+(id+1)+'권')
 return {id,props,blocks,spawns}
}
export const worlds=areas.map((_,id)=>makeWorld(id))
export function walkable(zone:number,x:number,y:number,q:number,air=false){
 if(x<38||x>W-38||y<87||y>H-49)return false
 if(zone===2&&q<5&&x>405)return false
 if(zone===4&&q<9&&x>514)return false
 if(zone===5&&y>431&&!(x>=368&&x<=487&&y<506))return false
 if((zone===6||zone===8)&&y>500)return false
 if(zone===9&&q<19&&x>520)return false
 if(zone>=10&&(y<143||y>477||(x<98||x>866)&&Math.abs(y-320)>46))return false
 if(zone===14&&q<29&&x>535)return false
 return !worlds[zone].blocks.some(b=>!(air&&b.low)&&x>b.x-6&&x<b.x+b.w+6&&y>b.y-4&&y<b.y+b.h+4)
}
export function route(zone:number,from:Point,to:Point,q:number){
 const grid=12,nx=W/grid,ny=Math.ceil(H/grid)
 const point=(i:number)=>({x:i%nx*grid,y:Math.floor(i/nx)*grid})
 const start=clamp(Math.round(from.y/grid),0,ny-1)*nx+clamp(Math.round(from.x/grid),0,nx-1)
 const came=new Int32Array(nx*ny).fill(-2)
 came[start]=-1
 const queue=[start]
 let end=start,best=dist(point(start),to)
 for(let i=0;i<queue.length;i++){
  const prev=queue[i],{x,y}=point(prev)
  for(const d of [1,nx,-1,-nx,nx+1,nx-1,-nx-1,-nx+1]){
   const j=prev+d
   if(came[j]!==-2)continue
   const p=point(j)
   if(!walkable(zone,p.x,p.y,q)||!walkable(zone,p.x,y,q)||!walkable(zone,x,p.y,q))continue
   came[j]=prev;queue.push(j)
   const distance=dist(p,to)
   if(distance<best){best=distance;end=j}
  }
  if(best<9)break
 }
 const res:Point[]=[]
 for(let i=end;i!==start&&i>=0;i=came[i])res.push(point(i))
 if(best<12&&walkable(zone,to.x,to.y,q))res.unshift({x:to.x,y:to.y})
 return straighten(from,res.reverse(),(x,y)=>walkable(zone,x,y,q))
}
export const places=['마을 광장','들꽃 목장','나무다리','풍차 길','수정 제단']
export const entry=(z:number,left=true)=>z===0&&left?{...home}:z===5&&left?{x:222,y:325}:z===25&&left?{x:204,y:324}:z===20&&left?{x:205,y:324}:z===15&&left?{x:213,y:339}:z===10&&left?{x:213,y:318}:{x:left?100:860,y:320}

// Keep ordinary paths and chapter gates intact. Each town has one low stepping stone.
export const buds=worlds.map(({id,blocks,props})=>{
 const q=Math.floor(id/5)*10+9
 const options=id===0?[[406,358]]:id%5===0?[[269,361],[250,382],[155,275]]:[]
 for(let x=167;x<822;x+=63)for(let y of [373,268,414,211])options.push([x,y])
 const [x,y]=options.find(([x,y])=>[0,-26,26].every(a=>[0,-18,18].every(b=>walkable(id,x+a,y+b,q)))&&
  props.every(p=>Math.hypot(x-p.x,y-p.y)>(p.name?42:23)))!
 const stone=id%5===0
 if(stone)blocks.push({x:x-10,y:y-5,w:20,h:9,low:true})
 return {x,y,stone}
})
