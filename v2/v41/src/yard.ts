import {facing,follow,pace,Stride} from './motion'
import {ink,hq,vistaDraw,swatch} from './ink'
import {prop} from './village'
import {Adventure} from './game'
import {garden,list,steps,growth} from './bloom'
import {newCanvas} from './terrain'
import {character,picture} from './actors'
import {tools,calm} from './landscape'
import {pets,words} from './data'
import {rand} from './world'
export const stroll=[
 [525,'성큼성큼 걸어요'],[527,'사뿐사뿐 걸어요'],[521,'폴짝폴짝 뛰어요'],[522,'엉금엉금 기어요']
] as const
const places=[38,85,132,188,235,282].flatMap((x,i)=>[[x,98+i%2*6],[x,149-i%2*5]])
const petals=['#ff7f9b','#feeb84','#a38bff','#fcfbeb','#ff9555','#89faff']
export function gardenView(s:Adventure,page:number){
 const a=garden(s),n=list(s).length,max=Math.max(1,Math.ceil(n/12)),next=steps.findIndex(m=>n<m)
 return `<div class="ghead"><span>${picture('flower')} 만난 말 <b>${n}</b> / 1,000</span><span>${next<0?'황금빛 나무가 자랐어요!':steps[next]+'개가 되면 '+growth[next]}</span></div>
 <canvas tabindex="0" id="yard" aria-label="말꽃 정원. 땅이나 꽃을 누르거나 방향 글쇠로 걸어요. 가까운 꽃은 줄 바꿈으로 살펴봐요."></canvas>
 <div class="gtoolbar"><button data-action="plot:${page-1}" ${page===0?'disabled':''} aria-label="이전 꽃밭">‹</button><span>${page+1} / ${max} 꽃밭</span><button data-action="plot:${page+1}" ${page+1>=max?'disabled':''} aria-label="다음 꽃밭">›</button><button data-action="dye">꽃빛</button><button data-action="seed" class="green" ${n>=1000?'disabled':''}>${n>=1000?'모두 만났어요':'새 말씨앗'}</button></div>
 <div class="petalbox" aria-live="polite"><span id="yardWord">꽃을 누르면 처음 만난 때를 떠올릴 수 있어요.</span><button data-action="scent" class="gold" id="scent" hidden>살펴보기</button></div>
 <div class="strides">${stroll.map(([id,name],i)=>'<button data-action="stride:'+i+'" class="'+(a.seed===i?'chosen':'')+'">'+name+'</button>').join('')}</div>
 <p class="caption">걸음걸이를 고르고 빈 땅을 눌러 보세요. 열 낱말부터 꽃이 활짝 피어요.</p>
 <div class="actions"><button data-action="album">만난 말 모아 보기</button><button data-action="archive">모험 발자취</button></div>`
}
export class Yard{
 private travelling=false
 private stride=new Stride()
 private friend={x:142,y:128}
 private hop=0
 x=160;y=129;tx=160;ty=129;id=0;walk=false;time=0;side=0;last=0;target=-1
 field:HTMLCanvasElement
 constructor(public s:Adventure,public page:number,public found:(no:number)=>void,public inspect:(no:number)=>void){
  const canvas=this.field=document.getElementById('yard') as HTMLCanvasElement
  hq(canvas,320,174)
  const fixed=newCanvas(320,174),a=garden(s),ids=list(s),n=ids.length
  const flowers=ids.slice(page*12,page*12+12),rng=rand(99)
  hq(fixed,320,174)
  const {c,r,d,star}=tools(fixed)
  const sky=c.createLinearGradient(0,0,0,70);sky.addColorStop(0,'#318acc');sky.addColorStop(1,'#befbf0')
  c.fillStyle=sky;c.fillRect(0,0,320,80)
  vistaDraw(c,0,0,0,320,92)
  if(n>=500)for(let i=0;i<6;i++){c.beginPath();c.arc(99,87,76-i*3,Math.PI,2*Math.PI);c.strokeStyle=petals[i];c.lineWidth=3;c.stroke()}
  const pen=ink(c)
  pen.rect(0,70,320,104,0,pen.wash(70,174,'#77be6c','#c0dd79','#6aba6b'))
  const meadow=swatch(c,0,134)
  if(meadow){c.fillStyle=meadow;c.globalAlpha=.57;c.fillRect(0,70,320,104);c.globalAlpha=1}
  for(let i=0;i<400;i++)d(rng()*320,70+rng()*107,.6+rng(),.58,i%2?'#f7ffb76e':'#3798536e')
  pen.path('M0 126 C126 115 184 136 320 126 M161 69 Q155 134 162 175','','#ffda90',19)
  for(let i=0;i<2;i++)for(let j=0;j<6;j++){
   const x=13+j*20+i*197
   r(x,66,18,3,'#6c4a46');r(x,65,18,2,'#fff1af');r(x,60,5,14,'#89514a');r(x+1,60,3,13,'#f8d194')
  }
  if(n>=700){
   r(33,38,20,37,'#41bce9');for(let i=0;i<5;i++)r(34+i*4,38,1,37,'#aff9ff')
  }
  if(n>=100){
   d(46,73,37,12,'#338671');d(46,71,34,11,'#38b8d7')
   for(let i=0;i<18;i++)r(18+rng()*50,66+rng()*10,5,1,'#98f5ff')
   d(33,72,6,2,'#358468');star(35,69,1,'#ff9bbb')
  }
  if(n>=200){
   c.drawImage(prop('house',1,0,true),216,3,86,77)
   c.drawImage(character('cat',0),259,51,26,26)
  }
  if(n>=300){
   const gold=n>=1000
   c.drawImage(prop('tree',gold?2:0,gold?22:0,true),81,-53,155,139)
   for(let i=0;i<16;i++)star(130+rng()*57,12+rng()*29,1)
  }else{
   d(160,70,11,3,'#2b7a55');r(159,55,2,14,'#346e41');d(153,57,6,3,'#72cf64');d(165,53,5,4,'#baee64')
  }
  for(let i=0;i<12;i++){
   const [x,y]=places[i]
   d(x,y+3,16,6,'#59ac5f');d(x,y+1,14,5,'#95624a');d(x,y,13,4,'#ba7851')
   if(!flowers[i])continue
   r(x-1,y-10,3,12,'#245a4c');d(x-4,y-3,4,2,'#147b52');d(x+4,y-5,4,2,'#a5ed59')
   const col=petals[(a.dye+i)%petals.length]
   if(n<10){d(x,y-10,5,6,'#285a55');d(x,y-11,4,4,col);r(x-1,y-14,2,3,'#fff')}
   else{
    for(const [dx,dy] of [[0,-5],[6,-1],[4,5],[-4,5],[-6,-1]]){
     d(x+dx,y-14+dy,5,5,'#833d54');d(x+dx,y-15+dy,4,4,col);r(x+dx-2,y+dy-17,2,1,'#fff9ce')
    }
    d(x,y-14,4,4,'#da6c35');d(x,y-15,3,3,'#fff189')
   }
   if(s.mastered.includes(String(flowers[i])))star(x+9,y-22,2)
  }
  const to=(x:number,y:number)=>{
   this.target=places.findIndex(([xx,yy],i)=>!!flowers[i]&&Math.hypot(x-xx,y-yy+9)<18)
   if(this.target>=0){[x,y]=places[this.target];x+=13;y+=8}
   this.tx=Math.max(14,Math.min(306,x));this.ty=Math.max(78,Math.min(164,y))
   this.walk=true;this.id=0
   this.caption(0)
   this.travelling=Math.hypot(this.tx-this.x,this.ty-this.y)>6
  }
  canvas.onpointerdown=e=>{
   const b=canvas.getBoundingClientRect()
   canvas.focus({preventScroll:true})
   to((e.clientX-b.left)/b.width*320,(e.clientY-b.top)/b.height*174)
  }
  canvas.onkeydown=e=>{
   const k=e.code
   if(k.startsWith('Arrow')){
    e.preventDefault();e.stopPropagation()
    to(this.tx+(k==='ArrowRight'?18:k==='ArrowLeft'?-18:0),this.ty+(k==='ArrowDown'?15:k==='ArrowUp'?-15:0))
   }else if(['Space','Enter','NumpadEnter'].includes(k)){
    e.preventDefault();e.stopPropagation()
    if(this.id)this.inspect(this.id)
    else if(flowers.length){
     const nearest=places.slice(0,flowers.length).map(([x,y],i)=>({i,d:Math.hypot(this.x-x,this.y-y)})).sort((a,b)=>a.d-b.d)[0]
     const [x,y]=places[nearest.i];to(x,y-10)
    }
   }
  }
  const draw=(t:number)=>{
   if(!canvas.isConnected)return
   const dt=Math.min(.06,(t-this.last)*.001);this.last=t
   if(document.hidden){requestAnimationFrame(draw);return}
   if(!calm())this.time+=dt
   const f=this.time
   if(this.walk){
    const dx=this.tx-this.x,dy=this.ty-this.y,dist=Math.hypot(dx,dy),move=this.stride.budget(dt,pace*[137,75,103,48][a.seed])
    this.side=facing(dx,dy,this.side)
    this.stride.record(Math.min(move,dist),dt,40)
    if(a.seed===2)this.hop+=Math.min(dist,move)/53
    if(dist<=move||calm()){
     this.x=this.tx;this.y=this.ty;this.walk=false;this.stride.stop();this.hop=0
     if(this.travelling)this.found(stroll[a.seed][0])
     if(this.target>=0){this.id=flowers[this.target];this.caption(this.id)}
    }else{this.x+=dx*move/dist;this.y+=dy*move/dist}
   }
   const {c,r,d,star}=tools(canvas)
   c.drawImage(fixed,0,0,320,174)
   if(n>=700)for(let i=0;i<12;i++)star(35+i*7%17,40+(i*7+f*25)%34)
   if(n>=50)for(let i=0;i<5;i++){
    const x=150+Math.cos(f+i*2)*119,y=62+Math.sin(f*2+i*7)*24,j=Math.round(Math.sin(f*12+i)*1.7)+2
    d(x-2,y,j,3,petals[i]);d(x+2,y,j,3,petals[i]);r(x,y-2,1,6,'#534166')
   }
   for(let i=0;i<16;i++)star((23*i+f*3)%320,65+Math.sin(f*1.65+i)*9,.5,'#fff08e')
   const x=this.x,y=this.y,lift=this.walk&&a.seed===2?11*Math.abs(Math.sin(this.hop*Math.PI))*Math.min(1,Math.hypot(this.tx-x,this.ty-y)/15):0
   d(x,y,11,3,'#213c4566')
   if(s.pet>=0){
    const pet=this.friend,k=calm()?1:follow(13,dt)
    pet.x+=(x+(this.side===1?18:-18)-pet.x)*k;pet.y+=(y-pet.y)*k
    c.drawImage(character(pets[s.pet].key,0,this.walk?this.stride.frame():0,this.side===1?1:0),pet.x-12,pet.y-23,24,24)
   }
   c.drawImage(character('hero',s.job,lift>4?this.hop%1<.5?14:15:this.stride.frame(this.walk&&a.seed===3),this.side,[...s.gear,a.outfit]),x-20,y-40-lift,40,40)
   if(this.id)star(places[this.target][0],places[this.target][1]-29+Math.floor(Math.sin(f*3)),2)
   requestAnimationFrame(draw)
  }
  this.caption(0);requestAnimationFrame(draw)
 }
 caption(id:number){
  const no=id||stroll[garden(this.s).seed][0],w=words[no-1]
  const el=document.getElementById('yardWord')!
  el.textContent=w.word+' · '+w.meaning
  document.getElementById('scent')!.hidden=!id
 }
}
