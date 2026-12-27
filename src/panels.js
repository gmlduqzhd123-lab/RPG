function panelShell(title,ico,content,note=''){
 return `<section class="panel">
 <header class="paneltop row">${icon(ico,28)}<h2 class="pic">${title}</h2>${note}
 ${btn('close','닫기 ×','minor back')}</header>
 <div class="panelbody">${content}</div>
 </section>`
}
function pager(idx,max,form,label){
 return `<div class="pager row">${btn(form+':'+(idx-1),'‹','square',`aria-label="이전" ${idx?'':'disabled'}`)}
 <span class="pic">${label}</span>
 ${btn(form+':'+(idx+1),'›','square',`aria-label="다음" ${idx<max?'':'disabled'}`)}</div>`
}
function tabs(s,store){
 return `<div class="categories">${['무기','모자','옷','신발','반지','소모품'].map((label,i)=>
 btn('cat:'+i,icon(icons[i],19)+label,'minor '+(cat===i?'active':''),`aria-pressed="${cat===i}"`)).join('')}</div>`
}
function statusLine(s){
 const t=stats(s),better=bestGear(s).some((it,k)=>it!==s.eq[k])
 return `<div class="statusline row">${human(s.job,'tinyhero')}<div><h3 class="pic">Lv.${level(s)} ${jobs[s.job].name}</h3>
 <div class="statusdata">${icon('sword',16)} 공격 ${t.atk}　${icon('shield',16)} 방어 ${t.def}　${icon('heart',16)} 체력 ${t.hp}</div>
 </div>${btn('quick',better?'좋은 장비 한 번에 착용':'최고 장비 착용 중','minor take',better?'':'disabled')}</div>`
}
function itemLine(s,it,store){
 const id=it.id,n=owned(s,id),slot=it.slot,gear=slot<5,worn=s.eq.includes(id)
 const other=goods[s.eq[slot]]
 const r=s.run,f=r.fight,empty=!n,has=gear&&n>0,afford=it.cost<=s.coins,locked=store&&it.zone>area(s)
 let info=it.effect,control='',flag=''
 if(gear&&!worn){
  const diff=it.value-(other?.value||0)
  if(diff!==0)flag=` <span class="${diff>0?'better':'worse'}">${diff>0?'▲':'▼'}${Math.abs(diff)}</span>`
 }
 if(store){
  if(locked)control=`<span class="tone">${it.zone+1}장에 열림</span>`
  else if(has)control=`<span class="better">${worn?'착용 중':'보유 중'}</span>`
  else if(!afford)control=`<span class="tone">${it.cost-s.coins}개 부족</span>`
  else control=btn('buy:'+id,icon('coin',17)+it.cost+' 구매','minor',`aria-label="${it.name} 금화 ${it.cost}개로 구매"`)
 }else if(gear)control=btn((worn?'remove:':'wear:')+id,worn?'벗기':'착용','minor '+(worn?'':'take'),`aria-label="${it.name} ${worn?'벗기':'착용'}"`)
 else{
  const playable=f&&r.phase==='go',can=playable&&!empty&&!f.used&&(slot===7||f.hp<stats(s).hp||slot===6&&f.star<2)
  control=btn('use:'+id,!playable?'전투용':f.used?'다음 턴':can?'사용':'가득 참','minor '+(can?'take':''),`aria-label="${it.name} 사용" ${can?'':'disabled'}`)
 }
 return `<div class="itemline row ${worn?'equipped':''}">${itemSymbol(id)}
 <div class="itdata"><strong>${worn?'<span class="better">착용 중 </span>':''}${it.name}${gear?'':' ×'+n}</strong>
 <small>${info}${flag}</small></div>${control}</div>`
}
function inventory(s,store=false){
 const items=goods.filter(it=>Math.min(5,it.slot)===cat&&(store?it.zone===sub:owned(s,it.id)>0))
 if(!store)items.sort((a,b)=>cat===5?a.id-b.id:b.rank-a.rank)
 const per=4,maxPg=Math.max(0,Math.ceil(items.length/per)-1)
 pg=Math.min(pg,maxPg)
 const chapter=store?pager(sub,4,'place',`${sub+1}장 · ${lands[sub]}`):statusLine(s)
 const currentItem=goods[s.eq[cat]]
 const tip=cat===5?(store?'소모품은 전투에서만 쓸 수 있어요.':'전투 중 한 턴에 한 번, 공격 전에 쓸 수 있어요.'):currentItem?
 `지금 착용한 ${parts[cat]} · <strong>${currentItem.name}</strong> (${currentItem.effect})`:
 parts[cat]+' 자리 · 아직 비어 있어요'
 return panelShell(store?'상점':'가방',store?'shop':'bag',`
 ${chapter}
 ${tabs(s,store)}
 <div class="details row"><span>${tip}</span>${!store&&cat===5&&s.run.fight&&s.run.phase==='go'?`<span>체력 ${s.run.fight.hp}/${stats(s).hp}</span>`:''}</div>
 <div class="items">${items.slice(per*pg,per*pg+per).map(i=>itemLine(s,i,store)).join('')||'<div class="emptybag">아직 가진 물건이 없어요. 퀘스트를 깨거나 상점에서 살 수 있어요.</div>'}</div>
 ${maxPg?pager(pg,maxPg,'turn',(pg+1)+' / '+(maxPg+1)):''}
 <div class="lowrow row"><span class="collection">도감 ${seen(s)} / 120</span>
 ${btn(store?'tobag':'toshop',icon(store?'bag':'shop')+(store?'가방 보기':'상점 보기'),'minor')}
 </div>
 ${notice?`<div role="status" class="feedback">${notice}</div>`:''}`,
 `<span class="counter pic">${icon('coin')}${s.coins}</span>`)
}
function journal(s){
 const region=sub,list=qlist.slice(region*10,region*10+10)
 if(selected!==-1){
  const q=qlist[selected],i=qlist.filter(x=>x.type==='choice'&&x.id<q.id).length
  return panelShell('모험 일지','book',`<div class="entry">
   <div class="row">${btn('entries','‹ 목록','minor')}<span class="gold">${q.region+1}장 · ${lands[q.region]}　${categories[q.type]}</span></div>
   <h3 class="pic">${pad(q.id+1)}. ${q.title}</h3>
   <p class="story">${q.intro}</p>
   ${q.type==='choice'?`<div class="clue">내 선택 · ${q.options[s.choices[i]]}<br>${q.outcome[s.choices[i]]}</div>`:''}
   <p class="story">${q.end}</p>
   <div class="details row">${itemSymbol(reward(q))}${goods[reward(q)].name}　경험치 +${xp(q.id)}</div>
   ${s.done===50&&s.run.phase==='end'?`<p class="story">다시 놀면 금화 12개를 받아요. 처음 고른 마음과 결말은 그대로예요.</p>${btn('replay:'+q.id,'다시 놀기','primary')}`:''}
   </div>`)
 }
 return panelShell('모험 일지','book',`
 <div class="bells">${bells.map((name,i)=>btn('place:'+i,`<span class="${s.done>=(i+1)*10?'':'dimmed'}">${icon('bell',23)}</span>${name}`,'minor '+(i===region?'active':''),`aria-pressed="${i===region}" aria-label="${i+1}장 ${name} 종 ${s.done>=(i+1)*10?'찾음':'찾는 중'}"`)).join('')}</div>
 <div class="chaphead row"><h3 class="pic">${region+1}장 · ${lands[region]}</h3><span class="tone">${Math.min(10,Math.max(0,s.done-region*10))} / 10 완료</span></div>
 <div class="entries">${list.map(q=>{
 const done=q.id<s.done,now=q.id===s.run.id&&s.run.phase==='go'
 return btn(done?'entry:'+q.id:'close',`<span class="num pic">${pad(q.id+1)}</span><span>${q.title}</span><span class="flag">${done?'완료':now?'진행 중':'잠김'}</span>`,'minor questrow '+(now?'active':done?'cleared':''),!now&&!done?'disabled':'')
 }).join('')}</div>
 <p class="logtip">${s.run.phase==='end'?'완료한 이야기를 골라 다시 놀 수 있어요.':s.run.replay?'다시 노는 중이에요. 원래 기록은 그대로예요.':'완료한 이야기를 누르면 모험을 다시 읽을 수 있어요.'}</p>
 ${s.run.replay&&s.run.phase!=='end'?btn('toend','축제로 돌아가기','minor'):''}`,`<span class="counter pic">${s.done} / 50</span>`)
}
function settings(active){
 const s=active||cfg.slots[cfg.sel],diff=s?.diff??cfg.pref??1
 const name=jobs[cfg.sel].name
 if(page==='confirm'){
  return panelShell('처음부터 시작할까요?','help',`<p class="story">${name}의 레벨과 가방, 퀘스트 기록이 모두 사라져요. 다른 직업의 기록은 그대로 남아요.</p><div class="options two">${btn('help','기록 지키기','primary')}${btn('erase','지우고 새로 시작')}</div>`)
 }
 if(page==='difficulty'){
  return panelShell('난이도 바꾸기','shield',`<p class="story">이 전투를 ‘${difficulties[retryDiff]}’ 난이도로 처음부터 다시 해요. 사용한 물건은 돌려받아요.</p><div class="options two">${btn('apply','바꾸기','primary')}${btn('help','그대로 두기')}</div>`)
 }
 return panelShell('놀이 방법과 설정','help',`
 <div class="guide">
 <h3 class="pic">${icon('bell',21)} 다섯 종의 소리를 되찾아요</h3>
 <p>모리와 함께 5개 지역을 여행해요. 노란 글을 읽고 답을 눌러요. 시간이 넉넉하니 천천히 골라도 돼요. 막히면 <b>힌트</b>를 눌러요.</p>
 <h3 class="pic">${icon('sword',21)} 전투는 한 턴씩</h3>
 <p>상대가 할 행동을 보고 골라요. 공격하거나 방어하면 별이 하나씩 차요. 별 두 개로 기술을 써서 안개를 0으로 만들어요.</p>
 <div class="clue">${name}의 ${jobs[cfg.sel].skill} · ${jobs[cfg.sel].special}</div>
 <p><b>가방</b>에서 장비를 바꾸고, 전투 중에는 한 턴에 한 번 소모품도 써요. 장비는 어느 직업이든 입을 수 있어요.</p>
 <h3 class="pic">전투 난이도</h3>
 <div class="options diff">${difficulties.map((d,i)=>btn('diff:'+i,d,'minor '+(diff===i?'active':''),`aria-pressed="${diff===i}"`)).join('')}</div>
 <p class="tone">산책은 안개가 약해요. 모험은 보통, 도전은 강해요. 언제든 바꿀 수 있어요.</p>
 <div class="lowrow row">${btn('sound',icon(cfg.sound?'on':'off')+(cfg.sound?'효과음 켜짐':'효과음 꺼짐'),'minor')}
 ${s?btn('confirm',name+' 기록 지우기','minor reset'):''}</div>
 <p class="tone">${widget?'이 대화에 직업별 진행 상황을 자동으로 기록해요.':local?'이 브라우저에 직업별로 자동 저장해요. 브라우저 데이터를 지우면 기록도 사라져요.':'이 창에서는 자동 저장을 쓸 수 없어요. 창을 닫으면 기록이 사라져요.'}</p></div>`)
}
function panels(s){
 if(['help','confirm','difficulty'].includes(page))return settings(s)
 if(page==='journal')return journal(s)
 return inventory(s,page==='shop')
}
function panelAction(s,k,v){
 notice=''
 const slot=s||cfg.slots[cfg.sel]
 if(k==='place'){sub=v;pg=0}
 else if(k==='cat'){cat=v;pg=0}
 else if(k==='turn')pg=v
 else if(k==='entry')selected=v
 else if(k==='entries')selected=-1
 else if(k==='tobag'||k==='toshop'){page=k==='tobag'?'bag':'shop';sub=area(s);pg=0}
 else if(k==='quick'){
  bestGear(s).forEach((id,i)=>equip(s,i,id))
  notice='가진 장비 중 가장 좋은 걸로 갈아입었어요.'
 }
 else if(k==='remove'){
  equip(s,goods[v].slot,-1);notice=goods[v].name+' 착용 해제'
 }
 else if(k==='buy'){
  if(buy(s,v))notice=goods[v].name+' 구매 완료 · 가방에 넣었어요.'
 }
 else if(k==='use'){if(useItem(s,v))switchPage()}
 else if(k==='diff'){
  if(slot&&slot.run.fight&&slot.run.phase==='go'&&v!==slot.diff){
   retryDiff=v;switchPage('difficulty')
  }else if(slot)slot.diff=v
  else cfg.pref=v
 }
 else if(k==='apply'){slot.diff=retryDiff;repeatFight(slot);switchPage()}
 else if(k==='confirm')switchPage('confirm')
 else if(k==='erase'){cfg.slots[cfg.sel]=null;cfg.opened=false;switchPage()}
 else if(k==='replay'&&s.done===50&&v<50){begin(s,v,true);switchPage()}
 else if(k==='toend'&&s.done===50){
  if(s.run.phase!=='win')restoreSpent(s)
  s.run.phase='end';switchPage()
 }
 else return false
 if(notice)say(notice)
 return true
}
