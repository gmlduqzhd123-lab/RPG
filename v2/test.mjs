import {readFileSync,readdirSync} from 'node:fs'
import {build} from 'esbuild'
import assert from 'node:assert/strict'
const js=(await build({stdin:{contents:"export * from './src/tide';export * from './src/game';export * from './src/world';export * from './src/data'",resolveDir:process.cwd()},bundle:true,platform:'node',write:false,format:'esm'})).outputFiles[0].text
const {worlds,home,dist,route,walkable,valid,newVoyage,upgrade,letters,keepers,sail,createSave,Expedition,earn,items,words,story,topics,tasks,pets,learn,mobs,buy,wear,attributes,npcNames,level}=await import('data:text/javascript;base64,'+Buffer.from(js).toString('base64'))
assert.equal(words.length,1000)
// Guard the Korean vocabulary of both chapters, including wrong answers, titles and hints.
const retired=/게임|힐러|레벨|퀘스트|몬스터|보스|골렘|슬라임|아이템|스킬|캐릭터|펫|튜토리얼|인벤토리|스테이지|미션|메뉴|버튼|점프|스위치|가방|오븐|케이크|주스|빵|쿠키|푸딩|커피|브라우저|스타트|리셋|보너스|아이콘|카드|터치|픽셀|마우스|키보드|조이스틱|스페이스|콤보|판타지|(?:\bLv\.|\bRPG\b)/
for(const name of ['screen.html',...readdirSync('src').map(f=>'src/'+f)]){
 const m=readFileSync(name,'utf8').match(retired)
 assert(!m,name+' '+m?.[0])
}
assert.equal(new Set(story.flat()).size,51)
for(let i=1;i<=5;i++)assert.equal(words.filter(w=>w.vol===i).length,200)
assert.equal(new Set(words.map(w=>w.topic)).size,topics.length)
assert.equal(letters.length,topics.length)
for(const [sender,request] of letters)assert(npcNames[sender]&&request.length>8)
assert.equal(items.length,40);assert.equal(mobs.length,17);assert.equal(tasks.length,20);assert.equal(pets.length,4)
assert.equal(new Set(worlds.flatMap(w=>w.props.filter(p=>p.kind==='npc').map(p=>p.n))).size,16)
assert.equal(new Set(words.map(w=>w.id)).size,words.length)
for(const w of words){
 assert(w.example&&w.word&&w.meaning&&w.page&&w.answer&&w.wrong.length)
 assert.doesNotMatch([w.word,w.meaning,w.example,w.answer,...w.wrong].join(' '),/[a-zA-Z\p{Script=Han}]/u,w.id)
 assert.equal(new Set([w.answer,...w.wrong]).size,w.wrong.length+1,w.id)
 assert(!w.example.includes(w.answer),w.id)
}
for(const w of worlds){
 for(const p of w.props.filter(p=>p.name)){
  let a=route(w.id,w.id?{x:100,y:320}:home,p,20)
  assert(a.length&&dist(a.at(-1),p)<29,'Unreachable '+w.id+' '+p.name)
 }
}
for(let j=0;j<3;j++)for(let easy of [false,true]){
 let s=createSave(j);s.easy=easy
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
old.inventory.length=30;old.q=10;old.xp=900;learn(old,33,true)
assert.equal(upgrade(old,2).inventory.length,40);assert.equal(old.mastered[0],'34')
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
for(const [i,t] of tasks.entries())if(i>=10){
 const scenes=sail(i);assert.equal(scenes.length,t.count)
 for(const step of scenes){
  assert(words[step.no-1]);assert.equal(new Set(step.choices).size,3)
  assert(step.clue&&step.result&&step.line)
  assert.doesNotMatch([step.name,step.line,step.clue,...step.choices,step.result].join(' '),/[a-zA-Z\p{Script=Han}]/u)
 }
}
for(let job=0;job<3;job++)for(const easy of [false,true]){
 const s=newVoyage(job);s.easy=easy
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
 assert(s.seen.includes(16));assert.equal(s.gear[4],39);assert.equal(s.inventory.length,40)
 console.log('Moon river',job,'easy',easy,'complete',answers,'words; revivals',falls)
}
console.log('All checks passed')
