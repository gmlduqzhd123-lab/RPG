import {words} from './data'
import {Loom,patternNames} from './wind'
import type {Adventure} from './game'
import {picture} from './actors'
import {playFX} from './storage'

const text=(s:string)=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
function tile(cmd:string,body:string,style='',locked=false,aria=''){
 return `<button type="button" data-action="${cmd}" class="${style}" ${locked?'disabled':''} ${aria?'aria-label="'+aria+'"':''}>${body}</button>`
}
export function cutAnswer(answer:string){
 const chunks=answer.split(' ')
 if(chunks.length>1){
  const parts:string[]=[],size=Math.ceil(chunks.length/5)
  for(let i=0;i<chunks.length;i+=size)parts.push(chunks.slice(i,i+size).join(' '))
  return parts
 }
 const a=Array.from(answer)
 if(a.length===1&&/[가-힣]/.test(answer)){
  const n=answer.charCodeAt(0)-44032
  return ['ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ'[Math.floor(n/588)],'ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ'[Math.floor(n/28)%21],' ㄱㄲㄳㄴㄵㄶㄷㄹㄺㄻㄼㄽㄾㄿㅀㅁㅂㅄㅅㅆㅇㅈㅊㅋㅌㅍㅎ'[n%28]].filter(x=>x!==' ')
 }
 const width=Math.ceil(a.length/5),parts=[]
 for(let i=0;i<a.length;i+=width)parts.push(a.slice(i,i+width).join(''))
 return parts
}
export function kite(no:number):Loom{
 const w=words[no-1]
 return {no,ids:[no],x:0,y:0,art:'kite',name:'낱말 연',mode:'weave',line:w.example.replaceAll('__','〔  〕'),choices:cutAnswer(w.answer),sequence:[],labels:[],clue:w.meaning,result:w.answer}
}
type Strand=NonNullable<Adventure['thread']>
const guide={weave:'말조각을 차례대로 눌러 이어요.',space:'글자 사이를 눌러 띄우고 완성해요.',join:'왼쪽 뜻과 어울리는 오른쪽 말을 이어요.',echo:'빛난 돌을 차례대로 밟아요.',mirror:'날아오는 말의 반대말로 되쏴요.'}
export class Weaving{
 path:Strand
 order:number[]
 left=0
 miss=''
 timer?:number
 constructor(public r:Loom,public job:number,st?:Strand){
  this.path=st?.step===r.no?st:{step:r.no,picks:[],gaps:[],errors:[],show:false}
  this.order=r.choices.map((_,i)=>i)
  for(let k=this.order.length-1;k>0;k--){
   const j=Math.floor(Math.random()*(k+1))
   ;[this.order[k],this.order[j]]=[this.order[j],this.order[k]]
  }
  if(this.order.every((a,j)=>r.choices[a]===r.choices[j]))this.order.push(this.order.shift()!)
  this.left=this.first()
 }
 first(){return this.r.labels.findIndex((_,i)=>!this.path.picks.includes(i))}
 get size(){return this.r.mode==='weave'||this.r.mode==='join'?this.r.choices.length:this.r.sequence.length}
 get complete(){return this.r.mode!=='space'&&this.path.picks.length>=this.size}
 get next(){
  const n=this.path.picks.length
  return this.r.mode==='join'?this.left:this.r.mode==='weave'?n:this.r.sequence[n]
 }
 stop(){if(this.timer!=null){clearTimeout(this.timer);this.timer=undefined}}
 // Replay has no deadline. The correct sequence is also available as text.
 replay(){
  this.stop()
  const r=this.r
  if(r.mode!=='echo')return
  let j=0
  const step=()=>{
   const wrap=document.querySelector<HTMLElement>('.pebbles')
   if(!wrap)return
   const active=r.sequence[j++]
   wrap.querySelectorAll<HTMLButtonElement>('button').forEach(node=>{
    node.classList.remove('glint','lastStep')
    if(node.dataset.action==='stitch:'+active){
     void node.offsetWidth
     node.classList.add('glint')
    }
   })
   wrap.parentElement!.querySelectorAll('.echoRow span').forEach((node,i)=>{
    node.classList.toggle('present',active==null?i===this.path.picks.length:i===j-1)
    node.textContent=(active==null&&i<this.path.picks.length)?'✓':r.labels[r.sequence[i]]
   })
   const figure=wrap.querySelector<HTMLElement>('.hopper')!
   if(active==null){figure.style.left='50%';figure.style.opacity='0';return}
   figure.style.left=((this.order.indexOf(active)+.5)/3*100)+'%';figure.style.opacity='1'
   playFX(['ping','swing','tap'][active])
   this.timer=window.setTimeout(step,850)
  }
  this.timer=window.setTimeout(step,300)
 }
 bad(){
  const n=this.r.ids[this.next]??this.r.no
  if(!this.path.errors.includes(n))this.path.errors.push(n)
  this.miss='조금만 더! '+this.r.clue
  return -n
 }
 choose(k:string,i:number):number{
  this.stop()
  const {mode,choices,sequence}=this.r,p=this.path
  this.miss=''
  if(k==='threadHint'){p.show=true;return 0}
  if(k==='tie'&&mode==='join'&&this.r.labels[i]&&!p.picks.includes(i)){this.left=i;return 0}
  if(mode==='space'){
   if(k==='gap'&&i>0&&i<choices.length){
    p.gaps=p.gaps.includes(i)?p.gaps.filter(a=>a!==i):[...p.gaps,i]
    return 0
   }
   if(k==='finish')return sequence.length===p.gaps.length&&sequence.every(a=>p.gaps.includes(a))?1:this.bad()
   return 0
  }
  if(k!=='stitch'||!choices[i]||this.complete)return 0
  if((mode==='join'||mode==='weave')&&p.picks.includes(i))return 0
  if(choices[this.next]!==choices[i])return this.bad()
  p.picks.push(i)
  if(mode==='join')this.left=this.first()
  return this.complete?1:0
 }
 render(speaker:string,portrait:string,bonus=false){
  const r=this.r,p=this.path,n=p.picks.length
  let body=''
  const seen=p.show&&!this.complete?r.mode==='space'?r.labels.join(' '):r.choices[this.next]:''
  const count=r.mode==='space'?p.gaps.length:n
  const note=this.miss||guide[r.mode]
  const help=p.show?'':tile('threadHint',picture('bulb')+' 실마리','threadHelp')
  const title=bonus&&r.choices[0]?.match(/^[ㄱ-ㅎ]$/)?'첫소리부터 글자를 조립해요.':note
  const head=`<div class="threadTop">${portrait}<div><b>${speaker} · ${patternNames[r.mode]}</b><p>${text(r.line)}</p></div>${help}</div>
   <div class="threadTip ${this.miss?'oops':''}" role="status"><span>${text(title)} ${seen?'<strong>실마리　'+text(seen)+'</strong>':''}</span><b>${count} / ${this.size}</b></div>`
  const tiles=(k='')=>this.order.map(i=>{
   const used=(r.mode==='weave'||r.mode==='join')&&p.picks.includes(i)
   return tile('stitch:'+i,(used&&r.mode==='join'?(p.picks.indexOf(i)+1)+' · ':'')+text(r.choices[i]),k+' '+(used?'tied':'')+(r.mode==='echo'&&i===p.picks.at(-1)?' lastStep':''),used)
  }).join('')
  if(r.mode==='weave'){
   body=`<div class="ribbonWords">${r.choices.map((_,j)=>j<n?'<b>'+text(r.choices[p.picks[j]])+'</b>':'<i>◇</i>').join('')}</div>
   <div class="loomButtons">${tiles()}</div>`
  }else if(r.mode==='join'){
   body=`<div class="ties"><div>${r.labels.map((l,i)=>tile('tie:'+i,(p.picks.includes(i)?(p.picks.indexOf(i)+1)+' · ':'')+text(l),i===this.left?'linking':p.picks.includes(i)?'tied':'',p.picks.includes(i))).join('')}</div><div>${tiles()}</div></div>`
  }else if(r.mode==='space'){
   const preview=r.choices.map((l,i)=>(p.gaps.includes(i)?'　':'')+l).join('')
   body=`<div class="airPhrase">${text(preview)}</div><div class="airGaps">${r.choices.map((l,i)=>(i?tile('gap:'+i,p.gaps.includes(i)?'↔':'⋮',p.gaps.includes(i)?'splitHere':'',false,r.choices[i-1]+' 뒤 '+(p.gaps.includes(i)?'붙이기':'띄우기')):'')+'<b>'+text(l)+'</b>').join('')}</div>${tile('finish','이대로 완성하기','gold gapDone')}`
  }else if(r.mode==='mirror'){
   body=`<div class="mirrorView"><div>${r.sequence.map((i,j)=>'<span class="'+(j<n?'past':j===n?'present':'future')+'">'+(j<n?'✓':text(r.labels[i]))+'</span>').join('')}</div></div><div class="loomButtons reflect">${tiles()}</div>`
  }else{
   body=`<div class="echoRow">${tile('replay','다시 보기','replay')}<div>${r.sequence.map((v,j)=>'<span class="'+(j<n?'past':j===n?'present':'future')+'">'+(j<n?'✓':text(r.labels[v]))+'</span>').join('')}</div></div>
   <div class="pebbles"><div class="hopper">${picture('hero',this.job,'standing')}</div>${tiles('stone')}</div>`
  }
  return `<section class="choicePanel loom ${r.mode}" role="dialog" aria-label="${r.name}">${head}${body}</section>`
 }
}
