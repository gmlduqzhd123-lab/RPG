import {hq,vistaDraw} from './ink'
import {character,artIcon} from './actors'
import {playFX} from './storage'
import {clamp} from './world'

type Drop={x:number,row:number,fish:boolean}
const el=(id:string)=>document.getElementById(id)!
export class StarSwim{
 row=1
 y=90
 clock=0
 score=0
 streak=0
 longest=0
 flash=0
 flashText=''
 drops:Drop[]=[]
 cool=0
 guard=0
 next=0
 frame=0
 last=0
 count=0
 constructor(private canvas:HTMLCanvasElement,private job:number,private done:()=>void){
  canvas.width=352;canvas.height=180
  canvas.style.touchAction='none'
  const lane=(p:PointerEvent)=>{
   const r=canvas.getBoundingClientRect()
   this.row=clamp(Math.floor((p.clientY-r.top)/r.height*3),0,2)
  }
  canvas.onpointerdown=lane
  canvas.onpointermove=p=>{if(p.buttons)lane(p)}
 }
 move(n:number){this.row=clamp(this.row+n,0,2)}
 splash(){
  if(this.cool>0)return
  this.cool=3.5;this.guard=1.2;playFX('splash')
 }
 stop(){window.cancelAnimationFrame(this.frame)}
 play(){
  const run=(ms:number)=>{
   if(!this.canvas.isConnected)return
   const dt=this.last&&!document.hidden?clamp((ms-this.last)*.001,0,.075):0
   this.last=ms;this.tick(dt);this.paint()
   if(this.clock>=30){this.done();return}
   this.frame=window.requestAnimationFrame(run)
  }
  this.frame=window.requestAnimationFrame(run)
 }
 tick(dt:number){
  this.clock+=dt;this.cool=Math.max(0,this.cool-dt);this.guard-=dt;this.flash-=dt;this.next-=dt
  this.y+=(30+60*this.row-this.y)*Math.min(1,dt*18)
  if(this.next<=0){
   this.next=1.26-this.clock*.012
   const row=Math.floor(Math.random()*3)
   this.drops.push({x:361,row,fish:false})
   if(++this.count>2)this.drops.push({x:361,row:(row+1+Math.floor(2*Math.random()))%3,fish:true})
  }
  const speed=125+this.clock*2.3
  this.drops=this.drops.filter(d=>{
   d.x-=speed*dt
   const reach=this.guard>0?46:22
   if(Math.abs(d.x-53)<=reach&&Math.abs(30+60*d.row-this.y)<24){
    if(!d.fish){
     this.streak++;this.longest=Math.max(this.longest,this.streak)
     const n=Math.min(5,this.streak)
     this.score+=n;this.flashText='+'+n;playFX('ping')
    }else if(this.guard>0){
     this.score+=2;this.flashText='물보라 +2';playFX('rebound')
    }else{
     this.streak=0;this.flashText='앗, 따끔!';playFX('hurt')
    }
    this.flash=.48
    return false
   }
   if(d.x<24&&!d.fish){this.streak=0;return false}
   return d.x>0
  })
  el('score').textContent=this.score+'점 · 연속 '+this.streak+'개'
  el('left').textContent=Math.ceil(30-this.clock)+'초'
  el('splash').textContent=this.cool>0?'물보라 '+Math.ceil(this.cool)+'초':'물보라'
  ;(el('splash') as HTMLButtonElement).disabled=this.cool>0
 }
 paint(){
  const c=this.canvas.getContext('2d')!,t=this.clock
  hq(this.canvas,352,180)
  vistaDraw(c,3,0,0,352,180)
  for(let i=0;i<3;i++){
   const v=i*60
   const grad=c.createLinearGradient(0,v,0,v+60)
   grad.addColorStop(0,i===this.row?'#168db4':'#165485')
   grad.addColorStop(1,i===this.row?'#20468e':'#1b2b64')
   c.globalAlpha=.62;c.fillStyle=grad;c.fillRect(0,v,352,60);c.globalAlpha=1
   c.fillStyle=i===this.row?'#ffe888':'#6096c6';c.fillRect(0,v,3,60)
   c.fillStyle='#88eff65a'
   for(let j=0;j<44;j++)c.fillRect(361-(j*97+t*(30+j%5*19))%369,v+3+j*37%56,2+j%4*1.5,1)
   for(let j=0;j<18;j++)c.fillRect(353-((j*20+t*45)%360),v+59,9,1)
  }
  for(const d of this.drops){
   const y=30+d.row*60+2*Math.sin(t*5+d.row),x=d.x
   if(d.fish)c.drawImage(character('mob',24,Math.floor(t*4)%2),x-33,y-53,66,66)
   else{
    const g=c.createRadialGradient(x,y,0,x,y,21)
    g.addColorStop(0,'#ffeb5bbb');g.addColorStop(1,'#ffeb5b00')
    c.fillStyle=g;c.fillRect(x-21,y-21,42,42)
    c.drawImage(artIcon('star'),x-12,y-12,24,24)
   }
  }
  const y=this.y+Math.sin(t*5)*2
  for(let i=0;i<6;i++){
   c.fillStyle=i%2?'#62fff594':'#eaffffb5'
   c.fillRect(26-5*i,y+7+5*Math.sin(t*6+i*.8),5-i*.46,2)
  }
  c.drawImage(character('mob',27,0,1),17,y-54,72,72)
  c.drawImage(character('hero',this.job),31,y-41,40,40)
  if(this.guard>0){
   c.beginPath();c.ellipse(53,y,46,28,0,0,2*Math.PI)
   c.fillStyle='#7dfcff44';c.fill();c.strokeStyle='#a5fffa';c.lineWidth=2;c.stroke()
  }
  if(this.flash>0){
   c.font='bold 13px sans-serif'
   c.fillStyle='#112449';c.fillRect(82,y-16,66,19)
   c.fillStyle='#ffea88';c.fillText(this.flashText,87,y-2)
  }
 }
}
