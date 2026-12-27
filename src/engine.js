const parts=['무기','모자','옷','신발','반지','간식','별 음료','안개탄']
const icons=['sword','hat','body','boot','ring','pot','pot','spark']
const gear=[
 '연습용 목검|민들레 검|장미 가시창|풍차 창|밤나무 지팡이|벌꿀 도끼|참나무 활|나이테 망치|물결 단검|산호 지팡이|진주 삼지창|고래 요술봉|수정 망치|구름 도끼|불씨 장검|태양 지팡이|은하 장궁|유성 대검|시곗바늘 창|새벽의 검',
 '밀짚모자|종달새 투구|빨강 두건|딸기 베레모|참나무 왕관|고사리 모자|여우 두건|깃털 관|산호 관|물방울 모자|선장 모자|진주 왕관|구름 투구|불꽃 두건|광부 모자|얼음 왕관|초승달 투구|은별 관|혜성 모자|새벽 왕관',
 '누빈 조끼|단풍 망토|목동 외투|풍차 갑옷|담쟁이 망토|가죽 갑옷|솔잎 로브|고목 갑옷|물비늘 옷|해초 망토|파도 로브|거울 갑옷|구름 외투|불씨 갑옷|수정 망토|용비늘 갑옷|달그림자 옷|은하 갑옷|별빛 로브|새벽 갑옷',
 '짚신|토끼 신발|산책 구두|바람 장화|이끼 신발|나뭇잎 장화|도토리 구두|여우 신발|갈대 짚신|물갈퀴 신발|해마 장화|물안개 구두|광부 장화|번개 신발|불길 장화|구름 신발|유성 구두|달빛 장화|별무리 신발|새벽 장화',
 '풀잎 반지|꽃잎 반지|종소리 반지|호박석 반지|버섯 반지|솔방울 반지|숲의 반지|반딧불 반지|소라 반지|거품 반지|은빛 반지|진주 반지|화산석 반지|수정 반지|불씨 반지|용의 반지|별자리 반지|혜성 반지|태엽 반지|새벽 반지'
]
const goods=[]
gear.forEach((row,slot)=>row.split('|').forEach((name,i)=>{
 const rank=i+1,value=[rank,2*rank,Math.ceil(rank/2),rank,2*rank][slot]
 const effect=['공격력 +'+value,'최대 체력 +'+value,'받는 피해 −'+value,'방어할 때 체력 +'+value,'기술 공격력 +'+value][slot]
 goods.push({id:goods.length,name,slot,rank,value,effect,zone:Math.floor(i/4),cost:12+2*i})
}))
;['사과 한 쪽','꿀빵','도토리 과자','밤 파이','배 잼 토스트','산호 젤리','호두 타르트','구름 솜사탕','달빛 푸딩','축제 케이크',
'딸기 별차','숲속 별차','물빛 별차','구름 별차','은하 별차','새싹 안개탄','솔잎 안개탄','파도 안개탄','불꽃 안개탄','별빛 안개탄'].forEach((name,i)=>{
 const slot=i<10?5:i<15?6:7,zone=slot===5?Math.floor(i/2):i%5
 const value=slot===5?30+6*i:slot===6?10+10*zone:12+4*zone
 goods.push({id:100+i,name,slot,zone,value,cost:6+zone*3+(slot-5)*3+(slot===5?i%2:0),effect:slot===5?'체력 '+value+'% 회복':slot===6?'별 2개와 체력 '+value+'% 회복':'안개 전체의 '+value+'% 제거'})
})
const owned=(s,id)=>s.bag[id]||0
const addItem=(s,id,n=1)=>{s.bag[id]=owned(s,id)+n}
const seen=s=>Object.keys(s.bag).length
const xp=i=>i===0?100:i===24||i%10===9?80:40
const total=d=>qlist.slice(0,d).reduce((acc,q)=>acc+xp(q.id),0)
const level=s=>1+Math.floor(total(s.done)/100)
const area=s=>Math.min(4,Math.floor(s.done/10))
const current=s=>qlist[s.run.id]
const earnings=q=>24+q.region*5+(q.boss?30:0)
const reward=q=>[0,1,3,2,4][q.id%5]*20+Math.floor(q.id/5)*2+1
const categories={find:'단서 찾기',order:'순서 맞추기',light:'등불 켜기',weigh:'저울 맞추기',fight:'안개 전투',choice:'마음 선택'}
const difficulties=['산책','모험','도전']
function stats(s,eq=s.eq){
 const j=jobs[s.job],lv=level(s)-1,b=eq.map(id=>goods[id]?.value||0)
 const hp=j.hp+lv*3+b[1],atk=j.power+Math.floor(lv*1.25)+b[0]
 return {hp,atk,def:b[2],heal:b[3],power:Math.round(atk*[1.85,2.7,1.65][s.job])+b[4]}
}
function bestGear(s){
 const eq=s.eq.slice()
 goods.forEach(it=>{if(it.slot<5&&owned(s,it.id)&&it.rank>(goods[eq[it.slot]]?.rank||0))eq[it.slot]=it.id})
 return eq
}
function fresh(job){
 const s={job,done:0,eq:[0,-1,40,-1,-1],bag:{0:1,40:1,100:3,110:1},coins:32,choices:[],boost:-1,diff:1,run:null}
 begin(s,0);return s
}
function begin(s,id,replay=false,assist=false){
 const q=qlist[id]
 const r=s.run={id,phase:'go',msg:'',inputs:[],lights:q.start||'',hint:false,replay,assist}
 if(q.type==='fight'){
  const max=Math.round((10+id*.89)*(3.15+q.region*.45+(q.boss?2+q.region*.26:0))*[.75,1,1.18][s.diff])
  r.fight={max,enemy:max,hp:stats(s).hp,star:1,turn:0,used:false,first:true,dodge:s.boost===1,spent:{},hits:[]}
 }
}
function equip(s,slot,id){
 if(slot<0||slot>4||!Number.isInteger(slot))return
 if(id!==-1&&(goods[id]?.slot!==slot||!owned(s,id)))return
 let old=stats(s).hp;s.eq[slot]=id
 const f=s.run.fight
 if(f&&s.run.phase==='go'){
  const now=stats(s).hp
  const effective=f.hp+(now-old)-(f.debt||0)
  f.debt=Math.max(0,1-effective)
  f.hp=Math.max(1,Math.min(now,effective))
 }
}
function buy(s,id){
 const it=goods[id]
 if(!it||it.zone>area(s)||s.coins<it.cost||it.slot<5&&owned(s,id))return false
 s.coins-=it.cost;addItem(s,id);return true
}
function finish(s,txt=''){
 const r=s.run,q=current(s)
 if(r.phase!=='go')return
 r.phase='win';r.msg=txt;r.hint=false
 if(r.replay){s.coins+=12;return}
 s.done++
 if(q.type==='fight')s.boost=-1
 s.coins+=earnings(q)
 const prize=reward(q)
 if(owned(s,prize)){r.refund=goods[prize].cost;s.coins+=r.refund}
 else addItem(s,prize)
 if(q.boss)addItem(s,101+q.region*2)
}
function decide(s,index){
 const r=s.run,q=current(s)
 if(q.type!=='choice'||r.phase!=='go'||!q.outcome[index])return
 if(!r.replay){s.boost=index;s.choices.push(index)}
 r.inputs=[index];finish(s,q.outcome[index])
}
function flip(str,i){
 return [...str].map((n,j)=>Math.abs(i-j)<=1?(n==='1'?'0':'1'):n).join('')
}
function resetPuzzle(s){s.run.msg='';s.run.inputs=[];s.run.lights=current(s).start||''}
function puzzle(s,i){
 const r=s.run,q=current(s)
 if(r.phase!=='go'||q.survey&&r.clues?.length!==3)return
 r.msg=''
 if(q.type==='light'){
  if(i<0||i>=r.lights.length)return
  r.lights=flip(r.lights,i)
  if(r.lights===q.answer)finish(s)
 }else if(q.type==='weigh'){
  if(!q.options[i])return
  r.inputs=r.inputs.includes(i)?r.inputs.filter(n=>n!==i):[...r.inputs,i]
  const sum=r.inputs.reduce((v,k)=>v+Number(q.options[k]),0)
  if(sum===q.answer)finish(s)
  else if(sum>q.answer)r.msg='조금 무거워요. 고른 돌을 다시 누르면 뺄 수 있어요.'
 }else if(q.type==='find'||q.type==='order'){
  if(!q.options[i])return
  if(i===+q.answer[r.inputs.length]){
   r.inputs.push(i)
   if(r.inputs.length===q.answer.length)finish(s)
  }else r.msg=q.type==='find'?'단서를 다시 읽고 다른 답을 골라 봐요.':'아직 그 차례가 아니에요. 맞힌 부분은 그대로예요.'
 }
}
function intent(s){
 const q=current(s),f=s.run.fight
 const move=q.pattern[f.turn%q.pattern.length]
 const atk=(7+q.id*.51)*[.61,1,1.29][s.diff]*(s.run.assist?.23:1)
 const hit=move==='h'||move==='n'?Math.max(1,Math.round(atk*(move==='h'?1.85:1))-stats(s).def):0
 const text={n:'공격',h:'강한 공격',g:'웅크리기 · 피해 절반',r:'안개 회복',w:'한 턴 쉬기'}[move]
 return {move,hit,text:text+(hit?' '+hit:move==='r'?' +'+Math.ceil(f.max*.09):'')}
}
function powerOf(s,cmd){
 const f=s.run.fight,m=stats(s),guard=intent(s).move==='g'
 const bonus=s.boost===0&&f.first?2:1
 return cmd==='guard'?0:Math.ceil((cmd==='skill'?m.power:m.atk)*(guard?.5:1)*bonus*(s.run.assist?1.6:1))
}
function restoreSpent(s){
 const f=s.run.fight
 if(f){for(const [id,n] of Object.entries(f.spent))addItem(s,+id,n);f.spent={}}
}
function repeatFight(s,assist=s.run.assist){
 const r=s.run;if(r.phase==='win'||!r.fight)return
 restoreSpent(s);begin(s,r.id,r.replay,assist)
}
function battle(s,cmd){
 const r=s.run,q=current(s),f=r.fight
 if(r.phase!=='go'||!f||!['hit','skill','guard'].includes(cmd))return
 if(cmd==='skill'&&f.star<2)return
 const st=stats(s),a=intent(s),guard=cmd==='guard',special=cmd==='skill'
 const dmg=powerOf(s,cmd)
 const log=[]
 if(!guard){f.first=false;f.enemy=Math.max(0,f.enemy-dmg);log.push((special?jobs[s.job].skill:'공격')+' −'+dmg)}
 else log.push('방어')
 f.star=special?0:Math.min(2,f.star+1)
 if(f.enemy===0){finish(s);return}
 let incoming=a.hit
 if(guard)incoming=Math.floor(incoming*.2)
 if(special&&s.job===0)incoming=0
 if(f.dodge&&incoming){incoming=0;f.dodge=false;log.push('피하기!')}
 if(incoming)log.push('내 체력 −'+incoming)
 else if(a.hit)log.push('막았어요!')
 if(a.move==='r'){
  const h=Math.min(Math.ceil(f.max*.09),f.max-f.enemy)
  f.enemy+=h;log.push('안개 +'+h)
 }
 const h=(special&&s.job===2?Math.ceil(st.hp*.34):guard?st.heal:0)+(s.boost===2?Math.ceil(st.hp*.08):0)
 const healed=Math.min(st.hp-f.hp,h)
 if(healed)log.push('회복 +'+healed)
 f.hp=Math.max(0,f.hp+healed-incoming)
 f.turn++;f.used=false;r.msg=log.join('  ·  ');f.hits=[dmg,incoming]
 if(f.hp===0){r.phase='lost';restoreSpent(s)}
}
function useItem(s,id){
 const r=s.run,f=r.fight,it=goods[id]
 if(!f||f.used||r.phase!=='go'||!owned(s,id)||!it||it.slot<5)return false
 const st=stats(s)
 if(it.slot!==7&&f.hp===st.hp&&(it.slot===5||f.star===2))return false
 f.used=true
 f.spent[id]=(f.spent[id]||0)+1;addItem(s,id,-1)
 r.msg=it.name+' 사용 · '+it.effect
 if(it.slot===7){
  f.enemy=Math.max(0,f.enemy-Math.ceil(f.max*it.value/100))
  if(!f.enemy)finish(s)
 }else{
  if(it.slot===6)f.star=2
  f.hp=Math.min(st.hp,f.hp+Math.ceil(st.hp*it.value/100))
 }
 return true
}
function ending(s){
 const counts=paths.map((_,i)=>s.choices.filter(n=>n===i).length)
 const p=s.choices.slice().reverse().find(n=>counts[n]===Math.max(...counts))??0
 return [
 ['하늘을 나는 행진','“이번엔 내가 앞장설래!” 루루가 날개를 폈어요. 모리는 내 어깨에 올라탔고, 마을의 양들이 행진 맨 앞에서 깡충깡충 뛰었어요.'],
 ['작은 소리 발명회','루루와 나는 손잡이를 돌리면 소리가 작아지는 종을 만들었어요. 모리의 앞발 딱 한 뼘 크기예요. 첫 손님은 잠꾸러기 돌멩이였어요.'],
 ['이불 속 작은 축제','마을 사람들이 광장에 푹신한 이불을 폈어요. 모리는 가르랑거리고 루루는 내 옆에서 다섯 종소리를 듣다가 새근새근 잠이 들었어요.']
 ][p]
}
