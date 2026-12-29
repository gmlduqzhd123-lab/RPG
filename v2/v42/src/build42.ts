import type {Adventure} from './game'
import {townOf,plans,needs,supplies,costOf,canPay,extra,improved,basePlan} from './town'
import {key,row,gold} from './villagePanel'

export function buildPanel(s:Adventure,slot:number,id:number,move:number,remove:boolean){
 const plots=townOf(s).plots,placed=plots[slot],n=placed<0?id:basePlan(placed)
 const stock=supplies(s),cost=placed<0?costOf(id):extra
 const costText=needs.map((w,j)=>w+' '+cost[j]).join(' · ')
 const change=move>=0
 const label=change?'옮길 자리 고르기':(slot+1)+'번 자리 · '+(placed<0?'빈터':plans[n].name)
 return '<h3>'+label+'</h3><div class="lotStock">'+needs.map((w,j)=>'<b>'+w+' '+stock[j]+'</b>').join('')+'</div>'+
  '<div class="lotKeys">'+plots.map((x,i)=>key('Lot:'+i,String(i+1),(i===slot?'here ':'')+(x>=0?'used':''))).join('')+'</div>'+
  (change?'<p>'+String(move+1)+'번과 자리를 바꿔요. 옮길 곳을 누르세요.</p>'+key('Cancel','그만두기'):
  remove?'<p>이곳을 비우면 재료를 돌려받아요.</p>'+row(key('Erase','비우기','gold'),key('Cancel','그대로 두기')):
  placed<0?
   '<div class="lotChoice">'+key('Pick:'+((id+15)%16),'‹ <span>이전</span>')+'<b>'+plans[id].name+'</b>'+key('Pick:'+((id+1)%16),'<span>다음</span> ›')+'</div>'+
   '<p>'+costText+'</p>'+key('Make',canPay(s,cost)?plans[id].name+' 놓기':'재료가 부족해요','gold primary',!canPay(s,cost)):
   '<p>'+plans[n].say+'</p>'+gold('Go:'+slot,'찾아가기')+row(key('Shift','옮기기'),key('Empty','비우기'))+
   (improved(placed)?'<p>멋지게 가꿨어요!</p>':key('Grow','가꾸기 · 재료 하나씩','teal',!canPay(s,extra))))+
  key('Plan','도면에서 꾸미기와 재료 모으기')
}
