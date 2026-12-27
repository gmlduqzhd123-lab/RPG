import {build} from 'esbuild'
import assert from 'node:assert/strict'
const js=(await build({stdin:{contents:"export * from './src/game';export * from './src/world';export * from './src/data'",resolveDir:process.cwd()},bundle:true,platform:'node',write:false,format:'esm'})).outputFiles[0].text
const {worlds,home,dist,route,walkable,valid,createSave,Expedition,earn,items,words,story,topics,tasks,pets,learn,mobs,buy,wear,attributes,npcNames,level}=await import('data:text/javascript;base64,'+Buffer.from(js).toString('base64'))
assert.equal(words.length,1000)
assert.equal(new Set(story.flat()).size,20)
for(let i=1;i<=5;i++)assert.equal(words.filter(w=>w.vol===i).length,200)
assert.equal(new Set(words.map(w=>w.topic)).size,topics.length)
assert.equal(items.length,30);assert.equal(mobs.length,9);assert.equal(tasks.length,10);assert.equal(pets.length,3)
assert.equal(new Set(worlds.flatMap(w=>w.props.filter(p=>p.kind==='npc').map(p=>p.n))).size,10)
assert.equal(new Set(words.map(w=>w.id)).size,words.length)
for(const w of words){
 assert(w.example&&w.word&&w.meaning&&w.page&&w.answer&&w.wrong.length)
 assert.equal(new Set([w.answer,...w.wrong]).size,w.wrong.length+1,w.id)
 assert(!w.example.includes(w.answer),w.id)
}
for(const w of worlds){
 for(const p of w.props.filter(p=>p.name)){
  let a=route(w.id,w.id?{x:100,y:320}:home,p,10)
  assert(a.length&&dist(a.at(-1),p)<29,'Unreachable '+w.id+' '+p.name)
 }
}
for(let j=0;j<3;j++)for(let easy of [false,true]){
 let s=createSave(j);s.easy=easy
 let falls=0
 let g=new Expedition(s,(e,m)=>{if(e==='rest')falls++})
 let times=[],t=0
 for(const [i,q] of tasks.entries()){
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
console.log('All checks passed')
