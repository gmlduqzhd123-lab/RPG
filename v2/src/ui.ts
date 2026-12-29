import {formRevision} from './forms'
import {edition,version,priorURL,releases} from './edition'
import {Village} from './villageView'
import {life,letters as mailPending,people as neighbors} from './life'
import {favor,shortcuts as fastWords} from './voice'
import {orchard,spellIcon} from './voiceArt'
import {repertoire,treeBody} from './voiceView'
import {GiantFight,giantBody} from './giant'
import {spells,hint as returnHint,voices,fruit,titles,laurel,beacon,stageGift} from './voice'
import {TownView} from './townView'
import {siteName,townOf} from './town'
import {availableDen,dens,enterDen,hasPrize,pinPrize,prizeCount} from './hollow'
import {chart,paintChart,cabinet,shinePrize,insideDen,TrailWalk} from './hollowView'
import {Picnic,awake,hearts,befriend,accompany,picnics,signs,rememberOutfit,pattern} from './companions'
import {companyPanel,clothPanel,woven,portrait,picnicView,playScene} from './companyView'
import {changeSounds,currentSong,hasSound,listenWord,profiles,scales,soundScene,updateVolume,volumes,type Channel} from './sound'
import {screenButton,watchScreen,panorama,wide} from './display'
import {combatLabels,jumpLabel,actionLabel} from './bindings'
import {gardenView,Yard,stroll} from './yard'
import {itemArt,wardrobe,dress,victory} from './wardrobe'
import {Adventure} from './game'
import {copied,damaged} from './storage'
import {atlas,pins,calm,drawMemory} from './landscape'
import {region,garden,meet,useWord,seed,plant,chapters,gifts,cleared,title,honours,count,list} from './bloom'
import {populate} from './arrows'
import {sail,seals,letters} from './tide'
import {areas,tasks,words,storySize,jobs,npcNames,greetings,pets,items,symbols,mobs,tiers,tierColors,kinds,catalog,topics,story,cues} from './data'
import {Expedition,setTie,recall,attributes,earn,wear,experience,newWinter,newFestival,newDive,newVoyage,newFlight,limit,createSave,buy,best,level,learn} from './game'
import {slots,settings,save,storing,playFX} from './storage'
import {picture,character} from './actors'
import {hq} from './ink'
import {Painter} from './paint'
import {Point,W,H,dist,worlds,rand,home} from './world'
import {StarSwim} from './swim'
import {winterTitle,sledPaint} from './frost'
import {Ride} from './ride'
import {newTrack} from './coast'
import {slopes,winterWords,blossoms,tales,sceneIndex} from './winter'
import {Board} from './board'
import {fresh} from './match'
import {stalls,tokens,lines,markColors,actors,match} from './folk'
import {deep,raceTime,waveNames} from './deep'
import {Weaving,kite} from './loom'
import {Loom,windWords} from './wind'
import {newCanvas} from './terrain'
export const $=(id:string)=>document.getElementById(id)!
const sheet=$('sheet'),hud=$('hud'),toast=$('toast')
const btn=(cmd:string,title:string,cls='',opts='')=>`<button type="button" data-action="${cmd}" class="${cls}" ${opts}>${title}</button>`
const icon=(name:string)=>picture(name)
const square=(cmd:string,im:string,label:string)=>btn(cmd,icon(im),'square',`aria-label="${label}" title="${label}"`)
const art=(key:string,n:number)=>picture(key,n,'face')
const flowerPath=(q:number)=>'<div class="petals">'+blossoms.map((name,i)=>'<i class="'+(q>=51+i?'bloom':'')+'" title="'+name+'">'+(q>=51+i?'✿':i+1)+'</i>').join('')+'</div>'
const lanterns=(q:number)=>'<div class="lights">'+Array.from({length:10},(_,j)=>'<i class="'+(q>=j+41?'on':'')+'">'+(j+1)+'</i>').join('')+'</div>'
const threadBar=(q:number)=>`<div class="fiveThreads">${['바람','울림','봄빛','거울','구름'].map((t,i)=>'<b class="'+(q>=[21,24,26,28,30][i]?'won':'faint')+'">'+t+'</b>').join('')}</div>`
const pad=(n:number)=>String(n).padStart(2,'0')
const escape=(s:string)=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const audible=()=>settings.audio&&volumes().master>0
const soundKey=(cls:string)=>btn('sound',icon(audible()?'on':'off'),cls+' soundKey',
 `aria-label="모든 소리 ${audible()?'끄기':'켜기'}" title="모든 소리 ${audible()?'끄기':'켜기'}" aria-pressed="${audible()}"`)
const mixLabels=['전체 소리','배경 음악','효과음','주변 소리','낱말 소리']
const selectedMix=(i:number)=>audible()&&scales.every(k=>profiles[i][k]===volumes()[k])
function musicPanel(){
 const on=audible(),v=volumes()
 const toggler=btn('sound',icon(on?'on':'off')+(on?' 모두 끄기':' 소리 켜기'),on?'quietButton':'gold',`aria-pressed="${on}"`)
 return card('bell','소리 설정',`<div class="musicHead">
  <div class="musicPicture">${art('bird',0)}<i></i><i></i><i></i></div>
  <div><small id="soundState">${!on?'소리가 꺼져 있어요':!v.music?'배경 음악 꺼짐':'지금 듣는 곡'}</small><strong>${currentSong()}</strong></div>${toggler}</div>
  <div class="listening">
   ${['수업용','모험용'].map((v,i)=>btn('profile:'+i,icon(i?'sword':'book')+'<span>'+v+'<small>'+(i?'힘찬 전투와 풍경':'낱말을 또렷하게')+'</small></span>','',`aria-pressed="${selectedMix(i)}"`)).join('')}
  </div>
  <div class="volumeRows">${scales.map((k,i)=>`<div class="volumeRow"><label for="vol-${k}">${icon(['on','bell','sword','flower','book'][i])}${mixLabels[i]}</label><input id="vol-${k}" data-volume="${k}" type="range" min="0" max="100" step="1" style="--fill:${v[k]}%" value="${v[k]}"><output for="vol-${k}">${v[k]}</output></div>`).join('')}</div>
  <div class="soundSamples"><small>미리 듣기</small>${['뛰기','새소리','첨벙첨벙'].map((label,i)=>btn('sample:'+i,label,'',on&&v[(['fx','nature','word'] as const)[i]]?'':'disabled')).join('')}</div>
  <p class="caption soundHint">소리를 꺼도 모든 임무를 할 수 있어요. 소리 크기는 이 기기에 저장돼요.</p>
  ${btn('close','돌아가기','gold soundDone')}`)
}
function refreshVolume(){
 const on=audible(),v=volumes()
 const b=sheet.querySelector<HTMLButtonElement>('[data-action="sound"]')!
 if(!b)return
 b.className=on?'quietButton':'gold'
 b.innerHTML=icon(on?'on':'off')+(on?' 모두 끄기':' 소리 켜기')
 b.setAttribute('aria-pressed',String(on))
 $('soundState').textContent=!on?'소리가 꺼져 있어요':!v.music?'배경 음악 꺼짐':'지금 듣는 곡'
 for(let i=0;i<2;i++)sheet.querySelector('[data-action="profile:'+i+'"]')!.setAttribute('aria-pressed',String(selectedMix(i)))
 for(const [i,k] of (['fx','nature','word'] as const).entries())sheet.querySelector<HTMLButtonElement>('[data-action="sample:'+i+'"]')!.disabled=!on||!v[k]
 for(const k of scales){
  const input=$('vol-'+k) as HTMLInputElement
  input.value=String(v[k]);input.style.setProperty('--fill',v[k]+'%')
  input.nextElementSibling!.textContent=String(v[k])
 }
}
const header=()=>`<div class="sys">${location.protocol==='file:'?'':'<button type="button" class="share" data-ys-install aria-label="기기에 설치">설치</button>'}<button type="button" class="share" data-qr aria-label="접속 그림 열기">접속 그림</button>${soundKey('square')}${screenButton('square')}${square('help','help','놀이 방법')}</div>`
const card=(im:string,title:string,body:string,back='close',wide=false)=>`<section role="dialog" aria-modal="true" class="window ${wide?'wide':''}" aria-label="${title}"><div class="top">${icon(im)}<h2>${title}</h2>${back?square(back,'close','닫기'):''}</div><div class="content">${body}</div></section>`
const stat=(a:number,b:number,cls='')=>`<span class="bar ${cls}"><i style="width:${Math.min(100,a/b*100)}%"></i></span>`
const elem=(id:string,html:string)=>{const el=$(id);if(el&&el.dataset.current!==html){el.dataset.current=html;el.innerHTML=html}}
const routeNames=['첫째','둘째','셋째','넷째','다섯째','여섯째']
const chapterActions=['start','shore','sky','sea','festival','winter']
const ordered=()=>slots.map((s,i)=>s?i:-1).filter(i=>i>=0).sort((i,j)=>(slots[j]?.lastSaved||0)-(slots[i]?.lastSaved||0))
function preferences(){
 document.body.classList.toggle('calm',calm())
 document.body.classList.toggle('large',!!settings.large)
 document.body.classList.toggle('hideKeys',!!settings.hideKeys)
}
function landing(){
 preferences()
 const id=ordered()[0],s=slots[id],area=s?Math.floor(s.zone/5):0
 sheet.className='kingdom'
 populate(sheet,`<canvas id="kingdom" aria-hidden="true"></canvas>
 <div class="mist"></div>
 ${header()}
 <div class="edition">${icon('star')} 우리말 원정대 ${version(edition)}</div>
 <div class="front">
 <div class="royal"><h1 id="gametitle">우리말 <b>원정대</b></h1>
 <div class="legend"><i></i>${icon('spark')}${releases[edition-43]}${icon('spark')}<i></i></div></div>
 <div class="door">
 ${s?btn('resumeSlot:'+id,`${art('hero',s.job)}<span>이어서 모험하기<small>${jobs[s.job].name} ${level(s)}단계 · ${areas[s.zone]}</small></span>${icon('arrow')}`,'gold primary'):btn('new',icon('sword')+'새로운 모험'+icon('arrow'),'gold primary')}
 <div class="twin">${s?btn('new',icon('sword')+'새로운 모험'):''}${btn('pickLand',icon('map')+'마당 고르기')}${s?'':btn('records',icon('book')+'모험 기록')}</div>
 ${s?btn('records',icon('book')+'나의 모험 기록 · '+ordered().length,'plain'):''}
 <p class="welcome">${damaged?'일부 기록을 읽지 못했어요. 이전 판의 기록은 그대로예요.':copied?'이전 모험 '+copied+'개를 복사했어요. 이제 따로 저장해요.':s?'다시 반가워요, '+title(s)+'!':'모리와 함께 여섯 마당을 누비며 우리말을 만나요.'}</p>
 </div></div>
 <div class="placard">${icon('pin')}${chapters[area]}</div>
 ${btn('prior',version(edition-1)+'판 열기','prior')}
 <p class="credit">© 2026 엽쌤 · 모든 권리 보유 · <a href="https://gmlduqzhd123-lab.github.io/YScode/">다른 작품 보기 →</a></p>`,'home')

}
function kingdomMap(s?:Adventure){
 const plot=s&&garden(s)
 return `<div class="atlas"><canvas id="atlas" aria-hidden="true"></canvas>${pins.map(([x,y],i)=>{
 const here=s&&Math.floor(s.zone/5)===i,locked=s&&!s.visited.some(z=>Math.floor(z/5)===i)
 const status=here?'여기':locked?'안개':s&&cleared(s,i)===10?'완료':''
 return btn((s?'land:':'visit:')+i,(status?'<small>'+status+'</small>':'')+chapters[i],here?'here':'',`style="left:${x}%;top:${y+6}%"`)
 +(!s||locked||plot!.treasures.includes(i)?'':btn('hidden:'+i,icon('spark'),'secret',`style="left:${x+10}%;top:${y-12}%" aria-label="${chapters[i]}의 반짝임"`))
 }).join('')}</div>`
}
function chooseStart(area:number){
 const id=area*3+settings.selected,s=slots[id]
 return card('sword',chapters[area],`<h3>함께할 모험가를 골라요</h3>
 <div class="jobs">${jobs.map((j,k)=>btn('pick:'+k,`<span class="avatar" style="background-position:${k*50}% center"><span class="picked">${icon('check')}</span></span><strong style="color:${j.hex}">${j.name}</strong><span class="trait">${j.style}</span>`,'role',`aria-pressed="${k===settings.selected}"`)).join('')}</div>
 <p class="caption">${jobs[settings.selected].ability} · ${jobs[settings.selected].tip}</p>
 ${s?'<p>'+areas[s.zone]+' · '+level(s)+'단계까지 모험했어요.</p>':'<p class="caption">'+(area?area*10+'단계에서 시작해요.':'첫걸음을 내디뎌요.')+' 이 기기에 따로 저장해요.</p>'}
 <div class="actions">${btn(chapterActions[area],s?'이 모험 이어가기':'모험 떠나기','gold')}${s?btn('another','새 기록으로 시작') : btn('pickLand','마당 바꾸기')}</div>`,'close',true)
}
function records(){
 const ids=ordered()
 return card('book','나의 모험 기록',`<p class="caption">최근 모험부터 보여 드려요. 이 기기에 따로 저장해요.</p>
 <div class="archives">${ids.map(i=>{
  const s=slots[i]!,d=new Date(s.lastSaved)
  return btn('resumeSlot:'+i,`${art('hero',s.job)}<span>${jobs[s.job].name} ${level(s)}단계 · ${areas[s.zone]}<small>${routeNames[region(s)]} 마당 출발 · ${s.q-region(s)*10}개 완료 · ${d.getMonth()+1}월 ${d.getDate()}일 ${pad(d.getHours())}시 ${pad(d.getMinutes())}분</small></span>${icon('arrow')}`)
 }).join('')||'<p>첫 모험을 떠나면 여기에 발자취가 남아요.</p>'}</div>
 <div class="actions">${btn('new','새로운 모험',ids.length?'':'gold')}${btn('close','돌아가기')}</div>`,'close',true)
}
function worldPanel(s:Adventure,i:number,note:string){
 const known=areas.map((_,j)=>j).filter(v=>Math.floor(v/5)===i&&s.visited.includes(v))
 return card('map','왕국 지도',`${kingdomMap(s)}
 <div class="maprow"><b>${chapters[i]}</b><span>${cleared(s,i)} / 10</span>
 ${btn('guide','임무 길찾기','gold')}</div>
 <div class="landings">${areas.slice(i*5,i*5+5).map((v,k)=>btn('go:'+(i*5+k),v+(i*5+k===s.zone?' · 여기':''),i*5+k===s.zone?'chosen':'',known.includes(i*5+k)?'':'disabled')).join('')}</div>
 <div class="mapHunt">${btn('town','나의 마을','townLink')}${btn('hunt',icon('spark')+' 보물 찾기 '+prizeCount(s)+'/7','huntLink')}${known.length?btn('den:'+i,dens[i].name+' 걷기'):''}</div>
 <p class="caption">${note||(!known.length?'앞선 모험을 마치면 안개가 걷혀요.':'다녀온 곳으로 떠나거나 숨은 반짝임을 찾아보세요.')}</p>`,'close',true)
}

const shortcuts=[['bag','bag','봇짐'],['book','book','낱말'],['pets','paw','친구'],['garden','flower','정원'],['quest','bell','임무']]
function guideText(){
 const a=combatLabels(settings.classic)
 return '<b>방향 글쇠</b> 이동　<b>'+a[0]+'</b> 공격　<b>'+actionLabel(settings.classic)+'</b> 행동　<b>'+jumpLabel(settings.classic)+'</b> 뛰기　<b>ㅎ</b> 전체 화면'
}
function controls(g:Expedition){
 const s=g.s,one=shortcuts[settings.shortcut??3]||shortcuts[3]
 const picks=[one[0]==='bag'?shortcuts[3]:shortcuts[0],one,['menu','menu','차림표']]
 const nav=picks.map(([a,b,c],j)=>btn(a,icon(b)+'<span>'+c+'</span><kbd>'+[6,7,9][j]+'</kbd>'+(a==='bag'?'<i id="newGear" hidden>새</i>':''),'quickKey','aria-label="'+c+' 열기"')).join('')
 return `<div class="fieldTop">
  <div class="crest enamel">${art('hero',s.job)}<div class="readout"><div id="level"></div><div id="vitals" aria-label="체력"></div><div id="xp" aria-label="경험치"></div></div></div>
  <div class="waypoint enamel"><div id="objective"></div>${btn('guide','길찾기','gold routeKey','id="guide"')}</div>
  <div class="fieldNav">${nav}</div>
  ${btn('map','<canvas width="150" height="100" id="map"></canvas>'+icon('map')+'<span id="place"></span>','chart enamel','aria-label="왕국 지도 열기"')}
 </div>
 <div class="fieldOptions"><div class="incant">
  ${btn('speak','','castWord','id="callWord"') }
  ${btn('voices','고르기<kbd>ㅅ</kbd>','pickWord','aria-label="말재주 고르기"')}
 </div>${btn('town','<span>마을</span><i id="letterDot"></i>','villageGo enamel townLink','aria-label="마을 걷기"')}<div id="where"></div>${btn('trim','간단히','trimKey enamel','id="trim"')}${soundKey('enamel')}${screenButton('enamel')}</div>
 <div id="fastSpells"></div>
 ${btn('turnHome','↺ 바로 보기','enamel','id="turnHome" hidden')}
 <div id="firstSteps" hidden></div>
 <div class="movePad" id="movePad">
  <div class="wheel" id="joy" aria-label="이동 손잡이"><div id="thumb"></div></div>
  <div class="directions" role="group" aria-label="방향 단추">${['위','왼쪽','오른쪽','아래'].map((name,i)=>'<button type="button" class="stepKey" data-dir="'+i+'" aria-label="'+name+'로 걷기"><i></i></button>').join('')}</div>
 </div>
 <div class="keyGuide">${guideText()}</div>
 <div class="fieldActions">
  <div class="combatTop">${btn('auto','자동 공격','autoKey enamel','id="auto"') }${btn('drawSword',icon('sword')+' 전투','enamel armKey','id="arm"')}</div>
  <div class="moveSet">
   ${btn('leap','<i></i><span id="jumpName">뛰기</span><kbd>'+jumpLabel(settings.classic)+'</kbd>','moveKey liftKey','id="jumpKey" aria-label="뛰기"')}
   ${[3,2,4,1,0].map(i=>{
    const ic=['sword',['shield','star','flower'][s.job],'bolt','bell','pot'][i],l=['공격',g.job.ability,'구르기','소리 종','간식'][i]
    return btn('attack:'+i,icon(ic)+'<span class="waitTime" id="cd'+i+'"></span><span>'+l+'</span>'+'<kbd>'+combatLabels(settings.classic)[i]+'</kbd>','moveKey move'+i,'id="skill'+i+'" aria-label="'+l+'"')
   }).join('')}
  </div>
 </div>
 ${btn('act','대화','actKey gold','id="act"')}
 <div id="boss" aria-live="polite"></div>`
}
export class Client{
 g!:Expedition
 painter!:Painter
 ride?:Ride
 board?:Board
 swims?:StarSwim
 swimGold=0
 loom?:Weaving
 ready=false
 folded=false
 rival=-1
 yard?:Yard
 village?:Village
 fromTree=false
 treeAtHome=false
 town?:TownView
 stone?:GiantFight
 walk?:TrailWalk
 private discovered=-1
 picnic?:Picnic
 petPrize=false
 tieSlot=0
 confirmSet=-1
 plot=0
 focusItem=-1
 fromYard=false
 activeSlot=0
 started=false
 view='home'
 index=0
 tab=0
 page=0
 review=-1
 fromBook=false
 answer:string|null=null
 order:string[]=[]
 note=''
 toastTimer=0
 refreshAt=0
 isPaused=false
 training=-1
 get wide(){return wide()}
 toggleScreen=watchScreen(()=>{
  this.clearInput()
  if(this.view==='field')this.drawHUD()
 })
 press(command:string){
  const el=document.querySelector<HTMLElement>('#hud [data-action="'+command+'"]')
  if(!el)return
  el.classList.remove('tapped')
  void el.offsetWidth
  el.classList.add('tapped')
  setTimeout(()=>el.classList.remove('tapped'),180)
 }
 coach(){
  const el=$('firstSteps')
  if(this.training<0||this.g.following||this.s.q===0&&this.g.adjacent()?.n===0&&this.g.adjacent()?.kind==='npc'){el.hidden=true;return}
  if(this.g.moving)this.training|=1
  if(this.g.leap.up)this.training|=2
  if(this.training===15){
   this.training=-1;el.hidden=true;this.toast('첫걸음 연습 끝! 이제 마음껏 모험해요.');return
  }
  const keys=['방향',jumpLabel(settings.classic),combatLabels(settings.classic)[0],actionLabel(settings.classic)]
  const tips=['화살표를 따라 걸어 봐요','살짝 뛰어 봐요','공격을 꾹 눌러 봐요',this.g.adjacent()?'금빛 단추를 눌러 봐요':'화살표를 따라 친구에게 가요']
  const next=keys.findIndex((_,i)=>(this.training&(1<<i))===0)
  const progress=keys.filter((_,i)=>this.training&(1<<i)).length
  el.hidden=false
  elem('firstSteps','<b>첫걸음 '+(progress+1)+'/4</b><span><kbd>'+keys[next]+'</kbd>'+tips[next]+'</span>'+btn('endDrill','×','','aria-label="연습 그만하기"'))
 }
 soundBack='menu'
 clearInput=()=>{}
 constructor(){
  preferences()
  sheet.addEventListener('input',e=>{
   const el=e.target
   if(!(el instanceof HTMLInputElement)||!el.dataset.volume)return
   const k=el.dataset.volume as Channel
   if(this.view!=='audio'||!scales.includes(k))return
   updateVolume(k,el.valueAsNumber)
   refreshVolume()
  })
  sheet.addEventListener('change',e=>{
   if(e.target instanceof HTMLInputElement&&e.target.dataset.volume&&this.view==='audio')this.save()
  })
  sheet.addEventListener('click',e=>this.command(e))
  hud.addEventListener('click',e=>this.command(e))
  sheet.addEventListener('pointerdown',()=>{toast.className=''})
  const last=slots[settings.last]
  const reload=(performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming)?.type==='reload'
  if(reload&&last&&settings.open)this.handle('resumeSlot',settings.last)
  else this.home()
 }
 get s(){return this.g.s}
 home(){
  if(this.started&&this.g.landing)Object.assign(this.s,this.g.safeGround)
  this.training=-1
  this.clearInput();this.started=false;this.view='home';hud.hidden=true
  if(this.g)this.g.stopped=true
  settings.open=false;toast.className='';sheet.hidden=false
  landing()
 }
 start(shore=false,sky=false,sea=false,festival=false,winter=false,slot=-1){
  settings.shore=shore;settings.sky=sky;settings.sea=sea;settings.festival=festival;settings.winter=winter
  const id=this.activeSlot=slot>=0?slot:settings.selected+(winter?15:festival?12:sea?9:sky?6:shore?3:0)
  this.yard=undefined;this.plot=0;this.focusItem=-1;this.fromYard=false
  this.folded=false;this.ready=false;this.rival=-1;settings.last=id
  const beginner=!slots[id]&&!settings.practised&&!winter&&!festival&&!sea&&!sky&&!shore
  this.training=beginner?0:-1
  if(beginner)settings.practised=true
  slots[id]??=winter?newWinter(settings.selected):festival?newFestival(settings.selected):sea?newDive(settings.selected):sky?newFlight(settings.selected):shore?newVoyage(settings.selected):createSave(settings.selected)
  const s=slots[id]!
  this.earned=0;this.volume=0;this.topic=-1;this.term="";this.bookPage=0
  this.g=new Expedition(s,this.event)
  this.painter?.dispose()
  this.painter=new Painter(this.g)
  settings.open=true;this.started=true
  hud.innerHTML=controls(this.g)
  this.resume();this.save()
  if(s.hunt?.active!==undefined&&s.phase==='field'){this.handle('den',s.hunt.active);return}
  if(s.town?.here&&s.phase==='field'){this.show(!s.life||s.life.edit?'town':'village');return}
  if(!beginner&&s.phase==='field'&&s.q===0)this.toast('고양이를 누르거나 길찾기를 눌러 봐요!')
  if(s.phase==='field'&&s.q===10)this.toast(s.zone<5?'새 길이 열렸어요. 길찾기로 달여울 나루에 가요!':s.done.length?'노란 느낌표를 따라 배를 띄워요.':'달빛이 사라졌어요! 나루의 봇짐을 눌러요.')
  if(s.phase==='field'&&s.q===20)this.toast(s.zone<10?'길찾기를 누르면 연을 타고 바람꽃 나루로 떠나요!':'하늘이 찢어졌어요! 노란 느낌표를 따라가요.')
  if(s.phase==='field'&&s.q===30)this.toast(s.zone<15?'길찾기로 무지개를 따라 조개 포구에 가요!':'반짝이는 말방울 가까이로 헤엄쳐 가요!')
  if(s.phase==='field'&&s.q===40)this.toast(s.zone<20?'길찾기를 누르면 무지개를 건너 장터로 떠나요.':'제기를 차서 첫 불을 밝혀요. 길찾기를 눌러요!')
  if(s.phase==='field'&&s.q===50)this.toast(s.zone<25?'길찾기로 첫눈 마을에 가요.':'잠든 용을 깨워야 봄이 와요. 길찾기로 썰매를 타요!')
  if(s.phase==='sled')this.openRide(s.q-50)
  else if(s.phase==='fair')this.openStall(s.q-40)
  else if(s.phase==='scene')this.scene()
  else if(s.phase==='word')this.quiz()
  else if(s.phase==='prize')this.show('prize')
  else if(s.phase==='ending')this.show('ending')
 }
 resume(){
  this.village=undefined;this.treeAtHome=false;this.fromTree=false
  this.stone=undefined
  if(!this.started){this.home();return}
  this.board?.stop();this.swims?.stop();this.ride?.stop()
  this.clearInput();sheet.hidden=true;sheet.dataset.page='';sheet.innerHTML='';hud.hidden=false;this.view='field'
  this.g.stopped=false
  const toggle=hud.querySelector('.soundKey')
  if(toggle&&toggle.getAttribute('aria-pressed')!==String(audible()))toggle.outerHTML=soundKey('enamel')
  this.drawHUD()
 }
 save(){
  if(this.started)this.s.lastSaved=Date.now()
  save(this.started?this.g.landing:undefined)
 }
 toast(m:string){
  toast.textContent=m;toast.className='vis'
  window.clearTimeout(this.toastTimer)
  this.toastTimer=window.setTimeout(()=>toast.className='',3200)
 }
 event=(event:string,msg?:string,n=0)=>{
  if(event==='fx'){if(msg)playFX(msg);return}
  if(event==='listen'){listenWord(n);return}
  if(event==='ending')playFX('chapter')
  if(event==='rest')playFX('rest')
  if(event==='save'){this.save();return}
  if(event==='zone'){
   const area=Math.floor(this.s.zone/5)
   if(hud.dataset.ch!==String(area)&&this.s.phase==='field'&&!calm()){
    const banner=document.createElement('div')
    banner.className='crossing'
    banner.innerHTML=picture(['cat','otter','squirrel','hatchling','cub','owlet'][area],0,'face')+'<span>'+['고향으로 돌아와요','나룻배가 떠나요','바람을 타고 날아요','바닷속으로 풍덩!','장터의 불빛을 따라','눈꽃이 흩날려요'][area]+'<b>'+chapters[area]+'</b></span>'
    hud.append(banner);setTimeout(()=>banner.remove(),1550)
   }
   const place=$('place');if(place){place.classList.remove('arrive');void place.offsetWidth;place.classList.add('arrive')}
   this.rival=-1;this.ready=false;this.folded=false;this.toast(msg!);this.drawHUD();return}
  if(event==='wave'){
   this.toast(msg!)
   window.clearTimeout(this.toastTimer)
   this.toastTimer=window.setTimeout(()=>toast.className='',5800)
   return
  }
  if(event==='message'){this.toast(msg!);return}
  if(['swing','hurt','ping'].includes(event)){playFX(event);return}
  if(event==='hollow'){this.handle(hasPrize(this.s,n)?'relic':'den',n);return}
  if(event==='loot'){this.toast(msg!+' · 마을 재료도 얻었어요! 다시 열면 숨은 길이 나와요.');playFX('chest');return}
  if(event==='prize'){this.training=-1;this.earned=0;this.show('prize');return}
  if(event==='field'){this.resume();this.toast(this.g.task.intro);return}
  if(event==='sled'){this.openRide(this.s.q-50);return}
  if(event==='fair'){this.openStall(this.s.q-40);return}
  if(event==='scene'){this.scene();return}
  if(event==='continue'){this.resume();this.toast(msg!);return}
  if(event==='word'){
   if(this.s.q===0&&this.training!==15)this.training=-1
   this.quiz();return
  }
  if(event==='lesson'){this.handle('lesson',n);return}
  this.show(event,n)
 }
 private faceRevision=-1
 drawHUD(){
  if(!this.started)return
  const s=this.s,g=this.g,q=g.task
  if(this.faceRevision!==formRevision){
   this.faceRevision=formRevision
   const avatar=hud.querySelector('.crest .face')
   if(avatar)avatar.outerHTML=art('hero',s.job)
  }
  const lv=level(s),a=g.a
  const danger=g.inSea||g.monsters.some(m=>m.hp>0&&dist(m,s)<218)||s.hp<a.hp&&s.zone%5!==0
  if(!danger)this.folded=false
  const combat=this.ready||danger&&!this.folded
  this.coach()
  const space=this.painter.space
  $('turnHome').hidden=!space.active||Math.abs(space.angle)<.013&&Math.abs(space.scale-1)<.013
  const compact=!!settings.trim||panorama()
  hud.classList.toggle('trim',compact)
  hud.classList.toggle('roomy',!!settings.roomy)
  hud.classList.toggle('arrows',!!settings.arrows)
  hud.classList.toggle('low',s.hp<=a.hp*.3)
  hud.classList.toggle('quiet',!combat);hud.classList.toggle('mirrored',!!settings.side)
  hud.dataset.ch=String(Math.floor(s.zone/5))
  $('newGear').hidden=!s.unread?.some(id=>s.inventory[id])
  $('arm').setAttribute('aria-expanded',String(combat))
  elem('arm',icon(combat?'close':'sword')+(combat?'접기':'전투'))
  $('trim').setAttribute('aria-pressed',String(compact))
  elem('trim','<i></i>'+(compact?'펼치기':'간단히'))
  $('auto').setAttribute('aria-pressed',String(!!s.auto))
  $('guide').classList.toggle('tracking',g.following)
  $('guide').setAttribute('aria-pressed',String(!!g.following))
  elem('level',`<strong><i>${g.job.name}</i> <b>${lv}단계</b></strong><span>${icon('coin')} ${s.gold}</span>`)
  elem('vitals',`${stat(s.hp,a.hp,'health')}<b>${Math.ceil(s.hp)} / ${a.hp}</b>`)
  elem('xp',`${stat((lv===limit(s))?100:s.xp%100,100,'xp')}<small>${(lv===limit(s))?'최고':s.xp%100+'%'}</small>`)
  elem('place',areas[s.zone])
  $('letterDot').hidden=!mailPending(s).length
  const rapid=fastWords(s).join()
  if($('fastSpells').dataset.recent!==rapid){
   $('fastSpells').dataset.recent=rapid
   elem('fastSpells',fastWords(s).map((a,i)=>btn('quickWord:'+i,spellIcon(a)+'<kbd>'+['ㅋ','ㅌ','ㅊ'][i]+'</kbd>','','aria-label="'+spells[a].name+'" title="'+spells[a].name+' · '+spells[a].line+'"')).join(''))
  }
  const pick=g.suggested,power=spells[pick],cd=Math.ceil(g.voice.wait)
  $('callWord').setAttribute('aria-disabled',String(cd>0))
  elem('callWord',spellIcon(pick)+'<span><b>'+power.name+(cd?'<i>'+cd+'초</i>':'')+'</b><small>'+(cd?'다시 쓰기 '+cd+'초':power.line)+'</small></span><kbd>ㄱ</kbd>')
  $('callWord').title=power.say
  elem('where',s.q>=50?btn('breeze',icon('spark')+(g.surgeWait>0?'낱말 불씨 · '+Math.ceil(g.surgeWait)+'초':'낱말 불씨'),'power frame winterStart',g.surgeWait>0?'disabled':''):s.q>=40?btn('breeze',icon('spark')+(g.surgeTime>0?'바람을 타요 · '+Math.ceil(g.surgeTime)+'초':g.surgeWait>0?'낱말 부채 · '+Math.ceil(g.surgeWait)+'초':'낱말 부채'),'power frame feastStart',g.surgeWait>0?'disabled':''):s.q>=30?btn('surge',icon('spark')+(g.surgeTime>0?'파도 되치기 · '+Math.ceil(g.surgeTime)+'초':g.surgeWait>0?'낱말 파도 · '+Math.ceil(g.surgeWait)+'초':'낱말 파도'),'power frame seaStart',g.surgeWait>0?'disabled':''):s.q>=20?btn('kite',icon('star')+(g.kiteTime>0?'낱말 연 · '+Math.ceil(g.kiteTime)+'초':'낱말 연 날리기'),'power frame kitePower',g.kiteTime>0?'disabled':''):s.q>=10?btn('letter',icon('spark')+(g.hush>1?'달빛이 지켜 줘요':g.mailTime>0?'달빛 편지 · '+Math.ceil(g.mailTime)+'초':'달빛 편지'),'power frame moonPower',g.mailTime>0?'disabled':''):q?btn('power',icon(s.boost===s.q+1?'check':'spark')+(s.boost===s.q+1?'낱말의 힘 발동!':'낱말의 힘 얻기'),'power frame',s.boost===s.q+1?'disabled':''):'')
  const map=$('map') as HTMLCanvasElement,mc=hq(map,150,100,2)
  mc.drawImage(this.painter.map,0,0,150,100)
  const dot=(p:Point,col:string,r:number)=>{
   mc.beginPath();mc.arc(p.x/W*150,p.y/H*100,r,0,Math.PI*2)
   mc.strokeStyle='#172036';mc.lineWidth=1.3;mc.stroke();mc.fillStyle=col;mc.fill()
  }
  for(let e of g.monsters)if(e.hp>0)dot(e,'#e64654',2)
  const aim=g.goal()
  if(aim)dot(aim,'#ffe330',4.5)
  const find=g.voice.active(4)&&beacon(g)
  if(find)dot(find,'#fff5a0',6)
  dot(s,'#ffffff',3.7)
  const back=returnHint(s)
  const progress=back?'✓':q&&q.count>1?s.done.length+'/'+q.count:''
  const action=back?(s.q===2?'솔아에게 돌아가요':'다리를 고쳐요')+(g.returning?' · 보호 '+Math.ceil(g.voice.protected)+'초':''):g.bellHint||q&&(s.q===0&&aim&&dist(aim,s)<40?'사뿐사뿐 고양이에게 다가가요':g.fight&&aim&&dist(s,aim)<g.job.reach?['공격을 이어 세 번 베어요','공격을 꾹 눌러 얼려요','햇살 뜰에서 함께 싸워요'][s.job]:q.zone!==s.zone?areas[q.zone]+'에 가기':s.q>=30&&g.beat?(g.duel?'금빛 방울이 오면 공격을 꾹!':s.q===32?'그물 곁에서 공격해요':g.racing?(s.rush==null?'금화 도전 '+raceTime(s.q)+'초':s.rush<=raceTime(s.q)?'금화 도전 '+Math.ceil(raceTime(s.q)-s.rush)+'초':'끝까지 헤엄쳐요'):g.beat.label+' 쪽으로 가요'):s.q>=10&&g.step&&!g.duel?g.step.name+' 살피기':s.q===2&&s.done.length===3?'양치기 솔아에게 가기':s.q===4&&s.done.length===3?'다리 고치기':s.q===8?'해 → 달 → 별 순서로 울리기':q.goal)
  elem('objective',btn(q?'quest':'book',q?`<b>${icon('book')} <i>${pad(s.q+1)}.</i> <strong>${q.title}</strong> <em>${progress}</em></b><span>${action}</span>`:`<b>${icon('bell')} 여섯 마당 모험 완료</b><span>낱말 도감 열기</span>`,'task'))
  elem('guide',icon(g.following?'close':'pin')+'<span>'+(g.following?'멈추기':!q?'마을로':back?'돌아가기':s.assist?'돕기':'길찾기')+'</span>')
  $('auto').setAttribute('aria-label','자동 공격 '+(s.auto?'켜짐':'꺼짐'))
  elem('auto','자동 <span>공격 </span>'+(s.auto?'켜짐':'꺼짐'));$('auto').classList.toggle('on',s.auto)
  const t=g.adjacent()
  if(t){
   const water:Record<string,string>={pearl:'말방울 터뜨리기',calf:'고래 돕기',hoop:'고리 통과하기',net:'그물 끊기',spout:'물기둥 쏘기',fish:'물고기 데려가기',beacon:'등불 켜기',starfish:'별 줍기'}
   const use:Record<string,string>={bread:'떡 잡기',sheep:'양 부르기',wood:'널빤지 줍기',fairy:'빛 모으기',switch:(t.n+1)+'번 줄 당기기',echo:t.name+' 울리기',sled:'썰매 타기',stall:'놀이 시작',dive:water[g.beat?.kind]||'물살 가르기',point:'살펴보기'}
   if(t.kind==='npc'&&s.q===0&&t.n===0)t.name='사뿐사뿐 다가가기'
   else if(use[t.kind])t.name=use[t.kind]
  }
  this.painter.prompt=t?{t,key:settings.hideKeys||matchMedia('(pointer: coarse)').matches?'':actionLabel(settings.classic)+' · '}:undefined
  const jump=g.inSea?'솟구치기':'뛰기'
  elem('jumpName',jump)
  $('jumpKey').classList.toggle('flying',g.leap.up)
  $('jumpKey').setAttribute('aria-label',jump)
  $('act').hidden=!t
  hud.classList.toggle('hasAction',!!t)
  hud.classList.toggle('hasBoss',!!g.boss&&dist(g.boss,s)<245)
  if(t){
   const name=t.kind==='npc'&&(s.q!==0||t.n!==0)?t.name+' '+(t.n===3?'상점':t.n===9?'도감':'말 걸기'):['east','west','passage'].includes(t.kind)?t.name+' 이동':t.kind==='chest'?(s.opened.includes(t.n)?'숨은 길':'상자 열기'):t.kind==='wood'?'널빤지 줍기':t.name
   elem('act',icon('hand')+' '+name+' <kbd>'+actionLabel(settings.classic)+'</kbd>')
  }
  for(let i=0;i<5;i++){
   const need=[0,3,1,7,0][i],locked=need>lv,num=i===4?s.inventory.slice(25,30).reduce((a,b)=>a+b,0):0
   const el=$('skill'+i) as HTMLButtonElement
   el.disabled=locked;el.classList.toggle('waiting',g.cd[i]>.12)
   el.classList.toggle('locked',locked)
   el.setAttribute('aria-label',['공격',g.job.ability,'구르기','소리 종','간식'][i]+(locked?' · '+need+'단계에 열려요':i===4?' '+num+'개':''))
   elem('cd'+i,locked?need+'단계':g.cd[i]>.12&&i!==0?Math.ceil(g.cd[i])+'초':i===4?'<small>×'+num+'</small>':'')
  }
  const boss=g.boss
  hud.classList.toggle('ringNow',g.mouthOpen)
  $('skill0').style.setProperty('--charge',Math.round((s.job===0?g.swings/3:g.charge/1.02)*100)+'%')
  $('skill0').classList.toggle('charging',g.swings>0||g.charge>0)
  if(boss&&dist(boss,s)<225&&this.rival!==boss.uid){
   this.rival=boss.uid
   const meter=$('boss')
   meter.classList.add('arrival')
   setTimeout(()=>meter.classList.remove('arrival'),1350)
  }
  elem('boss',boss&&dist(boss,s)<245?`<div class="frame bossmeter">${boss.n===8?g.mouthOpen?'입을 벌렸어요!':g.bellStage===1?'소리 종을 찾아요':g.bellStage===2?'쿵! 뛸 때 피해요':'꿀꺽이':mobs[boss.n].name}${boss.n>=24?' · '+waveNames[boss.n-24]:''} ${Math.ceil(boss.hp/mobs[boss.n].hp*100)}%${stat(boss.hp,mobs[boss.n].hp,'purple')}</div>`:'')
 }
 show(what:string,index=0,keep=false){
  this.clearInput()
  if(this.started){this.g.stopped=true;this.g.cancel();this.g.held=false}
  if(!keep){this.tab=0;this.page=0;this.note=''}
  this.index=index;this.view=what;sheet.className='overlay';sheet.hidden=false
  hud.hidden=true;toast.className=''
  if(what==='menu'&&this.started)this.save()
  if(what==='prize')playFX('quest')
  this.drawWindow()
 }
 scene(){
  this.answer=null;this.hasMissed=false;this.hint=false;this.earned=0
  if(this.s.q>=20){
   this.loom=new Weaving(this.g.step as Loom,this.s.job,this.s.thread)
   this.s.thread=this.loom.path
   this.show('scene');this.loom.replay();return
  }
  this.order=this.g.step.choices.slice()
  for(let k=this.order.length-1;k>0;k--){
   const j=Math.floor(Math.random()*(k+1))
   ;[this.order[k],this.order[j]]=[this.order[j],this.order[k]]
  }
  this.show('scene')
 }
 quiz(i=-1){
  this.fromBook=i>=0;this.review=i>=0?i:story[this.s.q][1]
  const word=words[this.review]
  this.hint=false;this.hasMissed=false;this.earned=0;this.order=[word.answer,...word.wrong]
  for(let k=this.order.length-1;k>0;k--){const j=Math.floor(Math.random()*(k+1));[this.order[k],this.order[j]]=[this.order[j],this.order[k]]}
  this.answer=null;this.show('quiz')
 }
 close(){
  if(this.view==='audio'){
   this.save()
   if(this.soundBack==='home')this.home()
   else this.show(this.soundBack)
   return
  }
  if(!this.started){this.home();return}
  if(this.view==='tree'&&this.treeAtHome){this.handle('town');return}
  if(this.view==='village'&&this.village?.back())return
  if(this.view==='town'||this.view==='village'){
   delete townOf(this.s).here;delete life(this.s).edit;this.town=undefined;this.village=undefined;this.save();this.resume();return
  }
  if(this.view==='den'){this.handle('hunt');return}
  if(this.view==='picnic'){this.handle('pets');return}
  if(this.view==='tailor'||this.view==='looks'){this.handle('bag');return}
  if(this.view==='sled'){this.pauseRide();return}
  if(this.view==='resting'){this.backRide();return}
  if(this.view==='contest'){this.leaveStall();return}
  if(this.view==='swim'){this.handle('leave');return}
  if(this.s.phase==='scene'){
   if(this.s.q>=20){this.handle('threadHint');return}
   this.hint=true;this.drawWindow();return
  }
  if(this.view==='quiz'&&this.fromBook){if(this.batch< -1)this.resume();else this.show('book');return}
  if(this.view==='cast'||this.s.phase==='word')return
  if(this.s.phase==='prize'){this.g.next();return}
  if(this.s.phase==='ending'){this.s.phase='field';this.save()}
  if(this.view==='detail'){if(this.fromTree)this.show('tree');else if(this.fromYard)this.handle('garden');else this.show('book');return}
  if(this.view==='reset'){this.show('config');return}
  if(this.view==='config'||this.view==='archive'||this.view==='help'||this.view==='trails'||this.view==='stages'){this.show('menu');return}
  this.resume()
 }
 openRide(i:number,replay=false){
  if(!slopes[i]||replay&&this.s.q<=50+i)return
  const d=replay?newTrack(i):this.s.track
  if(!d)return
  this.ride?.stop()
  const v=new Ride(this.g,replay,d,()=>{
   if(this.view!=='sled'||this.ride!==v)return
   v.stop()
   if(this.g.land(d,replay)&&replay)this.show('rode',i)
  })
  this.ride=v;this.show('sled',i);v.play()
 }
 pauseRide(){
  const v=this.ride
  if(this.view!=='sled'||!v)return
  if(v.m.over){v.finish();return}
  v.stop();this.save();this.show('resting',v.m.i)
 }
 backRide(){
  if(this.view!=='resting'||!this.ride)return
  this.show('sled',this.ride.m.i);this.ride.play()
 }
 leaveRide(){
  if(this.view!=='resting'||!this.ride)return
  this.ride.stop()
  if(this.ride.replay){this.show('trails');return}
  this.s.phase='field';this.resume();this.save()
  this.toast('해낸 만큼 저장했어요. 길찾기로 다시 탈 수 있어요.')
 }
 openStall(i:number,replay=false){
  if(!stalls[i]||replay&&this.s.q<=40+i)return
  const record=replay?fresh(i,this.s.charm):this.s.booth!
  if(!record)return
  this.board?.stop()
  const b=new Board(this.g,replay,record,()=>{
   if(this.view!=='contest'||this.board!==b)return
   b.stop()
   if(this.g.finishFair(record,replay)&&replay)this.show('replayed',i)
  })
  this.board=b;this.show('contest',i);b.play()
 }
 leaveStall(){
  const b=this.board!
  if(b.m.state==='finished'){b.end();return}
  b.stop()
  if(b.replay){this.show('stages');return}
  this.s.phase='field';this.resume();this.save()
  this.toast('성공한 횟수는 그대로예요. 다시 하려면 길찾기를 눌러요.')
 }
 command(e:Event){
  const b=(e.target as HTMLElement).closest<HTMLButtonElement>('button[data-action]')
  if(!b||b.disabled)return
  if(e instanceof MouseEvent&&e.detail>0&&(b.id==='skill0'||b.id==='jumpKey'))return
  const [k,raw]=b.dataset.action!.split(':'),i=Number(raw)
  this.handle(k,i)
 }
 handle(k:string,i=0){
  if(k==='full'){
   this.toggleScreen().then(fallback=>{if(fallback)this.toast('이 기기에서는 전체 화면 대신 넓게 보기를 사용해요.')})
   return
  }
  if(k==='audio'){this.soundBack=this.view;this.show('audio');return}
  if(k==='sound'||k==='profile'){
   changeSounds(k==='profile'||!audible(),k==='profile'?i:-1)
   this.save()
   if(this.view==='audio')refreshVolume()
   else {
    const el=(this.view==='home'?sheet:hud).querySelector<HTMLButtonElement>('.soundKey')
    if(el){
     const active=document.activeElement===el,parent=el.parentElement!
     el.outerHTML=soundKey(this.view==='home'?'square':'enamel')
     if(active)parent.querySelector<HTMLButtonElement>('.soundKey')?.focus({preventScroll:true})
    }
   }
   if(audible())playFX('ping')
   return
  }
  if(k==='sample'){
   if(i===2)listenWord(520)
   else if(i===1)playFX('bird','nature')
   else playFX('jump')
   return
  }
  if(k==='listen'){
   if(!audible()||!volumes().word){
    if(!volumes().word)updateVolume('word',70)
    changeSounds(true);this.save();this.drawWindow()
   }
   listenWord(i)
   const b=sheet.querySelector<HTMLButtonElement>('.hearWord')
   if(b){b.classList.remove('ringing');void b.offsetWidth;b.classList.add('ringing')}
   return
  }
  if(!['foot','attack','act','leap','breeze','surge','wear','quick','buy','answer','plant','splash'].includes(k)){
   const tone:Record<string,string>={bag:'bag',close:'close',map:'map',book:'turn',flip:'turn',detail:'turn',guide:'route',vol:'turn',revisit:'map'}
   playFX(tone[k]||'tap')
  }
  if(k==='pick'){settings.selected=i;this.drawWindow();return}
  if(k==='prior'){location.href=priorURL();return}
  if(k==='new'){this.show('choose',0);return}
  if(k==='visit'){this.show('choose',i);return}
  if(k==='records'||k==='pickLand'){this.show(k);return}
  if(k==='another'){
   const n=this.index,slot=slots.findIndex((v,k)=>!v&&k>=18)
   if(slot===-1&&slots.length>=90){this.toast('기록이 가득 찼어요. 기존 모험을 이어가요.');return}
   this.start(n===1,n===2,n===3,n===4,n===5,slot<0?slots.length:slot);return
  }
  if(k==='resumeSlot'){
   const a=slots[i];if(!a)return
   settings.selected=a.job;this.start(a.shore,a.sky,a.sea,a.festival,a.winter,i);return
  }
  if(k==='start'||k==='shore'||k==='sky'||k==='sea'||k==='festival'||k==='winter'){this.start(k==='shore',k==='sky',k==='sea',k==='festival',k==='winter');return}
  if(k==='close'){this.close();return}

  if(k==='help'){this.show('help');return}
  if(!this.started)return
  const s=this.s,g=this.g
  if(k==='home'){this.home();save();return}
  if(k==='shelf'&&this.view==='menu'){this.tab=i;this.drawWindow();return}
  if(k==='quickWord'&&(this.view==='field'||this.view==='voices')){
   const n=fastWords(s)[i]
   if(!spells[n])return
   if(this.view==='voices')this.resume()
   if(g.voice.wait>0){this.toast(Math.ceil(g.voice.wait)+'초 뒤에 다시 쓸 수 있어요.');return}
   g.perform(n);if(this.view==='field')this.drawHUD();return
  }
  if(k==='speak'&&this.view==='field'){
   if(g.voice.wait>0){this.toast(Math.ceil(g.voice.wait)+'초 뒤에 다시 쓸 수 있어요.');return}
   g.perform();if(this.view==='field')this.drawHUD();return
  }
  if((k==='tree'||k==='giant'||k==='voices')&&s.phase==='field'){
   this.stone=undefined;this.show(k);return
  }
  if(k==='beat'&&this.view==='giant'){this.stone?.beat();return}
  if(k==='fruit'&&this.view==='tree'){
   const n=fruit(s)
   if(n){playFX('plant');this.save();this.drawWindow();sheet.querySelector('.treeFruit')?.scrollIntoView({block:'nearest'});if(hasSound(n))listenWord(n)}
   else this.toast('우리말 천 낱말을 모두 만났어요!')
   return
  }
  if((k==='verbal'||k==='chooseAuto')&&this.view==='voices'){
   voices(s).choice=k==='chooseAuto'?-1:i
   if(k==='verbal')favor(s,i)
   this.save();this.resume();this.toast((k==='chooseAuto'?'알맞은 말 · ':'')+spells[g.suggested].say);return
  }
  if((k==='town'||k==='townWalk'||k==='townLetters')&&s.phase==='field'){
   const v=life(s)
   delete v.edit;this.town=undefined;this.treeAtHome=false
   townOf(s).here=true;this.save();this.show('village')
   if(k==='townLetters')this.village?.handle('Mail')
   return
  }
  if(this.view==='village'&&k.startsWith('ham')){this.village?.handle(k.slice(3),i);return}
  if(this.view==='town'&&k.startsWith('town')){this.town?.handle(k,i);return}
  if(k==='hunt'&&s.phase==='field'){
   if(s.hunt?.active!==undefined){delete s.hunt.active;this.save()}
   this.walk=undefined;this.show('hunt');return
  }
  if(k==='den'&&enterDen(s,i)){this.save();this.show('den',i);return}
  if(k==='foot'&&this.view==='den'){this.walk?.step(i);return}
  if(k==='lamp'&&this.view==='den'){this.walk?.light();return}
  if(k==='relic'&&availableDen(s,i)&&hasPrize(s,i)){
   this.discovered=-1;this.show('relic',i);return
  }
  if(k==='pinGem'&&this.view==='relic'&&pinPrize(s,i)){
   this.discovered=-1;playFX('dress');this.save();this.drawWindow();return
  }
  if(k==='erase'){slots[this.activeSlot]=null;this.home();save();return}
  if(k==='guide'){if(g.stopped)this.resume();g.guide();this.drawHUD();return}
  if(k==='endDrill'){this.training=-1;this.drawHUD();return}
  if(k==='practice'){this.training=0;settings.practised=true;this.resume();this.save();return}
  if(k==='classic'||k==='hideKeys'){
   settings[k]=!settings[k];this.faceRevision=-1;this.clearInput();preferences();this.save()
   hud.innerHTML=controls(g);this.drawWindow();return
  }
  if(k==='act'){
   if(this.training>=0&&g.adjacent())this.training|=8
   g.interact();return
  }
  if(k==='leap'){
   if(!g.stopped&&g.jump()){if(this.training>=0)this.training|=2;this.drawHUD()}
   return
  }
  if(k==='attack'){
   if(g.stopped)return
   if(i===0&&this.training>=0)this.training|=4
   if(i===1&&level(s)<3){this.toast('직업 재주는 3단계에 열려요.');return}
   if(i===2&&g.leap.up){this.toast('땅을 디딘 뒤 굴러요.');return}
   g.attack(i);return
  }
  if(k==='drawSword'){
   const opening=hud.classList.contains('quiet')
   this.ready=opening;this.folded=!opening;this.clearInput();this.drawHUD();return
  }
  if(k==='trim'){
   if(panorama()){
    settings.trim=false;this.save();this.toggleScreen();return
   }
   settings.trim=!settings.trim;this.save();this.drawHUD();return
  }
  if(k==='turnHome'){this.painter.space.reset();this.drawHUD();return}
  if(k==='centerWorld'){this.painter.space.reset();this.resume();return}
  if(k==='arrows'||k==='roomy'||k==='flatWorld'){
   settings[k]=!settings[k];this.faceRevision=-1;this.clearInput();this.save();this.drawWindow();return
  }
  if(k==='fold'){this.ready=false;this.folded=true;this.resume();return}
  if(k==='calm'){settings.calm=!calm();preferences();this.save();this.drawWindow();return}
  if(k==='large'){settings.large=!settings.large;preferences();this.save();this.drawWindow();return}
  if(k==='side'){settings.side=!settings.side;this.save();this.drawWindow();return}
  if(k==='shortcut'){
   settings.shortcut=i;this.save();hud.innerHTML=controls(g);this.drawWindow();return
  }
  if(k==='auto'||k==='autoSetting'){
   s.auto=!s.auto;this.save()
   if(k==='autoSetting')this.drawWindow()
   else this.drawHUD()
   return
  }
  if(k==='next'){g.next();return}
  if(k==='sneak'){this.resume();g.sneaking=true;g.interact();return}
  if(k==='tryagain'){this.note='모리가 귀를 쫑긋 세웠어요. 소리를 줄여 봐요.';this.drawWindow();return}
  if(k==='depart'){s.phase='field';g.travel(5);this.resume();this.toast('여울이가 부르고 있어요. 봇짐부터 살펴봐요.');return}
  if(k==='tofield'){s.phase='field';this.resume();this.save();return}
  if(k==='winterRoad'){s.phase='field';g.travel(25);this.resume();this.toast('눈꽃 산맥에 왔어요! 길찾기로 썰매를 찾아요.');return}
  if(k==='rideAgain'){this.openRide(i,true);return}
  if(k==='restRide'){this.pauseRide();return}
  if(k==='continueRide'){this.backRide();return}
  if(k==='leaveRide'){this.leaveRide();return}
  if(k==='coat'&&i>=0&&i<6&&s.q>=50+i*2){s.paint=i;this.save();this.drawWindow();return}
  if(this.view==='sled'&&this.ride){this.ride.action(k);return}
  if(k==='festivalRoad'){s.phase='field';g.travel(20);this.resume();this.toast('도깨비 장터에 도착했어요. 반짝이는 제기를 찾아요!');return}
  if(k==='breeze'){if(this.view==='field')g.breeze();return}
  if(k==='replayFair'){this.openStall(i,true);return}
  if(this.view==='contest'&&this.board){
   if(k==='doFair')this.board.act()
   if(k==='turn')this.board.m.steer(i)
   if(k==='fan')this.board.fan()
   if(k==='leaveFair')this.leaveStall()
   return
  }
  if(k==='dive'){s.phase='field';g.travel(15);this.resume();this.toast('무지개 아래 말방울이 떠올라요. 아기 고래를 도와요!');return}
  if(k==='starStart'&&this.view==='pool'){
   this.show('swim')
   const end=()=>{
    if(this.view!=='swim'||!this.swims)return
    const swim=this.swims
    s.highScore=Math.max(swim.score,s.highScore||0)
    this.swimGold=Math.min(15,Math.floor(swim.score/3));s.gold+=this.swimGold
    this.show('swum');playFX('win');this.save()
   }
   this.swims=new StarSwim($('ocean') as HTMLCanvasElement,s.job,end)
   this.swims.play()
   return
  }
  if(this.view==='swim'&&this.swims){
   if(k==='drift'){this.swims.move(i?1:-1);return}
   if(k==='splash'){this.swims.splash();return}
   if(k==='leave'){this.swims.stop();this.show('pool');return}
  }
  if(k==='surge'){if(this.view==='field')g.surge();return}
  if(k==='fly'){s.phase='field';g.travel(10);this.resume();this.toast('다섯 빛깔의 실을 찾아 하늘을 기워요!');return}
  if(k==='seed'){
   const no=seed(s)
   if(no){this.plot=0;this.save();playFX('ping');this.handle('flower',no)}
   return
  }
  if(k==='plant'){plant(s,i);playFX('plant');this.plot=0;this.handle('garden');return}
  if(k==='garden'||k==='plot'||k==='stride'||k==='dye'){
   const a=garden(s)
   if(k==='dye')a.dye=(a.dye+1)%6
   if(k==='stride')a.seed=i
   const no=stroll[a.seed][0]
   if(!a.first[no]||k==='stride')meet(s,no,4,-2,-1)
   this.plot=Math.min(Math.max(0,k==='plot'?i:this.plot),Math.max(0,Math.ceil(count(s)/12)-1))
   this.save();this.show('garden');return
  }
  if(k==='scent'){if(this.yard?.id)this.handle('flower',this.yard.id);return}
  if(k==='flower'){this.fromTree=false;this.fromYard=true;this.show('detail',i-1);return}
  if(k==='detail'){
   this.fromTree=this.view==='tree';this.fromYard=false
   if(!garden(s).first[i+1])meet(s,i+1,3,-1,-1)
   this.save();this.show('detail',i);return
  }
  if(k==='hearBook'){this.topic=11;this.volume=this.bookPage=0;this.term='';this.show('book');return}
  if(k==='album'||k==='used'||k==='repeatWords'||k==='trained'){
   this.topic=k==='used'?-10:k==='album'?-7:k==='trained'?-9:-8;this.volume=this.bookPage=0;this.term='';this.show('book');return
  }
  if(k==='revisit'){
   const z=garden(s).first[i+1]?.[0]
   if(z===-2)this.handle('garden')
   else if(s.visited.includes(z)){this.resume();g.travel(z,true)}
   return
  }
  if(k==='pets'){this.picnic=undefined;this.show('pets',Math.max(s.pet,0));return}
  if(k==='see'&&this.view==='pets'&&pets[i]){this.index=i;this.note='';this.drawWindow();return}
  if(k==='pet'&&this.view==='pets'){
   if(accompany(s,i)){
    g.petTimer=0;g.petJoy=1;this.index=i;this.note='이제 '+pets[i].name+' 곁에서 모험해요!'
    playFX('friend');this.save();this.drawWindow()
   }
   return
  }
  if(k==='keepFriend'&&this.view==='pets'){
   s.kept=!s.kept
   this.note=s.kept?'새 친구를 만나도 지금 친구와 함께 다녀요.':'새 친구를 만나면 그 친구와 다녀요.'
   this.save();this.drawWindow();return
  }
  if(k==='petHug'&&this.view==='pets'&&s.pet===this.index){
   const prize=befriend(s,'stroke')
   this.note=prize?hearts(s)===5?'마음이 무럭무럭 자랐어요! 함께 별빛을 쏴요.':hearts(s)===2?'단짝이 됐어요! 재주가 더 좋아졌어요.':'마음 한 칸! 머리를 살며시 쓰다듬었어요.':
    hearts(s)===5?'좋아해! 곁에 있어 줘서 고마워.':'기분이 좋아요! 다음 임무를 마치고 또 쓰다듬어요.'
   g.petJoy=1.1;playFX('friend');this.save();this.drawWindow();return
  }
  if(k==='picnic'&&picnics[i]&&awake(s,s.pet)){
   this.petPrize=false;this.picnic=new Picnic(i,s.easy,calm(),s.pet)
   this.show('picnic',i);return
  }
  if(k==='tryPlay'&&this.view==='picnic'&&this.picnic){
   const m=this.picnic,outcome=m.act(i)
   if(outcome==='won'){
    this.petPrize=befriend(s,'play',m.kind)
    playFX('win');listenWord(m.game.no);this.save();this.drawWindow()
   }else if(outcome==='hit')playFX(['jump','soft','coin','splash'][m.kind])
   return
  }
  if(k==='ties'||k==='wardrobe'){
   const worn=s.gear.findIndex(id=>id>=0)
   if(this.view==='bag')this.tieSlot=this.tab<5&&s.gear[this.tab]>=0?this.tab:Math.max(worn,0)
   this.confirmSet=-1;this.show(k==='ties'?'tailor':'looks');return
  }
  if(k==='placeTie'&&this.view==='tailor'&&s.gear[i]>=0){
   this.tieSlot=i;this.note='';this.drawWindow();return
  }
  if(k==='bind'&&this.view==='tailor'){
   if(setTie(s,this.tieSlot,i)){
    this.note=i<0?'매듭을 풀었어요.':kinds[this.tieSlot]+'에 ‘'+words[signs[i].no-1].word+'’ 매듭을 묶었어요.'
    playFX('dress')
    if(i>=0){meet(s,signs[i].no,10);if(hasSound(signs[i].no))listenWord(signs[i].no)}
    this.save();this.drawWindow()
   }
   return
  }
  if((k==='saveLook'||k==='writeLook'||k==='equipLook')&&this.view==='looks'&&(i===0||i===1)){
   if(k==='saveLook'&&s.outfits?.[i]){
    this.confirmSet=i;this.note='전에 기억한 차림을 지금 차림으로 바꿀까요?';this.drawWindow();return
   }
   if(k==='writeLook'&&this.confirmSet!==i)return
   const load=k==='equipLook',ok=load?recall(s,i):rememberOutfit(s,i)
   this.note=ok?(i?'두 번째':'첫 번째')+(load?' 차림으로 갈아입었어요.':' 차림을 기억했어요.'):'장비를 다시 확인해 주세요.'
   if(ok){playFX('dress');this.save()}
   this.confirmSet=-1;this.drawWindow();return
  }
  if(k==='bag'||k==='stickers'){this.focusItem=-1;this.show('bag');if(k==='stickers'){this.tab=6;this.drawWindow()}return}
  if(k==='unseen'){
   const next=s.unread?.find(n=>s.inventory[n]&&items[n])
   if(next==null)return
   this.tab=items[next].slot
   const group=items.filter(t=>t.slot===this.tab&&s.inventory[t.id])
   this.page=Math.floor(group.findIndex(t=>t.id===next)/12)
   this.handle('item',next);return
  }
  if(k==='item'){this.focusItem=i;this.note='';s.unread=s.unread?.filter(n=>n!==i);this.save();this.drawWindow();return}
  if(k==='dress'){
   const a=garden(s)
   if([true,count(s)>=10,honours(s).length>=1,a.treasures.length===6][i]){
    a.outfit=i;this.save();this.drawWindow()
   }
   return
  }
  if(k==='cat'||k==='page')this.focusItem=-1
  if(k==='map'||k==='land'){this.show('map',k==='map'?Math.floor(s.zone/5):i);return}
  if(k==='hidden'){
   const a=garden(s)
   if(s.visited.some(z=>Math.floor(z/5)===i)&&!a.treasures.includes(i)){
    a.treasures.push(i);this.note='숨은 보물 ‘'+gifts[i]+'’ 발견! · '+a.treasures.length+'/6'
    this.index=i;this.save();playFX('win');this.drawWindow()
   }
   return
  }
  if(k==='go'){g.travel(i,true);this.resume();return}
  if(k==='lesson'){this.volume=i+1;this.show('sets');return}
  if(k==='vol'||k==='zone'){this.volume=i;this.term='';this.topic=-1;this.bookPage=0;this.drawWindow();return}
  if(k==='allwords'){this.topic=-1;this.bookPage=0;this.volume=0;this.drawWindow();return}
  if(k==='flip'){this.bookPage=i;$('terms').innerHTML=this.bookList();return}
  if(k==='continue'){
   const list=this.bookFilter()
   const a=list.find(w=>!s.mastered.includes(w.id))||list[0]
   if(!a){this.term='';this.topic=-1;this.bookPage=0;this.drawWindow();return}
   if(this.topic===-1&&!this.term.trim())this.pack(Math.floor((a.no-1)/10),true)
   else this.begin(list.filter(w=>!s.mastered.includes(w.id)).map(w=>w.no-1).slice(0,10).concat(list.every(w=>s.mastered.includes(w.id))?list.map(w=>w.no-1).slice(0,10):[]))
   return
  }
  if(k==='met'){this.topic=s.q>=50?-6:s.q>=40?-5:s.q>=30?-4:-3;this.term='';this.bookPage=this.volume=0;this.show('book');return}
  if(k==='pack'){this.pack(i,true);return}
  if(k==='run'){this.begin(this.bookFilter().slice(this.bookPage*10,this.bookPage*10+10).map(w=>w.no-1),this.topic===-1&&!this.term.trim()?i:-1);return}
  if(k==='kite'){
   if(this.view==='field'&&s.q>=20&&g.kiteTime<=0){
    this.loom=new Weaving(kite(g.letter()+1),s.job)
    this.show('kite')
   }
   return
  }
  if(this.view==='cast'&&k==='cast'){
   this.resume();g.cast(i===0);this.save()
   if(!g.stopped)this.toast(i===0?'체력을 채웠어요. 8초 동안 피해를 막아요!':'가까운 적에게 벼락이 떨어지고 잠시 멈춰요!')
   return
  }
  if((this.view==='scene'&&s.q>=20||this.view==='kite')&&this.loom){
   const l=this.loom
   if(k==='replay'){l.replay();return}
   if(k==='choose'){
    if(l.r.mode==='space')return
    k='stitch';i=l.order[i]
   }
   const answer=l.choose(k,i)
   if(answer===1){
    this.earned=0
    for(const n of l.r.ids){
     if(!s.rewarded.includes(String(n)))this.earned+=2
     learn(s,n-1,true)
     if(l.path.errors.includes(n)&&!s.mistakes.includes(String(n)))s.mistakes.push(String(n))
    }
    playFX('win');l.stop()
    if(this.view==='kite')this.show('cast')
    else g.resolve()
   }else{
    if(answer<0)learn(s,-answer-1,false)
    else if(k==='stitch')playFX(l.r.mode==='echo'?['ping','swing','tap'][i]:'ping')
    this.drawWindow()
   }
   this.save();return
  }
  if(k==='letter'){if(s.q>=10&&g.mailTime<=0)this.begin([g.letter()],-3);return}
  if(k==='choose'&&this.view==='scene'&&s.phase==='scene'){
   const step=g.step,answer=this.order[i],w=words[step.no-1]
   if(!answer||answer===this.answer)return
   const right=answer===step.choices[0]
   this.earned=right&&!s.rewarded.includes(w.id)?2:0
   learn(s,step.no-1,right)
   if(right){
    if(this.hasMissed&&!s.mistakes.includes(w.id))s.mistakes.push(w.id)
    playFX('win');g.resolve()
   }else{
    this.answer=answer;this.hint=true;this.hasMissed=true
    this.drawWindow();this.save()
   }
   return
  }
  if(k==='power'){if(g.task&&s.q<10&&s.boost!==s.q+1)this.begin([story[s.q][0]],-2);return}
  if(k==='showword'){this.begin([i]);return}
  if(k==='advance'){
   if(this.answer!==words[this.review].answer)return
   if(this.batch===-3){this.resume();this.toast('적은 4초 동안 꼼짝 못 해요. 내 힘과 빠르기도 올랐어요!');return}
   if(this.batch===-2){this.resume();return}
   if(++this.pos<this.practice.length)this.quiz(this.practice[this.pos])
   else this.show('wrap')
   return
  }
  if(k==='hint'){this.hint=true;this.drawWindow();return}
  if(k==='answer'){
   if(this.view!=='quiz'||!this.order[i])return
   const w=words[this.review]
   if(this.answer===w.answer)return
   this.answer=this.order[i]
   const ok=this.answer===w.answer
   this.earned=ok&&!s.rewarded.includes(w.id)?2:0
   learn(s,this.review,ok)
   if(ok){
    if(this.hasMissed&&!s.mistakes.includes(w.id))s.mistakes.push(w.id)
    if(hasSound(w.no))listenWord(w.no)
    else if(this.fromBook)playFX('win')
    if(this.fromBook&&this.batch===-3){g.light();this.drawWindow()}
    else if(this.fromBook&&this.batch===-2){s.boost=s.q+1;s.hp=g.a.hp;g.invuln=3;this.drawWindow()}
    else if(!this.fromBook){earn(s);this.show('prize')}
    else this.drawWindow()
   }else{playFX('miss');this.hasMissed=true;this.drawWindow()}
   this.save();return
  }
  if(k==='again'){this.begin(s.mistakes.slice(0,10).map(id=>Number(id)-1));return}
  if(k==='easy'){s.easy=!s.easy}
  else if(k==='assist'){
   s.assist=!s.assist
   if(s.assist){s.priorAuto=s.auto;s.auto=true}
   else{s.auto=!!s.priorAuto;s.priorAuto=undefined}
  }
  else if(k==='short'){s.short=!s.short}
  else if(k==='cat'){this.tab=i;this.note='';this.page=0}
  else if(k==='page'){this.page=i}
  else if(k==='pet')return
  else if(k==='wear'){wear(s,i);playFX('dress');this.note=items[i].name+(s.charm===i||s.gear.includes(i)?' 착용!':' 해제')}
  else if(k==='quick'){best(s);playFX('dress');this.note='가진 장비 중 가장 좋은 장비를 입었어요.'}
  else if(k==='eat'){if(g.eat(i)){this.resume();return}else this.note=toast.textContent||''}
  else if(k==='buy'){if(buy(s,i)){playFX('coin');this.note=items[i].name+' 구매 완료!'}}
  else{this.show(k,Number.isFinite(i)?i:0);return}
  this.save();this.drawWindow()
 }

 volume=0
 topic=-1
 term=''
 bookPage=0
 batch=-1
 earned=0
 hint=false
 hasMissed=false
 bookFilter(){
  const term=this.term.trim().replace(/\s+/g,'')
  return words.filter(w=>(!this.volume||this.volume===w.vol)&&(this.topic===-1||this.topic===-10&&garden(this.s).uses?.[w.no]||this.topic===-9&&this.s.mastered.includes(w.id)||this.topic===-8&&garden(this.s).again.includes(w.no)||this.topic===-7&&garden(this.s).first[w.no]||this.topic===-2&&this.s.mistakes.includes(w.id)||this.topic===-3&&story.flat().includes(w.no-1)||this.topic===-6&&this.s.flakes?.includes(w.no)||this.topic===-5&&this.s.stamps?.includes(w.no)||this.topic===-4&&this.s.met?.includes(w.no)||w.topic===this.topic)&&(!term||(/^[0-9]+$/.test(term)?w.no===Number(term):(w.word+w.meaning).replace(/\s+/g,'').includes(term))))
 }
 bookList(){
  const data=this.bookFilter(),count=Math.ceil(data.length/10)
  this.bookPage=Math.max(0,Math.min(this.bookPage,count-1))
  const p=this.bookPage
  const line=data.slice(p*10,p*10+10)
  const block=this.topic===-1&&!this.term.trim()&&line.length===10
  const index=line.length?Math.floor((line[0].no-1)/10):0
  const pass=line.filter(w=>this.s.mastered.includes(w.id)).length
  return `<div class="pages">${btn('flip:'+(p-1),'‹','',p===0?'disabled aria-label="이전 쪽"':'aria-label="이전 쪽"')}<span>${block?'제'+(index+1)+'회 · '+pass+'/10':data.length+'개 · '+(count?p+1:0)+'/'+count+'쪽'}</span>${btn('flip:'+(p+1),'›','',p>=count-1?'disabled aria-label="다음 쪽"':'aria-label="다음 쪽"')}${line.length?btn('run:'+index,block?'10문제 도전':'이 쪽 연습','gold'):''}</div>
  <div class="terms">${line.map(w=>btn('detail:'+(w.no-1),`<small>${w.no}</small><span>${escape(w.word)}</span>${this.s.mistakes.includes(w.id)?'<b class="red">↻</b>':this.s.mastered.includes(w.id)?icon('check'):''}`)).join('')||'<p>찾는 낱말이 없어요. '+btn('allwords','전체에서 찾기')+'</p>'}</div>`
 }
 openBook(){
  const s=this.s
  const modes=['전체','1권','2권','3권','4권','5권']
  const total=s.mastered.length.toLocaleString('ko-KR')
  return card('book','우리말 도감',`<div class="bookline">${btn('album','만난 말 <b>'+count(s)+'</b>')}${btn('used','써 본 말 <b>'+Object.keys(garden(s).uses||{}).length+'</b>')}${btn('trained','익힌 말 <b>'+total+' / 1,000</b>')}</div>
  ${stat(count(s),1000,'xp')}
  <p class="howUse">${btn('repeatWords','다시 만난 말 '+garden(s).again.length+'개')} 다른 상황에서 또 쓰거나 말놀이를 맞히면 익힌 말이 돼요.</p>
  <div class="gtoolbar">${btn('garden',icon('flower')+' 말꽃 정원','green')}${btn('hearBook',icon('on')+' 소리와 모양',this.topic===11?'chosen':'')}${btn('again','다시 풀기 '+s.mistakes.length,'',s.mistakes.length?'':'disabled')}</div>
  <div class="tabs">${modes.map((v,i)=>btn('vol:'+i,v,i===this.volume?'chosen':'')).join('')}</div>
  <div class="search"><input type="search" id="query" placeholder="낱말 · 뜻 · 번호" aria-label="낱말, 뜻, 자료 번호 검색" value="${escape(this.term)}"><select id="topic" aria-label="주제별로 찾기">${['써 본 말','익힌 말','다시 만난 말','만난 말','눈길에서 만난 말 '+(s.flakes?.length||0)+'개','장터에서 만난 말 '+(s.stamps?.length||0)+'개','바다에서 만난 말 '+(s.met?.length||0)+'개','모험 속 '+storySize+'개','틀린 문제','모든 주제',...topics].map((t,i)=>`<option value="${i-10}" ${this.topic===i-10?'selected':''}>${t}</option>`).join('')}</select></div>
  <div id="terms">${this.bookList()}</div>
  <div class="actions">${btn('continue','이어서 풀기 '+icon('arrow'),'green')}${btn('sets','100회 목록')}</div>
  <p class="caption">${icon('flower')} 마을 꽃밭 ${Math.floor(s.rewarded.length/10)}/100 · 처음 맞히면 금화 2개<br>10개마다 꽃 한 송이와 산딸기즙, 체력 회복</p>`,'close',true)
 }
 practice:number[]=[]
 pos=0
 begin(indices:number[],batch=-1){
  if(!indices.length){this.show('book');return}
  this.practice=indices;this.pos=0;this.batch=batch
  this.quiz(indices[0])
 }
 pack(n:number,resume=false){
  const all=Array.from({length:10},(_,i)=>n*10+i)
  const fresh=all.filter(i=>!this.s.mastered.includes(words[i].id))
  this.begin(resume&&fresh.length?fresh:all,n)
 }
 drawWindow(){
  const view=this.view
  const action=(cmd:string,title:string)=>btn(cmd,title,'gold')
  const badge=(str:string)=>`<p class="caption">${str}</p>`
  const pair=(cmd:string,txt:string,second='close',t2='돌아가기')=>`<div class="actions">${action(cmd,txt)}${btn(second,t2)}</div>`
  const bubble=(n:number,txt:string)=>`<div class="dialog">${art('npc',n)}<div><strong>${npcNames[n]}</strong><p>${txt}</p></div></div>`
  const term=(i:number)=>`<div class="definition"><strong>${escape(words[i].word)}</strong><span>${escape(words[i].meaning)}</span></div>`
  const source=(i:number)=>{const w=words[i];return badge(`${w.vol}권 ${w.page}쪽　·　${w.no}번　·　${topics[w.topic]}`)}
  let html=''
  if(view==='choose'||view==='records'||view==='pickLand'){
   if(view==='choose')html=chooseStart(this.index)
   if(view==='records')html=records()
   if(view==='pickLand')html=card('map','마당 고르기',kingdomMap()+'<p class="caption">떠나고 싶은 마당의 이름을 눌러요. 출발지마다 따로 저장해요.</p>','close',true)
   populate(sheet,html,view)
   if(view==='pickLand')atlas($('atlas') as HTMLCanvasElement)
   return
  }
  if(view==='audio'){
   soundScene(view,this.started?this.g:undefined)
   populate(sheet,musicPanel(),view);return
  }
  if(view==='help'){
   html=card('help','모험하는 법',`${bubble(0,'소리 종이 사라졌어! 노란 느낌표를 따라 마을의 말을 찾아 주라냥.')}
   ${btn('audio',icon(audible()?'on':'off')+' 소리 설정')}
   <div class="tips"><p><b>1　움직이기</b> 땅이나 친구를 톡 누르거나 손잡이를 밀어요. ‘화면과 조작’에서 네 방향 단추로 바꿀 수도 있어요. <b>길찾기</b>로 목표까지 가고 금빛 단추로 직접 도와줘요. 차림표에서 <b>도움받아 모험하기</b>를 켜면 행동도 맡길 수 있어요.</p>
   <p><b>2　싸우기</b> ${this.started?this.g.job.tip:'전사는 세 번 이어 베고, 마법사는 길게 눌러 얼리고, 치유사는 햇살 뜰로 친구와 함께 싸워요.'} 빨간 원을 피해요. 꿀꺽이가 떨어뜨린 종을 주워 입을 벌릴 때 울려요. 어려우면 차림표에서 <b>쉬운 전투</b>를 켜요.</p>
   <p><b>3　낱말 모으기</b> 모리에게 사뿐사뿐 다가가고 공격도 사뿐사뿐 피해 보세요. 다른 상황에서 같은 말을 쓰면 도감에 익힌 말로 남아요. ‘낱말의 힘 얻기’를 누르면 체력을 채우고 더 강해질 수 있어요. 낱말 도감이나 공중에 뜬 책에서 1,000개 모두 연습할 수 있어요.</p>
   <p><b>4　달여울 고을</b> 싸우다 대화가 뜨면 잠시 멈춰요. 알맞은 말로 곤경에 빠진 동물들을 도와요. <b>달빛 편지</b>로 친구를 도우면 적이 잠시 멈추고 체력이 차요.</p></div>
   <p><b>5　바람꽃 하늘섬</b> 말조각을 잇고, 글자 사이를 눌러 띄어 써요. 징검돌이 빛난 차례는 ‘다시 보기’로 볼 수 있어요. 반대말로 되쏘거나 짝을 지어 줄 수 있어요.</p>
   <p><b>6　낱말 연</b> 흩어진 말을 완성해요. 바람 방패로 몸을 지키거나 벼락으로 적을 멈춰요.</p>
   <p><b>7　고래별 바다</b> 말방울과 고리는 몸으로 지나가요. 그물 곁에서 공격을 누르면 밧줄이 끊어져요. 물방울이 금빛이 될 때 공격을 꾹 눌러 되쳐요. 낱말 파도를 부르면 6초 동안 힘이 나고 방울이 저절로 되돌아가요.</p>
   <p><b>8　대화</b> 방향 글쇠로 노란 테두리를 옮긴 뒤 ${settings.classic?'줄 바꿈이나 띄어쓰기':'ㄴ, 줄 바꿈, 띄어쓰기'} 글쇠로 골라요. 차림표의 ‘도움과 설정’에서 ‘말놀이 줄이기’를 켜면 앞선 세 마당에서 말을 덜 물어봐요. 도감에서 언제든 연습할 수 있어요.</p>
   <p><b>9　도깨비 장터</b> 제기를 차고 투호를 던지고 떡을 쌓아요. 힘겨루기에서는 상대를 눌러 겨누고 ‘밀기’로 울타리 밖으로 밀어내요. 왼쪽과 오른쪽 방향 글쇠로도 겨눌 수 있어요.</p>
   <p><b>10　낱말 부채와 딱지</b> 5를 누르거나 부채를 펴면 새 말을 읽으며 천천히 움직이거나 더 세게 밀 수 있어요. 봇짐에서 딱지 하나를 골라 지녀요. 차림표의 ‘장터 다시 놀기’에서 기록에 도전해요.</p>
   <p><b>11　눈꽃 산맥</b> 썰매는 저절로 달려요. ${settings.classic?'위쪽 글쇠로 두 번까지 뛰고 아래쪽으로 숙여요. 줄 바꿈이나 띄어쓰기로 눈덩이를 던져요.':'띄어쓰기로 두 번까지 뛰고 ㄴ으로 숙여요. ㅁ이나 줄 바꿈으로 눈덩이를 던져요.'} 왼쪽 글쇠로 쉬는 동안 만난 말을 다시 읽어요.</p>
   <p><b>12　낱말 불씨</b> 5를 누르면 불씨에 담긴 말이 나타나요. 가시를 막고 눈덩이가 얼음을 찾아가요. 두 번 성공할 때마다 불씨가 하나씩 생겨요. 차림표에서 썰매 빛깔을 바꾸고 다시 탈 수 있어요.</p>
   <p><b>13　말꽃 정원</b> 꽃을 누르면 낱말을 다시 만나요. ‘새 말씨앗’을 누르면 아직 만나지 못한 말이 찾아와요. 도감에서 마음에 드는 말을 골라 첫 꽃밭에 심을 수도 있어요.</p>
   <p><b>14　왕국 지도</b> 마당마다 숨어 있는 반짝임을 찾아보세요. 보물 여섯 개를 모으면 봇짐에서 새 옷을 입을 수 있어요.</p>
   <p><b>15　뛰어오르기</b> 낮은 돌과 울타리를 넘고 공중에서 말씨앗을 잡아 봐요. 높이 뛰면 땅울림을 피할 수 있어요. 공중 공격은 힘이 25% 늘어요. 구르기는 5단계부터 더 멀리 나아가요.</p>
   <p><b>16　글쇠</b> ${guideText()}</p>
   <p><b>17　소리</b> 소리 그림을 누르면 모든 소리를 한 번에 켜고 꺼요. ‘차림표 → 도움과 설정 → 소리 설정’에서 수업용과 모험용을 골라요. 우리말 도감의 ‘소리와 모양’에서 쉰 가지 낱말에 어울리는 소리를 들어 보세요.</p>
    <p><b>18　동물 친구</b> 쓰다듬고 함께 놀거나 임무를 마치면 마음이 자라요. 마음이 두 칸이면 단짝이 돼요. 다섯 칸이면 직업 재주를 쓸 때 함께 별빛을 쏴요.</p>
   <p><b>19　낱말 매듭</b> 봇짐에서 장비를 고르고 낱말을 묶어요. 같은 말을 세 곳에 묶으면 특별한 힘이 생겨요. 마음에 든 차림은 두 벌까지 기억할 수 있어요.</p>
   <p><b>20　보물 찾기</b> 차림표의 ‘기록과 놀이’나 왕국 지도에서 숨은 길을 열어요. 이미 연 상자를 다시 눌러도 돼요. 바닥을 누르거나 방향 글쇠로 별 셋을 모아 보물함에 가요. 길을 잃으면 ‘길 비추기’를 눌러요. 여섯 보물을 찾으면 새벽별 섬이 열려요.</p>
   <p><b>21　나의 마을</b> 차림표나 왕국 지도에서 마을을 열어요. 지을 것을 고른 뒤 빈터를 누르세요. 방향 글쇠로 자리를 옮기고 넣기나 띄어쓰기 글쇠로 골라도 돼요. 지은 것을 거두면 재료를 모두 돌려받아요. ‘마을 잔치’에서 다섯 소망을 살펴봐요.</p>
   <p><b>마을 걷기</b> ㅍ으로 마을을 열어요. 건물이나 이웃을 누르면 찾아가요. 방향 글쇠로 걷고 ㄴ으로 살펴봐요. ‘꾸미기’를 눌러 첫 집을 짓거나 바로 빈터로 가요. 임무를 마치면 편지함을 열어 봐요.</p>
   <p><b>바로 쓰기</b> 고르기에서 최근에 고른 재주 세 가지를 ㅋ, ㅌ, ㅊ으로 쓸 수 있어요.</p>
   <p><b>22　말재주</b> ㄱ으로 지금 보이는 말을 쓰고 ㅅ으로 다른 말을 골라요. ‘알맞은 말’은 위험할 땐 상처를 돌보고 멀리 갈 땐 바람을 불러요.</p>
   <p><b>23　말꽃나무</b> 처음 만난 낱말 열 개가 모이면 싹이 터요. 차림표에서 열매를 따고 천둥을 삼킨 돌거인도 깨워 보세요. 마당마다 임무를 다 마치면 나의 마을에 등불이 켜져요.</p>
   ${badge(settings.classic?'ㅈ ㅁ ㄴ ㅇ 이동 · 1~3 재주 · 4 간식 · 5 낱말의 힘':'ㅇ 구르기 · ㄹ 직업 재주 · ㅂ 간식 · ㄷ 낱말의 힘')}
   ${badge('0 길찾기 · 1 직업 재주 · 2 구르기 · 3 소리 종 · 4 간식 · 5 낱말의 힘')}
   ${badge('6과 7은 바로 열기 · 8은 지도 · 9는 차림표')}
   ${action('close','알겠어요') }`)
   populate(sheet,html,view);return
  }
  const s=this.s,g=this.g,q=g.task,n=this.index
  const msg=this.note?`<div class="note" role="status">${escape(this.note)}</div>`:''
  const chips=(ids:string[])=>`<div class="tabs">${ids.map((a,i)=>btn('cat:'+i,a,this.tab===i?'chosen':'')).join('')}</div>`
  const difficulty=btn('easy','쉬운 전투 '+(s.easy?'켜짐':'꺼짐'),s.easy?'green':'')
  if(view==='giant'){
   populate(sheet,card('star','천둥을 삼킨 돌거인',giantBody(s),'close',true),view)
   this.stone=new GiantFight(sheet,s,()=>this.save(),()=>this.handle('tree'));return
  }
  if(view==='voices'){
   const old=s.q<10&&q&&s.boost!==s.q+1?btn('power','낱말의 힘 얻기','earlyPower'):''
   populate(sheet,card('spark','말재주 고르기',repertoire(g)+old,'close',true),view);return
  }
  if(view==='tree'){
   populate(sheet,card('flower','말꽃나무',treeBody(s),'close',true),view)
   orchard($('orchard') as HTMLCanvasElement,s);return
  }
  if(view==='village'){
   this.village=new Village(sheet,s,()=>this.save(),(a,i)=>{
    this.village=undefined
    if(a==='Close'){delete townOf(s).here;this.save();this.resume();return}
    if(a==='Tree'){delete townOf(s).here;this.save();this.treeAtHome=true;this.show('tree');return}
    life(s).edit=true;this.save();this.show('town')
    if(a==='Party')this.town?.handle('townMode',3)
    if(a==='Ball')this.town?.handle('townMode',2)
    if(a==='Build'&&i!=null&&i>=0&&i<16)this.town?.handle('townPlan',i)
   });return
  }
  if(view==='town'){this.town=new TownView(sheet,s,()=>this.save());return}
  if(view==='den'){
   populate(sheet,card('map',dens[n].name,insideDen(n),'hunt',true),view)
   this.walk=new TrailWalk(s,n,()=>this.save(),gold=>{
    this.discovered=gold;this.walk=undefined;playFX('chest');this.show('relic',n)
   })
   return
  }
  if(view==='sled'){
   sheet.className='overlay mountainFloor';sheet.innerHTML=this.ride!.html();sheet.dataset.page=view;return
  }
  if(view==='contest'){
   sheet.className='overlay fairFloor'
   sheet.innerHTML=this.board!.html();sheet.dataset.page=view;return
  }
  if(view==='resting'){
   const d=this.ride!.m.d,slot=sceneIndex(n,d.won)
   html=card('book','잠깐 쉬기',`<h3>${slopes[n].title}　${d.won}/${slopes[n].count}</h3>
    ${badge(slopes[n].tip)}
    ${bubble(34+Math.floor(n/2),tales[n][slot])}
    ${term(winterWords[n][slot]-1)}
    ${d.word?badge('낱말 불씨에 담긴 말')+term(d.word-1):''}
    ${pair('continueRide','이어서 타기','leaveRide',this.ride!.replay?'다른 눈길':'썰매에서 내리기')}`,'')
  }else if(view==='trails'){
   const colors=['다홍','비취','보라','분홍','주홍','황금']
   html=card('star','썰매 다시 타기',`${flowerPath(s.q)}
   ${badge('두 임무를 마칠 때마다 새 빛깔을 골라요.')}
   <div class="dyes">${colors.map((col,i)=>btn('coat:'+i,'<i style="background:'+sledPaint[i]+'"></i>'+col,(s.paint||0)===i?'chosen':'',s.q>=50+2*i?'':'disabled')).join('')}</div>
   <div class="revisit">${slopes.map((a,i)=>btn('rideAgain:'+i,'<b>'+a.title+'</b><small>'+(s.q>50+i?'으뜸 '+(s.records?.[i]||0)+'점':(i+51)+'번 임무')+'</small>',s.q>50+i?'':'locked',s.q>50+i?'':'disabled')).join('')}</div>
   ${pair('met','눈길에서 만난 말','close','돌아가기')}`)
  }else if(view==='rode'){
   const d=this.ride!.m.d
   html=card('star',slopes[n].title,`<h3>${d.points}점 · 잇달아 ${d.peak}번 성공</h3>
    ${badge('내 최고 기록 '+s.records![n]+'점')}${pair('rideAgain:'+n,'한 번 더','trails','다른 눈길')}`)
  }else if(view==='stages'){
   html=card('star','장터 다시 놀기',`${badge('마친 임무만 다시 놀 수 있어요. 높은 점수에 도전해요!')}
   <div class="revisit">${stalls.map((a,i)=>btn('replayFair:'+i,'<b>'+a.title+'</b><small>'+(s.q>40+i?'으뜸 '+(s.scores?.[i]||0)+'점':(i+41)+'번 임무')+'</small>',s.q>40+i?'':'locked',s.q>40+i?'':'disabled')).join('')}</div>
   ${action('close','돌아가기')}`)
  }else if(view==='replayed'){
   const d=this.board!.m.d
   html=card('star',stalls[n].title,`<h3>${d.points}점　·　금화 +${s.bonus||0}</h3>
   ${badge('내 최고 기록 '+s.scores![n]+'점')}${pair('replayFair:'+n,'한 판 더','stages','다른 놀이')}`)
  }else if(view==='pool'){
   html=card('star','고래와 별 줍기',`<div class="victory">${art('mob',27)}${art('hero',s.job)}${art('mob',28)}</div>
   <h3>30초 동안 별을 모아 봐요!</h3>
   <p>세 물길을 오가며 별을 모아요. 연달아 모으면 더 많은 점수를 얻어요. 가시복이 다가오면 다른 길로 피하거나 <b>물보라</b>로 밀어내요.</p>
   ${badge('갈 길을 누르거나 방향 글쇠로 이동 · 줄 바꿈이나 띄어쓰기로 물보라')}
   ${badge('내 최고 기록 '+(s.highScore||0)+'점 · 금화는 한 번에 15개까지')}
   ${pair('starStart','헤엄치기','close','모험으로')}`)
  }else if(view==='swim'){
   html=`<section class="starGame"><div class="swimTop"><strong>${icon('star')} <span id="score">0점</span></strong><b id="left">30초</b>${screenButton('miniWide')}${btn('leave','그만하기')}</div>
   <canvas id="ocean" aria-label="세 물길에서 별 줍기"></canvas>
   <div class="swimFoot">${btn('drift:0','▲ 위로')}${btn('splash','물보라','gold','id="splash"')}${btn('drift:1','▼ 아래로')}</div></section>`
  }else if(view==='swum'){
   const n=this.swims!.score
   html=card('star','헤엄을 마쳤어요',`<div class="victory">${art('mob',27)}${art('hero',s.job)}</div>
   <h3>${n}점 · 금화 +${this.swimGold}</h3>${badge('가장 길게 이어 모은 별 '+this.swims!.longest+'개 · 최고 기록 '+s.highScore+'점')}
   ${pair('pool','한 번 더','close','모험으로')}`)
  }else if(view==='cast'){
   const w=words[this.loom!.r.no-1]
   html=card('star','낱말 연이 날아올랐어요!',`${term(w.no-1)}<p class="caption">모은 바람으로 어떤 일을 할까요?</p>
    <div class="abilities">${btn('cast:0',icon('shield')+'<b>바람 방패</b><small>체력을 채우고 8초 동안 피해를 막아요.</small>','windStart')}
    ${btn('cast:1',icon('bolt')+'<b>벼락 되치기</b><small>가까운 적들을 공격하고 잠시 멈춰요.</small>','gold')}</div>`,'')
  }else if(view==='kite'||view==='scene'&&s.q>=20){
   const special=view==='kite',l=this.loom!,duel=!special&&g.duel
   sheet.className='overlay onPath weaving'
   const face=special?art('squirrel',0):duel?art('mob',g.boss!.n):art('npc',q.npc)
   const name=special?'솔솔':duel?mobs[g.boss!.n].name:npcNames[q.npc]
   const path=special?square('close','close','모험으로'):`<div>${sail(s.q).map((a,i)=>`<i class="${i<s.done.length?'lit':i===s.done.length?'now':''}"></i>`).join('')}</div>`
   html=`<div class="sceneFlag">${icon(duel?'shield':'star')} ${special?'낱말 연 · '+l.r.no+'번':q.title} ${path}</div>${l.render(name,face,special)}`
  }else if(view==='scene'){
   sheet.className='overlay onPath'
   const r=g.step,done=s.done.length,duel=g.duel
   const guide=duel?art('mob',g.boss!.n):art('npc',q.npc)
   const message=this.answer?'다시 해 봐요. '+r.clue:this.hint?r.clue:''
   const head=duel?seals[g.boss!.n-13]:npcNames[q.npc]
   const pips=sail(s.q).map((a,i)=>`<i class="${i<done?'lit':i===done?'now':''}"></i>`).join('')
   const hint=this.hint?btn('hint',icon('bulb')+' '+(this.answer?escape(words[r.no-1].word):'실마리'),'foundHint','disabled'):btn('hint',icon('bulb')+' 실마리','askHint')
   html=`<div class="sceneFlag">${icon(duel?'shield':'star')} ${q.title} <div>${pips}</div></div>
   <section class="choicePanel ${duel?'duel':''}" role="dialog" aria-label="${r.name}">
    <div class="speech">${guide}<div><b>${head}  ·  ${r.name}</b><p>${escape(r.line).replaceAll('__','<strong>　?　</strong>')}</p></div>${hint}</div>
    ${message?' <div class="clue" role="status">'+message+'</div>':''}
    <div class="say">${this.order.map((v,j)=>btn('choose:'+j,'<i>'+(j+1)+'</i>'+v,(v.length>10?'longChoice ':'')+(this.answer===v?'miss':''),this.answer===v?'disabled':'')).join('')}</div>
   </section>`
  }else if(view==='menu'){
   const n=region(s),done=s.q-n*10
   const toggle=(k:string,label:string,on:boolean)=>btn(k,label+' '+(on?'켜짐':'꺼짐'),on?'green':'','aria-pressed="'+on+'"')
   const resume=btn('close',icon('arrow')+' 계속하기','gold primary')
   const status='<div class="travelStamp">'+art('hero',s.job)+'<div><strong>'+areas[s.zone]+' · '+titles[s.job][laurel(level(s))]+' '+level(s)+'단계</strong><small>'+routeNames[n]+' 마당 출발　·　마친 임무 '+done+'개</small></div>'+resume+'</div>'
   const journal=btn('quest',icon('bell')+(s.q>=50?' 봄꽃 수첩':' 임무 일지'))
   const collect=btn('met',icon('star')+(s.q>=50?' 눈길 낱말':s.q>=40?' 장터 낱말':s.q>=30?' 바다 낱말':' 만난 말'))
   const shelves=['모험','기록과 놀이','도움과 설정']
   const group=shelves.map((v,i)=>btn('shelf:'+i,v,this.tab===i?'chosen':'','aria-pressed="'+(this.tab===i)+'"')).join('')
   html=card('menu','차림표',`${status}
    <div class="shelfChoice">${group}</div>
    ${this.tab===0?`<div class="restShelf"><div class="restGrid royalPaths">
      ${btn('voices',spellIcon(g.suggested)+' 말재주','brightPath')}
      ${btn('tree',icon('flower')+' 말꽃나무','grovePath')}
      ${btn('giant',icon('star')+(s.voices?.giant?' 돌거인 잇기':' 돌거인 깨우기'),'rockLink')}
      ${btn('town','나의 마을','townLink')}
      ${btn('map',icon('map')+' 왕국 지도')}${journal}
      ${btn('bag',icon('bag')+' 봇짐'+(s.unread?.some(id=>s.inventory[id])?' <i>새</i>':''))}
      ${btn('pets',icon('paw')+' 동물 친구')}
    </div></div>`:this.tab===1?`<div class="restShelf"><div class="restGrid">
      ${btn('garden',icon('flower')+' 말꽃 정원') }${btn('book',icon('book')+' 우리말 도감')}
      ${collect}${btn('archive',icon('pin')+' 모험 발자취')}
      ${btn('hunt',icon('spark')+' 보물 찾기 '+prizeCount(s)+'/7','huntLink')}
    </div></div>
    ${s.q<30?'':`<div class="restShelf"><h3>다시 놀기</h3><div class="restGrid">
     ${btn('pool',icon('star')+' 별 줍기','seaStart')}
     ${s.q>=40?btn('stages',icon('spark')+' 장터 놀이','feastStart')+btn('stickers','내 딱지 '+s.inventory.slice(70).filter(Boolean).length+'/50'):''}
     ${s.q>=50?btn('trails',icon('star')+' 눈썰매','winterStart'):''}
    </div></div>`}
    `:`<div class="restShelf">
     <div class="restSettings">
      ${btn('config',icon('auto')+' 화면과 조작','configLink') }${btn('help',icon('help')+' 놀이 방법')}
      ${btn('audio',icon(audible()?'on':'off')+' 소리 설정')}${screenButton()}
      ${toggle('assist','도움받아 모험하기',!!s.assist)}${toggle('autoSetting','자동 공격',s.auto)}
      ${difficulty}${s.q<30?toggle('short','말놀이 줄이기',!!s.short):''}
     </div>
     <p class="howGuide">${s.assist?'돕기를 누르면 길을 찾아가서 줍기와 말 걸기까지 해 줘요.':'길찾기는 목적지에서 멈춰요. 줍기와 말 걸기도 맡기려면 도움받아 모험하기를 켜요.'}</p>
    </div>
    `}<div class="restEnd">
     <span class="${storing?'':'danger'}" role="status">${icon(storing?'check':'help')}${storing?' 이 기기에 자동 저장 중':' 저장할 수 없어요. 창을 닫지 마세요.'}</span>
     ${btn('home',icon('home')+' 처음 화면')}
    </div>`,'close',true)
  }else if(view==='config'){
   const toggle=(cmd:string,label:string,on:boolean,yes='켜짐',no='꺼짐')=>btn(cmd,'<span>'+label+'</span><b>'+(on?yes:no)+'</b>','preference','aria-pressed="'+on+'"')
   const line=(name:string,txt:string)=>'<h3 class="configTitle">'+name+'</h3><p class="caption">'+txt+'</p>'
   html=card('auto','화면과 조작',`
    <div class="prefGroup">
     ${line('이동과 전투','움직이는 손에 맞춰 전투 단추도 반대편으로 옮겨져요.')}
     <div class="preferences">
      ${toggle('arrows','이동 방식',!!settings.arrows,'방향 단추','손잡이')}
      ${toggle('side','움직이는 손',!!settings.side,'오른손','왼손')}
      ${toggle('roomy','조작 크기',!!settings.roomy,'큼','보통')}
      ${btn('audio','<span>소리 설정</span><b>'+(audible()?'켜짐':'꺼짐')+'</b>','preference')}
     </div>
    </div>
    <div class="prefGroup">
     ${line('화면','바닥을 끌어 돌리고 두 손가락을 벌리거나 바퀴를 굴려 크게 봐요. 바닥을 두 번 누르거나 처음 위치 글쇠를 누르면 처음 보던 쪽으로 돌아와요. 대괄호로 돌리고 더하기와 빼기로 크기를 바꿔요. ㅎ은 전체 화면이에요.')}
     <div class="preferences">
      ${toggle('flatWorld','모험길 보기',!!settings.flatWorld,'평면','입체')}
      ${btn('centerWorld','<span>바라보는 쪽과 크기</span><b>처음대로</b>','preference')}
      ${toggle('large','큰 글씨',!!settings.large)}
      ${toggle('calm','움직임 줄이기',calm())}
     </div>
    </div>
    <div class="prefGroup">
     ${line('글쇠와 연습',settings.classic?'ㅈ ㅁ ㄴ ㅇ 이동 · 띄어쓰기 공격 · ㄷ 행동 · ㅓ 뛰기':'ㅁ 공격 · ㄴ 행동 · 띄어쓰기 뛰기 · ㅇ 구르기')}
     <div class="preferences">
      ${toggle('classic','글쇠 배치',!!settings.classic,'이전 배치','새 배치')}
      ${toggle('hideKeys','글쇠 안내',!!settings.hideKeys,'숨김','보임')}
     </div>
     <p class="caption">${settings.classic?'1 직업 재주 · ㅂ 간식 · 5 낱말의 힘':'ㄹ 직업 재주 · ㅂ 간식 · ㄷ 낱말의 힘'} · ㅎ 전체 화면</p>
     ${btn('practice',icon('star')+' 첫걸음 연습','practiceLink')}
    </div>
    <div class="prefGroup">
     ${line('바로 열기','차림표 옆에서 자주 열고 싶은 곳을 골라요.')}
     <div class="pickShortcut">${shortcuts.map(([a,b,label],k)=>btn('shortcut:'+k,icon(b)+label,(settings.shortcut??3)===k?'chosen':'','aria-pressed="'+((settings.shortcut??3)===k)+'"')).join('')}</div>
    </div>
    <div class="configEnd">${btn('reset','이 모험 지우기','danger') }${action('menu','돌아가기')}</div>`,'menu',true)
  }else if(view==='archive'){
   html=card('star','모험 발자취',`<h3>${title(s)}</h3>
    ${badge('마친 임무 '+(s.q-region(s)*10)+'개 · 다녀온 곳 '+s.visited.length+'곳')}
    <div class="rows">${chapters.map((a,i)=>'<div class="row">'+icon(cleared(s,i)===10?'check':'map')+'<div>'+a+' · '+cleared(s,i)+'/10<small>'+(garden(s).treasures.includes(i)?'찾은 보물 · '+gifts[i]:'지도에 숨은 보물을 찾아요.')+'</small></div></div>').join('')}</div>
    ${pair('map','왕국 지도','menu','돌아가기')}`,'menu')
  }else if(view==='reset'){
   html=card('heart','모험 기록 지우기',`<p>이 기기에서 <b>${g.job.name} ${level(s)}단계 · ${s.winter?'여섯째 마당 따로 하기':s.festival?'다섯째 마당 따로 하기':s.sea?'넷째 마당 따로 하기':s.sky?'셋째 마당 따로 하기':s.shore?'둘째 마당 따로 하기':'처음부터 한 모험'}</b>의 장비, 임무, 낱말 기록을 모두 지울까요? 한 번 지우면 되돌릴 수 없어요.</p>${pair('close','기록 지키기','erase','이 기록만 지우기')}`)
  }else if(view==='quest'&&s.q>=50){
   html=card('flower','봄꽃 수첩',`${q?'<h3>'+pad(s.q+1)+'. '+q.title+'</h3>'+bubble(q.npc,q.intro):bubble(38,'용이 봄을 데려왔어. 모두 네 덕분이야!')}
    ${flowerPath(s.q)}${badge('피운 꽃 '+(s.q-50)+'송이 · 눈길에서 만난 말 '+(s.flakes?.length||0)+'개')}
    ${pair(q?'guide':'trails',q?'길찾기':'다시 타기','met','눈길에서 만난 말')}
    ${slopes.slice(0,s.q-50).reverse().map((a,j)=>{const i=s.q-51-j;return '<h3>'+blossoms[i]+' · '+a.title+'</h3><div class="journal">'+winterWords[i].map((no,k)=>'<p><b>'+escape(words[no-1].word)+'</b> '+tales[i][k]+'</p>').join('')+'</div>'}).join('')}`)
  }else if(view==='quest'&&s.q>=40){
   html=card('bell','장터의 열 등불',`${q?'<h3>'+pad(s.q+1)+'. '+q.title+'</h3>'+bubble(q.npc,q.intro):bubble(33,'드디어 열 등불이 모두 환하게 켜졌네. 다시 놀러 와!')}
   ${lanterns(s.q)}${badge('장터에서 만난 말 '+(s.stamps?.length||0)+'개 · 딱지 '+s.inventory.slice(70).filter(Boolean).length+'/50')}
   ${q?badge(areas[q.zone]+' · '+q.goal):''}
   ${pair(q?'guide':'stages',q?'길찾기':'다시 놀기','met','장터에서 만난 말')}`)
  }else if(view==='quest'&&s.q>=30){
   const trail=(deep[s.q-30]||[]).map((a,i)=>'<span class="'+(i<s.done.length?'done':'')+'">'+(i<s.done.length?words[a.id-1].word:a.label||'물결 '+(i+1))+'</span>').join('')
   html=card('bell','임무 일지',`${q?'<h3>'+pad(s.q+1)+'. '+q.title+'</h3>'+bubble(q.npc,q.intro)+'<div class="trail">'+trail+'</div>'+badge(areas[q.zone]+' · '+q.goal):'<h3>고래별 바다의 영웅</h3>'+bubble(27,'고래 가족이 네 덕분에 다시 만났어! 별이 쏟아지는 날이면 또 놀러 와.')}
   ${badge('되친 방울 '+(s.returns||0)+'개 · 빠른 헤엄 '+(s.trophies?.length||0)+'/2')}
   ${pair(q?'guide':'book',q?'길찾기':'우리말 도감','met','바다에서 만난 말') }`)
  }else if(view==='quest'){
   html=card('bell','임무 일지',q?`<h3>${pad(s.q+1)}. ${q.title}</h3>${bubble(q.npc,q.intro)}${s.q<10?term(story[s.q][0]):'<div class="trail">'+sail(s.q).map(r=>'<span class="'+(s.done.includes(r.no)?'done':'')+'">'+(s.done.includes(r.no)?(s.q>=20?(r as Loom).ids:[r.no]).map(id=>words[id-1].word).join(' · '):r.name)+'</span>').join('')+'</div>'}${s.q>=20?threadBar(s.q):''}${badge(areas[q.zone]+' · '+q.goal)}${pair('guide','길찾기')}`:`<h3>하늘섬의 영웅</h3><p>하늘용과 함께 하늘을 이었어요. 이제 각 지역의 말꽃을 피워 봐요.</p>${pair('sets','우리말 100회 도전')}`)
  }else if(view==='hunt'){
   html=card('map','보물 지도',chart(s),'close',true)
  }else if(view==='relic'){
   html=card('star','찾은 보물',cabinet(s,n,this.discovered),'hunt',true)
  }else if(view==='map'){
   html=worldPanel(s,n,this.note)
  }else if(view==='sneak'){
   html=card('paw','덤불 속 꼬리',`${bubble(0,'쉿! 고양이가 잠들었어요. 어떻게 걸어야 할까요?')}${msg}${btn('tryagain','쿵쿵 발을 굴러요')}${btn('sneak','사뿐사뿐 조용히 걸어요')}`)
  }else if(view==='talk'){
   html=card('star',npcNames[n],`${bubble(n,q&&q.npc===n?q.intro:greetings[n])}${q?pair('guide','임무 길찾기'):pair('book','낱말 모으기')}`)
  }else if(view==='pets'){
   html=card('paw','동물 친구',companyPanel(s,n,this.note),'close',true)
  }else if(view==='picnic'&&this.picnic){
   html=card('paw',this.picnic.game.name,picnicView(s,this.picnic,this.petPrize),'pets',true)
  }else if(view==='tailor'||view==='looks'){
   html=card('hat','내 옷차림',clothPanel(s,this.tieSlot,view==='looks',this.note,this.confirmSet),'bag',true)
  }else if(view==='garden'){
   html=card('flower','말꽃 정원',gardenView(s,this.plot),'close',true)
  }else if(view==='bag'){
   html=card('bag','모험 봇짐',wardrobe(s,this.tab,this.focusItem,this.page,this.note),'close',true)
  }else if(view==='shop'){
   const a=g.a,known=items.filter(it=>it.slot===this.tab&&(it.id<30||s.inventory[it.id]))
   html=card('shop','다솜의 상점',`<div class="summary">${art('hero',s.job)}<div><strong>${g.job.name} ${level(s)}단계　${icon('coin')} ${s.gold}</strong>
   <small>체력 ${s.hp}/${a.hp} · 공격 ${a.atk} · 방어 ${a.def}</small></div></div>
   ${chips(kinds.slice(0,6))}${msg}<div class="rows">${known.map(it=>{
    const id=it.id,count=s.inventory[id],held=count&&it.slot!==5
    return `<div class="row"><span class="shopArt">${itemArt(id)}</span><div><b style="color:${tierColors[it.tier]}">${it.name}${it.slot===5&&count?' ×'+count:''}</b><small>${tiers[it.tier]} · ${it.desc}</small></div>${btn('buy:'+id,held?'보유 중':icon('coin')+' '+it.cost,'',held||s.gold<it.cost?'disabled':'')}</div>`
   }).join('')}</div>${pair('bag','내 봇짐 열기')}`,'close',true)
  }else if(view==='rest'){
   html=card('heart','다시 힘을 내요!',`${bubble(0,'잠깐 쉬어서 체력이 가득 찼어. 모은 물건과 임무 기록은 그대로야. 다시 가 보자냥!')}<div class="actions">${difficulty}${action('close','도전하기')}</div>`)

  }else if(view==='book'){
   html=this.openBook()
  }else if(view==='detail'){
   const a=garden(s).first[n+1],z=a?.[0],at=a?.[1],sourceName=a?.[2]
   const place=sourceName-11,den=dens[place]
   const name=sourceName===19?'말꽃나무':sourceName===18?siteName(townOf(s)):den?.name??(sourceName===6?chapters[Math.floor(z/5)]:z===-2?'말꽃 정원':areas[z]||'우리말 도감')
   const memory=a&&sourceName!==7?'<canvas id="memory" width="300" height="78" aria-label="'+name+'의 풍경"></canvas><p class="caption">'+(sourceName===6?'예전에 만난 곳 · ':'처음 만난 곳 · ')+name+(sourceName===8?' · 하늘 말씨앗':'')+(tasks[at]&&sourceName===0?' · '+tasks[at].title:'')+'</p>':''
   const extra=at>=50&&sourceName===0?tales[at-50]?.[winterWords[at-50].indexOf(n+1)]:story[at]?.includes(n)&&sourceName===0?tasks[at].outro:''
   const back=this.fromTree?'tree':this.fromYard?'garden':'book'
   const how=garden(s).uses?.[n+1]
   const use=how?'<p class="fieldMemory"><strong>'+(s.mastered.includes(String(n+1))?'익힌 말':'써 본 말')+'</strong> · '+escape(how)+'</p>':''
   html=card('book',sourceName===19?'나의 말열매':sourceName===5?'나의 말씨앗':'낱말 살펴보기',`${memory}${term(n)}${use}${hasSound(n+1)?btn('listen:'+(n+1),icon('on')+(audible()&&volumes().word?' 어울리는 소리 듣기':' 소리 켜고 듣기')+'<span aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></span>','hearWord'):''}${extra?'<p>'+escape(extra)+'</p>':''}${source(n)}
    <div class="landings">${sourceName===18?btn('town','마을로 가기','green'):den&&availableDen(s,place)?btn('den:'+place,name+' 다시 걷기','green'):s.visited.includes(z)&&sourceName!==6?btn('revisit:'+n,name+' 다시 가기','green'):''}${btn('plant:'+(n+1),garden(s).front?.[0]===n+1?'첫 꽃밭에서 보기':'첫 꽃밭에 심기','green')}</div>
    ${pair(back,this.fromTree?'말꽃나무로':this.fromYard?'정원으로':'도감으로','showword:'+n,'한 문제 풀기')}`,back)
  }else if(view==='sets'){
   const vol=this.volume||1
   const row=Array.from({length:20},(_,i)=>(vol-1)*20+i)
   const first=row.find(idx=>words.slice(idx*10,idx*10+10).some(w=>!s.mastered.includes(w.id)))
   html=card('flower','우리말 100회 도전',`<div class="tabs">${areas.slice(0,5).map((v,i)=>btn('zone:'+(i+1),(i+1)+'권',vol===i+1?'chosen':'')).join('')}</div>
    <h3>${areas[vol-1+5*Math.floor(s.zone/5)]} · ${vol}권</h3><div class="setGrid">${row.map(idx=>{
     const count=words.slice(idx*10,idx*10+10).filter(w=>s.mastered.includes(w.id)).length
     return btn('pack:'+idx,`<strong>${idx+1}회</strong><small>${count===10?'완성!':count+' / 10'}</small>`,count===10?'green':idx===first?'chosen':'')
    }).join('')}</div>${pair(first!=null?'pack:'+first:'book',first!=null?'제'+(first+1)+'회 이어서 풀기':'도감 열기','close','모험으로')}`,'book',true)
  }else if(view==='quiz'){
   const i=this.review,w=words[i],correct=this.answer===w.answer,isSet=this.fromBook&&this.practice.length>1
   const title=this.fromBook?this.batch===-3?'달빛 편지':this.batch===-2?'낱말의 힘':this.batch>=0?'제'+(this.batch+1)+'회 도전':isSet?'낱말 연습':'한 문제 풀기':q.title
   const [sender,request]=letters[w.topic]
   const preview=this.fromBook&&this.batch===-3?
    `<div class="sealLetter">${art('npc',sender)}<div><b>${npcNames[sender]}의 부탁</b><p>${correct?'고마워! 편지에 담긴 달빛을 너에게 보낼게.':request}</p></div></div>${badge('체력 회복 · 힘과 빠르기 증가 · 적을 4초 동안 멈추기')}`
    :this.fromBook&&this.batch===-2?badge('성공하면 체력을 채우고 이번 임무에서 더 빠르고 강해져요!'):this.fromBook?source(i):badge(`${areas[q.zone]}  ·  임무 ${s.q+1} / 10`)
   const missing=!this.answer&&!this.hint
   const result=correct?`<div class="note right">${icon('check')} 맞았어요! ${this.earned?'금화 +2':''}${this.earned&&s.rewarded.length%10===0?' · 꽃 +1 · 산딸기즙 +1 · 체력 회복!':''}</div>`:this.answer?'<div class="note">괜찮아요. 풀이를 읽고 다시 골라요!</div>':''
   const question=escape(w.example).replaceAll('__','<span class="blank">　?　</span>')
   const showPrompt=!question.includes('?')&&!question.includes('!')&&!question.includes('골라요')&&!question.includes('찾아요')&&!question.includes('마을 이름')&&!question.includes('봐요')
   html=card(this.fromBook?'book':'bell',title,`${isSet?stat(this.pos+(correct?1:0),this.practice.length,'xp'):''}${preview}
   <div class="ask">${showPrompt?'<small>설명에 맞는 말을 찾아요.</small>':''}${question}</div>
   ${result}
   ${!missing?term(i):''}
   ${correct&&this.batch< -1? action('advance','힘을 얻고 돌아가기'):correct?pair('advance',this.pos+1<this.practice.length?'다음 문제':'연습 마치기','book','도감으로'):`<div class="answers">${this.order.map((item,j)=>btn('answer:'+j,`<i>${j+1}</i>${escape(item)}`,this.answer===item?'miss':'',this.answer===item?'disabled':'')).join('')}</div>${missing?btn('hint',icon('bulb')+' 도움말','link'):''}`}`,this.fromBook?this.batch< -1?'close':'book':'')
  }else if(view==='wrap'){
   const count=this.practice.filter(i=>s.mastered.includes(words[i].id)).length
   html=card('flower','연습을 마쳤어요',`<h3>${s.mastered.length===1000?'우리말 1,000선 완성!':(this.batch>=0?'제'+(this.batch+1)+'회 · ':'')+count+'개 성공!'}</h3>
    ${s.mastered.length===1000?bubble(0,'마을 꽃밭에 100송이가 다 피었어! 우리말 1,000개를 모두 되찾아 줘서 고마워, 우리말 영웅!'):''}${badge('도감에 익힌 말 '+s.mastered.length+'개 · 다시 풀기 '+s.mistakes.length+'개')}
   ${s.mistakes.length?btn('again','틀린 문제 다시 풀기'):''}
   ${pair(this.batch>=0&&this.batch<99?'pack:'+(this.batch+1):'book',this.batch>=0&&this.batch<99?'다음 회 도전':'도감 열기','close','모험으로')}`)
  }else if(view==='prize'&&s.q>50){
   const i=s.q-51,t=tasks[s.q-1]
   html=card('flower',blossoms[i]+' · 봄꽃 '+(i+1)+'/10',`${flowerPath(s.q)}
   ${bubble(t.npc,t.outro)}
   <div class="trail">${winterWords[i].map(no=>'<span class="done">'+escape(words[no-1].word)+'</span>').join('')}</div>
   ${s.lastHeat?term(s.lastHeat-1):''}
   ${s.q===52?badge('아기 부엉이 소복이가 함께 달려요!'):''}
   ${s.q%2===0?badge('새 썰매 빛깔을 얻었어요! 차림표의 ‘기록과 놀이’에서 눈썰매를 눌러요.'):''}
   <div class="loot">${icon('pot')} ${items[t.reward].name}　${icon('coin')} +${24+2*(s.q-1)+(s.runGold||0)}　${level(s)}단계</div>
   ${badge('이번 눈길 '+s.runPoints+'점'+(q?' · 다음 임무 '+q.title:''))}
   ${action('next',q?'다음 임무로 '+icon('arrow'):'봄맞이하러 가기')}`,'')
  }else if(view==='prize'&&s.q>40){
   const i=s.q-41,t=tasks[s.q-1],it=items[t.reward],fan=s.cheer!=null?words[s.cheer]:undefined
   html=card('check','등불을 밝혔어요!',`${lanterns(s.q)}${bubble(t.npc,t.outro)}
   ${badge('새 딱지 다섯 장 · 봇짐에서 하나를 골라 지녀요.')}
   <div class="trail">${tokens[i].map((no,j)=>'<span class="done" style="color:'+markColors[j]+'">'+words[no-1].word+'</span>').join('')}</div>
   ${fan?'<div class="fanMemo"><b>부채에 담긴 말　'+escape(fan.word)+'</b> '+escape(fan.meaning)+'</div>':''}
   <div class="loot">${icon(symbols[it.slot])} ${it.name}　${icon('coin')} +${24+2*(s.q-1)+(s.bonus||0)}　${level(s)}단계</div>
   ${badge('이번 놀이 '+s.take+'점'+(q&&s.q<50?' · 다음 임무 '+q.title:''))}
   ${action('next',q&&s.q<50?'다음 임무로 '+icon('arrow'):'잔치 열기')}`,'')
  }else if(view==='prize'&&s.q>30){
   const i=s.q-1,t=tasks[i],it=items[t.reward],medal=s.trophies?.includes(i)
   html=card('check','임무 완료!',`${bubble(t.npc,t.outro)}${badge(deep[i-30].at(-1)!.line)}
   <div class="trail">${deep[i-30].map(a=>'<span class="done">'+icon('spark')+words[a.id-1].word+'</span>').join('')}</div>
   ${medal?badge('빠른 헤엄 성공! 금화 15개를 더 받았어요.'):''}
   <div class="loot">${icon(symbols[it.slot])} ${it.name}　${icon('coin')} +${24+i*2+(medal?15:0)}　${level(s)}단계</div>
   ${q&&s.q<40?'<h3>다음 임무 · '+q.title+'</h3>'+badge(q.intro):''}
   ${action('next',s.q===40?'고래 가족 만나기':'다음 임무로 '+icon('arrow'))}`,'')
  }else if(view==='prize'){
   const i=s.q-1,t=tasks[i],it=items[t.reward]
   html=card('check','임무 완료!',`${bubble(t.npc,i<10?t.outro:sail(i).at(-1)!.result+' '+t.outro)}${i<10?term(story[i][s.short?0:1]):'<div class="trail">'+story[i].map(id=>'<span class="done">'+icon('spark')+escape(words[id].word)+'</span>').join('')+'</div>'}
    ${i>=20?threadBar(s.q):''}<p class="actionProgress">만난 말 ${count(s)}　·　써 본 말 ${Object.keys(garden(s).uses||{}).length}　·　익힌 말 ${s.mastered.length}</p><div class="loot">${icon(symbols[it.slot])} ${it.name}　${icon('coin')} +${24+i*2+this.earned}　${level(s)}단계</div>
    ${q?badge('다음 임무 · '+q.title+'　/　'+cues[s.q]):''}${action('next',s.q===10?'소리 종 울리기':s.q===20?'달을 하늘로 띄우기':s.q===30?'무지개 다리 놓기':q?'다음 임무로 '+icon('arrow'):'무지개 다리 놓기')}`,'')
  }else if(view==='ending'){
   html=s.q===60?card('flower','여섯째 마당 완료',`<div class="victory">${art('owlet',0)}${art('hero',s.job)}${art('winterDragon',0)}</div>
   <h3>눈꽃 산맥에 봄이 왔어요!</h3>
   ${flowerPath(s.q)}
   <p>“눈 덮인 산을 넘느라 고생했구나. 봄을 기다리는 아이들에게 내가 꽃바람을 보내 주마.”</p>
   ${badge('마친 임무 60개 · 눈길에서 만난 말 '+(s.flakes?.length||0)+'개')}
   ${badge('차림표에서 봄꽃 수첩을 읽거나 숨은 보물을 찾아보세요.')}
   ${action('tofield','봄이 온 마을 둘러보기')}`,''):s.q===50?card('star','다섯째 마당 완료',`<div class="victory">${art('cub',0)}${art('hero',s.job)}${art('king',0)}</div>
   <h3>도깨비 장터에 잔치가 열렸어요!</h3>
   ${lanterns(s.q)}
   <p>“혼자라면 못 켰을 등불이야. 다음에도 친구들과 함께 와 줘!”</p>
   ${badge('장터에서 만난 말 '+(s.stamps?.length||0)+'개 · 모은 딱지 '+s.inventory.slice(70).filter(Boolean).length+'/50')}
   ${badge('차림표에서 마친 놀이를 다시 즐길 수 있어요.')}
   <p>장터에 눈이 내려요. 산 위에서 잠든 용을 깨워 봄을 되찾아요!</p>
   ${pair('winterRoad','눈꽃 산맥으로','tofield','잔치 보러 가기')}`,''):s.q===40?card('star','넷째 마당 완료',`<div class="victory">${art('hatchling',0)}${art('hero',s.job)}${art('mob',27)}</div>
   <h3>두 고래가 다시 만났어요!</h3>
   <p>“저기 물결 따라 별이 피어! 엄마와 헤엄치는 우리를 보러 또 와 줘.”</p>
   ${badge('바다에서 만난 말 '+(s.met?.length||0)+'개 · 되친 방울 '+(s.returns||0)+'개')}
   ${badge('빠른 헤엄 '+(s.trophies?.length||0)+'/2 · 찾은 물건 '+s.found.length+'/120')}
   ${badge('차림표에서 고래와 별 줍기를 즐길 수 있어요.')}
   <p>무지개 너머에서 도깨비들이 손짓해요. 잔칫날인데 불이 다 꺼졌대요!</p>${pair('festivalRoad','도깨비 장터로','tofield','조개 포구로 돌아가기')}`,''):s.q===30?card('star','셋째 마당 완료',`<div class="victory">${art('squirrel',0)}${art('hero',s.job)}${art('mob',20)}</div><h3>하늘에 무지개 다리가 놓였어요!</h3>
    ${threadBar(s.q)}
    ${badge('하늘섬에서 엮은 말 '+windWords.length+'개 · 도감 '+s.mastered.length+' / 1,000')}
    <p>“우리의 말 한마디 한마디가 모여 하늘을 이었어. 무지개를 따라 이 소식을 온 마을에 전하자!”</p>
    <p>저 아래 바다에서 작은 고래가 너를 불러요!</p>${pair('dive','고래별 바다로','tofield','나루로 돌아가기')}`,''):s.q===20?card('star','둘째 마당 완료',`<div class="victory">${art('otter',0)}${art('hero',s.job)}${art('mob',16)}</div><h3>달여울에 보름달이 떴어요!</h3>
   ${badge('달여울에서 되찾은 말 31개 · 도감 '+s.mastered.length+' / 1,000')}
   <p>“우리가 조용히 귀 기울여 주니 새가 안심했나 봐. 저기 봐, 물결마다 달빛이 빛나!”</p>
   ${pair('fly','바람꽃 하늘섬으로','tofield','나루에서 달 구경하기')}`,''):card('bell','첫째 마당 완료',`<div class="victory">${art('cat',0)}${art('hero',s.job)}${art('rabbit',0)}</div><h3>종달새 마을에 소리가 돌아왔어요!</h3>
   ${badge('임무 10 / 10　·　익힌 말 '+s.mastered.length+' / 1,000　·　물건 '+s.found.length+' / 120')}
   <p>“네가 되찾아 준 말들이 꽃으로 피어났어. 마을과 들판의 빛나는 책 속에 아직 모험이 남아 있다냥!”</p>
   ${pair('depart','달여울로 떠나기','tofield','마을 둘러보기')}`,'')
  }
  if(view==='prize'){
   const completed=tasks[s.q-1]
   const letter=mailPending(s).find(i=>neighbors[i].at===s.q)
   const news=letter===undefined?'':'<div class="townPrize">새 편지 · '+neighbors[letter].name+'의 이사 소식이 왔어요!</div>'
   const light=s.q>0&&s.q%10===0?'<div class="townPrize">나의 마을에 '+stageGift[s.q/10-1]+'을 켰어요!</div>':''
   const loot=news+light+'<div class="treasure"><canvas id="chest" width="192" height="58" aria-hidden="true"></canvas>'+itemArt(completed.reward)+`</div><div class="townPrize">마을 재료　나무 2 · 돌 1 · 씨앗 1</div>`+'<div class="rise" aria-label="성장 '+level(s)+'단계"><i></i></div>'
   const friend=pets.find(p=>p.need===s.q),earned=s.thanks?.at===s.q?s.thanks:undefined
   const event=friend?friend.name+'도 동물 친구가 됐어요! 차림표에서 함께 놀아요.':
    earned?pets[earned.pet].name+' · 마음 '+earned.hearts+'/5'+(earned.hearts===2?' · 단짝이 됐어요!':earned.hearts===5?' · 무럭무럭 자라 둘도 없는 벗!':''):''
   html=html.replace('<div class="content">','<div class="content">'+loot+(event?'<p class="friendNews">'+icon('paw')+' '+event+'</p>':''))
  }
  if(view==='swim'){sheet.dataset.page=view;sheet.innerHTML=html}
  else populate(sheet,html,view)
  if(view==='bag')dress(s)
  if(view==='pets')portrait(s,n)
  if(view==='picnic'&&this.picnic&&!this.picnic.won)playScene(s,this.picnic)
  if(view==='tailor'||view==='looks')woven(s)
  if(view==='garden'){
   this.yard=new Yard(s,this.plot,no=>{
    const n=useWord(s,no,'말꽃 정원 산책')
    if(n===2){playFX('plant');this.toast('익힌 말 · '+words[no-1].word)}
    if(n)this.save()
   },no=>this.handle('flower',no))
  }
  if(view==='prize')victory(s)
  if(view==='detail'&&$('memory'))drawMemory($('memory') as HTMLCanvasElement,s,n)
  if(view==='hunt')paintChart(s)
  if(view==='relic')shinePrize(n)
  if(view==='map')atlas($('atlas') as HTMLCanvasElement,s)
  if(view==='book'){
   const input=$('query') as HTMLInputElement,select=$('topic') as HTMLSelectElement
   const update=()=>{
    this.term=input.value;this.topic=Number(select.value);this.bookPage=0
    $('terms').innerHTML=this.bookList()
   }
   input.oninput=update;select.onchange=update
  }
 }

}
