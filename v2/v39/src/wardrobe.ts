import {hq,art,ink} from './ink'
import {artIcon} from './icons'
import {newCanvas} from './terrain'
import {tools,loop} from './landscape'
import {character,picture} from './actors'
import {Adventure,attributes,level,wear} from './game'
import {jobs,items,kinds,tierColors,tiers,words,pets} from './data'
import {pattern} from './companions'
import {tokens} from './folk'
import {garden,count,honours} from './bloom'
const cache:string[]=[]
export function itemArt(id:number){
 if(cache[id])return cache[id]
 const {slot,tier}=items[id]
 const a=artIcon(id===40?'bow':['sword','hat','body','boot','ring','pot','book'][slot],tierColors[tier],id)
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
 <div class="friendActions clothesTools"><button data-action="ties">${picture('spark')} 낱말 매듭</button><button data-action="wardrobe">${picture('hat')} 기억한 차림</button></div>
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
 hq(b,120,74,4)
 loop(b,t=>{
  const {r,d,c,star}=tools(b);r(0,0,120,74,'#182445')
  for(let i=0;i<2;i++){
   const x=29+i*61
   d(x,64,24,5,i?'#6776aa':'#495579')
   c.drawImage(character('hero',s.job,t%4.3>4.1?4:t%2>1?11:0,0,[...i?tryOn:s.gear,a.outfit,Math.floor(level(s)/10),pattern({...s,gear:i?tryOn:s.gear}).full+1]),x-31,3,62,62)
  }
  ink(c).path('M57 34 L62 38 L57 42','','#ffce61',2)
  star(106,15+Math.sin(t*4)*2)
 },150)
}
export function victory(s:Adventure){
 const a=document.getElementById('chest') as HTMLCanvasElement
 hq(a,192,58,4)
 const {c,d,r,star}=tools(a)
 loop(a,t=>{
  c.clearRect(0,0,192,58);c.imageSmoothingEnabled=true
  for(let i=0;i<18;i++){
   const u=i*2.4,rad=15+(i*7+t*18)%40
   star(96+Math.cos(u)*rad,40-Math.abs(Math.sin(u))*rad,1,i%2?'#ff8cb5':'#fff788')
  }
  for(const [x,k] of [[37,0],[154,1]]){
   d(x,53,18,4,'#08152e99')
   const friend=pets[s.pet]?.key||'cat'
   c.drawImage(character(k?friend:'hero',k?0:s.job,k?Math.floor(t*5)%4:10,k,[...s.gear,garden(s).outfit,Math.floor(level(s)/10),pattern(s).full+1]),x-25,5-Math.floor(Math.abs(Math.sin(t*5+k)) *6),50,50)
  }
  const pic=art('props')
  if(pic)c.drawImage(pic,1088,726,358,358,71,9,50,48)
  star(96,20+Math.sin(t*6)*3,7)
 },86)
}
