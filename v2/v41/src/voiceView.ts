import type {Adventure,Expedition} from './game'
import {level} from './game'
import {words} from './data'
import {count} from './bloom'
import {voices,spells,sap,shortcuts,treeLevel,treeNames,titles,milestones,known,laurel,talents,recommend} from './voice'
import {spellIcon} from './voiceArt'
const button=(cmd:string,name:string,css='')=>`<button class="${css}" data-action="${cmd}">${name}</button>`
export function repertoire(g:Expedition){
 const s=g.s,v=voices(s),fav=recommend(g)
 return `<div class="voiceIntro"><b>써 본 재주　${known(s)} / 9</b><span>최근에 고른 세 가지는 바로 쓸 수 있어요.</span></div>
 <div class="voiceGrid">${spells.map((p,i)=>`<button data-action="verbal:${i}" aria-pressed="${v.choice===i}" style="--shine:${p.hue}" class="voiceTile ${v.choice===i?'primary':''}" title="${p.say}">${spellIcon(i)}
 <b>${p.name}</b><span>${p.line}</span>${v.used&1<<i?'<em>✓</em>':''}</button>`).join('')}</div>
 <div class="fastList">${shortcuts(s).map((a,i)=>button('quickWord:'+i,spellIcon(a)+spells[a].name+'<kbd>'+['ㅋ','ㅌ','ㅊ'][i]+'</kbd>')).join('')}</div>
 <div class="voiceAuto">${button('chooseAuto',spellIcon(fav)+'<span>알맞은 말 <small>지금은 '+spells[fav].name+'</small></span>',v.choice<0?'primary gold':'') }
 ${button('tree','말꽃나무')}</div><p class="voiceTip">‘알맞은 말’은 때에 따라 바뀌어요.</p>`
}
export function treeBody(s:Adventure){
 const stage=treeLevel(s),n=sap(s),v=voices(s),p=laurel(level(s)),w=v.first?words[v.first-1]:null
 return `<div class="canopy">
 <canvas id="orchard" aria-label="${treeNames[stage]}"></canvas><strong>${treeNames[stage]}</strong>
 <span>만난 말　${count(s)} / 1000</span>
 </div>
 <div class="treeLevel">${milestones.map((m,i)=>`<b title="${treeNames[i+1]}" class="${n>=m?'ripe':''}">${m}</b>`).join('')}</div>
 <div class="treeSoon">${stage===7?'우리말 천 낱말을 모두 만났어요!':'자람 '+n+' / '+milestones[stage]+' · '+(n<count(s)?'낱말을 써서 ':'다음은 ')+'‘'+treeNames[stage+1]+'’'}</div>
 <div class="treeBio"><div><b>${titles[s.job][p]}　·　${level(s)}단계</b>
 <span>${p===6?'가장 높이 자랐어요!':(p+1)*10+'단계에 '+titles[s.job][p+1]}</span></div><p>${talents[s.job]}</p></div>
 <div class="treeActions">${button('fruit',count(s)===1000?'모두 만났어요':'말열매 따기',count(s)===1000?'allRipe':'primary gold') }
 ${button('giant',v.giant?'돌거인 이어 하기':v.wins?'돌거인 다시 만나기':'돌거인 깨우기','rockLink')}
 ${button('voices','말재주 '+known(s)+'/9') }</div>
 <p class="sapHelp">첫 열 낱말은 잎사귀가 돼요. 그다음에는 만난 말을 직접 써야 자라요.</p>
 <div class="treeFruit" role="status">${w?`<div><b>${w.word}</b>　${w.meaning}</div>${button('detail:'+(w.no-1),'도감 보기')}`:'처음 만난 낱말은 나무를 키워요. 같은 말을 두 곳에서 쓰면 더 빨리 쓸 수 있어요.'}</div>`
}
