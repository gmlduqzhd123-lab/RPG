import {portrait} from './portraits50'
import {drawPlayer} from './hero'
import {artIcon} from './icons'
import {ink,art,hq,sheet,Brush} from './ink'
import {mobs} from './data'
export {artIcon}
const pets=['cat','rabbit','bird','otter','squirrel','hatchling','cub','owlet','sheep','bread','fairy','babyDragon']
const foes=['slime','shroom','crab','bat','rock','bud','owl','turtle','heron','drumlord','frost','knight','dragon','puffer','ray','octopus']
const others:Record<string,string>={frostWolf:'cub',frostOwl:'owl',winterDragon:'dragon',hare:'rabbit',puff:'slime'}
const tints:Record<number,number>={3:110,4:-50,7:180,8:209,12:45,13:12,15:82,16:51,21:100,22:-54,23:181,28:22,29:80}
function animal(key:string,n:number){
 const type=key==='mob'?mobs[n].shape:key==='npc'?'cat':key
 const name=others[type]||type,i=pets.indexOf(name),pic=i>=0?'pets':'foes'
 const index=i>=0?i:foes.indexOf(name)
 const row=Math.floor(index/4),col=index%4
 const tint=key==='mob'?tints[n]:type==='winterDragon'?163:type==='frostWolf'?178:type==='frostOwl'?-37:0
 const x=i>=0?[[0,362,724,1086,1448],[0,381,724,1089,1448],[0,362,712,1086,1448]][row]:
 [[0,313,627,931,1254],[0,313,627,929,1254],[0,311,627,919,1254],[0,313,615,940,1254]][row]
 const h=i>=0?362:313.5
 return {type,pic,index,h,left:x?.[col],w:x?.[col+1]-x?.[col],top:row*h,tint} as const
}
function special(c:Brush,type:string){
 const {oval,star,path,wash,line}=ink(c)
 const dark='#3b2c4a',gold='#ffcb50',white='#fffef3'
 if(type==='whale'){
  path('M28 29 Q39 31 40 19 Q34 18 33 11 Q42 10 42 15 Q43 10 48 11 Q48 18 44 19 Q44 37 31 41 C27 48 0 47 1 33 C2 14 26 14 28 29Z',wash(15,44,'#7cebfd','#258eda','#2f52a2'),dark,1.1)
  path('M2 37 Q13 43 32 39 Q15 52 2 37','#ddfff7',dark,.65)
  oval(12,31,2.45,3,dark);oval(11.4,30,.84,.97,white);oval(10,35,2.3,1,'#ffa882')
  path('M21 34 Q29 34 31 39 Q24 42 21 34','#69b9eb',dark,.8)
  for(const x of [9,14,19])oval(x,x%2?13:9,1.4,3,'#baffff','#51d1ff',.6,(x-14)/8)
  star(21,23.5,3.4,white)
  return
 }
 const boar=type==='boar',mask=type==='mask',bear=type==='frostBear'
 const coat=boar?'#b47555':mask?'#fef2da':bear?'#beeafc':'#cd413b'
 const hair=boar?'#633438':mask?'#bd3843':bear?'#4774a7':'#643983'
 for(const i of [-1,1]){
  oval(24+i*10,42,6,4,hair,dark,1)
  oval(24+i*14,17,6,6,coat,dark,1)
  oval(24+i*14,17,3.4,3.4,'#ffb894')
 }
 oval(24,34,16,11,hair,dark,1)
 oval(24,25,18,15,wash(11,38,white,coat,coat),dark,1)
 if(!boar&&!bear)for(const i of [-1,1]){
  c.save();c.translate(24,0);c.scale(i,1);path('M8 15 Q21 15 17 5 Q13 12 8 9Z',gold,dark,1);c.restore()
 }
 for(const i of [-1,1]){
  const x=24+i*8
  oval(x,25,2.4,3,dark);oval(x-1,24,1,1,white)
  line(x-i*3,22,x+i*3,19,hair,2.6)
  if(!bear)oval(x+i,34,1.55,3,white,dark,.6,-i*.36)
 }
 oval(24,32,6.5,4,boar?'#ed9998':white,dark,.7)
 if(boar){oval(21.5,32,1,2,dark);oval(26.5,32,1,2,dark)}
 else oval(24,31,2.5,1.6,dark)
 if(type==='king')path('M15 13 L12 4 L20 8 L24 2 L29 8 L36 4 L33 13Z',gold,dark,1)
 if(mask||bear)star(24,16,5,bear?'#6aa2e9':'#bc3536',dark,4)
}
const cache=new Map<string,HTMLCanvasElement>()
export function character(key:string,n=0,frame=0,dir=0,equip=[0,-1,10,-1,-1]){
 const posed=portrait(key,n,frame,dir,equip)
 if(posed)return posed
 const player=key==='hero',villager=key==='npc'&&n!==0
 if(!player&&frame>=16&&frame<48)frame&=~1
 const hash=[key,n,frame,dir,player?equip.join():''].join('.')
 const old=cache.get(hash)
 if(old){cache.delete(hash);cache.set(hash,old);return old}
 const scale=player?6:villager?4:5
 const el=sheet(48*scale),c=hq(el,48,48,scale)
 if(player||villager)drawPlayer(c,player?n:0,frame,dir,player?equip:[],villager?n:-1)
 else{
  const a=animal(key,n),pic=art(a.pic)
  const wing=['bird','owl','owlet','bat','heron','frost','ray'].includes(a.type)
  const size=key==='mob'?(n===27?37:29):/frost|winter|king|mask|boar|hare/.test(a.type)?33:25
  const oscillate=frame>=16?Math.sin((frame%16)*Math.PI/8):[0,1,0,-1][frame]||0
  c.translate(24,47-(wing?2+oscillate*1.7:Math.abs(oscillate)*.8))
  c.rotate(oscillate*.058)
  c.scale((dir===1?-1:1)*(frame===5?.92:frame===6?1.12:1),frame===5?1.12:frame===6?.8:1)
  c.scale(size/48,size/48);c.translate(-24,-48)
  if(a.index<0)special(c,a.type)
  else{
   if(!pic)return el
   if(a.tint)c.filter='hue-rotate('+a.tint+'deg)'
   c.drawImage(pic,a.left+1,a.top+2,a.w-2,a.h-4,0,0,48,48)
   c.filter='none'
   if(key==='mob'&&n===8)ink(c).path('M15 11 L12 1 L21 6 L25 0 L29 6 L37 1 L34 11Z','#ffca39','#752920',1.15)
  }
 }
 if(cache.size>=176)cache.delete(cache.keys().next().value!)
 cache.set(hash,el);return el
}
const urls=new Map<string,string>()
export function picture(key:string,job=-1,cls=''){
 const id=key+'-'+job
 const display=portrait(key,job)
 if(display){
  const imageKey='sculpt-'+id
  if(!urls.has(imageKey))urls.set(imageKey,display.toDataURL())
  return '<img class="sprite '+cls+'" src="'+urls.get(imageKey)+'" alt="" draggable="false">'
 }
 let src=urls.get(id),style=''
 if(key==='hero'&&job>=0){
  src='./art/heroes.webp';style='object-fit:cover;object-position:'+job*50+'% center'
 }else if(!src){
  if(job>=0&&!(key==='npc'&&job>0)){
   const a=animal(key,job)
   if(a.index>=0){
    const w=a.pic==='pets'?1448:1254,h=a.pic==='pets'?1086:1254
    return `<span class="sprite ${cls}" aria-hidden="true" style="display:inline-block;background-image:url('./art/${a.pic}.webp');background-size:${100*w/a.w}% ${100*h/a.h}%;background-position:${a.left/(w-a.w)*100}% ${a.top/(h-a.h)*100}%;filter:hue-rotate(${a.tint||0}deg)"></span>`
   }
  }
  if(job<0)src=artIcon(key).toDataURL()
  else{
   const el=sheet(192),a=character(key,job),width=a.width*(key==='npc'?.81:.8)
   el.getContext('2d')!.drawImage(a,(a.width-width)/2,a.height-width,width,width,0,0,192,192)
   src=el.toDataURL()
  }
  urls.set(id,src)
 }
 return `<img class="sprite ${cls}" style="${style}" src="${src}" alt="" draggable="false">`
}
