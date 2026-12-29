import {stageGift,unlocked} from './voice'
import type {Adventure} from './game'
import {populate} from './arrows'
import {picture} from './actors'
import {playFX} from './storage'
import {calm} from './landscape'
import {pets} from './data'
import {townIcon,TownScene,type Activity} from './townArt'
import {townOf,siteName,plans,basePlan,improved,needs,sets,starts,ends,extra,costOf,supplies,buildAt,improve,removeAt,relocate,finds,gatherType,gathered,gather,refill,hoop,toss,guests,visitor,goals,wishes,celebrate} from './town'

const button=(action:string,label:string,cl='',opts='')=>`<button type="button" data-action="${action}" class="${cl}" ${opts}>${label}</button>`
const option=(action:string,label:string,on:boolean,cl='')=>button(action,label,cl+(on?' marked':''),'aria-pressed="'+on+'"')
const price=(cost:number[],stock:number[])=>'<span class="townCost">'+cost.map((n,k)=>n?`<span class="${n>stock[k]?'low':''}" aria-label="${needs[k]} ${n}">${townIcon(-1-k)}${n}</span>`:'').join('')+'</span>'
const nameOf=(id:number)=>plans[basePlan(id)]?.name||'빈터'
const tools=['짓기','재료 줍기','공놀이','마을 잔치']
const actions:Activity[]=['build','gather','ball','view']
const markup=`<section role="dialog" aria-modal="true" class="window myTown" aria-label="나의 마을">
 <div class="townBar">
  ${button('townName','<span></span><small>이름 짓기</small>','townName','aria-label="마을 이름 짓기"')}
  <div class="townStock" aria-label="모은 재료"></div>
  ${button('townTime','','townTime')}
  ${button('close',picture('close'),'townClose','aria-label="모험으로 돌아가기"')}
 </div>
 <div class="content townContent">
  <div class="townLawn">
   <canvas id="townLand" tabindex="0" role="application" aria-label="마을 터" aria-describedby="townHint"></canvas>
   <div class="townNote" role="status" aria-live="polite" id="townHint"></div>
  </div>
  <div class="townTools">
   <div class="townModes"></div>
   <div class="townPage"></div>
  </div>
 </div></section>`
export class TownView{
 scene:TownScene
 v
 mode:Activity='build'
 selected=0
 slot=-1
 aim=7
 nextBall=0
 constructor(public root:HTMLElement,public s:Adventure,public save:()=>void){
  this.v=townOf(s)
  populate(root,markup,'town')
  const land=root.querySelector<HTMLCanvasElement>('#townLand')!
  this.scene=new TownScene(land,s,n=>this.act(n,false))
  land.onfocus=()=>{
   this.root.querySelector('.keyAim')?.classList.remove('keyAim')
   this.aimAt(this.aim)
  }
  land.onblur=()=>{this.scene.cursor=-1;this.scene.refresh()}
  this.render()
  this.focus('townPlan:0')
 }
 node(cls:string){return this.root.querySelector<HTMLElement>('.town'+cls)!}
 focus(k:string){
  const b=this.root.querySelector<HTMLButtonElement>('button[data-action="'+k+'"]')
  if(!b)return
  b.focus({preventScroll:true})
  const area=this.node('Tools')
  if(area.contains(b)){
   const box=area.getBoundingClientRect(),r=b.getBoundingClientRect()
   if(r.bottom>box.bottom-4)area.scrollTop+=r.bottom-box.bottom+6
   if(r.top<box.top+4)area.scrollTop-=box.top+4-r.top
  }
 }
 aimAt(n:number){
  this.aim=n;this.scene.cursor=n
  const v=this.v
  let label=nameOf(v.plots[n])
  if(this.mode==='gather')label=gatherType(n)>=0&&!(v.picked&1<<n)?needs[gatherType(n)]:'빈터'
  if(this.mode==='ball'&&hoop(v)===n)label='꽃고리'
  this.scene.el.setAttribute('aria-label',`${Math.floor(n/5)+1}줄 ${n%5+1}칸 · ${label}`)
  this.scene.refresh()
 }
 board(n:number){
  this.aim=n
  this.scene.el.focus({preventScroll:true})
  this.aimAt(n)
 }
 key(e:KeyboardEvent){
  const land=this.scene.el,k=e.code
  if(document.activeElement!==land)return false
  const d=['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].indexOf(k)
  if(d>=0){
   e.preventDefault()
   const n=this.aim,x=n%5,y=Math.floor(n/5)
   if(d===1&&x===4){this.focus('townMode:'+Math.max(0,actions.indexOf(this.mode)));return true}
   this.aimAt(d<2?5*y+(x+(d===0?4:1))%5:x+(y+(d===2?2:1))%3*5)
   return true
  }
  if(['Enter','Space','NumpadEnter','KeyS'].includes(k)){
   e.preventDefault();if(!e.repeat)this.act(this.aim,true)
   return true
  }
  return false
 }
 short(cost:number[]){
  const stock=supplies(this.s)
  return needs.map((s,k)=>cost[k]>stock[k]?s+' '+(cost[k]-stock[k])+'개':'').filter(Boolean).join(', ')
 }
 hint(){
  const v=this.v
  switch(this.mode){
   case 'names':return '앞말과 뒷말을 고르면 마을 이름이 바뀌어요.'
   case 'ball':return '꽃고리를 눌러 공을 던져요. 세 번 넣으면 재료를 얻어요!'
   case 'gather':return gathered(v)===6?'다 주웠어요! 한 번 더 주울 수 있어요.':'반짝이는 나무와 돌, 씨앗을 눌러 모아요.'
   case 'view':return stageGift.some((_,i)=>unlocked(this.s,i))?'모험으로 켠 등불 · '+stageGift.filter((_,i)=>unlocked(this.s,i)).map(x=>x.slice(0,-3)).join(' · '):v.festival?'친구들과 우정을 나누는 잔칫날이에요.':'다섯 소망을 이루면 등불 잔치가 열려요.'
   case 'move':return '옮길 자리를 눌러요. 다른 것이 있으면 자리를 바꿔요.'
   case 'edit':return '자리를 바꾸거나 꽃과 등불로 더 꾸며 보세요.'
   case 'take':return '거두면 쓴 재료를 모두 돌려받아요.'
   default:{
    if(!v.plots.includes(-1))return '마을이 꽉 찼어요. 옮기거나 거둘 것을 눌러요.'
    const missing=this.short(plans[this.selected].cost)
    return missing?missing+' 더 필요해요. ‘재료 줍기’에서 모아요.':'‘'+plans[this.selected].name+'’ 놓을 곳을 골라요. 빈터의 더하기 모양을 눌러요.'
   }
  }
 }
 page(){
  const {v,s,mode,selected,slot}=this,stock=supplies(s),id=v.plots[slot]
  const back=button('townMode:0','짓기로 돌아가기','townBack')
  if(mode==='names'){
   const choices=(arr:string[],k:string,at:number)=>arr.map((n,i)=>option('town'+k+':'+i,n,i===at)).join('')
   return `<h3>${siteName(v)}</h3><strong>앞말</strong><div class="townWords">${choices(starts,'First',v.first)}</div><strong>뒷말</strong><div class="townWords">${choices(ends,'Last',v.last)}</div>${button('townMode:0','이 이름으로 할래요','townGo')}`
  }
  if(mode==='gather'){
   const n=gathered(v)
   return `<h3>재료를 찾아요　${n} / 6</h3>
   <div class="townFinds">${finds.map(i=>'<span class="'+((v.picked&1<<i)?'found':'')+'">'+townIcon(-1-gatherType(i))+'</span>').join('')}</div>
   <p>한 번 주우면 두 개씩 얻어요.<br>임무를 마치거나 보물과 상자를 찾아도 재료가 쌓여요.</p>
   ${n===6?button('townMore','한 번 더 줍기','townGo'):button('townPoint','주울 곳 고르기','townGo')}${back}`
  }
  if(mode==='ball'){
   const friend=visitor(s),guest=pets[friend],name=guest?.name||'작은 새'
   return `<div class="townFriend">${picture(guest?.key||'bird',0)}<div><h3>${name}</h3><p>함께 공놀이해요!</p></div></div>
    <div class="townRounds">${[0,1,2].map(i=>'<i class="'+(i<v.catches%3?'filled':'')+'"></i>').join('')}<strong>모두 ${v.catches}번</strong></div>
    <p>세 번 넣을 때마다 나무, 돌, 씨앗을 하나씩 받아요.</p>
    ${button('townPoint','공 던질 곳 고르기','townGo')}
    ${guests(s).length>1?button('townFriend','다른 친구 부르기','townBack'):back}`
  }
  if(mode==='view'){
   const done=goals(v),ready=done.every(Boolean)&&!!s.life?.residents||v.festival
   return `<h3>${v.festival?'등불 잔치':`마을의 소망　${done.filter(Boolean).length+Number(!!s.life?.residents)} / 5`}</h3>
   <div class="townWishes">${wishes.map((w,i)=>`<div class="${done[i]||v.festival?'done':''}"><span>${done[i]||v.festival?'✓':i+1}</span>${w}${i===3&&!v.festival?'　'+Math.min(3,v.catches)+'/3':''}</div>`).join('')}</div>
   ${v.festival?'':'<p class="neighborWish">'+(s.life?.residents?'✓ 이웃이 이사 왔어요.':'5　임무를 마치고 편지함에서 이웃을 초대해요.')+'</p>'}
   ${ready?button('townParty',v.festival?'다시 불꽃놀이 보기':'등불 잔치 열기','townGo'):done.every(Boolean)?button('townLetters','이웃 편지 읽기','townGo'):button('townWish','다음 소망 이루기','townGo')}
   ${button('townName','마을 이름 짓기','townBack')}`
  }
  if(mode==='build'){
   const tab=Math.floor(selected/4)
   const row=sets.map((v,i)=>option('townSet:'+i,v,i===tab)).join('')
   const cards=plans.slice(4*tab,4*tab+4).map((p,j)=>{
    const i=tab*4+j
    return option('townPlan:'+i,townIcon(i)+'<strong>'+p.name+'</strong>'+price(p.cost,stock),i===selected,'townCard')
   }).join('')
   return `<div class="townSets">${row}</div><div class="townPlans">${cards}</div>
    <div class="townTip">${this.short(plans[selected].cost)?'붉은 표시는 모자란 재료예요.':tab===3?'지은 놀이 기구를 누르면 친구가 놀러 와요.':'지은 것을 누르면 옮기거나 거둘 수 있어요.'}</div>`
  }
  const info=`<div class="townPicked">${townIcon(id)}<div><h3>${nameOf(id)}</h3><p>${plans[basePlan(id)].say}</p></div></div>`
  const cancel=button('townEdit','그대로 두기','townBack')
  if(mode==='take')return info+`<p>거두면 돌려받는 재료</p>${price(costOf(id),stock.map(()=>999))}${button('townReturn','거두고 재료 받기','townGo')}${cancel}`
  if(mode==='move')return info+button('townPoint','옮길 자리 고르기','townGo')+cancel
  return info+`<div class="townEdit">${button('townMove','옮기기','townGo') }${button('townTake','거두기')}</div>`+
   (improved(id)?'<p>꽃과 등불로 꾸몄어요.</p>':button('townUp','더 꾸미기'+price(extra,stock)))+back
 }
 render(note='',target=''){
  const {v,s,mode}=this,ready=goals(v).every(Boolean)&&!!s.life?.residents&&!v.festival
  this.node('Name span').textContent=siteName(v)
  this.node('Stock').innerHTML=supplies(s).map((n,k)=>`<span>${townIcon(-k-1)}<small>${needs[k]}</small>${n}</span>`).join('')
  this.node('Time').innerHTML=(v.night?'☀ 낮으로':'☾ 밤으로')
  this.node('Time').setAttribute('aria-pressed',String(v.night))
  this.node('Note').textContent=note||this.hint()
  this.node('Modes').innerHTML=tools.map((n,i)=>option('townMode:'+i,n,actions[i]===mode||i===0&&['move','edit','take'].includes(mode),i===3&&ready?'ready':'')).join('')
  this.node('Page').innerHTML=this.page()+button('townWalk','마을 걷기','townWalk')
  this.node('Tools').scrollTop=0
  this.scene.mode=mode;this.scene.focus=this.slot
  this.scene.refresh()
  if(target)this.focus(target)
 }
 change(mode:Activity,note='',target=''){
  this.mode=mode
  if(!['move','edit','take'].includes(mode))this.slot=-1
  this.render(note,target||'townMode:'+Math.max(0,actions.indexOf(mode)))
 }
 commit(note:string,sound='dress',target=''){
  this.save();playFX(sound);this.render(note,target)
 }
 act(n:number,keys:boolean){
  const {mode,s,v}=this
  this.aim=n
  const note=(msg:string)=>{this.node('Note').textContent=msg}
  if(mode==='ball'){
   const now=performance.now()
   if(now<this.nextBall)return
   if(!toss(s,n)){note('꽃고리가 있는 곳에 던져 보세요.');return}
   this.nextBall=now+(calm()?0:780)
   this.scene.burst(n,true)
   this.commit(v.catches%3===0?'함께 해냈어요! 나무, 돌, 씨앗을 하나씩 받았어요.':'쏙 들어갔어요! 또 던져 볼까요?',v.catches%3===0?'coin':'jump')
  }else if(mode==='gather'){
   if(!gather(s,n)){note(this.hint());return}
   this.scene.burst(n)
   const end=gathered(v)===6
   this.commit(needs[gatherType(n)]+' 두 개를 주웠어요. '+(end?'다 모았어요!':''),'coin',end?'townMore':'')
   if(end)return
  }else if(mode==='move'){
   if(!relocate(s,this.slot,n)){note('다른 자리를 골라요.');return}
   this.mode='build';this.slot=-1;this.scene.burst(n)
   this.commit('자리를 옮겼어요! 재료는 그대로예요.')
  }else if(mode==='build'||mode==='edit'){
   if(v.plots[n]>=0){
    this.slot=n
    const play=basePlan(v.plots[n])>=12
    this.change('edit',play?(pets[visitor(s)]?.name||'작은 새')+' · '+plans[basePlan(v.plots[n])].say:'','townMove')
    if(play)playFX('friend')
    return
   }
   if(mode==='edit'){this.change('build','','townPlan:'+this.selected);return}
   if(!buildAt(s,n,this.selected)){note(this.hint());return}
   this.scene.burst(n)
   this.commit(plans[this.selected].say,'plant')
  }else return
  if(keys)this.board(n)
 }
 point(){
  const {mode,v}=this
  if(mode==='gather')this.board(finds.find(n=>!(v.picked&1<<n))??0)
  else if(mode==='move')this.board(this.slot)
  else this.board(this.aim)
 }
 handle(k:string,i:number){
  const {s,v,slot}=this
  switch(k){
   case 'townMode':
    this.change(actions[i])
    if(i===1&&gathered(v)<6||i===2)this.point()
    if(i===1&&gathered(v)===6)this.focus('townMore')
    break
   case 'townSet':this.selected=i*4;this.change('build','',k+':'+i);break
   case 'townPlan':
    this.selected=i;this.change('build','',k+':'+i)
    if(!this.short(plans[i].cost)){
     if(v.plots[this.aim]>=0&&v.plots.includes(-1))this.aim=v.plots.indexOf(-1)
     this.point()
    }
    break
   case 'townPoint':this.point();break
   case 'townEdit':this.change('edit','','townMove');break
   case 'townMove':this.change('move');this.point();break
   case 'townTake':this.change('take','', 'townEdit');break
   case 'townReturn':
    if(removeAt(s,slot)){
     this.mode='build';this.slot=-1
     this.commit('쓴 재료를 모두 돌려받았어요.','coin','townPlan:'+this.selected)
    }
    break
   case 'townUp':
    if(improve(s,slot)){
     this.scene.burst(slot);this.commit('친구들과 협동해서 꽃을 심고 등불을 달았어요!','plant','townMove')
    }else this.render(this.short(extra)+' 더 필요해요. ‘재료 줍기’에서 모아요.','townMode:1')
    break
   case 'townMore':
    if(refill(s)){this.commit('넉넉히 모아 마을을 더 꾸며 봐요.','plant');this.point()}
    break
   case 'townFriend':{
    const ids=guests(s)
    v.guest=ids[(ids.indexOf(visitor(s))+1)%ids.length]
    this.commit(pets[v.guest].name+'에게 공을 던져 봐요.','friend',k)
    break
   }
   case 'townWish':{
    const wish=goals(v).indexOf(false)
    if(wish===3)this.handle('townMode',2)
    else this.handle('townSet',[0,1,3][wish])
    break
   }
   case 'townParty':
    if(celebrate(s)){
     if(s.life)s.life.clock=3
     this.scene.partyAt=performance.now()/1000
     this.commit('등불이 반짝반짝! 친구들과 우정을 나눠요.','win',k)
    }
    break
   case 'townName':this.change('names','','townFirst:'+v.first);break
   case 'townFirst':case 'townLast':
    if(k==='townFirst')v.first=i
    else v.last=i
    this.commit(siteName(v)+'에 어서 와요!','dress',k+':'+i);break
   case 'townTime':
    v.night=!v.night;if(s.life)s.life.clock=v.night?3:1
    this.commit(v.night?'마을에 밤이 찾아왔어요.':'마을에 아침이 밝았어요.','soft',k);break
  }
 }
}
