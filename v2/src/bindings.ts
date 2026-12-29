// Physical positions stay the same while the input language changes.
const common:Record<string,string>={
 Enter:'act',NumpadEnter:'act',KeyQ:'attack:4',KeyB:'bag',KeyM:'map',KeyN:'book',
 KeyZ:'quickWord:0',KeyX:'quickWord:1',KeyC:'quickWord:2',KeyV:'town',KeyR:'speak',KeyT:'voices',Digit0:'guide',Digit1:'attack:1',Digit2:'attack:2',Digit3:'attack:3',Digit4:'attack:4',
 Digit5:'word',Digit6:'leftPick',Digit7:'rightPick',Digit8:'map',Digit9:'menu'
}
const play:Record<string,string>={KeyA:'attack:0',KeyS:'act',KeyD:'attack:2',KeyF:'attack:1',KeyE:'word',Space:'leap'}
const old:Record<string,string>={Space:'attack:0',KeyE:'act',KeyJ:'leap'}
export function binding(code:string,classic=false){
 return common[code]||(classic?old:play)[code]
}
export function moveDirection(k:string,classic=false){
 const row=classic?['KeyW','KeyA','KeyD','KeyS'].indexOf(k):-1
 return row>=0?row:['ArrowUp','ArrowLeft','ArrowRight','ArrowDown'].indexOf(k)
}
export const combatLabels=(classic=false)=>classic?['띄어쓰기','1','2','3','4']:['ㅁ','ㄹ','ㅇ','3','ㅂ']
export const actionLabel=(classic=false)=>classic?'ㄷ':'ㄴ'
export const jumpLabel=(classic=false)=>classic?'ㅓ':'띄어쓰기'
