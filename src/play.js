function bar(val,max,style,label){
 return `<span class="track ${style}" role="progressbar" aria-label="${label}" aria-valuemin="0" aria-valuemax="${max}" aria-valuenow="${val}"><span style="width:${100*val/max}%"></span></span>`
}
function hud(s){
 const r=s.run,st=stats(s),f=r.fight,hp=f&&(r.phase==='go'||r.phase==='lost')?f.hp:st.hp
 const xpNow=s.done===50?100:total(s.done)%100
 return `<header class="hud">
 <div class="who">${human(s.job,'tinyhero')}<div><div class="pic">${jobs[s.job].name} <span class="gold">Lv.${level(s)}</span></div>
 <div class="xp">${bar(xpNow,100,'exp','경험치')}<small>${s.done===50?'최고':xpNow+'/100'}</small></div></div></div>
 <div class="life"><div class="numbers">${icon('heart')}<span class="pic">${hp} / ${st.hp}</span></div>${bar(hp,st.hp,'hp','내 체력')}</div>
 <span class="counter pic" aria-label="종 ${Math.floor(s.done/10)}개">${icon('bell',22)}${Math.floor(s.done/10)}/5</span>
 <span class="counter pic" aria-label="금화 ${s.coins}개">${icon('coin',21)}${s.coins}</span>
 <div class="toolset">${tool('help','help','놀이 방법과 설정')}${tool('home','home','직업 선택으로 돌아가기')}</div>
 </header>`
}
function scene(s,end=false){
 const r=s.run,q=current(s),f=r.fight,won=r.phase==='win'
 const combat=f&&r.phase==='go'&&!end
 return `<div class="scene ${combat?'duel':''}">
 <canvas class="landscape" data-land="${end?0:q.region}" aria-hidden="true"></canvas>
 ${won||end?sparkles():''}
 <span class="location pic">${icon('map',18)}${end?'새벽 축제':(q.region+1)+'장 · '+lands[q.region]}</span>
 <div class="player">${human(s.job,'walker')}</div>
 ${artBox(end?'dragon':won?q.boss?'bell':'win':r.phase==='lost'?'camp':q.art,!!combat,combat?q.enemy:'')}
 ${combat&&f.hits[0]&&flash?`<span class="floatnum pic" aria-hidden="true">−${f.hits[0]}</span>`:''}
 </div>`
}
function nav(s){
 return `<nav class="foot" aria-label="모험 메뉴">
 ${btn('bag',icon('bag',23)+'가방','tabbtn')}
 ${btn('shop',icon('shop',23)+'상점','tabbtn')}
 ${btn('journal',icon('book',21)+'모험 일지','tabbtn')}
 ${btn('sound',icon(cfg.sound?'on':'off',20)+(cfg.sound?'효과음 켜짐':'효과음 꺼짐'),'tabbtn soundtext',`aria-pressed="${cfg.sound}"`)}
 </nav>`
}
function heading(s){
 const r=s.run,q=current(s)
 return `<div class="row toptext"><span class="qnum pic">${r.replay?'다시':'퀘스트'} ${pad(q.id+1)}</span><h2 class="pic">${q.title}</h2>
 ${btn('hint',icon('bulb',18)+(r.hint?'접기':'힌트'),'minor hintbtn',`aria-expanded="${r.hint}"`)}</div>`
}
function hintBlock(s){
 const q=current(s),r=s.run
 return !r.hint?'':`<div class="clue"><strong>모리의 힌트</strong> ${q.hint}${q.type==='light'?' 처음 모양에서 시작해요.':''}</div>`
}
function puzzleView(s){
 const r=s.run,q=current(s),a=r.inputs
 if(q.survey&&r.clues?.length!==3)return `<section class="message">${heading(s)}<p class="story">${q.intro}</p>${hintBlock(s)}${detective(s)}</section>`
 let extra='',actions='',num=3,task=q.task
 if(q.type==='light'){
  num=r.lights.length
  extra=btn('undo','처음 모양','minor')
  actions=[...r.lights].map((it,i)=>btn('pickq:'+i,icon('bulb',22)+'<span>'+(i+1)+'번 '+(it==='1'?'켜짐':'꺼짐')+'</span>','action lantern '+(it==='1'?'lit':''),`aria-pressed="${it==='1'}"`)).join('')
 }else{
  num=q.options.length
  const type=q.type
  if(type==='weigh'){
   const sum=a.reduce((v,x)=>v+Number(q.options[x]),0)
   extra=`<span class="score pic">${sum} / ${q.answer}</span>`
  }
  if(type==='order')extra=`<span class="score pic">${a.length} / ${q.answer.length}</span>`
  actions=q.options.map((text,i)=>{
   const got=a.includes(i),ord=type==='order',weight=type==='weigh'
   const prefix=weight?'':ord&&got?`<span class="index">${a.indexOf(i)+1}번째</span>`:type==='choice'?`<span class="virtue">${paths[i]}</span>`:`<span class="index pic">${i+1}</span>`
   return btn('pickq:'+i,prefix+(weight?(got?'✓ ':'')+text+' 돌':text),'action '+(got?'got ':'')+(type==='choice'?'motive':''),got&&ord?'disabled':weight?`aria-pressed="${got}"`:'')
  }).join('')
 }
 return `<section class="message">
 ${heading(s)}
 ${q.survey?detective(s):`<p class="story">${q.intro}</p>`}
 ${hintBlock(s)}
 <div class="row mission"><strong>${task}</strong>${extra}</div>
 <div class="options count${num} ${q.type}">${actions}</div>
 ${r.msg?`<p class="response">${r.msg}</p>`:''}
 </section>`
}
function combatView(s){
 const q=current(s),r=s.run,f=r.fight,j=jobs[s.job],st=stats(s),a=intent(s)
 const training=q.id===3&&f.turn<2
 const note=training?(f.star<2?'기본 공격으로 별을 하나 더 모아요.':'별이 다 찼어요! '+j.skill+' 기술을 써 보세요.'):''
 const stars=[0,1].map(i=>`<span class="${f.star>i?'':'empty'}">${icon('star',21)}</span>`).join('')
 const gearBonus=r.assist?'모리와 함께 · 공격이 강해지고 피해가 줄어요.':s.boost!==-1&&((s.boost===0&&f.first)||(s.boost===1&&f.dodge)||s.boost===2)?boons[s.boost]:''
 return `<section class="message battle">
 ${heading(s)}
 <p class="story">${f.turn===0&&!r.msg?q.intro:r.msg||q.intro}</p>
 ${hintBlock(s)}
 <div class="fightrow">
 <div class="fog"><span>안개 ${f.enemy} / ${f.max}</span>${bar(f.enemy,f.max,'fogbar','남은 안개')}</div>
 <div class="nextmove ${a.move==='h'?'danger':''}">상대 행동 · ${a.text}${f.dodge&&a.hit?' (피하기)':''}</div>
 <span class="stars" aria-label="별 ${f.star}개">${stars}</span></div>
 ${note||gearBonus?`<div class="battleTip">${note} ${gearBonus}</div>`:''}
 <div class="options battleactions">
 ${btn('hit',`<span>${icon('sword')}${j.basic}</span><small>공격 ${powerOf(s,'hit')} · 별 +1</small>`,'action strike')}
 ${btn('skill',`<span>${icon('star')}${j.skill}</span><small>${f.star<2?'별 2개 필요':'공격 '+powerOf(s,'skill')+[' · 막기','',' · 회복 '+Math.ceil(st.hp*.34)][s.job]}</small>`,'action special',f.star<2?'disabled':'')}
 ${btn('guard',`<span>${icon('shield')}방어</span><small>피해 80%↓ · 별 +1${st.heal?' · 회복 '+st.heal:''}</small>`,'action')}
 </div>
 </section>`
}
function itemSymbol(id,size=26){return icon(icons[goods[id].slot],size)}
function resultView(s){
 const q=current(s),r=s.run,jump=level(s)>level({done:s.done-1})
 const it=goods[reward(q)],equipped=s.eq.includes(it.id)
 const next=q.id===49?'축제 보러 가기':q.boss?'다음 지역으로':'다음 퀘스트'
 return `<section class="message won">
 <div class="reveal pic">${icon('spark',24)}${q.boss?bells[q.region]+' 종을 되찾았어요!':'퀘스트 완료!'}${icon('spark',24)}</div>
 <p class="story">${r.msg?r.msg+' ':''}${q.end}</p>
 ${q.type==='choice'&&!r.replay?`<p class="battleTip">${paths[s.boost]}의 힘 · ${boons[s.boost]}</p>`:''}
 <div class="prize">
 <span>${icon('coin',19)}+${r.replay?12:earnings(q)}</span>
 ${r.refund?`<span>미리 산 장비 값 +${r.refund}</span>`:''}
 ${r.replay?'':`<span>경험치 +${xp(q.id)}</span>${jump?`<span class="levelup pic">Lv.${level(s)} 달성!</span>`:''}
 ${q.boss?`<span>${icon('pot')}${goods[101+q.region*2].name}</span>`:''}`}
 </div>
 <div class="rewardrow">
 ${r.replay?'':`<div class="itemgain">${itemSymbol(it.id)}<div>${it.name}<small>${it.effect}</small></div>
 ${btn('wear:'+it.id,equipped?'착용 중':'착용하기','minor take',equipped?'disabled':'')}</div>`}
 ${btn('next',(r.replay?'일지로 돌아가기':next)+icon('arrow',16),'primary')}
 </div>
 </section>`
}
function defeat(s){
 return `<section class="message lost"><h2 class="pic">모닥불 옆에서 잠깐 쉬어요</h2>
 <p class="story">모리가 간식을 챙겨 왔어요. 이번 전투에 쓴 물건은 가방으로 돌아갔어요. 모리와 함께하면 더 쉽게 이길 수 있어요.</p>
 <div class="options two">${btn('assist','모리와 다시 도전','primary')}${btn('retry','혼자 다시 도전')}</div></section>`
}
function festival(s){
 const [title,story]=ending(s)
 return `<section class="message won">
 <div class="reveal pic">${icon('bell',26)}${title}${icon('bell',26)}</div>
 <p class="story">${story}</p>
 <div class="prize"><span>퀘스트 50 / 50</span><span>아이템 도감 ${seen(s)} / 120</span><span>Lv.24 ${jobs[s.job].name}</span></div>
 <div class="options two">${btn('journal','다시 놀기','primary')}${btn('home','직업 선택')}</div>
 </section>`
}
function mainView(s){
 const r=s.run,end=r.phase==='end'
 return hud(s)+scene(s,end)+(end?festival(s):r.phase==='win'?resultView(s):r.phase==='lost'?defeat(s):r.fight?combatView(s):puzzleView(s))+nav(s)
}
