import {newCanvas} from './terrain'
import {tools,loop} from './landscape'
import {character,picture} from './actors'
import {Adventure,attributes,level,wear} from './game'
import {jobs,items,kinds,tierColors,tiers,words,pets} from './data'
import {tokens} from './folk'
import {garden,count,honours} from './bloom'
const cache:string[]=[]
export function itemArt(id:number){
 if(cache[id])return cache[id]
 const a=newCanvas(24,24),{r,d,star}=tools(a)
 const {slot,tier}=items[id],ink='#131633',p=tierColors[tier],gold='#ffcb52',pale='#fffaca',shade='#6d415b'
 const rim=(x:number,y:number,w:number,h:number,col:string)=>{r(x-1,y-1,w+2,h+2,ink);r(x,y,w,h,col)}
 const ball=(x:number,y:number,w:number,h:number,col:string)=>{d(x,y,w+1,h+1,ink);d(x,y,w,h,col)}
 if(id===40){
  for(let k=-9;k<=9;k++){
   const x=Math.round(4+k*k*.12)
   r(x,12+k,3,1,ink);r(x+1,12+k,2,1,p);r(15,12+k,1,1,'#fff6ab')
  }
  r(3,12,18,1,'#fffcdb');r(18,11,4,3,gold);r(18,10,2,5,gold)
 }else if(slot===0){
  for(let pass=0;pass<2;pass++)for(let j=0;j<17;j++){
   const w=pass===0?2:1
   r(3+j-w,20-j-w,2*w+1,2*w+1,pass?j<6?shade:p:ink)
  }
  for(let j=0;j<10;j++)r(3+j,10+j,3,2,gold)
  for(let j=0;j<9;j++)r(10+j,11-j,1,2,pale)
  if([0,3,45,65].includes(id))ball(18,5,4,4,p)
  if(id===2||id===50){r(15,3,7,4,p);r(19,3,3,7,p)}
  star(18,5)
 }else if(slot===1){
  ball(12,12,8,7,p);rim(3,12,18,5,p)
  for(let j=0;j<3;j++)rim(5+j*6,4+j%2*2,3,6,gold)
  r(5,12,15,2,gold);star(12,12)
 }else if(slot===2){
  rim(6,6,12,15,p);rim(3,5,18,8,p)
  rim(9,4,6,5,shade);r(11,9,2,11,pale);r(6,14,12,3,shade)
  r(11,14,3,3,gold);r(4,6,3,2,pale)
 }else if(slot===3){
  rim(8,5,11,14,p);rim(4,14,15,6,p);rim(8,4,12,4,gold)
  r(4,19,15,2,shade);r(6,14,5,2,pale);r(9,11,6,2,gold)
 }else if(slot===4){
  ball(12,14,7,7,gold);ball(12,14,4,4,'#384363');r(6,12,1,5,pale)
  ball(12,7,5,4,p);star(11,6)
 }else if(slot===5){
  if(id===27){rim(10,3,4,6,gold);ball(12,14,7,7,'#fa5c91');r(6,12,13,2,pale)}
  else{ball(12,14,8,7,['#ff6059','#f9cd9b','','#bcf5ff','#fff6e3'][tier]);d(16,5,4,2,'#5ee284');r(11,4,2,5,shade)}
  d(8,11,2,1,'#fff')
 }else{
  rim(3,3,18,18,p);rim(5,5,14,14,shade);r(6,6,12,12,p)
  for(let j=0;j<5;j++)for(let k=0;k<4;k++)if((id+13)*(j+3)>>(k+1)&1)r(8+j*2,8+k*2,2,2,ink)
 }
 // Facet marks keep items of a shared family distinct even at small sizes.
 for(let j=0;j<4;j++)if(tier+1&(1<<j))r(2+j*3,22,2,1,p)
 if(tier>=4)star(20,3)
 return cache[id]='<img class="object" alt="" src="'+a.toDataURL()+'">'
}
export const styles=['평소 옷차림','새잎 어깨옷','진달래 어깨옷','해맞이 어깨옷']
export function wardrobe(s:Adventure,tab:number,id:number,page:number,note:string){
 const box=items.filter(t=>s.inventory[t.id]&&t.slot===tab),size=12
 const chosen=box.find(t=>t.id===id)||box.find(t=>s.gear.includes(t.id)||s.charm===t.id)||box[0]
 const pos=Math.max(0,Math.min(page,Math.ceil(box.length/size)-1))
 const sample=box.slice(pos*size,(pos+1)*size),it=sample.includes(chosen)?chosen:sample[0]
 const worn=(n:number)=>s.gear.includes(n)||s.charm===n
 const a=garden(s),attr=attributes(s),ability=['공격력','체력','방어력','빠르기','재주']
 const now=[attr.atk,attr.hp,attr.def,attr.speed,Math.round(100*attr.special)]
 const preview=s.gear.slice()
 if(it&&tab<5)preview[tab]=worn(it.id)?-1:it.id
 const next=attributes({...s,gear:preview}),after=[next.atk,next.hp,next.def,next.speed,Math.round(100*next.special)]
 const change=after[tab]-now[tab]
 const explain=it&&it.slot===6?words[tokens[Math.floor((it.id-70)/5)][it.id%5]-1].meaning:''
 const fresh=(s.unread||[]).filter(n=>s.inventory[n]&&items[n])
 const msg=note?'<p class="note" role="status">'+note+'</p>':''
 const detail=it?`<div class="gearDetail" aria-live="polite">${itemArt(it.id)}<div><b style="color:${tierColors[it.tier]}">${it.name}</b> · ${tiers[it.tier]}<small>${it.desc} ${explain}</small>
 ${tab<5?'<small>'+(worn(it.id)?'빼면 ':'바꾸면 ')+ability[tab]+' '+now[tab]+' → <b class="'+(change<0?'red':'improve')+'">'+after[tab]+(tab===4?'%':'')+'</b>'+ (change===0?' · 같음':' <strong class="'+(change<0?'red':'improve')+'">'+(change>0?'+':'')+change+(tab===4?'%':'')+'</strong>')+'</small>':''}</div>
 <button class="gold" data-action="${tab===5?'eat':'wear'}:${it.id}">${tab===5?'먹기':worn(it.id)?'빼기':tab===6?'지니기':'착용'}</button></div>`:'<p class="emptyBag">아직 없어요. 모험을 떠나 물건을 찾아보세요!</p>'
 return `<div class="gearHero"><div class="compareLooks"><canvas id="wearPreview" width="120" height="74" aria-label="지금 입은 모습과 바꾼 모습"></canvas><span>지금</span><span>바꾸면</span></div><div><b>${jobs[s.job].name} ${level(s)}단계　${picture('coin')} ${s.gold}</b><small>공격 ${attr.atk} · 방어 ${attr.def} · 체력 ${attr.hp}</small><small>찾은 물건 ${s.found.length} / 120</small></div><button data-action="quick">자동 장착</button></div>
 <div class="gearBar"><b>${[...kinds,'꾸미기'][tab]}${tab===7?'':' · '+box.length+'종'}</b>
 ${fresh.length?'<button type="button" data-action="unseen">'+picture('spark')+' 새 물건 '+fresh.length+'개 보기</button>':'<span>가지고 있는 물건</span>'}</div>
 <div class="categories">${[...kinds,'꾸미기'].map((v,i)=>'<button aria-pressed="'+(tab===i)+'" data-action="cat:'+i+'" class="'+(tab===i?'chosen':'')+'">'+v+(fresh.some(id=>items[id].slot===i)?'<i aria-label="새 물건">•</i>':'')+'</button>').join('')}</div>
 ${tab===7?`<div class="clothes">${styles.map((v,i)=>{
  const ok=[true,count(s)>=10,honours(s).length>=1,a.treasures.length>=6][i]
  return '<button class="'+(i===a.outfit?'chosen':'')+'" data-action="dress:'+i+'" '+(ok?'':'disabled')+'>'+v+'<small>'+(ok?(i===a.outfit?'입은 옷':'갈아입기'):['','낱말 열 개','한 마당 완료','숨은 보물 여섯 개'][i])+'</small></button>'
 }).join('')}</div>`:detail+
 '<div class="cupboard">'+sample.map(t=>'<button aria-pressed="'+(it===t)+'" aria-label="'+t.name+(worn(t.id)?' 착용 중':s.unread?.includes(t.id)?' 새 물건':'')+'" title="'+t.name+'" data-action="item:'+t.id+'" class="'+(t===it?'chosen':'')+'">'+itemArt(t.id)+(worn(t.id)?'<i>✓</i>':s.unread?.includes(t.id)?'<i>새</i>':'')+(tab===5?'<small>×'+s.inventory[t.id]+'</small>':'')+'</button>').join('')+'</div>'+
 (box.length>size?'<div class="gtoolbar"><button data-action="page:'+(pos-1)+'" '+(pos?'':'disabled')+'>‹</button>'+(pos+1)+' / '+Math.ceil(box.length/size)+'<button data-action="page:'+(pos+1)+'" '+(box.length>(pos+1)*size?'':'disabled')+'>›</button></div>':'')}
 ${msg}<p class="caption">물건을 골라 능력과 모습을 비교해 보세요.</p>
 <span hidden id="proposed" data-gear="${preview.join(',')}"></span>`
}
export function dress(s:Adventure){
 const b=document.getElementById('wearPreview') as HTMLCanvasElement
 const a=garden(s),tryOn=document.getElementById('proposed')!.dataset.gear!.split(',').map(Number)
 loop(b,t=>{
  const {r,d,c,star}=tools(b);r(0,0,120,74,'#182445')
  for(let i=0;i<2;i++){
   const x=29+i*61
   d(x,64,24,5,i?'#6776aa':'#495579')
   c.drawImage(character('hero',s.job,t%4.3>4.1?4:t%2>1?11:0,0,[...i?tryOn:s.gear,a.outfit,Math.floor(level(s)/10)]),x-31,3,62,62)
  }
  for(let j=0;j<5;j++){r(57+j,34+j,2,1,'#ffce61');r(57+j,42-j,2,1,'#ffce61')}
  star(106,15+Math.sin(t*4)*2)
 },150)
}
export function victory(s:Adventure){
 const a=document.getElementById('chest') as HTMLCanvasElement
 const {c,d,r,star}=tools(a)
 loop(a,t=>{
  c.clearRect(0,0,192,58);c.imageSmoothingEnabled=false
  for(let i=0;i<18;i++){
   const u=i*2.4,rad=15+(i*7+t*18)%40
   star(96+Math.cos(u)*rad,40-Math.abs(Math.sin(u))*rad,1,i%2?'#ff8cb5':'#fff788')
  }
  for(const [x,k] of [[37,0],[154,1]]){
   d(x,53,18,4,'#08152e99')
   const friend=pets[s.pet]?.key||'cat'
   c.drawImage(character(k?friend:'hero',k?0:s.job,k?Math.floor(t*5)%4:10,k,[...s.gear,garden(s).outfit,Math.floor(level(s)/10)]),x-25,5-Math.floor(Math.abs(Math.sin(t*5+k)) *6),50,50)
  }
  r(75,30,42,22,'#50263c');r(77,32,38,17,'#b65131')
  r(76,32,40,4,'#ffd451');r(76,48,40,3,'#f78b30')
  for(const x of [79,108])r(x,32,5,18,'#ffb52f')
  r(91,35,11,10,'#ffe755');r(95,37,3,6,'#401937')
  r(74,19,44,10,'#76303e');r(75,17,42,4,'#ffc04e')
  r(75,26,42,5,'#ffec71');star(96,20+Math.sin(t*6)*3,7)
 },86)
}
