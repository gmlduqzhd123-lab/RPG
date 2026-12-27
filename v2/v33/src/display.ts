type AppleRoot=HTMLElement & {webkitRequestFullscreen?:()=>Promise<void>|void}
type AppleDoc=Document & {webkitFullscreenElement?:Element,webkitExitFullscreen?:()=>Promise<void>|void}
const native=()=>document.fullscreenElement||(document as AppleDoc).webkitFullscreenElement
export const panorama=()=>document.body.classList.contains('panorama')
export const wide=()=>!!native()||panorama()
const title=()=>native()?'전체 화면 닫기':panorama()?'원래 크기':'전체 화면'
const caption=()=>native()?'창으로':title()
export function screenButton(style=''){
 return `<button type="button" data-action="full" class="wideKey ${style}" aria-label="${title()}" aria-pressed="${wide()}" title="${title()}"><i aria-hidden="true"></i><span>${caption()}</span></button>`
}
let pending=false
export function watchScreen(resize:()=>void){
 function changed(){
  if(native())document.body.classList.remove('panorama')
  for(const button of Array.from(document.querySelectorAll<HTMLButtonElement>('.wideKey'))){
   button.setAttribute('aria-pressed',String(wide()))
   button.setAttribute('aria-label',button.title=title())
   button.querySelector('span')!.textContent=caption()
  }
  resize()
 }
 document.addEventListener('fullscreenchange',changed)
 document.addEventListener('webkitfullscreenchange',changed)
 return async ()=>{
  if(pending)return
  pending=true
  const root=document.documentElement as AppleRoot,doc=document as AppleDoc
  try{
   if(native()){
    if(doc.exitFullscreen)await doc.exitFullscreen()
    else await doc.webkitExitFullscreen?.()
   }else if(panorama())document.body.classList.remove('panorama')
   else if(root.requestFullscreen&&doc.fullscreenEnabled!==false)await root.requestFullscreen({navigationUI:'hide'})
   else if(root.webkitRequestFullscreen)await root.webkitRequestFullscreen()
   else document.body.classList.add('panorama')
  }catch{
   if(!native())document.body.classList.add('panorama')
  }finally{
   pending=false;changed()
  }
  return panorama()
 }
}
