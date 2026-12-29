import type {Adventure} from './game'
import {attributes,level} from './game'
import {awake,hearts,rank,stages,species,strengths,canStroke,played,signs,pattern,picnics,picnicWords,Picnic,validOutfit} from './companions'
import {pets,items,tasks,kinds,words} from './data'
import {character,picture} from './actors'
import {hq,ink,vistaDraw,Brush} from './ink'
import {loop} from './landscape'
import {itemArt} from './wardrobe'
const button=(key:string,body:string,cls='',options='')=>`<button type="button" data-action="${key}" class="${cls}" ${options}>${body}</button>`
const choice=(b:boolean)=>'aria-pressed="'+b+'"'
const faces=(i:number)=>picture(pets[i].key,0,'friendFace')
const heartRow=(n:number)=>`<div class="heartRow" aria-label="마음 ${n} / 5">${[1,2,3,4,5].map(i=>'<i class="'+(i<=n?'lit':'')+'">♥</i>').join('')} <small>${n}/5</small></div>`
export function companyPanel(s:Adventure,i:number,msg:string){
 const open=awake(s,i),p=pets[i],here=i===s.pet,b=hearts(s,i),r=rank(s,i)
 const next=b===5?'직업 재주를 쓸 때 별빛을 쏴요.':b<2?'마음 두 칸이면 단짝이 돼요.':'다섯 칸이면 함께 별빛을 쏴요.'
 const available=pets.filter((_,j)=>awake(s,j)).length
 const team=pets.map((v,j)=>button('see:'+j,faces(j)+'<b>'+v.name+'</b>'+(j===s.pet?'<i>함께</i>':awake(s,j)?'':'<i>'+v.need+'번</i>'),(i===j?'chosen ':'')+(awake(s,j)?'':'future'),choice(i===j))).join('')
 return `<div class="friendShelf">${team}</div>
 <div class="friendStory">
  <canvas id="friendPortrait" aria-label="${species[i]} ${p.name}"></canvas>
  <div><div class="friendName"><strong>${p.name}</strong> <span>${open?stages[r]:species[i]}</span></div>
  ${open?heartRow(b):''}
  <p>${open?strengths[i][r]:p.desc}</p><small>${open?next:p.need+'번 임무 ‘'+tasks[p.need-1].title+'’에서 만나요.'}</small></div>
 </div>
 ${open?here?`<div class="friendActions">${button('petHug',picture('paw')+' 쓰다듬기','green')}${button('keepFriend',s.kept?'계속 함께 ✓':'계속 함께',s.kept?'chosen':'',choice(!!s.kept))}</div>
 <div class="friendMessage" role="status">${msg||(b===5?'마음이 무럭무럭 자랐어요. 함께 더 놀까요?':canStroke(s)?'쓰다듬고, 함께 놀고, 임무를 마치면 마음이 자라요.':'다음 임무를 마치면 쓰다듬기로 또 한 칸을 얻어요.')}</div>
 <div class="playOptions">${picnics.map((a,n)=>button('picnic:'+n,picture(['boot','flower','star','pot'][n])+'<span>'+a.name+'<small>'+picnicWords[n].word+'</small></span><i>'+(played(s,i,n)?'✓':b<5?'♥':'')+'</i>')).join('')}</div>`:
 button('pet:'+i,'함께 가기','gold primary'):'<p class="friendMessage">지금까지 만난 친구 '+available+' / 8</p>'}
 <div class="friendFooter">${button('close','모험으로 돌아가기')}</div>`
}
export function partnerBadge(c:Brush,x:number,y:number,r:number,scale=1){
 if(!r)return
 const {oval,star,path,wash}=ink(c)
 c.save();c.translate(x,y);c.scale(scale,scale)
 if(r===1){
  oval(-2,-1,3,1.72,'#9ad64e','#25504e',.65,.46)
  oval(2,-2,3.4,1.85,'#c6ef65','#25504e',.65,-.66)
 }else{
  path('M-5 -5 L-2 -2 L0 -6 L2 -2 L5 -5 L4 0 L-4 0Z',wash(-6,0,'#fffcac','#ffad29'),'#69374a',.7)
  star(0,-1.6,1.7,'#ff6784','#783851',4)
 }
 c.restore()
}
function petArt(c:Brush,s:Adventure,i:number,x:number,y:number,scale:number,t:number,jump=0){
 const art=character(pets[i].key,0,jump?2:Math.floor(t*3)%4,0)
 const {oval}=ink(c),w=scale*1.94
 oval(x,y,scale*.39,scale*.085,'#18333850')
 c.drawImage(art,x-w*.5,y-w-jump,w,w)
 partnerBadge(c,x+scale*.28,y-jump-scale*.9,rank(s,i),scale/29)
}
export function portrait(s:Adventure,i:number){
 const el=document.querySelector<HTMLCanvasElement>('#friendPortrait')!,c=hq(el,146,125)
 loop(el,t=>{
  c.fillStyle='#7ebbb4';c.fillRect(0,0,146,125)
  vistaDraw(c,Math.floor((pets[i].need-1)/10),0,0,146,125)
  const {oval,star,flower}=ink(c)
  oval(73,117,106,31,'#47624a');oval(73,113,106,29,'#bcda73')
  for(let j=0;j<8;j++)flower(10+j*18,102+Math.sin(j*4)*9,3+(j%2),'#fff4ac','#8d8538')
  petArt(c,s,i,73,112,82,t)
  for(let j=0;j<4;j++)star(j%2?121:18,27+j*18,4+Math.sin(t*3+j),'#fff7c1','#e2a043',4)
 },90)
}
export function picnicView(s:Adventure,m:Picnic,earned:boolean){
 const game=m.game,w=picnicWords[m.kind]
 if(m.won)return `<div class="picnicWin">${faces(m.pet)}<h3>${pets[m.pet].name}의 신나는 하루</h3>${heartRow(hearts(s))}<p>${earned?hearts(s)===5?'마음이 무럭무럭 자라 둘도 없는 벗이 됐어요!':hearts(s)===2?'단짝이 됐어요! 친구의 재주가 더 좋아졌어요.':'마음이 한 칸 자랐어요!':'함께 놀아서 즐거웠어요!'}</p>
 <div class="definition"><strong>${w.word}</strong><span>${w.meaning}</span></div></div>
 <div class="friendActions">${button('pets','다른 놀이','gold primary')}${button('picnic:'+m.kind,'한 번 더')}</div>`
 return `<div class="picnicTop"><b>${w.word}</b><span id="playTally">0 / ${game.goal}</span></div>
 <canvas id="picnicField" aria-label="${game.name}"></canvas>
 <p class="playTip">${game.tip}</p>
 <b id="playCue" aria-live="polite"></b>
 <div class="playButtons">${m.kind===2?['왼쪽','가운데','오른쪽'].map((txt,k)=>button('tryPlay:'+k,txt,k===1?'primary':'')).join(''):button('tryPlay',game.action,'gold primary')}</div>`
}
export function playScene(s:Adventure,m:Picnic){
 const el=document.querySelector<HTMLCanvasElement>('#picnicField')!,c=hq(el,360,156)
 const cue=document.getElementById('playCue')!,counter=document.getElementById('playTally')!
 const {oval,star,line,flower,rect,path,wash}=ink(c)
 let last=performance.now()
 const render=(ms:number)=>{
  if(!el.isConnected)return
  const dt=Math.min(.07,(ms-last)/1000);last=ms
  if(document.hidden){requestAnimationFrame(render);return}
  m.tick(dt)
  const t=m.calm?0:m.time,k=m.kind,n=m.score,anim=m.calm?0:m.motion/.45,hop=Math.sin(anim*Math.PI)
  const hint=m.hint>0?'괜찮아요. 다시 해 봐요!':!m.ready?'잘했어요!':k===2?['왼쪽 별!','가운데 별!','오른쪽 별!'][m.lane]:
   k===3?'꽃에 물을 보내요!':m.inside?k===0?'지금 뛰어요!':'살금살금, 지금이에요!':k===0?'통나무가 다가와요.':'나비가 보고 있어요.'
  if(cue.textContent!==hint)cue.textContent=hint
  cue.dataset.ready=String(m.ready&&m.inside)
  const counterText=n+' / '+m.game.goal
  if(counter.textContent!==counterText)counter.textContent=counterText
  c.fillStyle='#b6e6fc';c.fillRect(0,0,360,156);vistaDraw(c,[0,1,2,3][k],0,0,360,156)
  if(k===2)rect(0,0,360,156,0,'#0b215681')
  path('M0 103 Q70 80 198 103 T360 98 V156 H0Z',wash(92,156,'#cce786','#65ac69'),'#4c7a4e',1)
  for(let j=0;j<24;j++)flower(6+j*15,141+Math.cos(j*14)*9,j%3+2,j%2?'#fff8d3':'#ffd49f')
  if(k===0){
   const x=323-(anim>0?.63+(1-anim)*.48:m.cycle)*300
   rect(65,104,123,30,15,'#ffcc61c7','#fff6ba',2)
   rect(x-24,85,48,36,14,wash(85,121,'#edb06f','#915134'),'#54314b',2)
   for(let j=0;j<3;j++)line(x-19,91+j*10,x+10,91+j*10,'#613d37',1.8)
   oval(x+15,103,13,18,'#f5ca84','#704431',1.5);oval(x+15,103,6,11,'#d6985a','#a46944',1.1)
   petArt(c,s,m.pet,83,122,58,t,hop*53)
  }else if(k===1){
   const x=297,y=68+4*Math.sin(t*2)
   for(const d of [-1,1]){
    const dx=d*(16+4*Math.sin(7*t))
    oval(x+dx,y-8,13,17,'#ff9cb2','#853969',1.6,d*.6)
    oval(x+dx*.82,y+11,10,11,'#ffdc84','#853969',1.4)
    star(x+dx,y-11,6,'#fff1a3')
   }
   oval(x,y,12,12,'#fff1c3','#854b34',1.5)
   for(const d of [-1,1]){
    if(m.inside)line(x+4*d-2,y,x+4*d+2,y,'#55214c',1.9)
    else oval(x+4*d,y,1.9,3,'#55214c')
   }
   const px=52+(n-anim)*68
   for(let j=0;j<3;j++)oval(120+j*68,124,14,5,j<n?'#fffbb0':'#5b9867','#fff9c8',1)
   petArt(c,s,m.pet,px,124,65,t,hop*9)
  }else if(k===2){
   for(let j=0;j<3;j++){
    const x=60+120*j,bright=j===m.lane
    if(bright){oval(x,39,32,32,'#fff76746');oval(x,39,26,26,'#fff76780')}
    star(x,39,bright?21+2*Math.sin(5*t):12,bright?'#ffde60':'#7783ab',bright?'#fff5c3':'#afb4d9')
   }
   petArt(c,s,m.pet,60+120*m.lane,135,61,t,hop*11)
  }else{
   rect(0,104,360,52,0,wash(104,156,'#92e4e2','#3e95c7'))
   petArt(c,s,m.pet,128,132,69,t,hop*17)
   for(let d=0;d<6;d++){
    const x=213+52*(d%3),y=87+Math.floor(d/3)*46
    oval(x,y+4,23,10,'#56a664','#267362',1)
    if(n>d)flower(x,y,14,d%2?'#ffe091':'#ffc0d5','#9c5e60')
    else oval(x,y,6,5,'#9dc052','#216356',1.4)
   }
   for(let j=0;j<5;j++)oval(128,131,31+6*j+(1-anim)*18,6+3*j,'','#d5fcff',1)
   if(anim>0)for(let j=0;j<11;j++)oval(128+Math.cos(j*4)*(1-anim)*105,123-(65+j%4*8)*hop,3,5,'#bfffff','#438cb1',.6)
  }
  if(hop>0)for(let j=0;j<8;j++)star(j*49+6,6+((j*29)%100)-hop*7,hop*5,'#fff7ac','#c88822',4)
  requestAnimationFrame(render)
 }
 render(last)
}

// Each knot belongs to a worn position. Changing the item retains the chosen word.
export function clothPanel(s:Adventure,k:number,mode:boolean,msg:string,confirm:number){
 const {n,full}=pattern(s),a=attributes(s)
 const power=full<0?'같은 말을 세 곳에 묶으면 특별한 힘이 생겨요.':words[signs[full].no-1].word+' '+n[full]+'곳 · '+signs[full].full
 const slots=s.gear.map((id,i)=>{
  const mark=signs[s.ties?.[i]??-1]
  return button('placeTie:'+i,(id<0?picture(['sword','hat','body','boot','ring'][i]):itemArt(id))+'<b>'+kinds[i]+'</b><small style="color:'+(mark?.ink||'#d9e1f1')+'">'+(id<0?'비어 있음':mark?words[mark.no-1].word:'매듭 없음')+'</small>',k===i?'chosen':'',id<0?'disabled':choice(k===i))
 }).join('')
 const header=`<div class="threadHero"><canvas id="woven" aria-label="지금 내 모습"></canvas><div><strong>${level(s)}단계 · 내 옷차림</strong>
 <small>공격 ${a.atk}　방어 ${a.def}　체력 ${a.hp}</small><small>빠르기 ${a.speed}　재주 ${Math.round(a.special*100)}%</small>
 </div></div>`
 const switcher=`<div class="friendActions">${button('ties','낱말 매듭',mode?'':'chosen',choice(!mode))}${button('wardrobe','기억한 차림',mode?'chosen':'',choice(mode))}</div>`
 const sets=[0,1].map(j=>{
  const o=s.outfits?.[j],has=validOutfit(s,o)
  const trial=has?{...s,gear:o.gear,ties:o.ties}:s
  const p=attributes(trial)
  const knots=pattern(trial).n.map((count,i)=>count?'<b style="color:'+signs[i].ink+'">'+words[signs[i].no-1].word+' '+count+'곳</b>':'').filter(Boolean).join(' · ')
  const looks=has?o.gear.map((v,i)=>v>=0?'<span title="'+items[v].name+'">'+itemArt(v)+'</span>':'<small>'+kinds[i]+'</small>').join(''):''
  return `<div class="memoryRow"><div class="memoryName"><b>${j?'두 번째 차림':'첫 번째 차림'}</b>
   ${has?'<small>공격 '+p.atk+' · 체력 '+p.hp+' · 빠르기 '+p.speed+'</small>':'<small>아직 기억한 차림이 없어요.</small>'}</div>
   ${has?'<div class="wornItems">'+looks+'</div><div class="savedTies">'+(knots||'매듭 없음')+'</div>':''}
   <div class="friendActions">${confirm===j?button('writeLook:'+j,'바꿔 기억하기','gold')+button('wardrobe','그대로 두기'):
    (has?button('equipLook:'+j,'이대로 입기','gold'):'')+button('saveLook:'+j,has?'다시 기억하기':'지금 차림 기억하기',has?'':'green')}</div></div>`
 }).join('')
 const options=signs.map((v,i)=>{
  const tied=s.ties?.[k]===i
  return button('bind:'+i,picture(v.icon)+`<span><b style="color:${v.ink}">${words[v.no-1].word}</b> · ${v.gift}<small>세 곳부터 ${v.full}</small></span><em>${tied?'✓ ':''}${n[i]>=3?n[i]+'곳':n[i]+'/3'}</em>`,tied?'chosen':'',s.gear[k]<0?'disabled':choice(tied))
 }).join('')
 return switcher+header+(mode?`<div class="threadMessage" role="status">${msg||'장비 다섯 곳과 매듭을 함께 기억해요.'}</div>${sets}`:
 `<div class="tieSlots">${slots}</div>
 <div class="knotTitle"><b>${items[s.gear[k]]?.name||'먼저 장비를 입어요'}</b>${button('bind:-1','풀기','',s.gear[k]>=0&&signs[s.ties?.[k]??-1]?'':'disabled')}</div>
 <div class="tieOptions">${options}</div>
 <div class="threadMessage" role="status">${msg||'장비를 고른 뒤 묶을 말을 눌러요. 금화는 들지 않아요.'}</div>
 <div class="knotPower ${full>=0?'awake':''}">${power}</div>`)+`<div class="friendFooter">${button('bag','봇짐으로')}</div>`
}
export function woven(s:Adventure){
 const el=document.getElementById('woven') as HTMLCanvasElement,c=hq(el,140,100)
 const {oval,star}=ink(c),{full}=pattern(s)
 const tint=signs[full]?.ink||'#fff1b7'
 loop(el,t=>{
  c.fillStyle='#1e535e';c.fillRect(0,0,140,100);vistaDraw(c,Math.floor(s.zone/5),0,0,140,100)
  oval(70,94,75,17,'#2c4e52bb');oval(70,92,44,8,tint,'#4a365c',.8)
  c.drawImage(character('hero',s.job,t%6>5.8?4:t%3>1.5?11:0,0,[...s.gear,s.garden?.outfit||0,Math.floor(level(s)/10),full+1]),22,-1,96,96)
  if(full>=0)for(let i=0;i<7;i++)star(70+Math.cos(i*6.28/7+t*.7)*55,55+Math.sin(i*6.28/7+t*.7)*34,4,tint,'#704247',4)
 },100)
}
