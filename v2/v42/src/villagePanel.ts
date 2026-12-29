import type {Adventure} from './game'
import {items} from './data'
import {picture} from './actors'
import {townOf,plans,siteName} from './town'
import {actionNames,atPlot,birdSteps,firstLetter,goalName,grade,gifts,landmarks,letters,levels,life,people,played,points,resident,settled,villageNames} from './life'
export const key=(cmd:string,name:string,cls='',off=false)=>`<button type="button" class="${cls}" data-action="ham${cmd}" ${off?'disabled':''}>${name}</button>`
export const gold=(cmd:string,name:string)=>key(cmd,name,'gold primary')
export const row=(...a:string[])=>'<div class="hamRow">'+a.join('')+'</div>'
const head=(title:string,text='')=>'<h3>'+title+'</h3>'+(text?'<p>'+text+'</p>':'')
const face=(i:number)=>picture('npc',people[i].id,'face')
export const nameAt=(s:Adventure,n:number)=>n>=20?people[n-20].name:n===18&&!resident(s,1)?'꽃동산':n>=15?landmarks[n-15]:goalName(atPlot(s,n))
export function top(s:Adventure){
 const g=grade(s),n=points(s),count=letters(s).length
 return `<div class="hamStatus"><div class="hamName">${picture('home')}<strong>${siteName(townOf(s))}</strong></div>
 <div class="hamRank"><b>${g+1}단계 · ${villageNames[g]}</b><span>★ ${n}${g<7?' / '+levels[g+1]:''}</span><div><i style="width:${g===7?100:(n-levels[g])/(levels[g+1]-levels[g])*100}%"></i></div></div></div>
 ${key('Mail',picture('book')+' 편지'+(count?' <b>'+count+'</b>':''),'letterOpen'+(count?' waiting':''))}
 ${key('Close','모험으로','hamClose')}`
}
export const intro=(s:Adventure)=>{
 const v=life(s),mail=letters(s)
 if(mail.length)return ['새 이웃의 편지',people[mail[0]].name+'에게서 편지가 왔어요.',key('Mail','편지 읽기','letterOpen waiting')]
 if(!townOf(s).plots.some(i=>i>=0))return ['내 손으로 짓는 첫 집','빈터를 누르면 그곳으로 걸어가요.',key('Go:12','첫 집 지으러 가기','teal')]
 if(v.nest<3)return ['아기 새를 도와줘요','새를 둥지에 데려다줘요.',key('Go:16','새 둥지로','teal')]
 const who=settled(s).find(i=>!(v.helped&1<<i))
 if(who!=null)return [people[who].name+'의 부탁',people[who].ask,key('Meet:'+who,'부탁 살피기','teal')]
 const fresh=townOf(s).plots.findIndex((a,i)=>a>=0&&!played(s,atPlot(s,i)))
 if(fresh>=0)return ['새로운 곳에 가 봐요',actionNames[atPlot(s,fresh)],key('Go:'+fresh,nameAt(s,fresh)+' 가기','teal')]
 const next=firstLetter(s)
 return [next?'다음 이웃 · '+next.name:'우리 마을의 이웃',next?'임무 '+next.at+'을 마치면 편지가 와요.':'함께하는 이웃 '+settled(s).length+'명',key('Hall','마을 성장 보기','teal')]
}
export function walkPanel(s:Adventure){
 const [a,b,c]=intro(s)
 return `<div class="hamLead"><div><b>${a}</b><p>${b}</p></div>${c}</div>
 <div class="hamNav">
 ${key('Build',picture('home')+'꾸미기','paintVillage')}
 ${key('Hall',picture('star')+'마을 회관')}
 ${key('Go:16',picture('bird')+'새 둥지')}
 ${key('Party',picture('bell')+'마을 잔치')}
 ${key('Ball',picture('paw')+'공놀이')}
 ${key('Tree',picture('flower')+'말꽃나무')}
 </div>
 <div class="hamGuide">방향 글쇠로 걷고 ㄴ으로 살펴봐요. 건물이나 이웃을 바로 눌러도 돼요.</div>
 <div class="hamControl"><div class="hamPad" aria-label="걷는 방향">${['위','왼쪽','아래','오른쪽'].map((a,i)=>`<button type="button" data-walk="${i}" aria-label="${a}로 걷기"><i></i></button>`).join('')}</div>
 ${key('Act','살펴보기','hamAim gold')}</div>`
}
export function hall(s:Adventure){
 const v=life(s),g=grade(s),next=firstLetter(s),ids=settled(s)
 return head(villageNames[g]+'　★ '+points(s),g===7?'산마루에 궁궐이 세워졌어요!':'별 '+(levels[g+1]-points(s))+'개를 더 모으면 '+gifts[g+1]+' 선물!')+
 '<div class="hamGrowth">'+villageNames.map((n,i)=>`<span class="${i<=g?'lit':''}">${i<=g?'✓':'☆'} ${n} <small>${levels[i]}</small></span>`).join('')+'</div>'+
 '<p>임무를 마치거나 건물을 처음 쓰면 별 하나, 이웃을 맞거나 부탁을 이루면 둘, 첫 잔치에는 셋을 받아요.</p>'+
 head('함께 사는 이웃 '+ids.length+'명',next?'다음 편지 · 임무 '+next.at+'을 마친 뒤 '+next.name:'')+
 '<div class="hamWho">'+ids.map(i=>key('Meet:'+i,face(i)+people[i].name+(v.helped&1<<i?' ✓':''))).join('')+'</div>'+
 row(key('Mail','편지함'),key('Party',townOf(s).festival?'다시 잔치 열기':'마을의 소망'))
}
export function mailPage(s:Adventure,i:number){
 const ids=letters(s),j=ids.includes(i)?i:ids[0],p=people[j],next=firstLetter(s)
 if(!p)return head('편지함',next?'임무 '+next.at+'을 마치면 '+next.name+'에게서 편지가 와요.':'모든 편지를 읽었어요.')+key('Hall','우리 이웃 보기','teal')
 return head('새 이웃의 편지　'+ids.length)+'<div class="hamLetter">'+face(j)+'<b>'+p.name+'</b><p>'+p.invite+'</p></div>'+
 gold('Invite:'+j,'우리 마을에 초대하기')+(ids.length>1?key('Mail:'+ids[(ids.indexOf(j)+1)%ids.length],'다음 편지 읽기'):'')
}
export function requestPage(s:Adventure,i:number){
 const v=life(s),p=people[i],finished=!!(v.helped&1<<i)
 const slot=p.job===19?18:townOf(s).plots.findIndex((_,n)=>atPlot(s,n)===p.job)
 return '<div class="hamLetter">'+face(i)+'<b>'+p.name+(finished?'　✓ 고마워!':'의 부탁')+'</b><p>'+(finished?p.reply:p.ask)+'</p></div>'+
 (slot<0?key('Build:'+p.job,goalName(p.job)+' 지으러 가기','gold primary'):gold('Go:'+slot,goalName(p.job)+' 가기'))+key('Hall','다른 이웃 보기')
}
export function insidePanel(s:Adventure,slot:number,mode:string,item:number,slide:boolean){
 const v=life(s),id=atPlot(s,slot)
 if(slot===16){
  return head('아기 새와 둥지', ['둥지에서 떨어진 아기 새가 겁을 먹었어요.','가지가 너무 짧아요. 말재주로 키워 봐요.','두 번 뛰면 둥지에 닿을 것 같아요!','아기 새가 둥지로 돌아갔어요!'][v.nest])+
   '<div class="hamNest">'+['사뿐사뿐','무럭무럭','폴짝폴짝'].map((n,i)=>'<b class="'+(i===v.nest?'thisStep':'')+'">'+(i<v.nest?'✓ ':'')+n+'</b>').join('')+'</div>'+
   (v.nest<3?gold('Nest:'+v.nest,birdSteps[v.nest]):key('Tree','말꽃나무 살피기','teal'))
 }
 if(slot===18)return resident(s,1)?head('솔아의 양 우리','양 세 마리가 졸졸 따라와요.')+gold('Feed','싱싱한 풀 주기'):head('작은 꽃동산','양치기 솔아가 이사 오면 이곳에 양 우리가 생겨요.')+key('Mail','편지함 살피기')
 if(id<0)return head('첫 집을 지어요','초가집 한 채에 나무 셋, 돌 하나, 씨앗 하나가 들어요.')+gold('Here','여기에 초가집 짓기')+key('Build','다른 곳에 짓기')
 if(mode==='furnish')return head('가구 옮기기','가구와 놓을 자리를 골라요.')+
 row(...['잠자리','밥상','화분'].map((n,i)=>key('Item:'+i,n,item===i?'teal':'')))+
 '<div class="hamSix">'+Array.from({length:6},(_,i)=>key('Place:'+i,(i+1)+'번',v.furniture[item]===i?'teal':'')).join('')+'</div>'+key('Room','집 안으로','gold')
 if(id===3)return head('과일 가게　금화 '+s.gold,'봇짐 속 간식을 사고팔 수 있어요.')+items.slice(25,30).map(a=>row('<span>'+a.name+' '+s.inventory[a.id]+'개</span>',key('Buy:'+a.id,'사기 '+a.cost,'',s.gold<a.cost),key('Sell:'+a.id,'팔기 '+Math.floor(a.cost/2),'',!s.inventory[a.id]))).join('')
 let text=plans[id].say,cmd=actionNames[id],extra=''
 if(id<=2)extra=row(key('Furnish','가구 옮기기'),key('Rug','깔개 바꾸기'))+key('Display','기념품 바꾸기')
 if(id===0&&v.rested===s.q)text='다음 임무를 마치면 다시 체력을 채울 수 있어요.'
 if(id===4&&v.picked===s.q)text='다음 임무를 마치면 열매가 다시 자라요.'
 if(id===7){cmd=['씨앗 심기',v.water?'콸콸 물 주기':'졸졸 물길 내기','무럭무럭 키우기','새 꽃 심기'][v.garden];text=['돌우물에서 물을 길어 와도 좋아요.',v.water?'길어 온 물을 줄까요?':'우물이 없어도 도랑을 내면 돼요.','싹이 돋았어요. 키워 볼까요?','알록달록 꽃을 피웠어요!'][v.garden]}
 if(id===14)cmd=slide?'신나게 내려오기':'사다리 오르기'
 if(id===10)text='물 '+v.water+' / 3 · '+(!v.well?'바닥에 뭔가 반짝여요!':v.water===3?'물이 가득 찼어요.':'꽃밭에 물을 줄 수 있어요.')
 if(id===8)text=settled(s).length?'친구와 도란도란 쉬어 가요.':'동물 친구와 이야기를 나눠요.'
 return head(plans[id].name,text)+gold('Play',cmd)+extra
}
