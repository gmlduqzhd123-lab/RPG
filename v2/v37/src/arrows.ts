// Keep one highlighted, enabled action as dialogs and answer buttons are replaced.
const clickable='button[data-action]:not(:disabled)'
const buttons=(root:HTMLElement)=>Array.from(root.querySelectorAll<HTMLButtonElement>(clickable)).filter(b=>b.getClientRects().length)
function highlight(b?:HTMLButtonElement,focus=false){
 if(!b)return
 const root=b.closest('#sheet')!
 root.querySelectorAll('.keyAim').forEach(old=>old.classList.remove('keyAim'))
 b.classList.add('keyAim')
 if(focus){
  b.focus({preventScroll:true})
  b.scrollIntoView({block:'nearest',inline:'nearest'})
 }
}
export function populate(root:HTMLElement,html:string,view:string){
 const same=root.dataset.page===view,old=same?root.querySelector<HTMLButtonElement>('button.keyAim')?.dataset.action:''
 const keepFocus=same&&root.contains(document.activeElement)
 const lastScroll=same?root.querySelector('.content')?.scrollTop:0
 root.dataset.page=view
 root.innerHTML=html
 const content=root.querySelector<HTMLElement>('.content')
 if(content&&lastScroll)content.scrollTop=lastScroll
 const options=buttons(root)
 const chosen=old&&options.find(b=>b.dataset.action===old)
 const first=(selector:string)=>options.find(b=>b.matches(selector))
 const defaultButton=first('.primary,.atlas .here,.archives button,.preferences button,.categories .chosen')||first('.answers button,.say button,button[data-action^="stitch:"],button[data-action^="gap:"],.abilities button')||
  first('.role[aria-pressed="true"],.menuGrid button,.content .gold,.content button.chosen')||
  first('.content button')||options[0]
 const target=chosen||defaultButton
 highlight(target)
 if(target&&(keepFocus||root.querySelector('[role="dialog"],.answers'))){
  target.focus({preventScroll:true})
  if(keepFocus&&chosen)target.scrollIntoView({block:'nearest',inline:'nearest'})
 }
}
export function watchFocus(root:HTMLElement){
 root.addEventListener('focusin',e=>{
  if(e.target instanceof HTMLButtonElement&&e.target.matches(clickable))highlight(e.target)
 })
}
export function chooseKey(root:HTMLElement,event:KeyboardEvent,react=true){
 const k=react&&event.code==='KeyS'?'Enter':event.code
 if(root.hidden||!['ArrowDown','ArrowUp','ArrowLeft','ArrowRight','Space','Enter','NumpadEnter'].includes(k))return false
 if(event.target instanceof HTMLElement&&event.target.closest('input,textarea,select,[contenteditable]'))return true
 event.preventDefault()
 const options=buttons(root)
 if(!options.length)return true
 const current=options.find(b=>b===document.activeElement)||options.find(b=>b.classList.contains('keyAim'))||options[0]
 if(!k.startsWith('Arrow')){
  if(!event.repeat)current.click()
  return true
 }
 const dir=k==='ArrowRight'||k==='ArrowDown'?1:-1,horizontal=k==='ArrowRight'||k==='ArrowLeft'
 const at=(b:HTMLElement)=>{
  const r=b.getBoundingClientRect()
  return [r.x+r.width/2,r.y+r.height/2]
 }
 const [x,y]=at(current)
 // Single rows of choices should also work with up and down, and vice versa.
 const group=current.closest('.say,.answers,.abilities,.loomButtons,.pebbles')
 const peers=options.filter(b=>group?.contains(b))
 const lines=peers.map(at)
 if(group&&peers.length>1&&(group.matches('.answers')||group.matches('.say')&&lines.every(([u,v])=>Math.abs(u-x)<4||Math.abs(v-y)<4))){
  const next=(peers.indexOf(current)+dir+peers.length)%peers.length
  highlight(peers[next],true);return true
 }
 const flat=lines.every(([a,b])=>Math.abs(horizontal?a-x:b-y)<5)
 const offset=(a:HTMLButtonElement[],b:HTMLButtonElement)=>a[(a.indexOf(b)+dir+a.length)%a.length]
 if(peers.length>1&&flat){highlight(offset(peers,current),true);return true}
 let choice:HTMLButtonElement|undefined,best=Infinity
 for(const b of options){
  if(b===current)continue
  const [u,v]=at(b)
  const step=(horizontal?u-x:v-y)*dir
  if(step<5)continue
  const sideways=Math.abs(horizontal?v-y:u-x)
  if(horizontal&&sideways>30)continue
  const cost=step+sideways*2
  if(cost<best){best=cost;choice=b}
 }
 highlight(choice||offset(peers.length>1?peers:options,current),true)
 return true
}
