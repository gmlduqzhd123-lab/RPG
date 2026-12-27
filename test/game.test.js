const fs=require('node:fs'),assert=require('node:assert/strict')
const run=['chapters','engine','ascii','trails'].map(f=>fs.readFileSync(require('node:path').join(__dirname,'..','src',f+'.js'),'utf8')).join('\n')
function check(){
 assert.equal(qlist.length,50);assert.equal(new Set(qlist.map(q=>q.title)).size,50)
 assert.equal(goods.length,120);assert.equal(new Set(goods.map(q=>q.name)).size,120)
 assert.equal(new Set(qlist.map(reward)).size,50)
 let preset={6:[1],16:[0],24:[2],35:[1,2],41:[0,4],48:[0,2]}
 let weights={4:[0,3],14:[0,1],23:[1,2],31:[1,3],44:[0,2,3]}
 let result=[]
 for(const mode of ['smart','hit','new','gear'])for(let diff of [0,1,2])for(let job=0;job<3;job++){
 let s=fresh(job);s.diff=diff
 let loss=0,steps=0,low=100
 for(let q of qlist){
   assert(drawings[q.art])
   begin(s,q.id)
   let r=s.run
   if(q.type==='fight'){
    let count=0
    while(s.run.phase==='go'){
     let f=s.run.fight,a=intent(s)
     let cmd=mode==='hit'||mode==='gear'?'hit':f.star===2?'skill':a.move==='h'&&f.enemy>powerOf(s,'hit')?'guard':'hit'
     if(mode==='new')cmd=f.star===2?'skill':'hit'
     battle(s,cmd);steps++
     assert(++count<80,'stuck '+q.title)
     if(s.run.phase==='lost'){
      if(s.run.assist)throw new Error('assist died '+job+' '+q.id+' '+mode+' '+diff)
      repeatFight(s,true);loss++
     }else if(!s.run.assist)low=Math.min(low,Math.round(s.run.fight.hp*100/stats(s).hp))
    }
   }
   if(q.type==='choice')decide(s,job)
   if(q.type==='light')for(let i of preset[q.id])puzzle(s,i)
   if(q.type==='weigh')for(let i of weights[q.id])puzzle(s,i)
   if(q.survey)for(let i of [1,2,0])inspect(s,i)
   if(['find','order'].includes(q.type))for(let i of q.answer)puzzle(s,+i)
   assert.equal(s.run.phase,'win',q.title)
   assert.equal(s.done,q.id+1)
   if(mode==='smart'||mode==='gear')s.eq=bestGear(s)
   s=JSON.parse(JSON.stringify(s))
 }
 const gold=s.coins
 for(const item of goods)if(!owned(s,item.id))assert(buy(s,item.id),'missing '+item.name)
 assert.equal(seen(s),120)
 result.push({job,diff,mode,loss,steps,low,gold,left:s.coins,lv:level(s),bytes:Buffer.byteLength(JSON.stringify(s))})
 const old=JSON.stringify(s.choices)
 for(let q of qlist){
   begin(s,q.id,true);finish(s);assert.equal(s.done,50)
   assert.equal(old,JSON.stringify(s.choices))
 }
 }
 console.table(result)
 const paid=fresh(1)
 assert(buy(paid,1));puzzle(paid,1)
 assert.equal(paid.coins,56);assert.equal(owned(paid,1),1)
 assert.equal(paid.run.refund,goods[1].cost)
 assert.equal(total(50),2300)
 assert.equal(new Set(qlist.map(q=>level({done:q.id+1}))).size,23)
 assert.equal(new Set([0,1,2].map(n=>ending({choices:Array(5).fill(n)})[0])).size,3)
 assert.equal(ending({choices:[0,1,2,0,1]})[0],ending({choices:[1]})[0])
 for(let j of [0,1,2]){
 let s=fresh(j);s.done=49
 begin(s,49);const initial=JSON.stringify(s.bag)
 assert(useItem(s,110));assert(!useItem(s,100));battle(s,'skill')
 if(j===0){assert.equal(s.run.fight.hp,stats(s).hp);battle(s,'hit')}
 assert(s.run.fight.hp<stats(s).hp);assert(useItem(s,100));repeatFight(s);assert.equal(JSON.stringify(s.bag),initial)
 assert(buy(s,119));assert(useItem(s,119));assert(s.run.fight.enemy<s.run.fight.max);repeatFight(s)
 const old=stats(s)
 for(let i=0;i<5;i++){addItem(s,i*20+19);equip(s,i,i*20+19)}
 for(let k in old)assert(stats(s)[k]>old[k])
 for(let i=0;i<5;i++)equip(s,i,-1)
 assert.equal(s.eq.join(' '),'-1 -1 -1 -1 -1')
 }
 console.log('All checks passed')
}
new Function('assert',run+';\n('+check.toString()+')()')(assert)
