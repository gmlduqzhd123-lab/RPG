const saveKey='bq5:starlight:1'
const widget=typeof window.openai?.setWidgetState==='function'
let local=false,flash=false,audioCtx=null
function validState(o){
 if(!o||o.v!==1||!Array.isArray(o.slots)||o.slots.length!==3||![0,1,2].includes(o.sel))return false
 try{
  if(/[<>&]/.test(JSON.stringify(o)))return false
  return o.slots.every((s,i)=>s===null||(s.job===i&&Number.isInteger(s.done)&&s.done>=0&&s.done<=50&&
    Array.isArray(s.eq)&&s.eq.length===5&&s.eq.every((x,k)=>x===-1||goods[x]?.slot===k)&&Array.isArray(s.choices)&&s.bag&&
    Number.isInteger(s.coins)&&difficulties[s.diff]&&qlist[s.run.id]&&Array.isArray(s.run.inputs)&&
    ['win','go','end','lost'].includes(s.run.phase)&&(!current(s).pattern||s.run.fight)))
 }catch{return false}
}
function fromWidget(w){return w?.privateContent?.game||w?.game}
function startState(){
 const memory=fromWidget(window.openai?.widgetState)
 if(validState(memory))return JSON.parse(JSON.stringify(memory))
 if(!widget)try{
  const raw=localStorage.getItem(saveKey)
  local=true
  if(raw){const stored=JSON.parse(raw);if(validState(stored))return stored}
 }catch{}
 return {v:1,sound:false,slots:[null,null,null],sel:0,opened:false,time:0}
}
let cfg=startState()
let page='',sub=0,cat=0,pg=0,selected=-1,notice='',backTo='',retryDiff=0
function getGame(){return cfg.opened?cfg.slots[cfg.sel]:null}
function save(){
 cfg.time=Date.now()
 const s=getGame()
 if(widget){
  const content=s?{job:jobs[s.job].name,quests:s.done,level:level(s),collection:seen(s)}:null
  try{window.openai.setWidgetState({modelContent:content,privateContent:{game:JSON.parse(JSON.stringify(cfg))}}).catch(()=>{})}catch{}
 }else try{localStorage.setItem(saveKey,JSON.stringify(cfg));local=true}catch{local=false}
}
window.addEventListener('openai:set_globals',e=>{
 const c=fromWidget(e.detail?.globals?.widgetState)
 if(validState(c)&&c.time>cfg.time){cfg=JSON.parse(JSON.stringify(c));page='';render()}
})
// Short non-musical clicks. Sound stays muted until enabled.
function sfx(kind){
 if(!cfg.sound)return
 try{
  const ctx=audioCtx||(audioCtx=new (window.AudioContext||window.webkitAudioContext)())
  if(ctx.state==='suspended')ctx.resume().catch(()=>{})
  const now=ctx.currentTime,secs=kind==='win'?.29:kind==='attack'?.16:.05
  const src=ctx.createBufferSource(),buf=ctx.createBuffer(1,Math.ceil(ctx.sampleRate*secs),ctx.sampleRate)
  const arr=buf.getChannelData(0)
  for(let i=0;i<arr.length;i++)arr[i]=(Math.random()*2-1)*Math.pow(1-i/arr.length,2)
  const filter=ctx.createBiquadFilter();filter.type='bandpass';filter.frequency.value=kind==='win'?1760:kind==='attack'?290:820
  filter.frequency.exponentialRampToValueAtTime(kind==='win'?6500:120,now+secs)
  filter.Q.value=kind==='win'?8:1
  const gain=ctx.createGain();gain.gain.value=.24
  src.buffer=buf;src.connect(filter).connect(gain).connect(ctx.destination);src.start()
 }catch{}
}
function switchPage(dest='',v=0){
 page=dest;sub=v;selected=-1;notice='';pg=0;cat=v;backTo=''
}
function render(focusCode=''){
 const s=getGame()
 screen.innerHTML=page?panels(s):s?mainView(s):homeView()
 decorate()
 if(focusCode){
  const bs=[...screen.querySelectorAll('button:not(:disabled)')]
  const b=bs.find(x=>x.dataset.do===focusCode)||bs.find(x=>x.classList.contains('primary')||x.classList.contains('action'))||bs[0]
  b?.focus({preventScroll:true})
 }
 flash=false
}
function act(cmd,keyboard=false){
 const [k,raw]=cmd.split(':'),v=Number(raw),s=getGame(),r=s?.run
 const prev=r?.phase,oldPage=page
 let focus=cmd,changed=true
 if(k==='pick'){cfg.sel=v;say(jobs[v].name+' 선택')}
 else if(k==='start'){
  cfg.opened=true
  if(!cfg.slots[cfg.sel]){
   cfg.slots[cfg.sel]=fresh(cfg.sel)
   cfg.slots[cfg.sel].diff=cfg.pref??1
  }
  switchPage();say(current(getGame()).title)
 }
 else if(k==='home'){cfg.opened=false;switchPage()}
 else if(k==='sound')cfg.sound=!cfg.sound
 else if(k==='help')switchPage('help')
 else if(k==='close')switchPage()
 else if(k==='bag')switchPage('bag',r?.fight&&r.phase==='go'?5:0)
 else if(k==='shop'){switchPage('shop');sub=area(s);cat=0}
 else if(k==='journal')switchPage('journal',current(s).region)
 else if(k==='hint'){r.hint=!r.hint;if(r.hint)say(current(s).hint)}
 else if(k==='undo')resetPuzzle(s)
 else if(k==='inspect'){inspect(s,v);say(current(s).survey.clues[v])}
 else if(k==='pickq'){
  if(current(s).type==='choice')decide(s,v)
  else puzzle(s,v)
 }
 else if(['hit','skill','guard'].includes(k)){battle(s,k);flash=true}
 else if(k==='assist'||k==='retry')repeatFight(s,k==='assist')
 else if(k==='wear'){
  const it=goods[v]
  equip(s,it.slot,v)
  notice=it.name+' 착용 완료';say(notice)
 }
 else if(k==='next'&&r.phase==='win'){
  if(r.replay){r.phase='end';switchPage('journal',current(s).region)}
  else if(s.done===50)r.phase='end'
  else begin(s,s.done)
  say(r.phase==='end'?ending(s)[0]:current(s).title)
 }
 else changed=panelAction(s,k,v)
 if(changed)save()
 const run=getGame()?.run
 if(prev==='go'&&run?.phase==='win'){sfx('win');say('퀘스트 완료. '+current(s).end)}
 else{
  sfx(['hit','skill','guard'].includes(k)?'attack':'pick')
  if(run?.phase==='lost')say('잠깐 쉬고 다시 도전해요.')
  else if(run?.msg&&['pickq','hit','skill','guard'].includes(k))say(run.msg)
 }
 if(oldPage!==page||prev!==run?.phase)focus='new'
 render(keyboard?focus:'')
 if(!widget&&(oldPage!==page||prev!==run?.phase)&&root.getBoundingClientRect().top<-25)root.scrollIntoView({block:'start'})
}
screen.addEventListener('click',e=>{
 const b=e.target.closest('button[data-do]')
 if(b&&!b.disabled)act(b.dataset.do,e.detail===0)
})
root.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&page){e.preventDefault();act('close',true)}
})
render()
