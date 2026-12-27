const root=document.getElementById('bell-quest')
const screen=root.querySelector('.surface')
const say=msg=>{root.querySelector('.srnote').textContent=msg}
const pad=n=>String(n).padStart(2,'0')
function btn(cmd,label,cl='action',more=''){
 return `<button type="button" class="${cl}" data-do="${cmd}" ${more}>${label}</button>`
}
function tool(cmd,t,label){return btn(cmd,icon(t,20),'square',`aria-label="${label}" title="${label}"`)}
function controls(){return `<div class="toolset">${tool('sound',cfg.sound?'on':'off',cfg.sound?'효과음 끄기':'효과음 켜기')}${tool('help','help','놀이 방법과 설정')}</div>`}
function human(j,cl=''){return `<canvas class="${cl}" data-hero="${j}" width="40" height="36" aria-hidden="true"></canvas>`}
function sparkles(){
 return [[13,32,12],[31,14,11],[72,23,12],[84,56,15],[19,56,18],[63,62,13]].map(([x,y,s],i)=>`<span class="shiny" aria-hidden="true" style="left:${x}%;top:${y}%;animation-delay:-${i*.45}s">${icon('spark',s)}</span>`).join('')
}
function homeView(){
 const saved=cfg.slots[cfg.sel]
 return `<div class="sky">
 <canvas class="landscape" data-land="0" data-cover aria-hidden="true"></canvas>
 ${sparkles()}
 <div class="titlebox"><canvas class="logo" aria-hidden="true"></canvas>
 <h1 class="ribbon"><span class="srnote">별빛 원정대 </span>${icon('spark',14)}사라진 다섯 종소리${icon('spark',14)}</h1></div>
 ${controls()}
 </div>
 <section class="lobby" aria-label="직업 선택">
 <h2 class="ornate">${icon('spark',16)}직업을 골라 주세요${icon('spark',16)}</h2>
 <div class="roles">${jobs.map((j,i)=>btn('pick:'+i,`<span class="portrait">
 <canvas class="mist" data-mist="${i}" aria-hidden="true"></canvas>${human(i,'portraithero')}
 </span><span class="class">${j.name}</span><span class="desc">${cfg.slots[i]?'Lv.'+level(cfg.slots[i])+'  ·  '+cfg.slots[i].done+'/50 완료':j.line}</span>
 <span class="chosen">${icon('check',14)}</span>`,'role',`aria-pressed="${cfg.sel===i}"`)).join('')}</div>
 ${btn('start',(saved?'이어하기':'모험 시작')+icon('arrow',20),'primary start')}
 </section>`
}
function decorate(){
 for(let n of screen.querySelectorAll('canvas')){
  if(n.dataset.land)paintLand(n,+n.dataset.land,n.hasAttribute('data-cover'))
  if(n.dataset.mist)cardArt(n,+n.dataset.mist)
  if(n.dataset.hero)hero(n,+n.dataset.hero)
  if(n.classList.contains('logo'))logo(n)
  if(n.dataset.glyph)drawIcon(n)
  if(n.dataset.foe)foeArt(n,n.dataset.foe)
 }
}
