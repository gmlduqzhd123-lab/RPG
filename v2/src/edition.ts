export const releases=['새롭게 태어난 원정대','들판에서 동굴까지','달빛과 물결의 고을','구름 위의 왕국','고래와 함께하는 바다','살아 숨 쉬는 도깨비 장터','눈꽃 왕국의 전설','우리말이 살아나는 세계']
const selected=typeof document==='undefined'?50:Number(document.documentElement?.dataset?.edition)
export const edition=Number.isInteger(selected)&&selected>=43&&selected<50?selected:50
export const since=(z:number)=>z===0?43:44+Math.floor(z/5)
export const version=(n:number)=>Math.floor(n/10)+'.'+n%10
export const priorURL=()=>{
 const n=edition-1
 if(location.protocol==='file:'&&!location.pathname.endsWith('/index.html'))return 'urimal'+n+'.html'
 return new URL('./v'+n+'/',document.baseURI).href+(location.protocol==='file:'?'index.html':'')
}
