import {readFileSync,readdirSync} from 'node:fs'
import {build} from 'esbuild'
import assert from 'node:assert/strict'
const js=(await build({stdin:{contents:"export {figurePose,activity} from './src/pose';export * as Movement from './src/motion';export * as Life from './src/life';export * from './src/voice';export * from './src/town';export * from './src/hollow';export * from './src/companions';export * from './src/sound';export * from './src/foley';export * from './src/bindings';export * from './v34/src/figures';export * from './src/storage';export * from './src/bloom';export * from './src/coast';export * from './src/winter';export * from './src/folk';export * from './src/match';export * from './src/deep';export * from './src/loom';export * from './src/wind';export * from './src/tide';export * from './src/game';export * from './src/world';export * from './src/data'",resolveDir:process.cwd()},bundle:true,platform:'node',write:false,format:'esm'})).outputFiles[0].text
const {figurePose,activity,Movement,Life,sap,favor,shortcuts,voices,spells,treeLevel,fruit,finishBeat,localWord,beacon,unlocked,challenge,townOf,supplies,plans,improve,buildAt,removeAt,relocate,gather,refill,guests,celebrate,hoop,finds,toss,trailStep,nextTrail,freshCamp,checkHunt,enterDen,walkDen,availableDen,hasPrize,pinPrize,dens,befriend,accompany,hearts,rank,played,Picnic,pattern,rememberOutfit,recall,setTie,acquire,hasSound,profiles,wordCue,cue,tracks,binding,moveDirection,buds,drawHero,restore,save,settings,slots,catalog,seed:discover,plant,list,garden,meet,useWord,cleared,count,honours,Coast,newTrack,slopes,winterWords,sceneIndex,tales,blossoms,newWinter,stalls,tokens,fairWords,newFestival,Match,fresh,deep,seaWords,newDive,seaBoss,worlds,home,dist,route,walkable,valid,Weaving,kite,threads,windWords,threatened,newFlight,newVoyage,upgrade,letters,keepers,sail,createSave,Expedition,earn,items,words,story,topics,tasks,pets,learn,mobs,buy,wear,attributes,npcNames,level}=await import('data:text/javascript;base64,'+Buffer.from(js).toString('base64'))
assert.equal(words.length,1000)
{
 const shapes=readdirSync('public/forms').sort()
 const required=['knight','mage','healer','boy','girl','elder','mori','straw','moon','sky','sea','market','snow',
  'gulp','heron','dragon','whale','king','winter','slime','shroom','crab','bat','rock','bud','drumlord','frost',
  'puff','puffer','ray','octopus',...pets.filter(p=>p.key!=='cat').map(p=>p.key)]
 assert.deepEqual(shapes,required.map(k=>k+'.js').sort())
 let bytes=0
 for(const path of shapes){
  const encoded=readFileSync('public/forms/'+path,'utf8').trim()
  bytes+=encoded.length
  const prefix='globalThis.urimalForm('+JSON.stringify(path.slice(0,-3))+','
  assert(encoded.startsWith(prefix)&&encoded.endsWith(')'),path)
  const pack=JSON.parse(encoded.slice(prefix.length,-1))
  const verts=Buffer.from(pack.xyzuv,'base64'),faces=Buffer.from(pack.index,'base64')
  const image=Buffer.from(pack.albedo,'base64')
  assert.equal(image.readUInt16BE(0),0xffd8,path);assert.equal(image.readUInt16BE(image.length-2),0xffd9,path)
  assert(verts.length>1000&&verts.length%10===0&&faces.length>2000&&faces.length%6===0,path)
  for(let i=0;i<faces.length;i+=2)assert(faces.readUInt16LE(i)<verts.length/10,path)
 }
 assert(bytes<10*1024*1024)
 console.log(shapes.length,'field shapes, face indices and colors checked',bytes)
}
// The original source of each archived release stays independent of the new art.
for(const name of ['cover','heroes','props','views','pets','foes','soils']){
 const buf=readFileSync('public/art/'+name+'.webp')
 assert.equal(buf.subarray(8,12).toString(),'WEBP')
 assert(buf.length>100000)
}
assert(readFileSync('v34/screen.html','utf8').includes('우리말 원정대 3.4'))
assert(readFileSync('v35/screen.html','utf8').includes('우리말 원정대 3.5'))
assert(readFileSync('v36/screen.html','utf8').includes('우리말 원정대 3.6'))
assert(readFileSync('v37/screen.html','utf8').includes('우리말 원정대 3.7'))
assert(readFileSync('v38/screen.html','utf8').includes('우리말 원정대 3.8'))
assert(readFileSync('v39/screen.html','utf8').includes('우리말 원정대 3.9'))
assert(readFileSync('v40/screen.html','utf8').includes('우리말 원정대 4.0'))
assert(readFileSync('v41/screen.html','utf8').includes('우리말 원정대 4.1.2'))
assert(readFileSync('v42/screen.html','utf8').includes('우리말 원정대 4.2'))
assert(readFileSync('screen.html','utf8').includes('우리말 원정대 5.0'))
{
 const hall=JSON.parse(readFileSync('scene/hall.json','utf8'))
 assert.deepEqual(Object.keys(hall).sort(),['albedo','index','xyzuv'])
 const pointCount=Buffer.from(hall.xyzuv,'base64').length/10
 const faces=Buffer.from(hall.index,'base64')
 assert(Number.isInteger(pointCount)&&pointCount>0&&pointCount<65536)
 assert(faces.length>0&&faces.length%6===0)
 for(let i=0;i<faces.length;i+=2)assert(faces.readUInt16LE(i)<pointCount)
 assert.equal(Buffer.from(hall.albedo,'base64').readUInt16BE(0),0xffd8)
}
assert.equal(Object.keys(tracks).length,11)
for(const key of [...Object.keys(tracks),'leaf','brook','gust','tide','square','crystal','foley','rewards']){
 const buf=readFileSync('audio/'+key+'.mp3')
 assert(buf.length>40000&&buf.length<1500000&&buf.subarray(0,3).toString()==='ID3')
}
const styles=new Set()
for(const w of words){
 assert.equal(hasSound(w.no),w.topic===11)
 if(!hasSound(w.no))continue
 const sounds=[]
 wordCue({sample:(...a)=>sounds.push(['s',...a]),sweep:(...a)=>sounds.push(['w',...a])},w.no)
 assert(sounds.length&&sounds.every(s=>s.slice(1).every(Number.isFinite)),w.word)
 styles.add(JSON.stringify(sounds))
}
assert.equal(styles.size,50)
for(const effect of ['jump','land','foot0','foot1','foot2','foot3','foot4','foot5','swing','bolt','ray','spin','meteor','sun','victory','heart','level','quest','chapter']){
 let hits=0
 cue({sample:()=>hits++,sweep:()=>hits++},effect)
 assert(hits,effect)
}
assert(profiles[0].word>profiles[0].fx&&profiles[0].music<profiles[1].music)
console.log('11 scores, 6 landscapes, both banks and 50 distinct word scenes verified')
// Guard the Korean vocabulary of all chapters, including wrong answers, titles and hints.
const retired=/갤러리|아바타|인벤토리|애니메이션|오로라|타이틀|스타일|캐슬|월드맵|꾸미기 샵|프로필|인터페이스|디자인|시스템|메인 화면|이펙트|슬라이드|스키장|썰매 레이스|드래곤|스노우|스노볼|대시보드|부스터|아이템|콤보|체크포인트|매직|플레이|랭킹|이벤트|챌린지|가이드|코인|스타트|리턴|체크|트로피|포인트|레이스|카운트|리더|액션|보너스|미니게임|랭킹|라운드 수|아이디|콤보|마법사 스태프|타이머|던전|리듬|리플레이|플레이어|퀴즈|보너스|캐릭터|게임|힐러|레벨|퀘스트|몬스터|보스|골렘|슬라임|아이템|스킬|캐릭터|펫|튜토리얼|인벤토리|스테이지|미션|메뉴|버튼|점프|스위치|가방|오븐|케이크|주스|빵|쿠키|푸딩|커피|브라우저|스타트|리셋|보너스|아이콘|카드|터치|픽셀|마우스|키보드|조이스틱|스페이스|콤보|판타지|(?:\bLv\.|\bRPG\b)/
for(const name of ['screen.html',...readdirSync('src').map(f=>'src/'+f)]){
 const m=readFileSync(name,'utf8').replace(/https:\/\/[^"'\s<>]+/g,'').match(retired)
 assert(!m,name+' '+m?.[0])
}
// 여섯 마당을 오가는 동안 쓰는 말은 낱말집과 한 글자도 다르지 않아야 한다.
{
 for(const k of [false,true]){
  assert.equal(binding('KeyV',k),'town');for(let j=0;j<3;j++)assert.equal(binding(['KeyZ','KeyX','KeyC'][j],k),'quickWord:'+j)
  assert.equal(binding('KeyR',k),'speak');assert.equal(binding('KeyT',k),'voices')
 }
 for(const [i,spell] of spells.entries()){
  assert.equal(words[spell.no-1].word,spell.name)
  const s=createSave(i%3),g=new Expedition(s,()=>{})
  g.stopped=true;assert(!g.perform(i));g.stopped=false
  assert(!g.perform(-1));assert(!g.perform(9))
  assert(g.perform(i));assert(g.voice.active(i));assert.equal(s.voices.used,1<<i)
  assert(!g.perform(i));assert.equal(count(s),1);assert.equal(s.mastered.length,0)
  g.stopped=true;const wait=g.voice.wait;g.tick(1);assert.equal(g.voice.wait,wait);g.stopped=false
  if(i===4)assert(beacon(g))
  if(i===6)assert(g.bounce>2)
  if(i===7)assert(g.shield>2)
  for(let j=0;j<612;j++)g.tick(1/60)
  assert.equal(g.voice.wait,0);assert.equal(g.voice.remaining,0)
  assert(g.perform(i));assert.equal(s.mastered.length,0)
  assert(valid(structuredClone(s),s.job))
 }
 for(const hz of [24,30,60,120]){
  const s=createSave(0),g=new Expedition(s,()=>{}),e=g.spawn(22,s.x+46,s.y)
  e.wait=5;const hp=e.hp
  assert(g.perform(1))
  let rises=0,high=0
  for(let i=0;i<2*hz;i++){
   g.tick(1/hz)
   if(g.leap.high>27&&high<=27)rises++
   high=g.leap.high
  }
  assert.equal(rises,2);assert(e.hp<hp);assert(!g.leap.up);assert(!g.voice.rebounding)
 }
 for(const q of [2,4]){
  const s=createSave(0);s.q=q;s.zone=tasks[q].zone;s.done=[0,1]
  const g=new Expedition(s,()=>{})
  g.interact({kind:q===2?'sheep':'wood',n:2,name:'모으기',x:s.x,y:s.y})
  assert.equal(s.done.length,3);assert(g.returning);assert.equal(g.suggested,2)
  const h=new Expedition(upgrade(structuredClone(s),0),()=>{})
  assert(h.returning)
  const before=h.s.hp
  h.hurt(67);assert.equal(h.s.hp,before)
  h.voice.tick(16.1);h.invuln=0;h.hurt(67);assert(h.s.hp<before)
 }
 for(const i of [0,8]){
  const s=createSave(1),g=new Expedition(s,()=>{}),m=g.spawn(0,s.x+55,s.y)
  m.wind=.6;assert(g.perform(i))
  const at=m.x
  for(let j=0;j<100;j++)g.tick(.02)
  assert.equal(m.x,at);assert.equal(m.wind,0)
 }
 for(const job of [0,1,2]){
  const s=createSave(job),g=new Expedition(s,()=>{}),m=g.spawn(22,s.x+41,s.y)
  s.pet=0
  if(job===0){g.block=1;assert.equal(g.suggested,3);const hp=m.hp;assert(g.perform());assert(hp-m.hp>2*g.a.atk)}
  if(job===1){m.ice=1;assert.equal(g.suggested,6);const hp=m.hp;assert(g.perform());assert(hp-m.hp>2*g.a.atk)}
  if(job===2){s.hp=1;assert.equal(g.suggested,7);assert(g.perform());assert(g.balls.length>0&&s.hp>1)}
 }
 {
  const s=createSave(0),g=new Expedition(s,()=>{})
  assert(g.perform(5));let cross=false
  for(let i=0;i<120;i++){
   g.tick(1/60,-1,0)
   if(g.landing){
    cross=true;const safe=g.landing;assert(walkable(0,safe.x,safe.y,0))
    g.voice.wait=0;assert(!g.perform(2));g.voice.remaining=.005;g.tick(.02)
    assert(walkable(0,s.x,s.y,0));break
   }
  }
  assert(cross)
 }
 const s=createSave(2),before=s.gold
 assert.equal(treeLevel(s),0)
 for(let j=0;j<1000;j++){assert(fruit(s));assert.equal(count(s),j+1)}
 assert.equal(fruit(s),0);assert.equal(treeLevel(s),1);assert.equal(sap(s),10)
 assert.equal(sap(upgrade(structuredClone(s),2)),10)
 delete s.garden.leaves // 4.0 mature trees are retained
 assert.equal(treeLevel(s),7);assert.equal(s.mastered.length,0)
 assert.equal(s.gold,before);assert.equal(count(upgrade(structuredClone(s),2)),1000)
 for(let times=1;times<=2;times++){
  for(let [stage,move] of challenge.entries()){
   assert(!finishBeat(s,stage,8));assert(!finishBeat(s,stage+1,move.i))
   assert(finishBeat(s,stage,move.i));assert(!finishBeat(s,stage,move.i))
  }
  assert.equal(s.voices.giant,0);assert.equal(s.voices.wins,times);assert.equal(s.gold,before+80)
 }
 assert.equal(s.mastered.length,0)
 const g=new Expedition(s,()=>{});assert(g.perform(challenge[0].i));assert.equal(s.mastered.length,1)
 assert(g.voice.wait<3.1)
 const bad=createSave(1);bad.voices={choice:781,first:-7,giant:6,used:512,wins:0.4}
 assert.deepEqual(upgrade(bad,1).voices,{choice:-1,used:0,giant:0,wins:0})
 for(let i=0;i<6;i++){const old=newWinter(0);old.q=60;assert.equal(unlocked(old,i),i===5);s.q=60;assert(unlocked(s,i))}
 for(let k=0;k<3;k++){
  const s=[newDive,newFestival,newWinter][k](1),seen=new Set()
  for(let j=0;j<20;j++){
   const n=localWord(s,k);assert(!seen.has(n)&&words[n]);seen.add(n)
   ;(s[['met','stamps','flakes'][k]]??=[]).push(n+1)
  }
 }
 console.log('Nine active abilities, safe returns, hero pairings, two giant victories, 1000 fruit and chapter lights checked')
}
assert.equal(new Set(story.flat()).size,254)
for(let i=1;i<=5;i++)assert.equal(words.filter(w=>w.vol===i).length,200)
assert.equal(new Set(words.map(w=>w.topic)).size,topics.length)
assert.equal(letters.length,topics.length)
for(const [sender,request] of letters)assert(npcNames[sender]&&request.length>8)
assert.equal(items.length,120);assert.equal(mobs.length,30);assert.equal(tasks.length,60);assert.equal(pets.length,8)
assert.equal(new Set(worlds.flatMap(w=>w.props.filter(p=>p.kind==='npc').map(p=>p.n))).size,39)
assert.equal(new Set(words.map(w=>w.id)).size,words.length)
for(const w of words){
 assert(w.example&&w.word&&w.meaning&&w.page&&w.answer&&w.wrong.length)
 assert.doesNotMatch([w.word,w.meaning,w.example,w.answer,...w.wrong].join(' '),/[a-zA-Z\p{Script=Han}]/u,w.id)
 assert.equal(new Set([w.answer,...w.wrong]).size,w.wrong.length+1,w.id)
 assert(!w.example.includes(w.answer),w.id)
}
for(const w of worlds){
 for(const p of w.props.filter(p=>p.name)){
  let a=route(w.id,w.id?{x:100,y:320}:home,p,60)
  assert(a.length&&dist(a.at(-1),p)<29,'Unreachable '+w.id+' '+p.name)
 }
}
for(let j=0;j<3;j++)for(let easy of [false,true]){
 let s=createSave(j);s.easy=easy;s.assist=true;s.auto=true;s.short=false
 let falls=0
 let g=new Expedition(s,(e,m)=>{if(e==='rest')falls++})
 let times=[],t=0
 for(const [i,q] of tasks.slice(0,10).entries()){
  assert.equal(i,s.q)
  let count=0
  while(s.phase==='field'&&count<30*110){
   if(!g.following&&!g.walk.length&&count%8===0)g.guide()
   if(g.nearest(88)&&count%12===0){g.attack(1);g.attack(3)}
   if(s.hp<g.a.hp*.42&&count%36===0)g.eat()
   g.tick(1/30);count++
  }
  t+=count
  assert.equal(s.phase,'word',JSON.stringify({i,j,easy,x:s.x,y:s.y,z:s.zone,go:g.goal(),hp:s.hp,done:s.done,falls}))
  learn(s,story[i][1],false);assert(s.mistakes.length);learn(s,story[i][1],true);assert(!s.mistakes.length)
  earn(s);assert.equal(s.phase,'prize');assert.equal(s.q,i+1)
  g.next()
  times.push(Math.round(count/30))
  s=JSON.parse(JSON.stringify(s));assert(valid(s,j))
  g=new Expedition(s,(e)=>{if(e==='rest')falls++})
 }
 assert.equal(s.phase,'ending');assert.equal(level(s),10);assert.equal(s.zone,0)
 console.log('Job',j,'easy',easy,'cleared 10 quests; revivals',falls,'simulated field seconds by quest',times.join(','))
}
const s=createSave(0)
assert(buy(s,5));wear(s,5);assert.equal(attributes(s).hp,123);wear(s,5);assert.equal(attributes(s).hp,118)
const a=createSave(1)
for(let i=0;i<1000;i++){learn(a,i,false);learn(a,i,true);learn(a,i,true)}
assert.equal(a.mastered.length,1000);assert.equal(a.rewarded.length,1000)
assert.equal(a.gold,2035);assert.equal(a.inventory[27],100);assert.equal(a.mistakes.length,0)
learn(a,281,false);assert(a.mastered.includes('283'));assert(!a.mastered.includes('282'))
// An old save keeps its 30 items, word progress and place in the first chapter.
const old=createSave(2)
old.short=false;old.inventory.length=30;old.q=10;old.xp=900;learn(old,33,true)
assert.equal(upgrade(old,2).inventory.length,120);assert.equal(old.mastered[0],'34')
old.assist=true
const g0=new Expedition(old,()=>{})
assert.equal(g0.goal().kind,'passage')
g0.guide();for(let k=0;k<180;k++)g0.tick(1/30)
assert.equal(old.zone,5);assert.equal(old.phase,'scene');assert.equal(g0.step.no,36)
const mail=newVoyage(1)
const routeMail=new Expedition(mail,()=>{})
learn(mail,230,false)
assert.equal(routeMail.letter(),230)
assert.equal(new Expedition(mail,()=>{}).letter(),230)
const slow=routeMail.a.speed
mail.hp=1
learn(mail,230,true);routeMail.light()
assert(routeMail.a.speed>slow&&mail.hp>1&&routeMail.hush===4&&routeMail.mailTime===10)
assert.equal(mail.lastMail,230);assert.equal(mail.mail,undefined)
assert.notEqual(routeMail.letter(),230)
for(const [i,t] of tasks.entries())if(i>=10&&i<30){
 const scenes=sail(i);assert.equal(scenes.length,t.count)
 for(const step of scenes){
  assert(words[step.no-1]);if(i<20)assert.equal(new Set(step.choices).size,3)
  assert(step.clue&&step.result&&step.line)
  assert.doesNotMatch([step.name,step.line,step.clue,...step.choices,step.result].join(' '),/[a-zA-Z\p{Script=Han}]/u)
 }
}
for(let job=0;job<3;job++)for(const easy of [false,true]){
 const s=newVoyage(job);s.easy=easy;s.assist=true;s.auto=true;s.short=false
 let falls=0,answers=0
 const onEvent=e=>{if(e==='rest')falls++}
 let g=new Expedition(s,onEvent)
 for(let q=10;q<20;q++){
  let ticks=0
  while(s.q===q&&ticks<2000){
   if(s.phase==='scene'){
    if(answers%2===1)g=new Expedition(s,onEvent)
    const idx=g.step.no-1
    learn(s,idx,false);learn(s,idx,true);g.resolve();answers++
    continue
   }
   if(!g.following&&!g.walk.length&&ticks%9===0)g.guide()
   if(g.nearest(95)&&ticks%12===0){g.attack(1);g.attack(3)}
   if(s.hp<g.a.hp*.38&&ticks%40===0)g.eat()
   g.tick(1/30);ticks++
  }
  assert.equal(s.phase,'prize',JSON.stringify({q,job,easy,zone:s.zone,x:s.x,y:s.y,aim:g.goal(),hp:g.boss?.hp,done:s.done,falls}))
  g.next();assert(valid(s,job))
 }
 assert.equal(s.phase,'ending');assert.equal(s.q,20);assert.equal(level(s),20)
 assert.equal(s.zone,5);assert.equal(answers,31);assert.equal(s.mastered.length,31)
 assert(s.seen.includes(16));assert.equal(s.gear[4],39);assert.equal(s.inventory.length,120)
 console.log('Moon river',job,'easy',easy,'complete',answers,'words; revivals',falls)
}
for(let no=1;no<=1000;no++){
 const k=kite(no),attempt=new Weaving(k,0)
 assert(k.choices.length>=2&&k.choices.length<=5, String(no))
 for(const [i,c] of k.choices.entries()){
  assert(c&&c.trim(),String(no))
  assert.equal(attempt.choose('stitch',i),i===k.choices.length-1?1:0,String(no))
 }
 assert(attempt.complete)
}
assert.equal(windWords.length,67)
assert.equal(threads.flat().length,31)
assert.equal(new Set(threads.flat().map(s=>s.mode)).size,5)
for(const t of threads.flat()){
 const answers=t.ids.map(n=>words[n-1].word)
 const loom=new Weaving(t,2)
 if(t.mode==='space'){
  assert(loom.choose('finish',0)<0)
  for(const g of t.sequence)loom.choose('gap',g)
  assert.equal(loom.choose('finish',0),1)
 }else{
  const seq=['join','weave'].includes(t.mode)?t.choices.map((_,i)=>i):t.sequence
  const bad=t.choices.findIndex(v=>v!==t.choices[seq[0]])
  assert(loom.choose('stitch',bad)<0)
  assert.equal(loom.path.picks.length,0)
  assert.equal(loom.choose('stitch',seq[0]),0)
  const saved=new Weaving(t,2,structuredClone(loom.path))
  for(let j=1;j<seq.length;j++)assert.equal(saved.choose('stitch',seq[j]),j===seq.length-1?1:0)
  assert(saved.complete)
 }
 if(t.mode==='weave')assert.equal(answers[0].replaceAll(' ',''),t.choices.join('').replaceAll(' ',''))
 else if(t.mode==='space')assert.equal(answers[0],t.labels.join(' '))
 else {
  assert.deepEqual(t.choices,answers)
  assert.equal(new Set(t.sequence).size,t.ids.length)
  for(const n of t.sequence)assert(n>=0&&n<t.ids.length)
 }
}
assert(!threatened('ring',0,0,76));assert(threatened('ring',49,0,76))
assert(!threatened('lane',50,0,32));assert(threatened('lane',0,127,32))
assert(threatened('cross',108,8,24));assert(!threatened('cross',48,48,24))
const withKite=newFlight(0)
const field=new Expedition(withKite,()=>{})
withKite.hp=10
field.cast(true);assert.equal(field.shield,8);assert(withKite.hp>10)
const health=withKite.hp;field.invuln=0;field.hurt(1000);assert.equal(withKite.hp,health)
const cloud=field.spawn(21,withKite.x+12,withKite.y)
field.cast(false);assert(cloud.hp<mobs[21].hp&&field.hush>3)
const oldMoon=newVoyage(1)
oldMoon.short=false;oldMoon.q=20;oldMoon.xp=1900;oldMoon.inventory.length=40
assert.equal(upgrade(oldMoon,1).inventory.length,120)
oldMoon.assist=true
const ship=new Expedition(oldMoon,()=>{})
assert.equal(ship.goal().n,10);ship.guide()
for(let t=0;t<180;t++)ship.tick(1/30)
assert.equal(oldMoon.zone,10);assert.equal(ship.step.no,481)
for(let job=0;job<3;job++)for(const easy of [false,true]){
 const s=newFlight(job);s.easy=easy;s.assist=true;s.auto=true;s.short=false
 let falls=0,answers=0
 const onEvent=e=>{if(e==='rest')falls++}
 let g=new Expedition(s,onEvent)
 for(let q=20;q<30;q++){
  let ticks=0
  while(s.q===q&&ticks<2600){
   if(s.phase==='scene'){
    assert(valid(s,job))
    g=new Expedition(s,onEvent)
    for(const no of g.step.ids)learn(s,no-1,true)
    g.resolve();answers++;continue
   }
   if(!g.following&&!g.walk.length&&ticks%9===0)g.guide()
   if(g.nearest(95)&&ticks%12===0){g.attack(1);g.attack(3)}
   if(s.hp<g.a.hp*.38&&ticks%40===0)g.eat()
   g.tick(1/30);ticks++
  }
  assert.equal(s.phase,'prize',JSON.stringify({q,job,easy,zone:s.zone,x:s.x,y:s.y,aim:g.goal(),hp:g.boss?.hp,done:s.done,falls}))
  g.next();assert(valid(s,job))
 }
 assert.equal(s.phase,'ending');assert.equal(s.q,30);assert.equal(level(s),30)
 assert.equal(s.zone,10);assert.equal(answers,31);assert.equal(s.mastered.length,67)
 assert(s.seen.includes(20));assert.equal(s.gear[4],49);assert.equal(s.inventory.length,120)
 console.log('Wind islands',job,'easy',easy,'complete',answers,'scenes; revivals',falls)
}
assert.equal(seaWords.length,36)
for(const [j,steps] of deep.entries()){
 assert.equal(tasks[30+j].count,steps.length)
 for(const a of steps){
  assert(words[a.id-1])
  assert.doesNotMatch(a.line+a.label,/[a-zA-Z\p{Script=Han}]/u)
 }
}
const fromSky=newFlight(2)
fromSky.q=30;fromSky.inventory.length=50;fromSky.xp=2900
assert.equal(upgrade(fromSky,2).inventory.length,120)
fromSky.assist=true
const swim=new Expedition(fromSky,()=>{})
assert.equal(swim.goal().n,15)
swim.guide()
for(let t=0;t<110;t++)swim.tick(1/30)
assert.equal(swim.zone,15);assert.equal(fromSky.done[0],538)
for(let job=0;job<3;job++)for(const easy of [false,true]){
 const s=newDive(job)
 s.easy=easy;s.assist=true;s.auto=true
 let falls=0
 const notice=e=>{assert(!['scene','word'].includes(e));if(e==='rest')falls++}
 let g=new Expedition(s,notice)
 for(let q=30;q<40;q++){
  let ticks=0,reloaded=false
  while(s.q===q&&ticks<2300){
   if(!g.following&&!g.walk.length&&ticks%9===0)g.guide()
   if(g.boss&&g.duel){
    if(job===0)g.held=true
    // Choose a wave distinct from the fifth heart and companion skill tested separately.
    if(job===1&&g.surgeWait<=0){s.mail=515;g.surge()}
    if(g.nearest(117)&&ticks%22===0)g.attack(1)
    if(s.hp<g.a.hp*.47&&ticks%25===0)g.eat()
   }
   g.tick(1/30);ticks++
   if(s.q===q&&s.done.length>0&&!reloaded){
    assert(valid(s,job));reloaded=true;g=new Expedition(s,notice)
   }
  }
  assert.equal(s.phase,'prize',JSON.stringify({q,job,easy,zone:s.zone,x:s.x,y:s.y,aim:g.goal(),hp:g.boss?.hp,done:s.done,falls}))
  if(seaBoss[q])assert(s.seen.includes(seaBoss[q]))
  g.next();assert(valid(s,job))
 }
 assert.equal(s.phase,'ending');assert.equal(s.q,40);assert.equal(level(s),40)
 assert.equal(s.zone,15);assert.equal(s.gear[4],59);assert(s.returns>0)
 assert(seaWords.every(id=>s.met.includes(id)))
 assert.equal(s.mastered.length,0);assert.equal(s.rewarded.length,0)
 console.log('Sea',job,'easy',easy,'reflections',s.returns,'revivals',falls)
}
for(const id of [541,454]){
 const s=newDive(1),g=new Expedition(s,()=>{})
 useWord(s,id,id===541?'친구 키우기':'친구와 별빛 쏘기')
 s.mail=id-1;g.surge()
 assert.deepEqual(s.mastered,[String(id)])
 assert.equal(useWord(s,id,'낱말 파도'),0)
}
const surgeSave=newDive(1),useWave=new Expedition(surgeSave,()=>{})
learn(surgeSave,889,false)
useWave.surge();assert.equal(surgeSave.lastMail,889);assert.equal(useWave.surgeTime,6);assert.deepEqual(surgeSave.mistakes,['890'])
for(let i=0;i<1000;i++){surgeSave.mail=i;useWave.surgeWait=0;useWave.surge();assert.equal(surgeSave.lastMail,i)}
assert.equal(surgeSave.met.length,1000)
const oldSea=newDive(1)
oldSea.inventory.length=60;oldSea.q=40;oldSea.xp=3900
assert.equal(upgrade(oldSea,1).inventory.length,120)
assert.equal(new Expedition(oldSea,()=>{}).goal().n,20)
assert.equal(new Set(fairWords).size,50)
for(const [n,t] of stalls.entries()){
 assert.equal(t.count,tasks[40+n].count);assert.equal(tokens[n].length,5)
 for(const id of tokens[n])assert(words[id-1].word)
}
for(const i of [0,1,2,3,4,5,6,7,8,9]){
 const m=new Match(fresh(i,74),0,false,74,false)
 assert(m.boost());assert(!m.boost());assert.equal(m.d.boosts,1)
 if(m.mode==='push'){
  m.steer(4);m.autoAim();assert(m.inRange)
  const initial=m.power
  for(let i=0;i<63;i++)m.tick(1/60)
  assert(m.strong&&m.power>initial*1.3)
  assert(m.act());assert(Math.hypot(m.player.vx,m.player.vy)>initial*1.3)
 }
}
function playFair(s,g){
 const d=s.booth
 assert(valid(s,s.job))
 const make=()=>new Match(d,s.job,s.easy,s.charm,s.pet===6,k=>{if(k==='point')g.fairPoint()})
 let m=make(),resumed=false
 for(let f=0;f<6000&&m.state!=='finished';f++){
  if(m.d.wins===1&&!resumed){m=make();resumed=true;assert(valid(structuredClone(s),s.job))}
  if(m.active&&m.inRange)m.act()
  m.tick(1/60)
 }
 assert.equal(m.state,'finished',JSON.stringify(d))
 assert.equal(d.wins,s.done.length)
 assert(g.finishFair(d));assert(!g.finishFair(d))
}
for(let job=0;job<3;job++)for(const easy of [false,true]){
 const s=newFestival(job);s.easy=easy;s.assist=true;s.auto=true
 const g=new Expedition(s,k=>{assert(!['word','scene'].includes(k))})
 for(let n=40;n<50;n++){
  g.guide()
  for(let t=0;t<640&&s.phase==='field';t++)g.tick(1/30)
  assert.equal(s.phase,'fair',JSON.stringify({n,job,x:s.x,y:s.y,goal:g.goal()}))
  playFair(s,g);assert.equal(s.phase,'prize')
  g.next()
 }
 assert.equal(s.q,50);assert.equal(level(s),50);assert.equal(s.zone,20)
 assert.equal(s.phase,'ending');assert.equal(s.pet,6)
 assert.equal(s.mastered.length,0);assert.equal(s.stamps.length,50)
 assert(s.gear[4]===69&&s.inventory.slice(70).every(x=>x===1))
 for(let j=71;j<120;j++){wear(s,j);assert.equal(s.charm,j);assert(valid(s,job))}
 console.log('Festival',job,easy,s.scores.join(','))
}
const all=newFestival(0),brushFan=new Expedition(all,()=>{})
for(let i=0;i<1000;i++){all.mail=i;assert.equal(brushFan.fan().no,i+1)}
assert.equal(all.stamps.length,1000);assert.equal(all.mastered.length,0)
// The sled uses the same action API and time step as its on-screen controls.
assert.equal(worlds.length,30)
assert.equal(new Set(winterWords.flat()).size,50)
for(const [i,s] of slopes.entries()){
 assert.equal(tales[i].length,5)
 assert.deepEqual(winterWords[i].map(n=>words[n-1].no),winterWords[i])
 assert.doesNotMatch([s.title,s.goal,s.tip,...tales[i],blossoms[i]].join(' '),/[A-Za-z\p{Script=Han}]/u)
 assert.equal(story[50+i].length,5)
 assert.equal(tasks[50+i].count,s.count)
}
const prior=newFestival(2)
prior.q=50;prior.xp=4900;prior.charm=74;prior.inventory[74]=1
prior.stamps=[73,23];prior.met=[10];learn(prior,128,true)
const keep=upgrade(structuredClone(prior),2)
assert.deepEqual(keep,prior)
assert.equal(new Expedition(keep,()=>{}).goal().n,25)
const broken=newWinter(2)
broken.phase='sled';broken.done=[510];broken.track={won:-3}
assert.equal(upgrade(broken,2).track.won,1)
assert.equal(broken.phase,'field')
assert(!upgrade(null,0));assert(!upgrade({q:60,zone:25},0))
const edge=new Coast(newTrack(0),1,false,false)
edge.tick(8);assert.equal(edge.path,0)
edge.act('jump');edge.tick(.4);assert(edge.h>60)
edge.act('duck');edge.tick(.2);assert(edge.low)
edge.tick(7);assert(edge.helped);assert.equal(edge.d.won,0)
assert(edge.boost(510));assert(!edge.boost(510));edge.tick(4)
assert(edge.d.won>0)
const completed=new Coast({...newTrack(0),won:4},0,false,false)
completed.tick(1.3);assert(completed.over&&completed.elapsed>1.25)
const expectGuard=new Coast({...newTrack(3),won:1,guard:true},0,false,false)
assert(expectGuard.guard)
expectGuard.act('throw');expectGuard.tick(1.1)
assert.equal(expectGuard.d.won,1);assert(expectGuard.target)
const fire=newWinter(0),spark=new Expedition(fire,()=>{})
for(let i=0;i<1000;i++){fire.mail=i;assert.equal(spark.spark().no,i+1)}
assert.equal(fire.flakes.length,1000);assert.equal(fire.mastered.length,0);assert(!fire.stamps)
function ride(s,g,replay=-1){
 let d=replay<0?s.track:newTrack(replay)
 function create(){return new Coast(d,s.job,s.easy,s.pet===7,k=>{if(k==='point'&&replay<0)g.trailPoint()})}
 let m=create(),resumed=false
 for(let f=0;f<6100&&!m.over;f++){
  if(d.won===1&&!resumed){
   resumed=true;d=structuredClone(d)
   if(replay<0){s.track=d;assert(valid(structuredClone(s),s.job))}
   m=create()
  }
  if(m.waiting)m.act('throw')
  if(m.cue.startsWith('지금 뛰')&&!m.h)m.act('jump')
  if(m.cue.startsWith('지금 숙')&&!m.low)m.act('duck')
  if(m.cue.includes('던져')){
   if(m.cue.includes('뛰면')&&!m.h)m.act('jump')
   if(!m.cue.includes('뛰면'))m.act('throw')
  }
  m.tick(1/60)
 }
 assert(m.over,JSON.stringify({d,cue:m.cue,h:m.h}))
 if(replay<0)assert.equal(s.done.length,d.won)
 assert(g.land(d,replay>=0))
 if(replay<0)assert(!g.land(d))
}
for(let job=0;job<3;job++)for(const easy of [false,true]){
 const s=newWinter(job);s.easy=easy;s.assist=true;s.auto=true
 const g=new Expedition(s,k=>{assert(!['word','scene','fair'].includes(k))})
 for(let n=50;n<60;n++){
  g.guide()
  for(let t=0;t<640&&s.phase==='field';t++)g.tick(1/30)
  assert.equal(s.phase,'sled',JSON.stringify({n,job,x:s.x,y:s.y,goal:g.goal()}))
  ride(s,g);assert.equal(s.phase,'prize')
  g.next()
 }
 assert.equal(s.q,60);assert.equal(level(s),60);assert.equal(s.zone,25)
 assert.equal(s.phase,'ending');assert.equal(s.pet,7)
 assert.equal(s.mastered.length,0);assert.equal(s.flakes.length,50)
 assert(s.records.every(x=>x>0))
 s.phase='field'
 const before=[s.gold,s.q,...s.inventory]
 ride(s,g,9);assert.deepEqual([s.gold,s.q,...s.inventory],before)
 console.log('Mountain',job,easy,s.records.join(','))
}
// A new adventure uses fewer prompts. Previously saved adventures keep their settings.
const tour=createSave(0)
const prompts=[0,0,0,0,0,0]
let path=new Expedition(tour,()=>{})
for(let n=0;n<60;n++){
 let ticks=0
 while(tour.q===n&&ticks++<2700){
  if(tour.phase==='sled'){ride(tour,path);continue}
  if(tour.phase==='fair'){playFair(tour,path);continue}
  if(tour.phase==='word'||tour.phase==='scene'){
   prompts[Math.floor(n/10)]++
   if(tour.phase==='word')earn(tour)
   else path.resolve()
  }else{
   const target=path.goal()
   if(!path.following&&!path.walk.length&&ticks%7===0){
    if(target&&target.kind!=='enemy'&&path.adjacent()?.kind===target.kind&&path.adjacent()?.n===target.n)path.interact()
    else path.guide()
   }
   if(tour.phase!=='field')continue
   path.held=!!path.nearest(path.job.reach)&&!path.bellStage
   if(path.nearest(91)&&ticks%10===0){path.attack(1);path.attack(3)}
   if(tour.hp<path.a.hp*.4&&ticks%21===0)path.eat()
   if(path.duel)path.held=true
   path.tick(1/30)
  }
 }
 assert.equal(tour.phase,'prize',JSON.stringify({n,x:tour.x,y:tour.y,target:path.goal(),hp:path.boss?.hp}))
 path.next()
 if(tour.phase==='ending')tour.phase='field'
 assert(valid(tour,0))
}
assert.deepEqual(prompts,[0,10,10,0,0,0])
assert(tour.mastered.length>=2);assert(Object.keys(garden(tour).uses).length>60)
console.log('Short path',prompts)
assert.equal(honours(tour).length,6)
assert(story.flat().every(i=>garden(tour).first[i+1]))
const oldSnow=newWinter(2)
oldSnow.flakes=[65,66]
delete oldSnow.garden
const from25=upgrade(structuredClone(oldSnow),2)
assert.equal(count(from25),2)
assert.equal(oldSnow.garden,undefined)
assert.equal(cleared(from25,4),0)
assert.equal(from25.mastered.length,0)
const bouquet=createSave(2)
for(let i=0;i<1000;i++)assert(discover(bouquet)>0)
assert.equal(discover(bouquet),0)
assert.equal(list(bouquet).length,1000)
assert.equal(bouquet.mastered.length,0)
plant(bouquet,875);plant(bouquet,875)
assert.equal(list(bouquet)[0],875)
assert.equal(new Set(list(bouquet)).size,1000)
const seed=createSave(1)
for(const w of words){
 meet(seed,w.no,1)
 meet(seed,w.no,1)
}
assert.equal(count(seed),1000)
assert.equal(garden(seed).again.length,0)
assert.equal(seed.mastered.length+seed.rewarded.length,0)
meet(seed,65,3,-1,-1)
meet(seed,65,3,-1,-1)
assert.deepEqual(garden(seed).again,[65])
const oldGold=seed.gold
learn(seed,64,true);learn(seed,64,true)
assert.equal(seed.gold,oldGold+2)
assert.equal(seed.mastered.length,1)
assert.equal(seed.rewarded.length,1)
assert.equal(count(upgrade(JSON.parse(JSON.stringify(seed)),1)),1000)
// Draw every pose on a strict test surface, including the last attainable outfit.
for(let job=0;job<3;job++)for(let direction=0;direction<4;direction++){
 for(const gear of [[0,-1,10,-1,-1,0,0],[65,66,67,68,69,3,6]]){
  const images=[]
  for(let frame=0;frame<16;frame++){
   let left=0,top=0,origin=[0,0]
   const cells=Array(48*48).fill('')
   drawHero({
    save(){origin=[left,top]},restore(){[left,top]=origin},
    translate(x,y){left+=x;top+=y},
    fillRect(x,y,w,h){
     x+=left;y+=top
     if(direction===1)x=48-x-w
     assert(x>=0&&y>=0&&x+w<=48&&y+h<=48,[job,direction,frame,x,y,w,h].join(','))
     for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++)cells[j*48+i]=this.fillStyle
    }
   },job,frame,direction,gear)
   assert(cells.filter(Boolean).length>260)
   images.push(cells.join(','))
  }
  assert.notEqual(images[1],images[3])
  assert.notEqual(images[6],images[7])
  assert.notEqual(images[7],images[8])
 }
}
console.log('Archived 3.4 hero poses checked in all four directions')
// Input by position, independent of spelling and Korean composition mode.
for(const [key,action] of Object.entries({KeyA:'attack:0',KeyS:'act',KeyD:'attack:2',KeyF:'attack:1',KeyQ:'attack:4',KeyE:'word',Space:'leap'})){
 assert.equal(binding(key),action)
 assert.equal(moveDirection(key),-1)
}
assert.equal(binding('Space',true),'attack:0');assert.equal(binding('KeyJ',true),'leap')
assert.equal(moveDirection('KeyA',true),1);assert.equal(moveDirection('KeyS',true),3)
for(const hz of [24,30,60,120]){
 const s=createSave(0),g=new Expedition(s,()=>{}),dt=1/hz
 s.auto=false
 s.pet=0
 let high=0,pet=0,over=0
 assert(g.jump());assert(!g.jump())
 for(let i=0;i<hz;i++){
  g.tick(dt,-1,0);high=Math.max(high,g.leap.high);pet=Math.max(pet,g.leap.friend)
  if(!walkable(0,s.x,s.y,0)){
   const point=g.landing
   assert(point&&walkable(0,point.x,point.y,0));over++
  }
  if(i*dt<.5&&!g.leap.up)assert.fail('Early landing')
 }
 assert(over>1&&high>32&&high<=33.01&&pet>23&&pet<25)
 assert.equal(g.leap.high,0);assert.equal(g.leap.friend,0);assert(!g.landing)
 assert(s.x<375);assert.deepEqual(s.airSeeds,[0]);assert.equal(count(s),2);assert.equal(s.mastered.length,0)
 assert(g.jump())
 for(let i=0;i<hz;i++)g.tick(dt,1,0)
 assert.deepEqual(s.airSeeds,[0]);assert.equal(count(s),2)
 // Stopping over a low obstacle must return to solid ground.
 Object.assign(s,{x:g.bud.x+19,y:g.bud.y})
 g.jump();for(let i=0;i<hz;i++)g.tick(dt,i<hz*.15?-1:0,0)
 assert(walkable(0,s.x,s.y,s.q))
 // A fence is passable in flight. Houses, locked bridges and edges stay solid.
 Object.assign(s,{x:376,y:266})
 for(let i=0;i<hz*.45;i++)g.tick(dt,0,-1)
 assert(s.y>250);g.jump()
 for(let i=0;i<hz*.8;i++)g.tick(dt,0,-1)
 assert(s.y<224);assert(!walkable(0,285,260,0,true))
 assert(!walkable(2,416,321,4,true));assert(!walkable(4,515,300,8,true))
 assert(!walkable(0,10,320,10,true))
}
for(let zone=0;zone<30;zone++){
 const s=createSave(0)
 Object.assign(s,{zone,q:Math.floor(zone/5)*10+9,x:buds[zone].x+19,y:buds[zone].y,auto:false})
 const g=new Expedition(s,()=>{})
 assert(walkable(zone,s.x,s.y,s.q),zone)
 g.jump();for(let i=0;i<11;i++)g.tick(1/60)
 assert(s.airSeeds?.includes(zone),zone)
 assert(garden(s).first[story[zone*2][0]+1])
}
{
 const s=createSave(0),g=new Expedition(s,()=>{})
 s.auto=false;g.invuln=0
 const m=g.spawn(2,s.x+23,s.y)
 m.hp=1000;m.wind=.26;m.target={x:s.x,y:s.y};m.radius=49
 const hp=s.hp
 g.jump();for(let i=0;i<18;i++)g.tick(1/60)
 assert.equal(s.hp,hp)
 g.attack();assert.equal(1000-m.hp,Math.ceil(g.a.atk*1.25))
 for(let i=0;i<49;i++)g.tick(1/60)
 m.wind=.01;m.target={x:s.x,y:s.y}
 g.tick(1/60);assert(s.hp<hp)
 g.stopped=true;assert(!g.jump());g.stopped=false
 g.jump();g.tick(.21);const hold=g.leap.high;g.stopped=true;g.tick(.3);assert.equal(g.leap.high,hold)
 g.stopped=false;g.initZone();assert(!g.leap.up)
 s.pet=1;g.tick(.05);g.interact();assert(g.petJoy>0)
 g.drops.push({x:s.x+63,y:s.y,item:-1,amount:6,ttl:4})
 const gold=s.gold;g.interact();assert.equal(gold+6,s.gold);assert(!g.drops.length)
}
console.log('Jump at four frame rates, low and tall barriers, safe landing, pet, air hit, ground dodge, 30 word seeds and bindings checked')
// Exercise prior releases with a private, in-memory store.

// 첫 길은 안내만 한다. 선택을 맡겼을 때만 예전처럼 도착과 함께 진행한다.
for(const help of [false,true]){
 const s=createSave(0),g=new Expedition(s,()=>{})
 assert(!s.assist&&!s.auto)
 s.assist=help;g.guide()
 for(let i=0;i<250;i++)g.tick(1/30)
 if(!help){
  assert.equal(s.phase,'field');assert.equal(s.q,0);assert.equal(count(s),0)
  assert.equal(g.adjacent().kind,'npc')
  g.interact()
  for(let j=0;j<30;j++)g.tick(1/30)
  assert.equal(garden(s).uses[527],'모리에게 다가가기')
  assert.equal(useWord(s,527,'모리에게 다가가기'),0)
  assert.equal(s.mastered.length,0)
  assert.equal(useWord(s,527,'말꽃 정원 산책'),2)
  assert.equal(useWord(s,527,'말꽃 정원 산책'),0)
  assert.deepEqual(s.mastered,['527']);assert.deepEqual(s.rewarded,[])
 }else assert(!garden(s).uses?.[527])
 assert.equal(s.q,1);assert.equal(s.phase,'prize')
 g.next();g.guide()
 for(let k=0;k<330;k++)g.tick(1/30)
 assert.equal(s.done.length,help?1:0)
}
for(const job of [0,1,2]){
 const s=createSave(job),g=new Expedition(s,()=>{})
 s.xp=400;s.pet=0
 const e=g.spawn(22,s.x+22,s.y),other=g.spawn(22,s.x+33,s.y)
 const atk=g.a.atk,initial=e.hp
 if(job===0){
  for(let n=0;n<3;n++){g.cd[0]=0;g.attack()}
  assert.equal(e.hp,initial-2*atk-Math.ceil(atk*1.85));assert.equal(g.swings,0)
  g.attack(1);const hp=e.hp
  e.wind=.01;e.radius=40;e.target={x:s.x,y:s.y};g.monsterTick(e,.02)
  assert.equal(g.block,0);assert.equal(e.hp,hp-2*atk)
 }else if(job===1){
  g.held=true
  for(let n=0;n<68;n++)g.tick(1/60)
  assert(e.ice>0&&other.ice>0);g.held=false;g.tick(.04);assert.equal(g.charge,0)
 }else{
  s.hp=7;g.attack(1);const hp=s.hp
  assert(g.gardenLight&&garden(s).uses[454])
  g.invuln=9
  for(let n=0;n<65;n++)g.tick(1/60)
  assert(s.hp>hp&&e.hp<initial)
  for(let n=0;n<260;n++)g.tick(1/60)
  assert.equal(g.gardenLight,undefined)
 }
}
// 종 줍기와 종 울리기는 자동 공격으로 건너뛸 수 없고 도중에 다시 열어도 이어진다.
{
 const s=createSave(1)
 Object.assign(s,{zone:4,x:680,y:325,q:9,xp:900,auto:true})
 const g=new Expedition(s,()=>{})
 assert(walkable(4,626,232,9))
 g.hit(g.boss,9999);assert.equal(s.bell,1)
 const hp=g.boss.hp;g.hit(g.boss,9999);assert.equal(g.boss.hp,hp)
 s.x=g.goal().x;s.y=g.goal().y;g.interact()
 assert.equal(s.bell,2)
 const h=new Expedition(upgrade(structuredClone(s),1),()=>{})
 assert.equal(h.bellStage,2);assert.equal(h.boss.hp,hp)
 h.s.x=h.boss.x-15;h.s.y=h.boss.y;h.interact();assert.equal(h.s.q,9)
 h.invuln=15
 for(let n=0;n<125&&!h.mouthOpen;n++)h.tick(1/30)
 assert(h.mouthOpen);assert.equal(h.s.phase,'field')
 h.interact();assert.equal(h.s.phase,'prize');assert.equal(h.s.q,10)
}
console.log('Guidance, words in two contexts, three occupations and bell rescue checked')

// Companions and equipment use only their own slot's progress.
for(let id=0;id<8;id++){
 const s=createSave(id%3)
 assert(!accompany(s,id))
 s.q=60;s.xp=5900
 assert(accompany(s,id))
 assert(befriend(s,'stroke'));assert(!befriend(s,'stroke'));assert.equal(hearts(s),1)
 for(let i=0;i<4;i++){
  for(const calm of [true,false]){
   const m=new Picnic(i,false,calm,id)
   for(let frames=0;frames<900&&!m.won;frames++){
    m.tick(1/60);if(m.inside&&m.ready)m.act(m.lane)
   }
   assert(m.won);assert.equal(m.act(),'wait')
   assert.equal(befriend(s,'play',i),calm)
  }
  assert(played(s,id,i));assert.equal(hearts(s),2+i)
 }
 assert.equal(rank(s),2)
 assert(accompany(s,(id+1)%8));assert.equal(hearts(s),0)
 assert(accompany(s,id));assert.equal(hearts(s),5)
 assert.equal(hearts(upgrade(JSON.parse(JSON.stringify(s)),s.job)),5)
}
{
 const s=createSave(1)
 s.q=12;s.pet=0;s.phase='word';accompany(s,0)
 earn(s);assert.equal(s.pet,0);assert.equal(hearts(s),1);assert.equal(s.thanks.at,13)
 earn(s);assert.equal(hearts(s),1)
 const game=new Picnic(0,false,false,1)
 for(let i=0;i<2;i++){
  assert.equal(game.act(),'miss')
  for(let k=0;k<14;k++)game.tick(1/60)
 }
 assert(game.inside);assert.equal(game.act(),'hit')
}
{
 const s=newWinter(0),before=attributes(s),inv=s.inventory.slice(),gold=s.gold
 for(const k of [-1,5,0.5,99])assert(!setTie(s,k,1))
 assert(!setTie(s,1,3))
 assert(rememberOutfit(s,0));assert(!rememberOutfit(s,2))
 for(let i=0;i<3;i++)assert(setTie(s,i,0))
 assert.equal(pattern(s).full,0);assert.equal(attributes(s).atk,before.atk+6)
 assert(Math.abs(attributes(s).special-before.special-.15)<.001)
 assert(rememberOutfit(s,1))
 for(let i=0;i<3;i++)setTie(s,i,1)
 assert.equal(attributes(s).hp,before.hp+18);assert.equal(attributes(s).def,before.def+3)
 s.hp=attributes(s).hp;wear(s,65)
 assert.equal(pattern(s).full,-1);assert.equal(s.hp,before.hp+12)
 wear(s,65);assert.equal(s.hp,before.hp+12)
 for(let i=0;i<3;i++)setTie(s,i,2)
 assert.equal(attributes(s).speed,before.speed+12)
 const g=new Expedition(s,()=>{});g.attack(2);assert.equal(g.cd[2],2.5)
 assert(recall(s,1));assert.equal(pattern(s).full,0)
 assert(recall(s,0));assert.deepEqual(attributes(s),before)
 assert.deepEqual(s.inventory,inv);assert.equal(s.gold,gold)
 s.outfits[0].gear[0]=9999
 const a=JSON.stringify(s);assert(!recall(s,0));assert.equal(JSON.stringify(s),a)
 s.bonds={0:{hearts:500,played:1}};s.ties=[1,2,-6]
 const fixed=upgrade(JSON.parse(JSON.stringify(s)),0)
 assert(!fixed.outfits[0]&&fixed.outfits[1]&&!fixed.ties);assert.equal(hearts(fixed,0),0)
 const broken=upgrade({...createSave(0),bonds:false,outfits:0,kept:'no',thanks:{pet:2,at:0,hearts:'0'},ties:''},0)
 assert.equal(broken.bonds,undefined);assert.equal(broken.outfits,undefined);assert.equal(broken.thanks,undefined);assert.equal(broken.kept,undefined);assert.equal(broken.ties,undefined)
 const v=createSave(0)
 assert(!setTie(v,1,0));acquire(v,999);acquire(v,5,-5);wear(v,999);assert.equal(v.inventory.length,120);assert.equal(v.inventory[5],0)
}
{
 const s=newVoyage(0);const g=new Expedition(s,()=>{})
 const e=g.spawn(20,s.x+43,s.y)
 for(const i of [0,1,2,3])befriend(s,'play',i)
 befriend(s,'stroke');g.attack(1)
 assert(g.balls.some(b=>b.enemy===e));assert(g.giftTime>0)
}
console.log('All eight companions, play rules, outfits, knots, damaged records and skill verified')
// Exhaust reachable states including returns, missing stars and unlit bridges.
{
 let total=0
 assert.equal(new Set(dens.flatMap(d=>d.ids)).size,21)
 assert(!enterDen(createSave(0),1));assert(!enterDen(newWinter(1),6))
 const s=newWinter(2),before=structuredClone(s),gold=s.gold
 for(const [i,den] of dens.entries()){
  assert.equal(den.floor.length,35)
  den.ids.forEach((no,k)=>assert(den.lines[k].includes(words[no-1].word),den.name+' '+no))
  for(const v of 'S123C')assert.equal([...den.floor].filter(t=>t===v).length,1)
  assert(availableDen(s,i));assert(!pinPrize(s,i))
  if(i<6){
   const other=newWinter(1),notices=[]
   other.zone=i*5
   const game=new Expedition(other,(e,m,n)=>notices.push([e,n]))
   const chest=game.interactables().find(p=>p.kind==='chest')
   assert(chest);other.x=chest.x;other.y=chest.y
   game.interact(chest);const reward=other.gold
   assert(other.opened.includes(chest.n))
   game.interact(game.interactables().find(p=>p.kind==='chest'&&p.n===chest.n))
   assert.equal(other.gold,reward);assert(notices.some(([e,n])=>e==='hollow'&&n===i))
  }
  const queue=[freshCamp(i)],seen=new Set(),tiles=new Set()
  for(const c of queue){
   const key=JSON.stringify(c)
   if(seen.has(key))continue
   seen.add(key);total++
   assert(nextTrail(i,c)>=0,den.name+key)
   for(let d=0;d<4;d++){
    const a=trailStep(i,c,d)
    if(!a)continue
    for(const n of a.path){assert(den.floor[n]&&den.floor[n]!=='#');tiles.add(n)}
    if(!a.win)queue.push(a.camp)
    else assert.equal(a.camp.stars,7)
   }
  }
  for(let n=0;n<35;n++)if(den.floor[n]!=='#')assert(tiles.has(n),den.name+n)
  for(let replay=0;replay<2;replay++){
   let c=enterDen(s,i)
   assert(c);assert(!walkDen(s,i,-1))
   for(let n=0;n<60;n++){
    const a=walkDen(s,i,nextTrail(i,c))
    assert(a)
    if(a.win){
     assert.equal(a.gold,replay?0:i===6?100:30);assert.equal(a.camp.steps,n+1)
     assert.equal(s.hunt.best[i],n+1);break
    }
    c=a.camp
    const resumed=upgrade(structuredClone(s),2)
    assert.deepEqual(resumed.hunt,s.hunt)
   }
   assert(!walkDen(s,i,0));assert(hasPrize(s,i));assert.equal(s.hunt.active,undefined)
   assert(pinPrize(s,i));assert.equal(s.hunt.wear,replay?-1:i)
  }
  for(const no of den.ids){assert.equal(s.garden.uses[no],den.name);assert.deepEqual(s.garden.first[no],[den.land*5,-1,11+i])}
 }
 assert.equal(s.gold,gold+280);assert.equal(s.hunt.won,127)
 for(const k of ['xp','q','job','hp','zone','inventory','gear','visited','opened','x','y','mastered'])assert.deepEqual(s[k],before[k])
 const odd=upgrade({...before,hunt:{won:2,wear:4,camps:{0:{stars:8,at:900},1:{at:3,stars:0,lit:false}},active:0}},2)
 assert.deepEqual(odd.hunt,{won:2,wear:-1,camps:{1:{at:3,stars:0,lit:false}}})
 assert.equal(checkHunt({...s,hunt:{won:'bad'}}).hunt,undefined)
 console.log('Hidden paths checked',total,'states; 21 stories, returns, awards, equipment, damaged saves')
}
// Each save owns its village. Earned and recovered materials must balance.
{
 const s=createSave(0),start=structuredClone(s)
 assert.deepEqual(supplies(s),[10,7,7]);assert(!s.town)
 const v=townOf(s)
 assert.deepEqual(guests(s),[]);assert(!celebrate(s))
 for(const a of [-1,1.1,15,44])assert(!buildAt(s,a,0))
 assert(!buildAt(s,1,16));assert(!removeAt(s,2))
 for(const [id,p] of plans.entries()){
  assert(p.say.includes(words[p.no-1].word),p.name)
  assert(buildAt(s,1,id));assert(!buildAt(s,1,0))
  assert.equal(garden(s).first[p.no][2],18)
  assert(improve(s,1));assert(!improve(s,1))
  assert(relocate(s,1,10));assert.equal(v.plots[10],id+16)
  assert(removeAt(s,10));assert(!removeAt(s,10))
  assert.deepEqual(supplies(s),[10,7,7])
 }
 assert(buildAt(s,2,1));assert(!buildAt(s,3,1))
 assert(buildAt(s,4,5));assert(buildAt(s,6,12))
 assert(relocate(s,2,4));assert.equal(v.plots[4],1);assert.equal(v.plots[2],5)
 assert(!celebrate(s));assert(!toss(s,4));assert(!v.catches)
 const before=supplies(s)
 for(let n=0;n<3;n++){const target=hoop(v);assert(toss(s,target));assert(!toss(s,target))}
 assert.deepEqual(supplies(s),before.map(n=>n+1));assert(!celebrate(s))
 s.q=start.q=1;assert(Life.welcome(s,0));assert(celebrate(s))
 assert(v.festival&&v.night);assert(removeAt(s,2));assert(celebrate(s))
 assert(!gather(s,3));assert(!refill(s))
 const pick=supplies(s)
 for(const slot of finds){assert(gather(s,slot));assert(!gather(s,slot))}
 assert.deepEqual(supplies(s),pick.map(n=>n+4));assert(refill(s));assert(!refill(s))
 assert.deepEqual(upgrade(structuredClone(s),0).town,v)
 for(const key of ['job','q','phase','xp','hp','gold','inventory','gear','opened','x','y','visited','pet'])assert.deepEqual(s[key],start[key])
 const a=newWinter(2)
 assert.deepEqual(supplies(a),[10,7,7])
 a.q=60;a.opened=[1,1,2];a.hunt={won:3}
 assert.deepEqual(supplies(a),[36,25,25]);assert.equal(guests(a).length,8)
 a.town={plots:Array(80).fill(17),picked:65535,first:900,last:-1,collected:[1,-2,3],guest:-55,catches:-2,night:'yes'}
 const fixed=upgrade(a,2)
 assert.equal(fixed.town.plots.length,15);assert(supplies(fixed).every(n=>n>=0))
 assert.equal(fixed.town.picked,0);assert(!fixed.town.night)
 assert.deepEqual(fixed.town.collected,[1,0,3]);assert.deepEqual(fixed.inventory,a.inventory)
 console.log('Village materials, 16 structures, upgrades, swap, gathering, play, celebration, saves and corruption checked')
}
// Exercise the joints used by the live renderer, including the wrap between steps.
for(let d=0;d<4;d++){
 for(let f=0;f<=activity.sleep;f++){
  const pose=figurePose(f,d)
  for(const [i,armed] of [[-1,false],[1,false],[1,true]]){
   const {sx,sy,ex,ey,x,y}=pose.arm(i,armed&&!pose.atPlay)
   const boot=pose.foot(i)
   assert(boot.y<=47&&boot.x>4&&boot.x<44)
   assert(Math.hypot(x-pose.headX,y-pose.headY-4)>12,'hand on face')
   for(const length of [Math.hypot(sx-ex,sy-ey),Math.hypot(x-ex,y-ey)])
    assert(length>=3&&length<5.2,'arm joint out of reach')
   if(!pose.walk)continue
   const next=figurePose(Movement.walkFrame((f%16+1)/16,pose.low),d).arm(i,armed)
   assert(Math.hypot(next.x-x,next.y-y)<1.5&&Math.hypot(next.ex-ex,next.ey-ey)<1.5,'arm jumps between steps')
  }
 }
}
assert(figurePose(13,0).arm(-1,false).x>figurePose(0,0).arm(-1,false).x)
assert(figurePose(activity.duck,3).headY>figurePose(activity.sled,3).headY)
// Pace is a physical speed multiplier, never a change to combat clocks or save data.
{
 const before=createSave(0)
 assert.equal(Movement.pace,1.5)
 for(const hz of [20,24,30,60,90,120,144])for(const job of [0,1,2]){
  const s=createSave(job),g=new Expedition(s,()=>{}),dt=1/hz
  const start=s.x
  for(let i=0;i<hz/2;i++)g.tick(dt,1,0)
  const a=s.x
  for(let i=0;i<hz/2;i++)g.tick(dt,1,0)
  assert(Math.abs((s.x-a)*2-148.5)<.001)
  assert(Math.abs(s.x-start-146.54)<.01)
  const end=s.x;g.tick(dt);assert.equal(s.x,end);assert(!g.moving);assert.equal(g.stride.frame(),0)
  assert.equal(g.a.speed,99)
  Object.assign(s,{x:38,y:320});g.initZone()
  for(let i=0;i<hz;i++)g.tick(dt,-1,0)
  assert.equal(s.x,38);assert(!g.moving);assert.equal(g.stride.frame(),0)
  Object.assign(s,{x:450,y:356});g.initZone()
  const left=s.x,top=s.y
  for(let i=0;i<hz/2;i++)g.tick(dt,1,-1)
  assert(Math.abs(s.x-left-(top-s.y))<.01)
  assert(Math.abs(Math.hypot(s.x-left,s.y-top)-72.29)<.05)
  g.stopped=true;const saved=structuredClone(s);g.tick(.1,1,0);assert.deepEqual(s,saved)
  g.stopped=false;g.tick(dt);assert(!g.moving)
  Object.assign(s,{x:450,y:356});g.initZone()
  g.guide();for(let i=0;i<hz&&g.following;i++)g.tick(dt)
  assert(!g.following);assert.equal(g.adjacent()?.n,0)
  for(let i=0;i<hz;i++)g.tick(dt)
  assert(dist(s,g.partner)<26)
 }
 assert.deepEqual(before,createSave(0))
 const seq=Array.from({length:16},(_,i)=>Movement.walkFrame(i/16))
 assert.equal(new Set(seq).size,16)
 assert.equal(Movement.facing(1,.99,3),3)
 assert.equal(Movement.facing(1,1.01,3),3)
 assert.equal(Movement.facing(1,-4,3),2)
 console.log('Pace, diagonal movement, blocked feet, stopping, pause, guidance and companion checked at seven refresh rates')
}
// A visit is isolated per adventurer. All entrances stay reachable on a fully built board.
{
 const s=createSave(0),v=Life.life(s)
 assert.equal(Life.grade(s),0);assert(!Life.welcome(s,0));assert(!Life.feed(s))
 for(const [index,n] of Life.actions.entries())assert(Life.notes[index].includes(words[n-1].word))
 for(const [i,n] of Life.birdWords.entries())assert(Life.birdSteps[i].includes(words[n-1].word))
 assert.equal(Life.levels.length,8);assert.equal(Life.people.length,8)
 for(const [i,p] of Life.people.entries()){
  s.q=p.at-1;assert(!Life.letters(s).includes(i))
  s.q++;assert.deepEqual(Life.letters(s),[i]);assert(Life.welcome(s,i))
  assert(!Life.welcome(s,i));assert.deepEqual(Life.letters(s),[])
 }
 assert.equal(Life.grade(s),6)
 assert(Life.feed(s));assert.equal(v.helped,2)
 assert(!Life.nest(s,1))
 for(let i=0;i<3;i++){assert(Life.nest(s,i));assert(!Life.nest(s,i))}
 assert.equal(Life.grade(s),7)
 for(const [i,p] of Life.people.entries())if(p.job!==19){
  assert(buildAt(s,7,p.job));assert(Life.visit(s,7).includes(p.name+'의 부탁'));assert(!Life.visit(s,7).includes(p.name+'의 부탁'))
  assert(removeAt(s,7))
 }
 assert.equal(v.helped,255)
 assert(Life.arrange(s,0,5));assert.deepEqual(v.furniture,[5,1,3]);assert(!Life.arrange(s,0,9))
 assert(buildAt(s,0,7));v.water=1
 assert(Life.water(s,0));assert(Life.water(s,0).includes('콸콸'));assert.equal(v.water,0)
 assert(Life.water(s,0));assert.equal(v.garden,3)
 assert(Life.water(s,0));assert(Life.water(s,0).includes('졸졸'))
 s.inventory[25]=1;const before=s.gold
 assert(!Life.sell(s,0));assert(Life.sell(s,25));assert(!Life.sell(s,25))
 assert(s.gold>before);assert.equal(s.inventory[25],0)
 assert.deepEqual(shortcuts(s),[2,4,7]);favor(s,4);favor(s,3);favor(s,4);favor(s,45);assert.deepEqual(shortcuts(s),[4,3,2])
 const saved=upgrade(structuredClone(s),0)
 assert.deepEqual(saved.life,v);assert.deepEqual(shortcuts(saved),shortcuts(s))
 const old=newWinter(2);old.q=50;assert.deepEqual(Life.letters(old),[])
 old.q=60;assert.deepEqual(Life.letters(old),[7])
 old.life={residents:255,helped:255,furniture:[-1,4,4],water:400,x:0,y:-1,clock:18,nest:-1}
 const fixed=upgrade(old,2).life;assert.deepEqual(fixed.furniture,[1,5,3]);assert.equal(fixed.x,440);assert.equal(fixed.helped,128)
 assert.equal(fixed.water,0);assert.equal(fixed.nest,0)
 const b=townOf(s)
 for(const offset of [0,7,16]){
  b.plots=Array.from({length:15},(_,i)=>(i+offset)%16+(offset===16?16:0))
  const walls=Life.blocks(s);assert.equal(walls.length,15)
  for(let i=0;i<15;i++){const p=Life.spot(i);assert(!Life.open(walls,p.x,p.y))}
  for(let i=0;i<19;i++){
   const a=Life.door(i),route=Life.pathTo(walls,Life.spawn,a)
   const clear=(x,y)=>Life.open(walls,x,y)
   for(const start of [Life.spawn,Life.door((i+10)%19)]){
    const p={...start},way=Movement.straighten(start,Life.pathTo(walls,start,a),clear)
    for(let j=0;j<160&&way.length;j++){
     assert(Movement.advance(p,way,365*Movement.pace/(j%2?30:60),clear))
     assert(clear(p.x,p.y))
    }
    assert(dist(p,a)<.01)
   }
   assert.deepEqual(route.at(-1),a);assert(route.every(k=>Life.open(walls,k.x,k.y)))
   assert.deepEqual(Life.pathTo(walls,a,Life.door((i+1)%19)).at(-1),Life.door((i+1)%19))
  }
 }
 console.log('Village checked · 8 residents, 8 grades, requests, water, snacks, decor, 19 entrances, old and damaged saves')
}
const fixture=new Map(),v25='urimal.v2.'+catalog.version,v30='urimal.v3.'+catalog.version,v31='urimal.v31.'+catalog.version,v32='urimal.v32.'+catalog.version
const v33='urimal.v33.'+catalog.version,v34='urimal.v34.'+catalog.version,v35='urimal.v35.'+catalog.version,v36='urimal.v36.'+catalog.version,v37='urimal.v37.'+catalog.version,v38='urimal.v38.'+catalog.version,v39='urimal.v39.'+catalog.version,v40='urimal.v40.'+catalog.version,v50='urimal.v50.'+catalog.version
const latest=JSON.stringify({slots:[createSave(0),seed,...Array(16).fill(null),newWinter(2)],settings:{selected:2,open:true,calm:true}})
fixture.set(v25,JSON.stringify({slots:[createSave(0),newVoyage(1)],settings:{selected:1,open:true}}))
fixture.set(v30,latest)
const saved31=JSON.parse(latest)
saved31.slots[0].gold=4321
Object.assign(saved31.settings,{side:true,shortcut:4})
fixture.set(v31,JSON.stringify(saved31))
const saved32=structuredClone(saved31)
saved32.slots[0].gold=7532
Object.assign(saved32.settings,{arrows:true,roomy:true})
fixture.set(v32,JSON.stringify(saved32))
Object.defineProperty(globalThis,'localStorage',{value:{
 getItem:k=>fixture.get(k)??null,
 setItem(k,v){assert.equal(k,v50);fixture.set(k,v)}
},configurable:true})
assert.equal(settings.audio,false)
const saved33=structuredClone(saved32)
saved33.slots[0].airSeeds=[1,7,11]
Object.assign(saved33.settings,{audio:true,classic:true,practised:true})
fixture.set(v33,JSON.stringify(saved33))
const saved34=structuredClone(saved33)
saved34.slots[0].gold+=137
saved34.settings.mix={master:63,music:11,fx:37,nature:42,word:88}
fixture.set(v34,JSON.stringify(saved34))
const saved35=structuredClone(saved34)
saved35.slots[0].gold+=55
saved35.slots[0].auto=true
fixture.set(v35,JSON.stringify(saved35))
const saved36=structuredClone(saved35)
saved36.slots[0].gold+=175
saved36.slots[0].garden={first:{527:[0,0,9]},again:[],dye:0,treasures:[],outfit:0,seed:0,uses:{527:'모리에게 다가가기'}}
fixture.set(v36,JSON.stringify(saved36))
const saved37=structuredClone(saved36)
const traveller=saved37.slots[0]
traveller.pet=0;traveller.q=1;traveller.garden.treasures=[0]
befriend(traveller,'stroke');setTie(traveller,0,1);rememberOutfit(traveller,0)
fixture.set(v37,JSON.stringify(saved37))
const saved38=structuredClone(saved37)
enterDen(saved38.slots[0],0);walkDen(saved38.slots[0],0,0)
delete saved38.slots[0].hunt.active
fixture.set(v38,JSON.stringify(saved38))
await restore();assert.deepEqual(slots,saved38.slots)
assert(buildAt(slots[0],7,0));townOf(slots[0]).here=true
assert(!slots[1].town)
save();await restore();assert.equal(slots[0].town.plots[7],0)
assert.deepEqual(slots[0].hunt,saved38.slots[0].hunt)
assert.deepEqual(slots[0].outfits,traveller.outfits);assert.equal(hearts(slots[0]),1)
assert.equal(fixture.get(v38),JSON.stringify(saved38))
const saved39=JSON.parse(fixture.get(v50))
fixture.delete(v50);fixture.set(v39,JSON.stringify(saved39))
await restore();assert.deepEqual(slots,saved39.slots)
voices(slots[0]).choice=3
assert(finishBeat(slots[0],0,1));save();await restore()
assert.equal(slots[0].voices.giant,1);assert.equal(slots[0].voices.choice,3)
assert.deepEqual(slots[0].town,saved39.slots[0].town)
assert.equal(fixture.get(v39),JSON.stringify(saved39))
const saved40=JSON.parse(fixture.get(v50))
fixture.delete(v50);fixture.set(v40,JSON.stringify(saved40))
await restore();assert.deepEqual(slots,saved40.slots)
assert(Life.welcome(slots[0],0));Life.arrange(slots[0],0,2);save();await restore()
assert.equal(slots[0].life.residents,1);assert.equal(slots[0].life.furniture[0],2);assert.deepEqual(slots[0].town,saved40.slots[0].town)
assert.equal(fixture.get(v40),JSON.stringify(saved40))
const saved41=JSON.parse(fixture.get(v50)),v41='urimal.v41.'+catalog.version
fixture.delete(v50);fixture.set(v41,JSON.stringify(saved41))
await restore();assert.deepEqual(slots,saved41.slots)
settings.flatVillage=true;slots[0].gold+=11;save();await restore()
assert.equal(slots[0].gold,saved41.slots[0].gold+11)
assert(settings.flatVillage);assert.equal(fixture.get(v41),JSON.stringify(saved41))
fixture.delete(v41)
const saved42=fixture.get(v50)
for(let n=42;n<50;n++){
 const key='urimal.v'+n+'.'+catalog.version
 fixture.delete(v50);fixture.set(key,saved42)
 await restore()
 assert.deepEqual(slots,JSON.parse(saved42).slots)
 assert(settings.flatVillage);assert.equal(fixture.get(key),saved42)
 fixture.delete(key)
}
fixture.delete(v50);fixture.delete(v40);fixture.delete(v39);fixture.delete(v38)
await restore();assert.deepEqual(slots,saved37.slots)
assert(enterDen(slots[0],0));const firstStep=walkDen(slots[0],0,0)
save();await restore();assert.deepEqual(slots[0].hunt.camps[0],firstStep.camp)
assert.deepEqual(slots[0].outfits,traveller.outfits);assert.equal(hearts(slots[0]),1)
assert.deepEqual(slots[0].garden.treasures,[0])
assert.equal(fixture.get(v37),JSON.stringify(saved37))
fixture.delete(v50);fixture.delete(v37)
await restore()
assert.deepEqual(slots,saved36.slots)
slots[0].q=1;slots[0].pet=0;befriend(slots[0],'stroke')
setTie(slots[0],0,1);rememberOutfit(slots[0],0);save()
await restore();assert.equal(hearts(slots[0]),1);assert.deepEqual(slots[0].ties,[1,-1,-1,-1,-1])
assert.deepEqual(slots[0].outfits[0].gear,saved36.slots[0].gear)
assert.equal(fixture.get(v36),JSON.stringify(saved36))
fixture.delete(v50);fixture.delete(v36)
await restore()
assert.deepEqual(slots,saved35.slots)
slots[0].auto=false;save();await restore()
assert.equal(slots[0].auto,false)
assert.equal(fixture.get(v35),JSON.stringify(saved35))
fixture.delete(v50);fixture.delete(v35)
await restore()
assert.deepEqual(slots,saved34.slots)
assert.deepEqual(settings.mix,saved34.settings.mix)
slots[0].gold++;settings.mix.music=45;save()
await restore()
assert.equal(slots[0].gold,saved34.slots[0].gold+1)
assert.equal(settings.mix.music,45)
assert.equal(fixture.get(v34),JSON.stringify(saved34))
fixture.delete(v50);fixture.delete(v34)
await restore()
assert.deepEqual(slots,saved33.slots)
assert(settings.audio&&settings.classic&&settings.practised)
settings.mix={master:75,music:20,fx:30,nature:10,word:80}
save();delete settings.mix;await restore();assert.equal(settings.mix.music,20)
assert.equal(fixture.get(v33),JSON.stringify(saved33))
fixture.delete(v50);fixture.delete(v33)
await restore()
assert.deepEqual(slots,saved32.slots);assert(settings.arrows&&settings.roomy);assert(settings.side);assert.equal(settings.shortcut,4)
assert.equal(count(slots[1]),1000);assert.equal(slots[18].q,50);assert.equal(settings.open,false);assert(settings.calm)
slots[1]=null;save();await restore();assert.equal(slots[1],null);assert.equal(fixture.get(v30),latest)
assert.equal(fixture.get(v31),JSON.stringify(saved31))
Object.assign(settings,{trim:true,roomy:true,arrows:true});save()
Object.assign(settings,{trim:false,roomy:false,arrows:false});await restore()
assert(settings.trim&&settings.roomy&&settings.arrows);assert.equal(slots[1],null)
assert.equal(fixture.get(v32),JSON.stringify(saved32))
fixture.delete(v50);fixture.delete(v32)
await restore();assert.deepEqual(slots,saved31.slots)
fixture.delete(v50);fixture.delete(v31)
await restore();assert.deepEqual(slots,JSON.parse(latest).slots)
fixture.delete(v50);fixture.delete(v30)
await restore();assert.equal(slots[1].q,10)
console.log('Previous editions preserved after migration and reload')
console.log('All checks passed')
